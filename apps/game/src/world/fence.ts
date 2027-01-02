/** Fences along a path: where their pieces meet, and how each is turned, stretched and sheared to fit. */
import type { Rect } from '@padhang/terrain/grid'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import type { MapObject } from './layout'

type Point = [number, number]
type Height = (x: number, z: number) => number
export type Piece = { from: Point; to: Point; long: 1 | 2 }

/** Degrees: a sharper turn than this is a corner, which the fence keeps. */
const CORNER = 30
/** A piece is stretched along the path to at most this many times its length. */
const LONGEST = 1.5
/** Degrees of turning that call for as much fence as a unit of length. */
const BEND = 45
/** Levels: ground this close to straight under it takes a piece 2 units long. */
const EVEN = 0.1
/** Tiles: how finely what a fence blocks is told. */
const FINE = 0.25
/** How wide the slab is that stands in the way of each unit of rails. */
const RAILS = 0.2

/** Tiles to either side of its path that boulders take too, being broader than rails. */
const BROAD = 0.2

const between = ([ax, az]: Point, [bx, bz]: Point) => Math.hypot(bx - ax, bz - az)
const mix = ([ax, az]: Point, [bx, bz]: Point, t: number): Point => [ax + (bx - ax) * t, az + (bz - az) * t]

/** The degrees the way turns at b, coming from a and going on to c. */
function turnAt(a: Point, b: Point, c: Point) {
  const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])
  return Math.abs((Math.atan2(Math.sin(turn), Math.cos(turn)) * 180) / Math.PI)
}

/** The path cut at its corners. */
function runs(path: Point[]): Point[][] {
  const points = path.filter((p, i) => i === 0 || between(p, path[i - 1]) > 1e-6)
  if (points.length < 2) return []
  const found = [[points[0]]]
  for (let i = 1; i < points.length; i++) {
    found.at(-1)!.push(points[i])
    if (i + 1 < points.length && turnAt(points[i - 1], points[i], points[i + 1]) > CORNER) found.push([points[i]])
  }
  return found
}

/**
 * Points along a run, near enough for a piece to reach from one to the next. Where the run bends they are closer, as
 * each `BEND` degrees of turning counts like a unit of length.
 */
function spaced(run: Point[]): Point[] {
  const turns = run.map((p, i) => (i && i + 1 < run.length ? turnAt(run[i - 1], p, run[i + 1]) : 0))
  const lengths = run.slice(1).map((p, i) => between(run[i], p) + (turns[i] + turns[i + 1]) / 2 / BEND)
  const total = lengths.reduce((sum, l) => sum + l, 0)
  const count = Math.max(1, Math.ceil(total / LONGEST - 1e-9))
  const found = [run[0]]
  let [leg, before] = [0, 0]
  for (let i = 1; i < count; i++) {
    const along = (total * i) / count
    while (before + lengths[leg] < along) before += lengths[leg++]
    found.push(mix(run[leg], run[leg + 1], (along - before) / lengths[leg]))
  }
  return [...found, run.at(-1)!]
}

/** Whether the ground from a to b rises or falls evenly. */
function even(a: Point, b: Point, height: Height) {
  const [from, to] = [height(...a), height(...b)]
  const steps = Math.ceil(between(a, b) * 4)
  return Array.from({ length: steps - 1 }, (_, i) => (i + 1) / steps).every((t) => Math.abs(height(...mix(a, b, t)) - from - (to - from) * t) < EVEN)
}

/** The pieces along a path. Where it runs straight over even ground, two go in one that is 2 units long. */
export function fencePieces(path: Point[], height: Height, longPieces = true): Piece[] {
  return runs(path).flatMap((run) => {
    const points = spaced(run)
    const pieces: Piece[] = []
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b, c] = [points[i], points[i + 1], points[i + 2]]
      const long = longPieces && c !== undefined && turnAt(a, b, c) < 3 && between(a, c) >= 2 && between(a, c) <= 2 * LONGEST && even(a, c, height)
      pieces.push({ from: a, to: long ? c : b, long: long ? 2 : 1 })
      if (long) i++
    }
    return pieces
  })
}

/** The small squares a straight stretch passes through, `half` a tile to either side, and the rectangle around them. */
function boxesUnder(from: Point, to: Point, half: number): Rect & { solid: Rect[] } {
  const long = between(from, to)
  const steps = Math.max(1, Math.ceil(long * 16))
  const across = long ? [-(to[1] - from[1]) / long, (to[0] - from[0]) / long] : [0, 0]
  const boxes = new Map((half ? [-half, 0, half] : [0]).flatMap((aside) => Array.from({ length: steps + 1 }, (_, i): [string, Rect] => {
    const [x, z] = mix(from, to, i / steps).map((v, a) => Math.floor((v + across[a] * aside) / FINE) * FINE)
    return [`${x},${z}`, { x, z, w: FINE, d: FINE }]
  })))
  const solid = [...boxes.values()]
  const [x, z] = [Math.min(...solid.map((b) => b.x)), Math.min(...solid.map((b) => b.z))]
  return { x, z, w: Math.max(...solid.map((b) => b.x)) + FINE - x, d: Math.max(...solid.map((b) => b.z)) + FINE - z, solid }
}

/**
 * The fence of a `follow-path` object. `nodes` names the models of one kind, such as fence_wood_1 and fence_wood_2,
 * by their lengths; the kind's fence_wood_0 ends the path.
 */
export function fenceObjects(path: Point[], nodes: string[], height: Height): MapObject[] {
  const kind = nodes[0]?.replace(/_\d+$/, '')
  if (!nodes.includes(`${kind}_1`)) throw new Error(`A fence needs a model 1 unit long, not ${nodes.join(', ') || 'none'}`)
  const pieces = fencePieces(path, height, nodes.includes(`${kind}_2`))
  const half = kind === 'fence_stones' ? BROAD : 0

  /** One model from `from` to `to`, `long` units long as it is made. Its posts stay upright on a slope. */
  const object = (model: string, from: Point, to: Point, [along, climb]: [Point, number], rect: Rect & { solid: Rect[] }): MapObject => {
    const [x, z] = mix(from, to, 0.5)
    const level = (height(...from) + height(...to)) / 2
    const [ux, uz] = [along[0] / Math.hypot(...along), along[1] / Math.hypot(...along)]
    const transform = [[along[0], 0, -uz || 0, x], [climb * LEVEL_HEIGHT, 1, 0, level * LEVEL_HEIGHT], [along[1], 0, ux, z], [0, 0, 0, 1]]
    const end = (p: Point): [number, number, number] => [p[0], height(...p), p[1]]
    const slabs = [{ from: end(from), to: end(to), wide: RAILS + 2 * half }]
    return { ...rect, id: `${model} ${x},${z}`, kind: 'fence', model, height: 1, walkable: false, at: { x, z }, level, transform, slabs }
  }

  const objects = pieces.map(({ from, to, long }) => {
    const along: Point = [(to[0] - from[0]) / long, (to[1] - from[1]) / long]
    return object(`${kind}_${long}`, from, to, [along, (height(...to) - height(...from)) / long], boxesUnder(from, to, half))
  })
  const last = pieces.at(-1)
  // a path that comes back to its start already has a post there
  if (last && between(last.to, path[0]) > 1e-6) {
    const [dx, dz] = [last.to[0] - last.from[0], last.to[1] - last.from[1]]
    const length = Math.hypot(dx, dz)
    objects.push(object(`${kind}_0`, last.to, last.to, [[dx / length, dz / length], 0], boxesUnder(last.to, last.to, half)))
  }
  return objects
}
