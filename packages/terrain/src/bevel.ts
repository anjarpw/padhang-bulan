/**
 * Raised ground, as lines in the contour layer of a map. Unlike the other contour lines, those of a bevel give
 * heights over the bare ground, so that a kerb follows a street up a hill. Ground slopes evenly from each line to
 * the next one inside it, and a strict line is an upright step.
 */
import type { Contours } from './contours'
import { heightAt, type Heights } from './heights'
import { simplify } from './paths'
import { box, contains, insideOf, intersect, offset, piecesOf, regionOfPiece, ringArea, subtract, union, type Point, type Region } from './shapes'
import type { Frame } from './size'
import type { VectorMap } from './svgMap'
import { lumps } from './wild'
import { KINDS } from './zones'

/** One line of a bevel: the ground inside it stands at least `height` units over the bare ground. */
export type Bevel = { name: string; height: number; strict: boolean; region: Region }

/** The plots, or any other ground to walk on but the streets: a kerb, and then a gentle slope. */
const YARD = { name: 'yard', kerb: 0.1, rise: 0.5, slope: 0.5, lines: [0.1, 0.35, 0.6] }
/**
 * Forest and rock that are only to look at: a rim as far up as along, and over it random hills and crags, which
 * may climb only `grow` up for each tile further from the paths, so that they don't hide who walks there.
 */
const WILD = { name: 'wild', rim: 1.5, slope: 1, grow: 0.5, lines: [0, 0.3, 0.6, 0.9, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5] }
const SMALLEST = 1 // square tiles: a smaller patch of a wild line, or hole in it, is left out
const YARD_TOP = YARD.kerb + YARD.rise

const landOf = ({ w, d, margin }: Frame): Region => box({ x: 0, z: 0, w: w + 2 * margin, d: d + 2 * margin })

/** The bevels that go with a map's zones, from the outside in. */
export function makeBevels({ frame, zones, explorable }: Pick<VectorMap, 'frame' | 'zones' | 'explorable'>): Bevel[] {
  const land = landOf(frame)
  const all = (test: (kind: number) => boolean) => [...zones].filter(([kind]) => test(kind)).reduce<Region>((sum, [, region]) => union(sum, region), [])
  const [gravel, water, grass, rock] = (['gravel', 'water', 'grass', 'rock'] as const).map((name) => KINDS.indexOf(name))
  const low = all((kind) => kind === gravel || kind === water)
  // grass is a plot wherever it is
  const yard = intersect(union(subtract(explorable, low), all((kind) => kind === grass)), land)
  const wild = intersect(subtract(all((kind) => kind === rock || kind >= KINDS.length), union(explorable, yard)), land)
  const street = subtract(land, union(yard, wild))
  /** What is left of a region away from lower ground. The edge of the land is no lower ground. */
  const inset = (region: Region, from: Region, by: number) => (from.length && by > 0 ? subtract(region, offset(from, by)) : region)
  const tidied = (region: Region) => region.map((ring) => simplify(ring, true, 0.02)).filter((ring) => ring.length > 2)
  const size = { w: frame.w + 2 * frame.margin, d: frame.d + 2 * frame.margin }
  const hills = wild.length ? lumps(size, all((kind) => kind === rock)) : null
  const lumpy = (height: number): Region => {
    const far = Math.min(height, WILD.rim) / WILD.slope + Math.max(0, height - WILD.rim) / WILD.grow
    const reach = inset(inset(wild, street, far), yard, far - YARD_TOP / WILD.slope)
    // the hills are nowhere lower than a plot, so the lines up to that height need no look at them
    const region = hills && height > YARD_TOP ? intersect(reach, hills(height)) : reach
    return tidied(region).filter((ring) => Math.abs(ringArea(ring)) >= SMALLEST)
  }
  return [
    ...YARD.lines.map((height) => ({ name: YARD.name, height, strict: height === YARD.kerb, region: tidied(inset(yard, street, (height - YARD.kerb) / YARD.slope)) })),
    ...WILD.lines.map((height) => ({ name: WILD.name, height, strict: false, region: lumpy(height) })),
  ].filter(({ region }) => region.length)
}

