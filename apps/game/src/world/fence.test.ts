// @vitest-environment node
import { areaConfigs } from './areas'
import { buildSpec, imagesOf, type AreaInfo } from './build'
import { fenceObjects, fencePieces } from './fence'
import { Region } from './map'
import type { Polygon } from '@padhang/terrain/polygonGround'
import type { MapConfig } from '../render/mapConfig'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'

const flat = () => 0
const length = ({ from, to }: { from: number[]; to: number[] }) => Math.hypot(to[0] - from[0], to[1] - from[1])

test('pieces follow the path from end to end, each 1 to 1.5 times its model long', () => {
  const pieces = fencePieces([[0, 0], [10, 0]], flat)
  expect(pieces[0].from).toEqual([0, 0])
  expect(pieces.at(-1)!.to).toEqual([10, 0])
  pieces.forEach((p, i) => {
    if (i) expect(p.from).toEqual(pieces[i - 1].to)
    expect(length(p) / p.long).toBeGreaterThanOrEqual(1)
    expect(length(p) / p.long).toBeLessThanOrEqual(1.5)
  })
  expect(pieces.some((p) => p.long === 2)).toBe(true) // straight and even ground takes the long ones
})

test('a corner of the path stays a corner of the fence', () => {
  const pieces = fencePieces([[0, 0], [5, 0], [5, 5]], flat)
  expect(pieces.some((p) => p.to[0] === 5 && p.to[1] === 0)).toBe(true)
})

test('a path drawn with many close points is not cut into tiny pieces', () => {
  const curve = Array.from({ length: 41 }, (_, i): [number, number] => {
    const a = (i / 40) * (Math.PI / 2)
    return [10 * Math.cos(a), 10 * Math.sin(a)]
  })
  for (const p of fencePieces(curve, flat)) expect(length(p) / p.long).toBeGreaterThan(0.9)
})

test('ground that bends takes short pieces, which follow it', () => {
  const bumpy = (x: number) => Math.sin(x * 1.5)
  expect(fencePieces([[0, 0], [10, 0]], bumpy).every((p) => p.long === 1)).toBe(true)
})

test('a piece on a slope is turned along the path, scaled to it and sheared, with its posts upright', () => {
  const height = (_: number, z: number) => z // one level up for every unit south
  const [first] = fenceObjects([[3, 2], [3, 3.2]], ['fence_wood_1', 'fence_wood_2'], height)
  expect(first.model).toBe('fence_wood_1')
  const [[a, b, c], [d, e, f], [g, h, i]] = first.transform!
  // one unit along the model goes 1.2 south and climbs as much, in units
  expect(a).toBe(0)
  expect(d).toBeCloseTo(1.2 * LEVEL_HEIGHT)
  expect(g).toBeCloseTo(1.2)
  expect([b, e, h]).toEqual([0, 1, 0])
  expect([c, f, i]).toEqual([-1, 0, 0])
  expect(first.at).toEqual({ x: 3, z: 2.6 })
  expect(first.level).toBeCloseTo(2.6)
})

test('the last point of a path gets an end post, and each kind its own models', () => {
  const objects = fenceObjects([[0, 0], [3, 0]], ['fence_bamboo_1', 'fence_bamboo_2'], flat)
  const post = objects.at(-1)!
  expect(post.model).toBe('fence_bamboo_0')
  expect(post.at).toEqual({ x: 3, z: 0 })
  expect(objects.every((o) => o.model!.startsWith('fence_bamboo_') && o.kind === 'fence')).toBe(true)
  expect(new Set(objects.map((o) => o.id)).size).toBe(objects.length)
})

const info: AreaInfo = {
  id: 'desa', name: 'Desa', bounds: { x: 0, z: 0, w: 20, d: 20 }, margin: 0, start: { x: 5, z: 2 },
  paleBetween: [0, 1], colors: { base: 0, alt: 0, high: 0 }, light: { sky: 0, sun: 1, ambient: 1 }, exits: [],
}
const fenced: MapConfig = {
  name: 'desa', polygon: { path: 'map.svg', type: 'svg' },
  Objects: [{ types: 'follow-path', source: { path: 'models/fences.glb', type: 'glb', nodes: ['fence_grass_1', 'fence_grass_2'] }, path: [[2.5, 2.5], [12.5, 12.5]] }],
}

test('a follow-path config puts fences in the area, and nobody walks through them', () => {
  expect(imagesOf(fenced)).toEqual([])
  const land: Polygon = {
    vertices: [[0, 0], [20, 0], [20, 20], [0, 20]], triangles: [[0, 3, 2], [0, 2, 1]], walkable: [true, true], zones: [1, 1], heights: [0, 0, 0, 0],
  }
  const region = new Region(buildSpec(info, fenced, new Map(), areaConfigs({}).footprints, land))
  expect(region.objects.filter((o) => o.kind === 'fence').length).toBeGreaterThan(5)
  // on the fence, and diagonally between two of its tiles
  expect(region.standingLevel({ x: 7, z: 7 })).toBeNull()
  expect(region.canStep({ x: 7, z: 6 }, { x: 6, z: 7 })).toBe(false)
  expect(region.standingLevel({ x: 9, z: 6 })).toBe(0)
})

