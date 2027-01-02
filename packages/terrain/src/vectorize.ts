/**
 * Turns a painted mask and its zoning into rugged triangles that cover the whole area. Their edges follow the
 * painted outline and the edges between kinds of ground, and each one is walkable or not. Lengths are in tiles from the mask's north-west corner.
 */
import type { Rect } from './grid'
import { PIXELS } from './groundMap'
import { clipped, type Mask } from './pathMask'
import { randomFrom } from './random'
import { mix, smoothstep } from './terrain'

export type Mesh = {
  /** x to the east, z to the south. */
  vertices: [number, number][]
  /** Wound so that they face up in the 3D world. */
  triangles: [number, number, number][]
  /** One for each triangle. */
  walkable: boolean[]
  /** The kind of ground of each triangle, 0 where none was given. */
  zones: number[]
  /** Every kind of ground over each triangle, the one that is seen last, where zones may overlap. */
  covers?: number[][]
}
export type VectorizeOptions = {
  /** How long a triangle's side is, in tiles. */
  edge: number
  /** How uneven the triangles and the outline are, from 0 to 1. */
  rugged: number
  /** How far the painting is blurred before that, in tiles. Narrower things than this can vanish. */
  smooth: number
}

type Point = [number, number]

/** Values kept one to a pixel, such as a mask, blurred. `sigma` is in pixels. */
export function blurred({ width, height, pixels }: { width: number; height: number; pixels: ArrayLike<number> }, sigma: number): Float32Array {
  const reach = Math.ceil(3 * sigma)
  const weights = Array.from({ length: 2 * reach + 1 }, (_, i) => Math.exp(-((i - reach) ** 2) / (2 * sigma * sigma)))
  const total = weights.reduce((a, b) => a + b)
  const pass = (from: ArrayLike<number>, alongX: boolean) => {
    const to = new Float32Array(width * height)
    for (let j = 0; j < height; j++) {
      for (let i = 0; i < width; i++) {
        let sum = 0
        for (let k = -reach; k <= reach; k++) {
          const x = alongX ? Math.min(width - 1, Math.max(0, i + k)) : i
          const y = alongX ? j : Math.min(height - 1, Math.max(0, j + k))
          sum += from[y * width + x] * weights[k + reach]
        }
        to[j * width + i] = sum / total
      }
    }
    return to
  }
  return pass(pass(pixels, true), false)
}

/** A number from -1 to 1 for each whole-numbered place, always the same. */
function scatteredAt(i: number, j: number, seed: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed, 1440662683)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 0x80000000 - 1
}

/** The same, joined up smoothly in between. */
function noise(x: number, z: number, seed: number): number {
  const [i, j] = [Math.floor(x), Math.floor(z)]
  const [u, v] = [smoothstep(0, 1, x - i), smoothstep(0, 1, z - j)]
  return mix(mix(scatteredAt(i, j, seed), scatteredAt(i + 1, j, seed), u), mix(scatteredAt(i, j + 1, seed), scatteredAt(i + 1, j + 1, seed), u), v)
}

const WARP = 1.25 // tiles the outline can be pushed aside, at full ruggedness
const BAYS = 3 // tiles from one bulge of the outline to the next
const TEETH = 1.2 // and from one small tooth to the next

/** How far a place is pushed aside to make edges rugged, along one direction for each seed. */
function wander(rugged: number, x: number, z: number, seed: number): number {
  return WARP * rugged * (0.65 * noise(x / BAYS, z / BAYS, seed) + 0.35 * noise(x / TEETH, z / TEETH, seed + 1))
}

/** The zoning with each pixel across the path given the kind of the nearest pixel on `side` of it. */
function spread({ width, pixels }: Mask, zones: Mask, side: number): Uint8Array | null {
  const kinds = zones.pixels.slice()
  const reached = Array.from(pixels, (p) => p === side)
  const queue = reached.flatMap((own, i) => (own ? [i] : []))
  for (const at of queue) {
    const x = at % width
    for (const next of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
      if (next < 0 || next >= pixels.length || reached[next]) continue
      reached[next] = true
      kinds[next] = kinds[at]
      queue.push(next)
    }
  }
  return queue.length ? kinds : null
}

/** Values kept one to a pixel, read at a place in between. */
function between({ width, height }: Mask, values: Float32Array): (x: number, z: number) => number {
  const at = (i: number, j: number) => values[Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))]
  return (x, z) => {
    const [px, pz] = [x * PIXELS - 0.5, z * PIXELS - 0.5]
    const [i, j] = [Math.floor(px), Math.floor(pz)]
    return mix(mix(at(i, j), at(i + 1, j), px - i), mix(at(i, j + 1), at(i + 1, j + 1), px - i), pz - j)
  }
}

/**
 * The kind of ground at a place on one side of the path: the one painted most around it, smoothed and pushed
 * aside just as the path is. Only the paint on the same side counts, so a filled path is filled to its edge.
 */