export type Side = [Point, Point]

/** The box around some lines, which are either listed or split between two smaller boxes. */
type Bounds = { west: number; east: number; north: number; south: number; sides?: Side[]; parts?: [Bounds, Bounds] }
const LISTED = 8 // lines that a box holds without being split

function boundsOf(sides: Side[]): Bounds {
  let [west, east, north, south] = [Infinity, -Infinity, Infinity, -Infinity]
  for (const side of sides) {
    for (const [x, z] of side) {
      if (x < west) west = x
      if (x > east) east = x
      if (z < north) north = z
      if (z > south) south = z
    }
  }
  if (sides.length <= LISTED) return { west, east, north, south, sides }
  const k = east - west > south - north ? 0 : 1
  const sorted = [...sides].sort((p, q) => p[0][k] + p[1][k] - q[0][k] - q[1][k])
  const half = sorted.length >> 1
  return { west, east, north, south, parts: [boundsOf(sorted.slice(0, half)), boundsOf(sorted.slice(half))] }
}

/** Finds how far places are from some lines, looking only into the boxes that can hold one nearer than the best. */
export function distanceTo(sides: Side[]): (p: Point) => number {
  const all = sides.length ? boundsOf(sides) : null
  // distances are squared until the end
  return ([x, z]) => {
    let near = Infinity
    const outside = ({ west, east, north, south }: Bounds) => {
      const dx = x < west ? west - x : x > east ? x - east : 0
      const dz = z < north ? north - z : z > south ? z - south : 0
      return dx * dx + dz * dz
    }
    const look = ({ sides, parts }: Bounds) => {
      if (parts) {
        let [first, second] = parts
        let [a, b] = [outside(first), outside(second)]
        if (b < a) [first, second, a, b] = [second, first, b, a]
        if (a < near) look(first)
        if (b < near) look(second)
        return
      }
      for (const [[ax, az], [bx, bz]] of sides!) {
        const [dx, dz] = [bx - ax, bz - az]
        const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
        const [ex, ez] = [x - ax - t * dx, z - az - t * dz]
        near = Math.min(near, ex * ex + ez * ez)
      }
    }
    if (all) look(all)
    return Math.sqrt(near)
  }
}

type Layer = { height: number; strict: boolean; holds: (p: Point) => boolean; sides: Side[]; far: (p: Point) => number; inner: Layer[]; next: (p: Point) => number }

const ON = 0.12 // tiles: the triangles' corners are this near the lines they were made from

const MOST = 40 // tiles: a line further off than this counts as this far

/**
 * How high ground stands over the bare ground at a place, in units. On a line the side counts, so `inside` is a
 * place off the lines, in the same triangle. `climbs` tells whether the ground is on its way up there.
 */
export function raiseFrom(bevels: Bevel[], frame: Frame): { at: (at: Point, inside: Point) => number; climbs: (p: Point) => boolean } {
  const [wide, deep] = [frame.w + 2 * frame.margin, frame.d + 2 * frame.margin]
  const onBorder = ([[ax, az], [bx, bz]]: Side) => (ax === bx && (ax <= 0 || ax >= wide)) || (az === bz && (az <= 0 || az >= deep))
  const names = [...new Set(bevels.map((b) => b.name))]
  const outermost = names.flatMap((name) => {
    let within: Layer[] = []
    // from the inside out, so that each piece can be given the pieces inside it
    for (const { height, strict, region } of bevels.filter((b) => b.name === name).reverse()) {
      const left = new Set(within)
      within = piecesOf(region).map((piece): Layer => {
        const rings = regionOfPiece(piece)
        const sides = rings.flatMap((ring) => ring.map((a, i): Side => [a, ring[(i + 1) % ring.length]])).filter((side) => !onBorder(side))
        const [xs, zs] = [0, 1].map((k) => piece.outer.map((p) => p[k]))
        const [west, east, north, south] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
        const covers = insideOf(rings)
        const holds = ([x, z]: Point) => x >= west && x <= east && z >= north && z <= south && covers(x, z)
        const inner = [...left].filter((layer) => holds((layer as Layer & { some: Point }).some))
        inner.forEach((layer) => left.delete(layer))
        const next = distanceTo(inner.flatMap((layer) => layer.sides))
        return { height, strict, holds, sides, far: distanceTo(sides), inner, next, some: middleOf(piece.outer, rings) } as Layer
      })
    }
    return within
  })
  const layerOf = (p: Point) => {
    let layer = outermost.find((l) => l.holds(p))
    for (let deeper = layer; deeper; deeper = layer!.inner.find((l) => l.holds(p))) layer = deeper
    return layer
  }
  const raise = (at: Point, inside: Point) => {
    const layer = layerOf(inside)
    if (!layer) return 0
    if (!layer.inner.length || layer.inner[0].strict) return layer.height
    // a place in wide open ground can be further from a line than is looked for, and counts as that far
    const up = Math.min(MOST, layer.next(at))
    const top = layer.inner[0].height
    if (up < ON) return top
    const down = Math.min(MOST, layer.far(at))
    if (down < ON) return layer.height
    return layer.height + ((top - layer.height) * down) / (down + up)
  }
  return { at: raise, climbs: (p) => Boolean(layerOf(p)?.inner.length) }
}

