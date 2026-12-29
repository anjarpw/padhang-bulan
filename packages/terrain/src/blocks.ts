/**
 * The finished terrain, for the game to load a piece at a time: square blocks of smooth, coloured polygons.
 * They are made from the paint and the heights, not from the editor's triangles. Outlines are cut where the
 * blurred paint changes, so they come out smooth, and the road is set off from the rest by a kerb.
 */
import { PIXELS } from './groundMap'
import { steepnessAt, type Heights } from './heights'
import type { Mask } from './pathMask'
import { mix } from './terrain'
import { blurred } from './vectorize'
import { KIND_COLORS, KINDS, palette, SLOPE_SHADES, type Zone } from './zones'

export const BLOCK_TILES = 10
/** The kinds of ground, a map's own among them, and the kerb along the road, which comes last. */
export const blockKinds = (own: readonly Zone[] = []): string[] => [...KINDS, ...own.map((zone) => zone.name), 'kerb']
const AUTO = KINDS.indexOf('auto')
const ROAD = KINDS.indexOf('gravel')
const KERB_COLOR = 0x5b5147
/** How far the heights are blurred, in pixels: enough to lose the steps of the image, not the cliffs. */
const HEIGHT_SIGMA = 1.5

export type BlockOptions = {
  /** How far the paint is blurred, in tiles: the rounder the outlines, the more small things are lost. */
  smooth: number
  /** How wide the kerb is, in tiles. */
  separator: number
}

export type Block = {
  /** Which block, counted from the north-west corner of the map. */
  x: number
  z: number
  /** x, y and z of each vertex: tiles to the east of the map's corner, height in units, tiles to the south. */
  positions: number[]
  /** x, y and z of the direction the ground faces at each vertex, for shading that is the same across blocks. */
  normals: number[]
  /** 0xRRGGBB for each vertex. */
  colors: number[]
  /** Flat or nearly flat, convex, and wound to face up: draw each as a fan from its first vertex. */
  polygons: number[][]
  /** For each polygon, its place in `BlockIndex.kinds`. */
  kinds: number[]
  /** Rows from north to south of the half tiles from west to east; 1 can be walked on. */
  walkable: string[]
}

export type BlockIndex = BlockOptions & {
  version: 1
  /** Tiles to a side of a block. The last column and row may be smaller. */
  size: number
  tiles: [number, number]
  columns: number
  rows: number
  kinds: string[]
}

export type Blocks = { index: BlockIndex; blocks: Block[] }

/**
 * A corner of a polygon being cut out, as numbers that are all mixed alike: the place, height, facing and
 * steepness, then how far inside the road it is, then how much paint of each other kind is around.
 */
type Point = number[]
const [X, Z, Y, NX, NY, NZ, STEEP, INSIDE, OTHERS] = [0, 1, 2, 3, 4, 5, 6, 7, 8]

/** The part of a convex polygon where `inside` is 0 or more, taking it to change evenly along each side. */
function clip(polygon: Point[], inside: (p: Point) => number): Point[] {
  const kept: Point[] = []
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length]
    const [at, to] = [inside(a), inside(b)]
    if (at >= 0) kept.push(a)
    if (at >= 0 !== to >= 0) kept.push(a.map((value, k) => mix(value, b[k], at / (at - to))))
  })
  return kept
}

/** The steepness chart again, but shading from one colour into the next instead of in steps. */
const RAMP: [steepness: number, colour: number[]][] = [
  [0.05, KIND_COLORS[KINDS.indexOf('grass')]],
  ...[0.25, 0.6, 1.4, 2.4].map((s, i): [number, number[]] => [s, [16, 8, 0].map((shift) => (SLOPE_SHADES[i] >> shift) & 255)]),
]
const packed = (colour: number[]) => colour.reduce((all, c) => (all << 8) | Math.round(c), 0)

/** `colours` are those of the kinds of ground; what comes after them is the kerb. */
function colourOf(colours: number[][], kind: number, steepness: number): number {
  if (kind === colours.length) return KERB_COLOR
  if (kind !== AUTO) return packed(colours[kind])
  const after = RAMP.findIndex(([s]) => s > steepness)
  if (after <= 0) return packed(RAMP[after ? RAMP.length - 1 : 0][1])
  const [[from, a], [to, b]] = [RAMP[after - 1], RAMP[after]]
  return packed(a.map((value, i) => mix(value, b[i], (steepness - from) / (to - from))))
}

