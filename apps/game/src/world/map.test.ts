import { readFile } from 'node:fs/promises'
import { visibleArea, type Tile } from '@padhang/terrain/grid'
import { scatterDetail } from '@padhang/terrain/scatter'
import { deckProfile, type MapObject, type RegionId } from './layout'
import { Region } from './map'
import { polygonFromSvg } from '@padhang/terrain/loadSvg'
import { AREAS, SPECS, loadMaps, regionOf } from './regions'
import { walk } from './walk'
import { pointsOfPath, readSvg } from '@padhang/terrain/svgMap'
import { KINDS } from '@padhang/terrain/zones'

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

const CLOSED_FOR_NOW = ['bukit', 'gua', 'hutan', 'lembah', 'pantai']

test('the village and the houses are in the game, and there is no way to a closed area', () => {
  expect(ids).toEqual(['desa', 'rumah-bagus', 'rumah-desi', 'rumah-ratna'])
  expect(ids.flatMap((id) => SPECS[id].exits).filter((e) => CLOSED_FOR_NOW.includes(e.to))).toEqual([])
})

test('every closed area is still written down, ready to be opened again', () => {
  for (const id of CLOSED_FOR_NOW) expect(AREAS[id as RegionId].id).toBe(id)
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

test.skipIf(!SPECS.pantai)('the road to the beach goes down all the way to the sand', () => {
  const onBeach = line(1, 30, 1, 0, 27)
  expect(walkable('pantai', onBeach)).toBe(true)
  const h = levels('pantai', onBeach)
  expect(h.every((v, i) => i === 0 || v <= h[i - 1])).toBe(true)
})

test('areas join at about the same height', () => {
  for (const id of ids) {
    for (const e of SPECS[id].exits) {
      // the village's heights are whatever its polygon is sculpted to
      if ([id, e.to].some((r) => r === 'desa' || r === 'gua' || r.startsWith('rumah'))) continue
      const here = regionOf(id).surfaceAt(e.area.x + 0.5, e.area.z + 0.5)
      const there = regionOf(e.to).surfaceAt(e.at.x + 0.5, e.at.z + 0.5)
      expect([id, e.to, Math.abs(here - there) < 1.5]).toEqual([id, e.to, true])
    }
  }
})

/** Flat ground with a wall two tiles long. */
const yard = new Region({
  id: 'desa', name: '', bounds: { x: 0, z: 0, w: 10, d: 10 }, margin: 0, start: { x: 0, z: 0 }, exits: [], height: () => 1,
  light: { sky: 0, sun: 1, ambient: 1 }, paleBetween: [20, 30], colors: { base: 0, alt: 0, high: 0 },
  objects: [{ id: 'wall', kind: 'wall', x: 3, z: 4, w: 1, d: 2, height: 1, walkable: false }],
})

test('he walks in 8 directions, slides along walls, and never cuts corners', () => {
  const open = { x: 7, z: 7 }
  expect(walk(yard, open, -1, -1)).toMatchObject({ to: { x: 6.5, z: 6.5 }, facing: 'NW' })
  expect(walk(yard, open, 0, -1)).toMatchObject({ to: { x: 7, z: 6.5 }, facing: 'N' })
  // flush with the side of the wall, he slides up it
  expect(walk(yard, { x: 3.75, z: 4.75 }, -1, -1)).toMatchObject({ to: { x: 3.75, z: 4.5 }, facing: 'N' })
  // and at its corner, along its end
  expect(walk(yard, { x: 3.75, z: 5.75 }, -1, -1)).toMatchObject({ to: { x: 3.5, z: 5.75 }, facing: 'W' })
})

/** Every tile of the village. */
const village = Array.from({ length: 120 * 100 }, (_, i) => ({ x: -20 + (i % 120), z: Math.floor(i / 120) }))

test('the village ground is drawn as the triangles the editor saved', async () => {
  const saved = polygonFromSvg(await readFile('public/maps/desa/map.svg', 'utf8'))
  // those by a raised edge are cut smaller, so it is what each kind of ground covers that stays the same
  const covered = (triangles: { kind: number; points: number[][] }[]) => {
    const areas: number[] = []
    for (const { kind, points: [[ax, az], [bx, bz], [cx, cz]] } of triangles) areas[kind] = (areas[kind] ?? 0) + Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2
    return areas.map((a) => Math.round(a))
  }
  expect(covered(desa.spec.faces!)).toEqual(covered(saved.triangles.map((t, n) => ({ kind: saved.zones[n], points: t.map((v) => saved.vertices[v]) }))))
}, 20_000) // reading the drawing again is slow when every test file runs at once

test('water, unpainted ground and the edge of the map block Bagus', () => {
  const wet = village.find((t) => desa.spec.water!(t.x + 0.5, t.z + 0.5) > 1 && !decks('desa').some((d) => t.x >= d.x && t.x < d.x + d.w && t.z >= d.z && t.z < d.z + d.d))!
  expect(desa.standingLevel(wet)).toBeNull()
  const unpainted = village.find((t) => !desa.spec.walkable!(t.x + 0.5, t.z + 0.5) && desa.spec.water!(t.x + 0.5, t.z + 0.5) < -1)!
  expect(desa.standingLevel(unpainted)).toBeNull()
  expect(desa.standingLevel({ x: -21, z: 5 })).toBeNull()
  expect(desa.standingLevel(desa.spec.start)).not.toBeNull()
})

const decks = (id: RegionId) => regionOf(id).objects.filter((o) => o.kind === 'deck')

/** The tiles along the middle of a deck, from just before one end to just past the other. */
function over({ at, transform, deck }: MapObject): Tile[] {
  const [cos, sin] = [transform![0][0], transform![2][0]]
  const tiles: Tile[] = []
  for (let u = -deck!.length / 2 - 0.75; u <= deck!.length / 2 + 0.75; u += 0.25) {
    const t = { x: Math.floor(at!.x + u * cos), z: Math.floor(at!.z + u * sin) }
    const last = tiles.at(-1)
    if (!last || last.x !== t.x || last.z !== t.z) tiles.push(t)
  }
  return tiles
}

test('the village bridges cross its river, from road to road, both ways', () => {
  expect(decks('desa').length).toBeGreaterThan(0)
  for (const bridge of decks('desa')) {
    const tiles = over(bridge)
    for (const way of [tiles, [...tiles].reverse()]) expect([bridge.id, way.slice(1).find((t, i) => !desa.canStep(way[i], t))]).toEqual([bridge.id, undefined])
  }
})

test('no village bridge towers over its ends', () => {
  for (const { id, deck } of decks('desa')) {
    const top = Math.max(...Array.from({ length: 41 }, (_, i) => deckProfile(deck!, i / 40)))
    expect([id, top - Math.max(...deck!.ends) <= 6]).toEqual([id, true])
  }
})

test('the river runs under every bridge, and the bridge stands clear of it', () => {
  for (const bridge of decks('desa')) {
    const wet = over(bridge).filter((t) => desa.spec.water!(t.x + 0.5, t.z + 0.5) > 0)
    expect([bridge.id, wet.length > 2]).toEqual([bridge.id, true])
    for (const t of wet) expect(desa.standingLevel(t)!).toBeGreaterThan(desa.waterLevelAt(t.x + 0.5, t.z + 0.5))
  }
})

test.skipIf(!SPECS.pantai)('he can walk out along the dermaga into the sea, but not off its sides or end', () => {
  const beach = regionOf('pantai')
  expect(decks('pantai')).toHaveLength(1)
  for (const z of [29, 30]) {
    const out = line(27, z, 1, 0, 22)
    expect([z, walkable('pantai', out), walkable('pantai', [...out].reverse())]).toEqual([z, true, true])
    expect(beach.spec.water!(48.5, z + 0.5)).toBeGreaterThan(0)
    expect(beach.standingLevel({ x: 48, z })!).toBeGreaterThan(beach.waterLevelAt(48.5, z + 0.5))
    expect(beach.standingLevel({ x: 49, z })).toBeNull()
  }
  expect(beach.canStep({ x: 45, z: 29 }, { x: 45, z: 28 })).toBe(false)
  expect(beach.canStep({ x: 45, z: 30 }, { x: 45, z: 31 })).toBe(false)
})

test('there are no rocks, and bridges and the dermaga are the only decks', () => {
  for (const id of ids) expect(regionOf(id).objects.filter((o) => o.kind === 'rock')).toEqual([])
  expect(ids.filter((id) => decks(id).length > 0)).toEqual(['desa', 'pantai'].filter((id) => id in SPECS))
})

test('the village has houses, fences, trees and bridges, and three homes to walk into', () => {
  expect(new Set(desa.objects.map((o) => o.kind))).toEqual(new Set(['house', 'fence', 'tree', 'deck', 'soil', 'hay', 'pond', 'mud']))
  expect(SPECS.desa.exits.filter((e) => e.to.startsWith('rumah')).map((e) => e.to).sort()).toEqual(['rumah-bagus', 'rumah-desi', 'rumah-ratna'])
})

const tilesOf = ({ x, z, w, d }: { x: number; z: number; w: number; d: number }) =>
  Array.from({ length: w * d }, (_, i) => `${x + (i % w)},${z + Math.floor(i / w)}`)

test('no two houses share ground, and none stands in the water or on a bridge', () => {
  const houses = desa.objects.filter((o) => o.kind === 'house')
  const touch = (a: MapObject, b: MapObject) => a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d
  // by the tiles under them: the boxes around two slanted neighbours may overlap
  const under = houses.flatMap((h) => (h.floored ?? [h]).flatMap((r) => tilesOf(r)))
  expect(new Set(under).size).toBe(under.length)
  for (const house of houses) {
    expect(decks('desa').filter((o) => touch(house, o))).toEqual([])
    expect(desa.spec.water!(house.x + house.w / 2, house.z + house.d / 2)).toBeLessThan(0)
  }
})

test('no stones or bushes lie on the village slopes: grass, pebbles, and rocks where one cannot walk', () => {
  // the ground around the start, which is what is drawn there
  const kinds = scatterDetail(desa, visibleArea(desa.spec.start)).map((item) => item.kind)
  // what is strewn down bare slopes is nowhere: each zone grows its own
  expect(kinds.filter((k) => ['scrub', 'brush', 'stone'].includes(k))).toEqual([])
  expect(kinds).toContain('lawn')
  expect(kinds).toContain('clod')
  expect(kinds).toContain('pebble')
})

test.skipIf(!SPECS.hutan)('trees grow in the forest, block their tile, and are seeded from the tree models', () => {
  expect(ids.filter((id) => regionOf(id).objects.some((o) => o.kind === 'tree'))).toEqual(['hutan'])
  const forest = regionOf('hutan')
  expect(forest.objects.length).toBeGreaterThan(150)
  const grown = forest.objects.filter((o) => o.kind === 'tree')
  const tree = grown.find((t) => t.x >= forest.spec.bounds.x && t.x < forest.spec.bounds.x + forest.spec.bounds.w)!
  expect(forest.standingLevel(tree)).toBeNull()
  expect([...new Set(grown.map((t) => t.model))].sort()).toEqual([3, 4, 5, 6, 7].map((n) => `trembesi_${n}x${n}`))
})

test('a missing map names the file', async () => {
  await expect(loadMaps(() => Promise.reject(new Error('not found')))).rejects.toThrow(/maps\/\w[\w-]*\/\w[\w-]*\.(gif|json|svg)/)
})

test('ground drawn as explorable is walked on even where it is water', () => {
  const river = { bounds: { x: 0, z: 0, w: 4, d: 4 }, margin: 0, height: () => 0, water: () => 1, waterLevel: () => 2, objects: [], exits: [] }
  const tile = { x: 1, z: 1 }
  const region = (walkable?: () => boolean) => new Region({ ...SPECS.desa, ...river, walkable })
  expect(region().standingLevel(tile)).toBeNull()
  expect(region(() => true).standingLevel(tile)).toBe(0)
  expect(region(() => false).standingLevel(tile)).toBeNull()
})

test('a turned house keeps its true outline', () => {
  const houses = desa.objects.filter((o) => o.kind === 'house')
  const slanted = houses.filter((o) => o.transform && Math.abs(o.transform[0][0] * o.transform[2][0]) > 0.1)
  expect(slanted.length).toBeGreaterThan(20)
  for (const { outline } of slanted) {
    const [[ax, az], [bx, bz]] = outline!.base
    expect(Math.abs(bx - ax)).toBeCloseTo(Math.abs(bz - az)) // its walls run at 45 degrees
    expect(outline!.rooms.length).toBeGreaterThan(0)
  }
})

test('the village knows where its houses stand, so that no grass grows there', () => {
  const houses = desa.objects.filter((o) => o.kind === 'house')
  const middles = desa.objects.flatMap((o) => (o.rim ? [o.rim] : [])) // nor in a pond or on soil
  expect(desa.spec.built).toEqual([...houses.map((h) => h.outline!.base), ...middles])
})

test('the plots that the houses stand on are raised by a kerb and a slope, and the streets are not', () => {
  const houses = desa.objects.filter((o) => o.kind === 'house')
  const raised = houses.filter((h) => Math.abs(desa.spec.kerb!(h.at!.x, h.at!.z) - 1.2) < 1e-6) // 0.6 units
  expect(raised.length).toBeGreaterThan(houses.length * 0.8)
  expect(desa.spec.kerb!(desa.spec.start.x + 0.5, desa.spec.start.z + 0.5)).toBe(0)
})

test('Bagus steps up onto a raised plot as onto level ground', () => {
  const step = (x: number) => (x >= 1 ? 2 : 0)
  const spec = { ...desa.spec, bounds: { x: 0, z: 0, w: 2, d: 1 }, objects: [], walkable: undefined, water: undefined, height: (x: number) => step(x) + (x >= 1 ? 0.5 : 0) }
  expect(new Region({ ...spec, kerb: step }).canStep({ x: 0, z: 0 }, { x: 1, z: 0 })).toBe(true)
  expect(new Region({ ...spec, kerb: undefined }).canStep({ x: 0, z: 0 }, { x: 1, z: 0 })).toBe(false)
})

test('a narrow path of stepping stones spirals up the west hill, level from side to side and clear', () => {
  const [trail] = desa.spec.trails ?? []
  expect(trail?.width).toBe(1)
  const height = (x: number, z: number) => desa.spec.height!(x, z) * 0.5 // units, from levels
  /** Places along the path, half a tile apart, each with the way it runs there. */
  const places: { x: number; z: number; east: number; south: number }[] = []
  for (let i = 1; i < trail.points.length; i++) {
    const [[ax, az], [bx, bz]] = [trail.points[i - 1], trail.points[i]]
    const long = Math.hypot(bx - ax, bz - az)
    for (let d = 0; d < long; d += 0.5) places.push({ x: ax + ((bx - ax) * d) / long, z: az + ((bz - az) * d) / long, east: (bx - ax) / long, south: (bz - az) / long })
  }
  const [tx, tz] = trail.points.at(-1)!
  let turned = 0
  for (let i = 1; i < places.length - 8; i++) {
    const [a, b] = [places[i - 1], places[i]].map((p) => Math.atan2(p.z - tz, p.x - tx))
    turned += Math.atan2(Math.sin(b - a), Math.cos(b - a))
  }
  expect(Math.abs(turned)).toBeGreaterThan(3 * Math.PI) // round and round again

  // north, east, south, west and round once more
  const headings = places.slice(0, -4).map((p, i) => 'ESWN'[(Math.round(Math.atan2(places[i + 4].z - p.z, places[i + 4].x - p.x) / (Math.PI / 2)) + 4) % 4])
  const ways = headings.filter((way, i) => headings.slice(i, i + 4).every((w) => w === way)).filter((way, i, all) => way !== all[i - 1]).join('')
  expect(ways).toMatch(/N.*E.*S.*W.*N.*E.*S/)
  // but no true spiral: time and again it bends away from the top before it draws nearer
  let [low, high, bends, away] = [Infinity, 0, 0, false]
  for (const p of places) {
    const far = Math.hypot(p.x - tx, p.z - tz)
    if (away) {
      high = Math.max(high, far)
      if (far < high - 0.6) [away, low] = [false, far]
    } else {
      low = Math.min(low, far)
      if (far > low + 0.6) [away, high, bends] = [true, far, bends + 1]
    }
  }
  expect(bends).toBeGreaterThanOrEqual(4)

  const levels = places.map((p) => height(p.x, p.z))
  expect(levels[0]).toBeLessThan(11) // low on the hill still
  expect(levels.at(-1)).toBeGreaterThan(16.2) // the top of the hill, 8.4 units up
  expect(levels.at(-1)).toBeLessThan(16.6)
  for (let i = 1; i < levels.length; i++) {
    expect(levels[i] - levels[i - 1]).toBeGreaterThan(-0.15) // up all the way
    expect(levels[i] - levels[i - 1]).toBeLessThan(0.25) // and gently
  }
  for (const p of places) {
    expect(Math.abs(height(p.x - 0.5 * p.south, p.z + 0.5 * p.east) - height(p.x + 0.5 * p.south, p.z - 0.5 * p.east))).toBeLessThan(0.5)
    expect(desa.spec.road!(p.x, p.z)).toBe(true)
    expect(desa.spec.trees!.filter((t) => p.x > t.x && p.x < t.x + t.w && p.z > t.z && p.z < t.z + t.d)).toEqual([])
  }
  // its first steps are only slope, with neither stones nor rail, climbed from the road as they are
  const foot = { x: 54, z: 132.5 }
  const climbed = [foot]
  const been = new Set([`${foot.x},${foot.z}`])
  for (const at of climbed) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const to = { x: at.x + dx / 2, z: at.z + dz / 2 }
      if (to.x < 20 || to.x > 62 || to.z < 95 || to.z > 148 || been.has(`${to.x},${to.z}`) || !desa.canWalk(at, to)) continue
      been.add(`${to.x},${to.z}`)
      climbed.push(to)
    }
  }
  expect(Math.min(...climbed.map((p) => Math.hypot(p.x + 0.5 - places[0].x, p.z + 0.5 - places[0].z)))).toBeLessThan(0.8)
  const early = (x: number, z: number) => (x >= 50 && x < 60 && z >= 130 && z < 140) || (x >= 30 && x < 40 && z >= 130 && z < 140) || (x >= 40 && x < 50 && z >= 140 && z < 150) // J16, H16 and I17
  expect(trail.points.filter(([x, z]) => early(x, z))).toEqual([])
  expect(desa.objects.flatMap((o) => (o.kind === 'fence' && o.model?.startsWith('fence_wood') ? (o.slabs ?? []) : [])).filter(({ from }) => early(from[0], from[2]) && desa.spec.height!(from[0], from[2]) * 0.5 > 8.6)).toEqual([])

  // a rail stands along its outer side, but for its two ends, and none along its inner side
  const rails = desa.objects.flatMap((o) => (o.kind === 'fence' ? (o.slabs ?? []) : [])).map(({ from, to }) => [(from[0] + to[0]) / 2, (from[2] + to[2]) / 2])
  const along = places.slice(4, Math.floor(places.length * 0.85))
  const railed = (side: number) => along.filter((p) => rails.some(([x, z]) => {
    const across = ((x - p.x) * -p.south + (z - p.z) * p.east) * side // to the left of the way up is outwards
    return Math.abs((x - p.x) * p.east + (z - p.z) * p.south) < 1.5 && across > 0.5 && across < 1.4
  })).length / along.length
  expect(railed(-1)).toBeGreaterThan(0.8)
  expect(railed(1)).toBeLessThan(0.1)

  // and he walks it between them, half a tile at a time, from its foot to the top
  const near = (x: number, z: number) => places.some((p) => Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < 1.2)
  const half = (v: number) => Math.round((v - 0.5) * 2) / 2
  const seen = new Set<string>()
  const piece = [{ x: half(places[0].x), z: half(places[0].z) }]
  seen.add(`${piece[0].x},${piece[0].z}`)
  for (const at of piece) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const to = { x: at.x + dx / 2, z: at.z + dz / 2 }
      if (seen.has(`${to.x},${to.z}`) || !near(to.x, to.z) || !desa.canWalk(at, to)) continue
      seen.add(`${to.x},${to.z}`)
      piece.push(to)
    }
  }
  const top = places.at(-1)!
  expect(Math.min(...piece.map((p) => Math.hypot(p.x + 0.5 - top.x, p.z + 0.5 - top.z)))).toBeLessThan(0.8)
})