test('round a tight corner the pieces are short enough to follow it', () => {
  const arc = Array.from({ length: 9 }, (_, i): [number, number] => {
    const a = (i / 8) * (Math.PI / 2)
    return [4 + 1.5 * Math.sin(a), 1.5 - 1.5 * Math.cos(a)]
  })
  const pieces = fencePieces([[0, 0], ...arc, [5.5, 6]], flat)
  // the middle of every piece is close to the path: within the corner, to the arc itself
  for (const { from, to } of pieces) {
    const [x, z] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
    if (x > 4 && z < 1.5) expect(Math.abs(Math.hypot(x - 4, z - 1.5) - 1.5)).toBeLessThan(0.1)
  }
  for (const p of pieces) expect(length(p) / p.long).toBeGreaterThan(0.6)
})

const referring = (pathRefOnMap: string): MapConfig => ({
  name: 'desa', polygon: { path: 'map.svg', type: 'svg' },
  Objects: [{ types: 'follow-path', source: { path: 'models/fences.glb', type: 'glb', nodes: ['fence_grass_1', 'fence_grass_2'] }, pathRefOnMap }],
})
/** Flat ground of 20 by 20 with one guide line drawn on it. */
const guided: Polygon = {
  vertices: [[0, 0], [20, 0], [20, 20], [0, 20]], triangles: [[0, 3, 2], [0, 2, 1]], walkable: [true, true], zones: [1, 1], heights: [0, 0, 0, 0],
  guides: { hedge: [[[2.5, 2.5], [12.5, 12.5]]] },
}

test('a fence may follow a line drawn on the map, and is as one given its places', () => {
  const footprints = areaConfigs({}).footprints
  const fences = (config: MapConfig) => buildSpec(info, config, new Map(), footprints, guided).objects.filter((o) => o.kind === 'fence')
  expect(fences(referring('hedge'))).toEqual(fences(fenced))
  expect(() => fences(referring('no-such-line'))).toThrow('no-such-line')
})

test('a guide line is where it is drawn, whatever the land starts at', () => {
  const moved = { ...info, bounds: { x: -20, z: 7, w: 20, d: 20 } }
  const region = buildSpec(moved, referring('hedge'), new Map(), areaConfigs({}).footprints, guided)
  const first = region.objects.find((o) => o.kind === 'fence')!
  expect(first.at!.x).toBeLessThan(-14)
  expect(first.at!.z).toBeGreaterThan(9)
})

/** Flat ground of 20 by 20 with one fence on it. */
const withFence = (path: [number, number][], kind = 'wood') => {
  const config: MapConfig = { name: 'desa', polygon: { path: 'map.svg', type: 'svg' }, Objects: [{ types: 'follow-path', source: { path: 'models/fences.glb', type: 'glb', nodes: [`fence_${kind}_1`, `fence_${kind}_2`] }, path }] }
  const land: Polygon = { vertices: [[0, 0], [20, 0], [20, 20], [0, 20]], triangles: [[0, 3, 2], [0, 2, 1]], walkable: [true, true], zones: [1, 1], heights: [0, 0, 0, 0] }
  return new Region(buildSpec(info, config, new Map(), areaConfigs({}).footprints, land))
}

test('a fence is thin: one stands right beside it, and still cannot step across', () => {
  const region = withFence([[2, 5], [12, 5]]) // along the line between two rows of tiles
  expect(region.standingLevel({ x: 7, z: 4 })).toBe(0)
  expect(region.standingLevel({ x: 7, z: 5 })).toBe(0)
  expect(region.canStep({ x: 7, z: 4 }, { x: 7, z: 5 })).toBe(false)
  expect(region.canStep({ x: 7, z: 5 }, { x: 7, z: 4 })).toBe(false)
  expect(region.canStep({ x: 6, z: 4 }, { x: 7, z: 5 })).toBe(false) // nor aslant
  expect(region.canStep({ x: 7, z: 4 }, { x: 8, z: 4 })).toBe(true) // along it
  expect(region.canStep({ x: 1, z: 4 }, { x: 1, z: 5 })).toBe(true) // past its end
})

test('only a tile whose middle is on a fence cannot be stood on, and boulders take more room than rails', () => {
  expect(withFence([[2, 5.5], [12, 5.5]]).standingLevel({ x: 7, z: 5 })).toBeNull()
  expect(withFence([[2, 5.5], [12, 5.5]]).standingLevel({ x: 7, z: 4 })).toBe(0)
  expect(withFence([[2, 5.1], [12, 5.1]]).standingLevel({ x: 7, z: 5 })).toBe(0) // 0.4 away
  expect(withFence([[2, 5.1], [12, 5.1]], 'stones').standingLevel({ x: 7, z: 5 })).toBeNull()
})

test('what a fence blocks is told to a quarter of a tile', () => {
  const boxes = withFence([[2, 3], [9, 8]]).objects.filter((o) => o.kind === 'fence').flatMap((o) => o.solid!)
  expect(boxes.length).toBeGreaterThan(20)
  for (const { x, z, w, d } of boxes) {
    expect([w, d]).toEqual([0.25, 0.25])
    expect([(x * 4) % 1, (z * 4) % 1]).toEqual([0, 0])
  }
})