/**
 * How far each corner is from where `field` passes a half, in tiles and no further than `most`: positive
 * where it is more than a half. `across` is the number of corners in a row.
 */
function distanceInside(field: Float32Array, across: number, most: number): Float32Array {
  const down = field.length / across
  const far = new Float32Array(field.length).fill(most)
  const place = (at: number): [number, number] => [(at % across) / PIXELS, Math.floor(at / across) / PIXELS]
  for (let j = 0; j < down - 1; j++) {
    for (let i = 0; i < across - 1; i++) {
      const a = j * across + i
      const [b, c, d] = [a + 1, a + across + 1, a + across]
      for (const triangle of [[a, d, c], [a, c, b]]) {
        // the outline crosses two sides of a triangle, or none
        const ends = triangle.flatMap((from, k) => {
          const to = triangle[(k + 1) % 3]
          if (field[from] >= 0.5 === field[to] >= 0.5) return []
          const t = (field[from] - 0.5) / (field[from] - field[to])
          const [p, q] = [place(from), place(to)]
          return [[mix(p[0], q[0], t), mix(p[1], q[1], t)]]
        })
        if (ends.length < 2) continue
        const [[px, pz], [qx, qz]] = ends
        const [dx, dz] = [qx - px, qz - pz]
        const long = dx * dx + dz * dz || 1
        for (let y = Math.max(0, Math.ceil((Math.min(pz, qz) - most) * PIXELS)); y < down && y <= (Math.max(pz, qz) + most) * PIXELS; y++) {
          for (let x = Math.max(0, Math.ceil((Math.min(px, qx) - most) * PIXELS)); x < across && x <= (Math.max(px, qx) + most) * PIXELS; x++) {
            const t = Math.min(1, Math.max(0, ((x / PIXELS - px) * dx + (y / PIXELS - pz) * dz) / long))
            const at = y * across + x
            far[at] = Math.min(far[at], Math.hypot(x / PIXELS - px - t * dx, y / PIXELS - pz - t * dz))
          }
        }
      }
    }
  }
  return far.map((distance, at) => (field[at] >= 0.5 ? distance : -distance))
}

