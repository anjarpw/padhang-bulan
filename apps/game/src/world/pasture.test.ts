import { faceAt } from '@padhang/terrain/scatter'
import { KINDS } from '@padhang/terrain/zones'
import { middlesOf, outlineOf, within, type Pasture } from './pasture'
import { regionOf } from './regions'

const desa = regionOf('desa')
const pastures = desa.spec.pastures!
const named = pastures.map((p) => [`${p.animal} ${p.at}`, p] as const)

test('each kind of animal roams around what suits it', () => {
  const around = Object.fromEntries(pastures.map((p) => [p.animal, p.around]))
  expect(around).toEqual({ cow: 'soil', horse: 'hay', chicken: 'hay', duck: 'pond', pig: 'mud', lamb: 'grass' })
  expect(pastures).toHaveLength(9)
})

test.each(named)('%s: the pasture is wider than a house, and on open grass', (_, { at: [x, z], radius }) => {
  expect(radius * 2).toBeGreaterThanOrEqual(10)
  const standing = desa.objects.filter((o) => ['house', 'fence', 'tree', 'deck'].includes(o.kind)).flatMap((o) => o.solid ?? [o])
  const reach = radius - 0.75 // the radius was measured between the middles of tiles
  for (let i = Math.floor(x - radius); i <= x + radius; i++) {
    for (let j = Math.floor(z - radius); j <= z + radius; j++) {
      if (Math.hypot(i + 0.5 - x, j + 0.5 - z) > reach) continue
      expect(KINDS[faceAt(desa.spec.faces!, i + 0.5, j + 0.5)!.kind], `${i},${j}`).toBe('grass')
      expect(standing.some((o) => i >= o.x && i < o.x + o.w && j >= o.z && j < o.z + o.d), `${i},${j}`).toBe(false)
    }
  }
})

const middles = pastures.flatMap((p) => middlesOf(p, desa.spec.height))
const tilesOf = (o: (typeof middles)[number]) => (o.solid ?? o.floored)!.map(({ x, z }) => [x, z] as [number, number])

test('ponds, mud and haystacks block Bagus on just their own tiles, and he can cross the soil', () => {
  for (const o of middles) {
    const own = new Set(tilesOf(o).map(String))
    for (let x = o.x - 1; x <= o.x + o.w; x++) for (let z = o.z - 1; z <= o.z + o.d; z++) {
      if (!own.has(`${x},${z}`) && Math.hypot(x + 0.5 - o.at!.x, z + 0.5 - o.at!.z) > 4) continue // it may be a neighbour's
      expect(desa.standingLevel({ x, z }) === null, `${o.id}: ${x},${z}`).toBe(o.kind !== 'soil' && own.has(`${x},${z}`))
    }
  }
})

test('each is one cluster of tiles, round rather than square, inside a rounded outline', () => {
  for (const o of middles) {
    const tiles = tilesOf(o)
    const left = new Set(tiles.map(String))
    const queue = [tiles[0]]
    left.delete(String(tiles[0]))
    for (let t = queue.pop(); t; t = queue.pop()) {
      for (const n of [[t[0] + 1, t[1]], [t[0] - 1, t[1]], [t[0], t[1] + 1], [t[0], t[1] - 1]] as [number, number][]) if (left.delete(String(n))) queue.push(n)
    }
    expect(left.size, o.id).toBe(0)
    expect(tiles.length, o.id).toBeLessThan(o.w * o.d)
    for (const [x, z] of tiles) expect(within(o.rim!, x + 0.5, z + 0.5), o.id).toBe(true)
    // no corner of the outline is sharp
    o.rim!.forEach(([x, z], i) => {
      const [[ax, az], [bx, bz]] = [o.rim!.at(i - 1)!, o.rim![(i + 1) % o.rim!.length]]
      const turn = Math.atan2(bz - z, bx - x) - Math.atan2(z - az, x - ax)
      expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))), o.id).toBeLessThan(0.7)
    })
  }
})

test('the outline goes round the tiles, with half a tile taken off each corner', () => {
  const rim = outlineOf([[0, 0], [1, 0], [0, 1], [1, 1]])
  expect(within(rim, 0.05, 1)).toBe(true)
  expect(within(rim, 0.05, 0.05)).toBe(false)
  expect(within(rim, -0.05, 1)).toBe(false)
})

test('haystacks take 2 x 2 tiles or one each, share none, and fill their cluster', () => {
  const p: Pasture = { animal: 'horse', count: 1, around: 'hay', at: [0.5, 0.5], radius: 8 }
  for (const [radius, big] of [[8, 3], [5, 1]]) {
    const [hay] = middlesOf({ ...p, radius }, () => 0)
    expect(hay.stacks!.filter((s) => s.w === 2)).toHaveLength(big)
    expect(new Set(hay.solid!.map((t) => `${t.x},${t.z}`)).size).toBe(hay.stacks!.reduce((sum, s) => sum + s.w * s.d, 0))
  }
  expect(middlesOf({ ...p, around: 'grass' }, () => 0)).toEqual([])
})

test('a pond lies on the highest ground under it', () => {
  const [pond] = middlesOf({ animal: 'duck', count: 1, around: 'pond', at: [0.5, 0.5], radius: 6 }, (x) => x * 0.1)
  expect(pond.level).toBeCloseTo(Math.max(...pond.rim!.map(([x]) => x)) * 0.1)
})