test('the west hill fills its garden and no more, steep on one side and gentle on another', async () => {
  const height = (x: number, z: number) => desa.spec.height!(x, z) * 0.5 // units, from levels
  /** The green the roads and houses close in round the hill: the ring of the garden that holds its label. */
  const { map, own } = readSvg(await readFile('public/maps/desa/map.svg', 'utf8'))
  const holds = (ring: [number, number][], x: number, z: number) => ring.reduce((found, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !found : found
  }, false)
  const garden = map.zones.get(KINDS.length + own.findIndex((z) => z.name === 'garden'))! as [number, number][][]
  const size = (ring: [number, number][]) => Math.abs(ring.reduce((s, [ax, az], i) => s + ax * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * az, 0) / 2)
  // in the map's tiles, then in the game's: its west edge lies twenty tiles further out
  const label = [67 + map.frame.margin, 119 + map.frame.margin]
  const ring = garden.filter((r) => holds(r, label[0], label[1])).sort((p, q) => size(p) - size(q))[0]
  const block = ring.map(([x, z]) => [x - map.frame.margin - 20, z - map.frame.margin])
  expect(size(ring)).toBeGreaterThan(1300) // with what houses 23, 24 and 30 gave up
  // the gate of house 23 looks away from the hill
  const gate = pointsOfPath(map.guides!.find((g) => g.id === 'fence-23')!.d, map.frame.margin)[0].points
  const middle = [(gate[0][0] + gate.at(-1)![0]) / 2, (gate[0][1] + gate.at(-1)![1]) / 2]
  expect(Math.min(...ring.map(([x, z]) => Math.hypot(x - middle[0], z - middle[1])))).toBeGreaterThan(5)
  const inside = (x: number, z: number) => block.reduce((found, [ax, az], i) => {
    const [bx, bz] = block[(i + 1) % block.length]
    return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !found : found
  }, false)
  const slopes: number[] = []
  let [within, raised] = [0, 0]
  for (let x = 0.25; x < 65; x += 0.5) for (let z = 88.25; z < 162; z += 0.5) {
    if (!inside(x, z)) continue
    within++
    if (height(x, z) > 8.5) raised++ // the ground round it stands up to 8.3
    const slope = Math.hypot(height(x + 0.25, z) - height(x - 0.25, z), height(x, z + 0.25) - height(x, z - 0.25)) / 0.5
    if (slope > 0.15) slopes.push(slope)
  }
  // nor a stone of its path
  const edge = (x: number, z: number) => Math.min(...block.map(([ax, az], i) => {
    const [bx, bz] = block[(i + 1) % block.length]
    const u = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)))
    return Math.hypot(x - ax - u * (bx - ax), z - az - u * (bz - az))
  }))
  expect(desa.spec.trails![0].points.filter(([x, z]) => !inside(x, z) || edge(x, z) < 0.55)).toEqual([])
  // not a step of it past the garden: every line of the hill is drawn within it
  const svg = await readFile('public/maps/desa/map.svg', 'utf8')
  const drawn = [...svg.matchAll(/<path data-bevel="hill"[^>]*? d="([^"]*)"/g)].flatMap((m) => [...m[1].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((p) => [Number(p[1]) - 20, Number(p[2])]))
  expect(drawn.length).toBeGreaterThan(100)
  expect(drawn.filter(([x, z]) => !inside(x, z))).toEqual([])
  expect(raised / within).toBeGreaterThan(0.65) // its foot drawn well in on the south west
  slopes.sort((a, b) => a - b)
  expect(slopes[Math.floor(slopes.length * 0.9)] / slopes[Math.floor(slopes.length * 0.1)]).toBeGreaterThan(2.5)
})