function kinds(mask: Mask, zones: Mask, smooth: number, rugged: number): (x: number, z: number, walkable: boolean) => number {
  const sigma = Math.max(0.7, smooth * PIXELS)
  const sides = [0, 1].map((side) => {
    const painted = spread(mask, zones, side)
    const present = [...new Set(painted)]
    return present.map((kind) => {
      // with only one kind there is nothing to weigh
      const weight = present.length > 1 ? between(mask, blurred({ ...mask, pixels: painted!.map((k) => Number(k === kind)) }, sigma)) : () => 1
      return { kind, weight }
    })
  })
  return (x, z, walkable) => {
    const [px, pz] = [x + wander(rugged, x, z, 1), z + wander(rugged, x, z, 3)]
    let [best, most] = [0, -1]
    for (const { kind, weight } of sides[Number(walkable)]) {
      const w = weight(px, pz)
      if (w > most) [best, most] = [kind, w]
    }
    return best
  }
}

/**
 * How far the painted shape reaches past a point: positive inside white, negative inside black.
 * The painting is smoothed first, which takes out the wobbles of the brush and the steps of the pixels,
 * and only then pushed about to make it rugged.
 */
function field(mask: Mask, smooth: number, rugged: number): (x: number, z: number) => number {
  const painted = between(mask, blurred(mask, Math.max(0.7, smooth * PIXELS)))
  return (x, z) => painted(x + wander(rugged, x, z, 1), z + wander(rugged, x, z, 3)) - 0.5
}