/** A place inside a piece, just off the middle of one of its sides. */
function middleOf(outer: Point[], rings: Region): Point {
  for (const by of [0.01, 0.002]) {
    for (let i = 0; i < outer.length; i++) {
      const [[ax, az], [bx, bz]] = [outer[i], outer[(i + 1) % outer.length]]
      const long = Math.hypot(bx - ax, bz - az)
      if (long < 0.05) continue
      for (const way of [by, -by]) {
        const p: Point = [(ax + bx) / 2 - ((bz - az) / long) * way, (az + bz) / 2 + ((bx - ax) / long) * way]
        if (contains(rings, ...p)) return p
      }
    }
  }
  return outer[0]
}

const SMEAR = 0.75 // tiles: a step is lost this near its line in a grid of half tiles

/** The bare ground's height, with the strict contour lines as upright steps. `inside` tells the side, as above. */
export function bareFrom({ lines }: Contours, heights: Heights, step: number): (at: Point, inside: Point) => number {
  const cells = new Map<string, { a: Point; b: Point; height: number; strict: boolean }[]>()
  if (lines.some((line) => line.strict)) {
    for (const { points, closed, height, strict = false } of lines) {
      for (let n = 0; n + (closed ? 0 : 1) < points.length; n++) {
        const [a, b] = [points[n], points[(n + 1) % points.length]]
        for (let x = Math.floor(Math.min(a[0], b[0]) - 1); x <= Math.floor(Math.max(a[0], b[0]) + 1); x++) {
          for (let z = Math.floor(Math.min(a[1], b[1]) - 1); z <= Math.floor(Math.max(a[1], b[1]) + 1); z++) {
            const key = `${x},${z}`
            if (!cells.has(key)) cells.set(key, [])
            cells.get(key)!.push({ a, b, height, strict })
          }
        }
      }
    }
  }
  return (at, inside) => {
    // looked for from just inside the triangle, so that a corner on a line is on one side of it
    const long = Math.hypot(inside[0] - at[0], inside[1] - at[1])
    const by = long ? Math.min(1, 0.05 / long) : 0
    const [x, z] = [at[0] + (inside[0] - at[0]) * by, at[1] + (inside[1] - at[1]) * by]
    let best = { far: SMEAR, off: 0, high: false, height: 0, strict: false }
    for (const { a, b, height, strict } of cells.get(`${Math.floor(x)},${Math.floor(z)}`) ?? []) {
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
      const length = Math.hypot(dx, dz)
      if (!length) continue
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (length * length)))
      const far = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
      const turn = (dx * (z - a[1]) - dz * (x - a[0])) / length
      // at a bend two sides are as near: the one the place is further out from tells
      if (far < best.far - 1e-9 || (far < best.far + 1e-9 && Math.abs(turn) > best.off)) best = { far, off: Math.abs(turn), high: turn < 0, height, strict }
    }
    return best.strict ? best.height + (best.high ? step : -step) / 2 : heightAt(heights, ...at)
  }
}