test('house ground is grass beside its fences, soil within, and soil at its gates', async () => {
  const { map, own } = readSvg(await readFile('public/maps/desa/map.svg', 'utf8'))
  type Point = [number, number]
  const ring = (name: string) => (map.zones.get(KINDS.length + own.findIndex((z) => z.name === name)) ?? []) as Point[][]
  const [soil, grass] = [ring('soil@residential'), ring('grass@residential')]
  const within = (rings: Point[][], [x, z]: Point) => rings.reduce((found, r) => r.reduce((found, [ax, az], i) => {
    const [bx, bz] = r[(i + 1) % r.length]
    return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !found : found
  }, found), false)
  const config = JSON.parse(await readFile('public/maps/desa/config.json', 'utf8'))
  const wood = new Set(config.Objects.map((o: { pathRefOnMap?: string }) => o.pathRefOnMap ?? '').filter((id: string) => /^fence-\d+$/.test(id))) // the houses', not the hill's rails
  /** Cells that are to have no grass, by their names on the map, as x and z of their north west corners in its tiles. */
  const bare = ['E6', 'F5', 'G5', 'M5', 'N5'].map((name) => [(name.charCodeAt(0) - 65) * 10, (Number(name.slice(1)) - 1) * 10])
  const cleared = ([x, z]: Point, by = 0) => bare.some(([left, top]) => x > left + by && x < left + 10 - by && z > top + by && z < top + 10 - by)
  expect(grass.flat().filter((p) => cleared(p, 0.1))).toEqual([])
  const fences = map.guides!.filter((g) => wood.has(g.id)).flatMap((g) => pointsOfPath(g.d, map.frame.margin).map((s) => s.points as Point[]))
  expect(fences.length).toBeGreaterThanOrEqual(54) // one round each house, but for its gate
  const toFence = ([x, z]: Point, but?: Point[]) => fences.reduce((least, line) => (line === but ? least : line.slice(1).reduce((least, [bx, bz], i) => {
    const [ax, az] = line[i]
    const u = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1)))
    return Math.min(least, Math.hypot(x - ax - u * (bx - ax), z - az - u * (bz - az)))
  }, least)), Infinity)
  expect(Math.max(...grass.flat().map((p) => toFence(p)))).toBeLessThan(3.2) // none far from a fence
  // beside the middle of a fence, on the side of its house, there is lawn
  const beside = fences.flatMap((line) => {
    const i = Math.floor((line.length - 1) / 2)
    const [[ax, az], [bx, bz]] = [line[i], line[i + 1]]
    const long = Math.hypot(bx - ax, bz - az)
    return [1, -1].map((side): Point => [(ax + bx) / 2 - ((bz - az) / long) * 0.4 * side, (az + bz) / 2 + ((bx - ax) / long) * 0.4 * side]).filter((p) => within([...soil, ...grass], p) && !cleared(p, -0.5))
  })
  expect(beside.filter((p) => within(grass, p)).length / beside.length).toBeGreaterThan(0.9)
  // and just past the end of one, in its gate, none
  const gates = fences.flatMap((line) => [[line[0], line[1]], [line.at(-1)!, line.at(-2)!]].flatMap(([end, before]): Point[] => {
    const long = Math.hypot(end[0] - before[0], end[1] - before[1]) || 1
    const past: Point = [end[0] + ((end[0] - before[0]) / long) * 0.5, end[1] + ((end[1] - before[1]) / long) * 0.5]
    return within([...soil, ...grass], past) && toFence(past, line) > 3 ? [past] : []
  }))
  expect(gates.length).toBeGreaterThan(20)
  expect(gates.filter((p) => within(grass, p))).toEqual([])
  // and the game knows the two for house ground, and a marker round them that it does not draw
  const zoned = (name: string) => desa.spec.faces!.filter((f) => f.zones?.includes(name))
  expect(new Set([...zoned('soil@residential'), ...zoned('grass@residential')].map((f) => f.color))).toEqual(new Set(['#5e3b24', '#667a34']))
  expect(ring('residential').length).toBeGreaterThan(50)
  expect(zoned('residential')).toEqual([])
})