export function makeBlocks(mask: Mask, zones: Mask, heights: Heights, { smooth, separator }: BlockOptions, own: readonly Zone[] = []): Blocks {
  const colours = palette(own)
  const kerb = colours.length
  const { width, height } = mask // in half tiles
  const across = width + 1 // corners

  // the heights are at the corners of the cells already; the paint is in the cells, so average it to them
  const ground: Heights = { ...heights, units: blurred({ width: across, height: height + 1, pixels: heights.units }, HEIGHT_SIGMA) }
  const sigma = Math.max(0.5, smooth * PIXELS)
  const around = (kind: number) => {
    const soft = blurred({ width, height, pixels: zones.pixels.map((k) => Number(k === kind)) }, sigma)
    const cell = (i: number, j: number) => soft[Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))]
    return Float32Array.from(ground.units, (_, at) => {
      const [i, j] = [at % across, Math.floor(at / across)]
      return (cell(i - 1, j - 1) + cell(i, j - 1) + cell(i - 1, j) + cell(i, j)) / 4
    })
  }
  const present = [...new Set(zones.pixels)].sort()
  const half = separator / 2
  const inside = present.includes(ROAD) ? distanceInside(around(ROAD), across, half + 1) : null
  const others = present.filter((kind) => kind !== ROAD).map((kind) => ({ kind, field: around(kind) }))

  const corner = (i: number, j: number): Point => {
    const at = j * across + i
    const [x, z] = [i / PIXELS, j / PIXELS]
    const rise = (before: number, after: number, pixels: number) => (ground.units[after] - ground.units[before]) / (pixels / PIXELS)
    const [west, east] = [Math.max(0, i - 1), Math.min(width, i + 1)]
    const [north, south] = [Math.max(0, j - 1), Math.min(height, j + 1)]
    const [dx, dz] = [rise(j * across + west, j * across + east, east - west), rise(north * across + i, south * across + i, south - north)]
    const long = Math.hypot(dx, 1, dz)
    return [x, z, ground.units[at], -dx / long, 1 / long, -dz / long, steepnessAt(ground, x, z), inside?.[at] ?? 0, ...others.map((o) => o.field[at])]
  }

  /** Cuts a triangle into one piece for each kind of ground on it. */
  const pieces = (triangle: Point[]): [kind: number, polygon: Point[]][] => {
    const found: [number, Point[]][] = []
    let rest = triangle
    if (inside) {
      found.push([ROAD, clip(triangle, (p) => p[INSIDE] - half)])
      found.push([kerb, clip(clip(triangle, (p) => half - p[INSIDE]), (p) => p[INSIDE] + half)])
      rest = clip(triangle, (p) => -half - p[INSIDE])
    }
    others.forEach(({ kind }, mine) => {
      let polygon = rest
      // where two are equal, the one listed first has it
      for (let theirs = 0; theirs < others.length && polygon.length; theirs++) {
        if (theirs !== mine) polygon = clip(polygon, (p) => p[OTHERS + mine] - p[OTHERS + theirs] - (theirs < mine ? 1e-9 : 0))
      }
      found.push([kind, polygon])
    })
    return found.filter(([, polygon]) => polygon.length >= 3)
  }

  const size = BLOCK_TILES * PIXELS
  const [columns, rows] = [Math.ceil(width / size), Math.ceil(height / size)]
  const round = (n: number) => Math.round(n * 100) / 100

  const block = (bx: number, bz: number): Block => {
    const made: Block = { x: bx, z: bz, positions: [], normals: [], colors: [], polygons: [], kinds: [], walkable: [] }
    const known = new Map<string, number>()
    const vertex = (p: Point, kind: number) => {
      const color = colourOf(colours, kind, p[STEEP])
      const key = `${round(p[X])},${round(p[Z])},${color}`
      let v = known.get(key)
      if (v === undefined) {
        v = made.colors.push(color) - 1
        made.positions.push(round(p[X]), round(p[Y]), round(p[Z]))
        made.normals.push(round(p[NX]), round(p[NY]), round(p[NZ]))
        known.set(key, v)
      }
      return v
    }
    const add = (kind: number, polygon: Point[]) => {
      const corners = polygon.map((p) => vertex(p, kind)).filter((v, i, all) => v !== all[(i + 1) % all.length])
      // a sliver that rounding has flattened is left out
      const twice = corners.reduce((sum, v, i) => {
        const w = corners[(i + 1) % corners.length]
        return sum + made.positions[w * 3] * made.positions[v * 3 + 2] - made.positions[v * 3] * made.positions[w * 3 + 2]
      }, 0)
      if (corners.length < 3 || twice <= 0) return
      made.polygons.push(corners)
      made.kinds.push(kind)
    }

    const [right, bottom] = [Math.min(width, (bx + 1) * size), Math.min(height, (bz + 1) * size)]
    for (let j = bz * size; j < bottom; j++) {
      for (let i = bx * size; i < right; i++) {
        const [a, b, c, d] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)]
        const halves = [[a, d, c], [a, c, b]].map((triangle) => ({ triangle, parts: pieces(triangle) }))
        const whole = halves.map(({ triangle, parts }) =>
          parts.length === 1 && parts[0][1].length === 3 && parts[0][1].every((p) => triangle.includes(p)) ? parts[0][0] : -1,
        )
        // a cell of one kind is one polygon
        if (whole[0] >= 0 && whole[0] === whole[1]) add(whole[0], [a, d, c, b])
        else for (const { parts } of halves) for (const [kind, polygon] of parts) add(kind, polygon)
      }
    }
    for (let j = bz * size; j < bottom; j++) made.walkable.push(mask.pixels.slice(j * width + bx * size, j * width + right).join(''))
    return made
  }

  return {
    index: { version: 1, size: BLOCK_TILES, tiles: [width / PIXELS, height / PIXELS], columns, rows, kinds: blockKinds(own), smooth, separator },
    blocks: Array.from({ length: columns * rows }, (_, i) => block(i % columns, Math.floor(i / columns))),
  }
}
