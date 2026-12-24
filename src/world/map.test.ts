import type { Tile } from './grid'
import type { RegionId } from './layout'
import { SPECS, regionOf } from './regions'
import { walk } from './walk'

const ids = Object.keys(SPECS) as RegionId[]
const desa = regionOf('desa')
const neighbours = (t: Tile) => [{ x: t.x, z: t.z - 1 }, { x: t.x + 1, z: t.z }, { x: t.x, z: t.z + 1 }, { x: t.x - 1, z: t.z }]

/** Every exit Bagus can reach on foot from a tile. */
function reachableExits(id: RegionId, from: Tile): Set<RegionId> {
  const region = regionOf(id)
  const seen = new Set([`${from.x},${from.z}`])
  const found = new Set<RegionId>()
  const queue = [from]
  for (let t = queue.pop(); t; t = queue.pop()) {
    for (const n of neighbours(t)) {
      const exit = region.exitAt(n)
      if (exit) found.add(exit.to)
      else if (!seen.has(`${n.x},${n.z}`) && region.canStep(t, n)) {
        seen.add(`${n.x},${n.z}`)
        queue.push(n)
      }
    }
  }
  return found
}

test('there are at least five outdoor regions, plus the cave and houses', () => {
  expect(ids.filter((id) => id !== 'gua' && !id.startsWith('rumah'))).toHaveLength(5)
  expect(ids).toHaveLength(9)
})

test.each(ids)('%s: every exit can be reached on foot', (id) => {
  const wanted = new Set(SPECS[id].exits.map((e) => e.to))
  expect(reachableExits(id, SPECS[id].start)).toEqual(wanted)
})

test.each(ids)('%s: every exit leads to a free tile, and the way back is open', (id) => {
  for (const exit of SPECS[id].exits) {
    const there = regionOf(exit.to)
    expect([exit.to, there.standingLevel(exit.at)]).not.toEqual([exit.to, null])
    expect(there.exitAt(exit.at)).toBeNull() // otherwise he would bounce straight back
    expect(reachableExits(exit.to, exit.at)).toContain(id)
  }
})

/** Heights at the middle of a road, from one end to the other. */
const levels = (id: RegionId, tiles: Tile[]) => tiles.map((t) => regionOf(id).standingLevel(t)!)
const line = (x: number, z: number, dx: number, dz: number, n: number) => Array.from({ length: n }, (_, i) => ({ x: x + i * dx, z: z + i * dz }))
const walkable = (id: RegionId, road: Tile[]) => road.slice(1).every((t, i) => regionOf(id).canStep(road[i], t))

test('the road to the beach goes down all the way to the sand', () => {
  const [inDesa, onBeach] = [line(76, 48, 1, 0, 23), line(1, 30, 1, 0, 27)]
  expect(walkable('desa', inDesa) && walkable('pantai', onBeach)).toBe(true)
  for (const h of [levels('desa', inDesa), levels('pantai', onBeach)]) expect(h.every((v, i) => i === 0 || v < h[i - 1])).toBe(true)
  expect(levels('desa', inDesa)[0] - levels('pantai', onBeach).at(-1)!).toBeGreaterThan(10)
})

test('the road to the hill climbs, and the hill rises far above the village', () => {
  const road = line(35, 33, 0, -1, 33)
  const h = levels('desa', road)
  expect(walkable('desa', road)).toBe(true)
  expect(h.every((v, i) => i === 0 || v > h[i - 1])).toBe(true)
  expect(regionOf('bukit').heightAt(33, 13)).toBeGreaterThan(regionOf('desa').heightAt(35, 48) + 30)
})

test('the road to the jungle goes up and down several times', () => {
  const road = line(13, 48, -1, 0, 32)
  const h = levels('desa', road)
  const turns = h.slice(1, -1).filter((v, i) => (v > h[i]) !== (h[i + 2] > v)).length
  expect(walkable('desa', road)).toBe(true)
  expect(turns).toBeGreaterThanOrEqual(3)
  expect(Math.max(...h) - Math.min(...h)).toBeGreaterThan(3)
})

test('areas join at about the same height', () => {
  for (const id of ids) {
    for (const e of SPECS[id].exits) {
      if ([id, e.to].some((r) => r === 'gua' || r.startsWith('rumah'))) continue
      const here = regionOf(id).surfaceAt(e.area.x + 0.5, e.area.z + 0.5)
      const there = regionOf(e.to).surfaceAt(e.at.x + 0.5, e.at.z + 0.5)
      expect([id, e.to, Math.abs(here - there) < 1.5]).toEqual([id, e.to, true])
    }
  }
})

test('he walks in 8 directions, slides along walls, and never cuts corners', () => {
  const open = { x: 56, z: 47 }
  expect(walk(desa, open, -1, -1)).toMatchObject({ to: { x: 55, z: 46 }, facing: 'NW' })
  expect(walk(desa, open, 0, -1)).toMatchObject({ to: { x: 56, z: 46 }, facing: 'N' })
  const besideHouse = { x: 46, z: 42 } // the house is to the west
  expect(walk(desa, besideHouse, -1, -1)).toMatchObject({ to: { x: 46, z: 41 }, facing: 'N' })
  expect(walk(desa, { x: 46, z: 46 }, -1, -1)).toMatchObject({ to: { x: 45, z: 46 }, facing: 'W' }) // around the corner
})

test('a door opens only when he walks straight at it', () => {
  expect(walk(desa, { x: 42, z: 46 }, 0, -1)?.exit?.to).toBe('rumah-bagus')
  expect(walk(desa, { x: 41, z: 46 }, 1, -1)?.exit).toBeNull()
})

test('houses, water and the edge of the map block Bagus', () => {
  expect(desa.standingLevel({ x: 42, z: 40 })).toBeNull()
  expect(desa.standingLevel({ x: 68, z: 54 })).toBeNull()
  expect(desa.standingLevel({ x: -21, z: 5 })).toBeNull()
})

test('the arched bridge rises 9 levels above its ends in the middle', () => {
  expect(desa.surfaceAt(68, 49)).toBeCloseTo(desa.surfaceAt(63, 49) + 9)
  expect(desa.surfaceAt(63, 49)).toBeCloseTo(desa.heightAt(62.9, 49), 1)
  for (let x = 60; x < 76; x++) expect([x, desa.canStep({ x, z: 48 }, { x: x + 1, z: 48 })]).toEqual([x, true])
})

test('he cannot step onto the bridge from the side', () => {
  expect(desa.canStep({ x: 63, z: 47 }, { x: 63, z: 48 })).toBe(false)
  expect(desa.canStep({ x: 66, z: 48 }, { x: 66, z: 49 })).toBe(true)
})

test('the village hill can be climbed from the south but not from the west', () => {
  for (let z = 47; z > 30; z--) expect([z, desa.canStep({ x: 56, z }, { x: 56, z: z - 1 })]).toEqual([z, true])
  const row = line(45, 28, 1, 0, 12)
  expect(row.slice(1).every((t, i) => desa.canStep(row[i], t))).toBe(false)
})