test('the west hill and the edge of where one can walk are garden, and forest lies only beyond', () => {
  const zoned = (name: string) => desa.spec.faces!.filter((f) => !f.wall && f.zones?.includes(name))
  const middle = (f: { points: [number, number][] }) => [0, 1].map((k) => f.points.reduce((sum, p) => sum + p[k], 0) / 3)
  expect(zoned('garden').length).toBeGreaterThan(1000)
  expect(zoned('forest').length).toBeGreaterThan(300)
  expect(zoned('grass')).toEqual([]) // grass is only round the houses
  // nowhere that can be walked on is forest
  const walked = zoned('forest').filter((f) => {
    const [x, z] = middle(f)
    return desa.spec.walkable!(x, z)
  })
  expect(walked.length / zoned('forest').length).toBeLessThan(0.02)
  expect(desa.spec.faces!.find((f) => !f.wall && f.zones?.includes('garden') && Math.hypot(middle(f)[0] - 47, middle(f)[1] - 119.5) < 3)).toBeDefined()
})

test('beyond where one can walk the jungle starts right away, with no garden between', () => {
  const zoned = (name: string) => desa.spec.faces!.filter((f) => !f.wall && f.zones?.includes(name))
  const middle = (f: { points: [number, number][] }) => [0, 1].map((k) => f.points.reduce((sum, p) => sum + p[k], 0) / 3)
  // ground he cannot walk on, nor next to where he can
  const beyond = ([x, z]: number[]) => [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([dx, dz]) => !desa.spec.walkable!(x + dx, z + dz))
  /** Faces out there, west of the village, south of it and east of it. */
  const out = (name: string) => {
    const found = zoned(name).map(middle).filter(beyond)
    return [found.filter(([x]) => x < 20).length, found.filter(([x, z]) => x >= 20 && x < 200 && z > 130).length, found.filter(([x]) => x >= 200).length]
  }
  const [jungle, garden] = [out('forest'), out('garden')]
  jungle.forEach((faces, side) => {
    expect(faces).toBeGreaterThan(100)
    expect(garden[side] / (faces + garden[side])).toBeLessThan(0.02)
  })
})