/** The same place always gets the same numbers. */
function randomAt(a: number, b: number, c: number): () => number {
  const random = randomFrom(((((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0) % 2147483646) + 1)
  random()
  random()
  return random
}

/** `within`, in tiles, is the only place that can be walked on. Left out, it is wherever the mask is white. */
export function vectorize(mask: Mask, { edge, rugged, smooth }: VectorizeOptions, zones?: Mask, within?: Rect | null): Mesh {
  const [wide, deep] = [mask.width / PIXELS, mask.height / PIXELS]
  const [nx, nz] = [Math.max(1, Math.round(wide / edge)), Math.max(1, Math.round(deep / edge))]
  const [sx, sz] = [wide / nx, deep / nz]
  const step = Math.min(sx, sz)
  const smallest = 0.2 * ((sx * sz) / 2) // no move may leave a triangle smaller than this
  const painted = field(mask, smooth, rugged)
  // all four edges count, so that the two sides of the rectangle come out alike
  const inside = ([x, z]: Point) => !within || (x >= within.x && x <= within.x + within.w && z >= within.z && z <= within.z + within.d)
  // cut off at the rectangle's edge only now, so that a road that runs out of it keeps its width
  const value = (x: number, z: number) => (inside([x, z]) ? painted(x, z) : -0.5)

  const vertices: Point[] = []
  /** Moves a point up to `reach` in some direction, but never off the border it is on. */
  const shaken = ([x, z]: Point, reach: number, random: () => number): Point => {
    const [angle, far] = [random() * Math.PI * 2, reach * Math.sqrt(random())]
    return [x > 0 && x < wide ? x + far * Math.cos(angle) : x, z > 0 && z < deep ? z + far * Math.sin(angle) : z]
  }
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) vertices.push(shaken([i === nx ? wide : i * sx, j === nz ? deep : j * sz], 0.3 * rugged * step, randomAt(i, j, 1)))
  }
  const lattice: [number, number, number][] = []
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i
      const [b, c, d] = [a + 1, a + nx + 2, a + nx + 1]
      if (randomAt(i, j, 2)() < 0.5) lattice.push([a, d, c], [a, c, b])
      else lattice.push([a, d, b], [b, d, c])
    }
  }

  const area = (a: Point, b: Point, c: Point) => ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])) / 2
  /** Moves a vertex, unless that would flip or flatten a triangle around it. */
  const move = (v: number, to: Point, around: [number, number, number][]): boolean => {
    const from = vertices[v]
    vertices[v] = to
    if (around.every(([a, b, c]) => area(vertices[a], vertices[b], vertices[c]) >= smallest)) return true
    vertices[v] = from
    return false
  }
  const touching = (triangles: [number, number, number][]) => {
    const around: [number, number, number][][] = vertices.map(() => [])
    for (const t of triangles) for (const v of t) around[v].push(t)
    return around
  }
  const sameBorder = ([ax, az]: Point, [bx, bz]: Point) =>
    (ax !== 0 && ax !== wide && az !== 0 && az !== deep) || (ax === bx && (ax === 0 || ax === wide)) || (az === bz && (az === 0 || az === deep))

  // white outside the rectangle is not path, so the ground painted over it is kept
  const path = clipped(mask, within ? { x: within.x * PIXELS, z: within.z * PIXELS, w: within.w * PIXELS, d: within.d * PIXELS } : null)
  const kindAt = zones && kinds(path, zones, smooth, rugged)
  /** What is at a place, as one number: the kind of ground, and whether it can be walked on. */
  const labelAt = ([x, z]: Point): number => {
    const walkable = value(x, z) > 0
    return (kindAt ? kindAt(x, z, walkable) : 0) * 2 + Number(walkable)
  }
  const along = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  /** How far from `a` towards `b` what is at `a` ends. */
  const crossing = (a: Point, b: Point): number => {
    const start = labelAt(a)
    let [low, high] = [0, 1]
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2
      if (labelAt(along(a, b, mid)) === start) low = mid
      else high = mid
    }
    return (low + high) / 2
  }

  const EDGE = -1 // the label of a vertex that sits where two meet
  const label: number[] = vertices.map(labelAt)

  // a vertex close to a boundary moves onto it, which saves cutting a thin piece off later
  const around = touching(lattice)
  for (let v = 0; v < vertices.length; v++) {
    const near = new Set(around[v].flat())
    let best: { t: number; to: Point } | undefined
    for (const other of near) {
      if (label[other] === EDGE || label[other] === label[v]) continue
      const t = crossing(vertices[v], vertices[other])
      const to = along(vertices[v], vertices[other], t)
      if (t < 0.3 && (!best || t < best.t) && sameBorder(vertices[v], to)) best = { t, to }
    }
    if (best && move(v, best.to, around[v])) label[v] = EDGE
  }

  // the boundaries cut through the triangles that still have corners of more than one label
  const cuts = new Map<string, number>()
  const cut = (a: number, b: number): number => {
    const [p, q] = a < b ? [a, b] : [b, a]
    let v = cuts.get(`${p},${q}`)
    if (v === undefined) {
      const t = Math.min(0.8, Math.max(0.2, crossing(vertices[p], vertices[q])))
      v = vertices.push(along(vertices[p], vertices[q], t)) - 1
      label.push(EDGE)
      cuts.set(`${p},${q}`, v)
    }
    return v
  }
  const triangles: [number, number, number][] = []
  const walkable: boolean[] = []
  const ground: number[] = []
  const middle = (corners: number[]): Point => [0, 1].map((k) => corners.reduce((sum, v) => sum + vertices[v][k], 0) / corners.length) as Point
  const add = (t: [number, number, number], what: number) => {
    const found = what === EDGE ? labelAt(middle(t)) : what
    triangles.push(t)
    walkable.push(found % 2 === 1 && inside(middle(t))) // a cut can stop short of the edge
    ground.push(found >> 1)
  }
  for (const t of lattice) {
    const labels = t.map((v) => label[v])
    const found = [...new Set(labels.filter((l) => l !== EDGE))]
    if (found.length < 2) {
      add(t, found[0] ?? EDGE)
    } else if (found.length === 3) {
      // three meet inside: each corner keeps the two pieces next to it
      const [a, b, c] = t
      const [ab, bc, ca] = [cut(a, b), cut(b, c), cut(c, a)]
      const o = vertices.push(middle([ab, bc, ca])) - 1
      label.push(EDGE)
      for (const [corner, next, last] of [[a, ab, ca], [b, bc, ab], [c, ca, bc]]) {
        add([corner, next, o], label[corner])
        add([corner, o, last], label[corner])
      }
    } else {
      // turned so that the first corner is the one alone with its label, or the one on a boundary
      const zero = labels.indexOf(EDGE)
      const lone = zero >= 0 ? zero : labels.findIndex((l, i) => l !== labels[(i + 1) % 3] && l !== labels[(i + 2) % 3])
      const [a, b, c] = [t[lone], t[(lone + 1) % 3], t[(lone + 2) % 3]]
      if (zero >= 0) {
        const m = cut(b, c)
        add([a, b, m], label[b])
        add([a, m, c], label[c])
        continue
      }
      const [m, n] = [cut(a, b), cut(a, c)]
      add([a, m, n], label[a])
      const length = (p: number, q: number) => Math.hypot(vertices[p][0] - vertices[q][0], vertices[p][1] - vertices[q][1])
      if (length(m, c) < length(b, n)) {
        add([m, b, c], label[b])
        add([m, c, n], label[b])
      } else {
        add([m, b, n], label[b])
        add([b, c, n], label[b])
      }
    }
  }

  // and the boundaries themselves are made jagged
  const final = touching(triangles)
  const faces = vertices.map(() => new Set<number>())
  triangles.forEach((t, n) => t.forEach((v) => faces[v].add(ground[n] * 2 + Number(walkable[n]))))
  const keys = new Map([...cuts].map(([key, v]) => [v, key.split(',').map(Number)]))
  for (let v = 0; v < vertices.length; v++) {
    if (faces[v].size < 2) continue
    const [p, q] = keys.get(v) ?? [v, v]
    const to = shaken(vertices[v], 0.45 * rugged * step, randomAt(p, q, 3))
    if (!move(v, to, final[v])) move(v, along(vertices[v], to, 0.5), final[v])
  }
  return { vertices, triangles, walkable, zones: ground }
}

/** Whether a place is in a triangle. */
export function inTriangle(x: number, z: number, a: Point, b: Point, c: Point): boolean {
  const sides = [[a, b], [b, c], [c, a]].map(([p, q]) => (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]))
  return sides.every((s) => s >= -1e-9) || sides.every((s) => s <= 1e-9)
}

/** The triangle a place is in, or -1. */
export function faceAt({ vertices, triangles }: Mesh, x: number, z: number): number {
  return triangles.findIndex(([a, b, c]) => inTriangle(x, z, vertices[a], vertices[b], vertices[c]))
}
