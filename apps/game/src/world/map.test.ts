import { readFile } from 'node:fs/promises'
import { visibleArea, type Tile } from '@padhang/terrain/grid'
import { scatterDetail } from '@padhang/terrain/scatter'
import { deckProfile, type MapObject, type RegionId } from './layout'
import { Region } from './map'
import { polygonFromSvg } from '@padhang/terrain/loadSvg'
import { AREAS, SPECS, loadMaps, regionOf } from './regions'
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
  expect(walk(yard, open, -1, -1)).toMatchObject({ to: { x: 6, z: 6 }, facing: 'NW' })
  expect(walk(yard, open, 0, -1)).toMatchObject({ to: { x: 7, z: 6 }, facing: 'N' })
  expect(walk(yard, { x: 4, z: 5 }, -1, -1)).toMatchObject({ to: { x: 4, z: 4 }, facing: 'N' })
  expect(walk(yard, { x: 4, z: 6 }, -1, -1)).toMatchObject({ to: { x: 3, z: 6 }, facing: 'W' })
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
  expect(kinds.filter((k) => !['tuft', 'pebble', 'cobble', 'boulder', 'leaf'].includes(k))).toEqual([])
  expect(kinds).toContain('tuft')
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