test('the west hill has a wide level top, reaching into cell I14, that he can climb to and walk about', () => {
  const [trail] = desa.spec.trails ?? []
  const height = (x: number, z: number) => desa.spec.height!(x, z) * 0.5 // units, from levels
  const summit = height(...trail.points.at(-1)!)
  // everywhere he can get to from the foot of the path, half a tile at a time
  const half = (v: number) => Math.round((v - 0.5) * 2) / 2
  const reached = [{ x: half(trail.points[0][0]), z: half(trail.points[0][1]) }]
  const been = new Set([`${reached[0].x},${reached[0].z}`])
  for (const at of reached) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const to = { x: at.x + dx / 2, z: at.z + dz / 2 }
      if (to.x < 20 || to.x > 70 || to.z < 95 || to.z > 148 || been.has(`${to.x},${to.z}`) || !desa.canWalk(at, to)) continue
      been.add(`${to.x},${to.z}`)
      reached.push(to)
    }
  }
  const top = reached.filter((p) => height(p.x + 0.5, p.z + 0.5) > summit - 0.25)
  expect(top.length / 4).toBeGreaterThan(40) // tiles
  expect(top.filter((p) => p.x >= 40 && p.x < 50 && p.z >= 110 && p.z < 120).length / 4).toBeGreaterThan(25) // of them in I14
}, 60000)

test('the foot of the west hill in cells H15, H16, I16 and I17 is a smooth slope, without banks', () => {
  const height = (x: number, z: number) => desa.spec.height!(x, z) * 0.5 // units, from levels
  const slopes: number[] = []
  for (const [west, north] of [[30, 120], [30, 130], [40, 130], [40, 140]]) {
    for (let x = west + 0.25; x < west + 10; x += 0.5) for (let z = north + 0.25; z < north + 10; z += 0.5) {
      if (height(x, z) <= 8.35) continue // not on the hill
      slopes.push(Math.hypot(height(x + 0.25, z) - height(x - 0.25, z), height(x, z + 0.25) - height(x, z - 0.25)) / 0.5)
    }
  }
  expect(slopes.length).toBeGreaterThan(300)
  expect(slopes.filter((s) => s > 1).length / slopes.length).toBeLessThan(0.08) // rise over run
  expect(Math.max(...slopes)).toBeLessThan(1.25)
})

test('on its south west side, cells H14, H15, I16 and J16, the west hill is steep but no sheer cliff', () => {
  const height = (x: number, z: number) => desa.spec.height!(x, z) * 0.5 // units, from levels
  const slopes: number[] = []
  // the cells, ten tiles each way, in the game's tiles
  for (const [west, north] of [[30, 110], [30, 120], [40, 130], [50, 130]]) {
    for (let x = west + 0.25; x < west + 10; x += 0.5) for (let z = north + 0.25; z < north + 10; z += 0.5) {
      if (height(x, z) <= 8.35) continue // not on the hill
      slopes.push(Math.hypot(height(x + 0.25, z) - height(x - 0.25, z), height(x, z + 0.25) - height(x, z - 0.25)) / 0.5)
    }
  }
  expect(slopes.length).toBeGreaterThan(300)
  // twice as high as it was, its banks are steeper: its path is what is walked
  expect(slopes.filter((s) => s > 1).length / slopes.length).toBeLessThan(0.35) // rise over run
  expect(Math.max(...slopes)).toBeLessThan(3.2)
})
