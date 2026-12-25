/**
 * Turns a painted mask into rugged triangles that cover the whole area. Their edges follow the painted
 * outline, and each one is walkable or not. Lengths are in tiles from the mask's north-west corner.
 */
import { PIXELS } from './groundMap'
import type { Mask } from './pathMask'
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

/** The mask blurred, as numbers from 0 to 1. `sigma` is in pixels. */
function blurred({ width, height, pixels }: Mask, sigma: number): Float32Array {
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

/**
 * The kind of ground at a place: the one painted most around it, smoothed and pushed aside just as the path
 * is. Only the paint on the same side of the path counts, so a filled path is filled to its very edge.
 */
function kinds(mask: Mask, zones: Mask, smooth: number, rugged: number): (x: number, z: number, walkable: boolean) => number {
  const { width, height, pixels } = mask
  const sigma = Math.max(0.7, smooth * PIXELS)
  const reach = Math.ceil(2 * sigma)
  return (x, z, walkable) => {
    const px = (x + wander(rugged, x, z, 1)) * PIXELS - 0.5
    const pz = (z + wander(rugged, x, z, 3)) * PIXELS - 0.5
    const side = walkable ? 1 : 0
    // further out if there is no paint of this side close by
    for (let far = reach; ; far *= 3) {
      const weights: number[] = []
      for (let j = Math.round(pz) - far; j <= Math.round(pz) + far; j++) {
        for (let i = Math.round(px) - far; i <= Math.round(px) + far; i++) {
          const at = Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))
          if (pixels[at] !== side) continue
          const kind = zones.pixels[at]
          weights[kind] = (weights[kind] ?? 0) + Math.exp(-((i - px) ** 2 + (j - pz) ** 2) / (2 * sigma * sigma))
        }
      }
      let best = -1
      weights.forEach((weight, kind) => {
        if (best < 0 || weight > weights[best]) best = kind
      })
      if (best >= 0) return best
      if (far > Math.max(width, height)) return 0
    }
  }
}

/**
 * How far the painted shape reaches past a point: positive inside white, negative inside black.
 * The painting is smoothed first, which takes out the wobbles of the brush and the steps of the pixels,
 * and only then pushed about to make it rugged.
 */
function field(mask: Mask, smooth: number, rugged: number): (x: number, z: number) => number {
  const { width, height } = mask
  const soft = blurred(mask, Math.max(0.7, smooth * PIXELS))
  const at = (i: number, j: number) => soft[Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))]
  const painted = (x: number, z: number) => {
    const [px, pz] = [x * PIXELS - 0.5, z * PIXELS - 0.5]
    const [i, j] = [Math.floor(px), Math.floor(pz)]
    return mix(mix(at(i, j), at(i + 1, j), px - i), mix(at(i, j + 1), at(i + 1, j + 1), px - i), pz - j) - 0.5
  }
  return (x, z) => painted(x + wander(rugged, x, z, 1), z + wander(rugged, x, z, 3))
}

/** The same place always gets the same numbers. */
function randomAt(a: number, b: number, c: number): () => number {
  const random = randomFrom(((((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0) % 2147483646) + 1)
  random()
  random()
  return random
}

export function vectorize(mask: Mask, { edge, rugged, smooth }: VectorizeOptions, zones?: Mask): Mesh {
  const [wide, deep] = [mask.width / PIXELS, mask.height / PIXELS]
  const [nx, nz] = [Math.max(1, Math.round(wide / edge)), Math.max(1, Math.round(deep / edge))]
  const [sx, sz] = [wide / nx, deep / nz]
  const step = Math.min(sx, sz)
  const smallest = 0.2 * ((sx * sz) / 2) // no move may leave a triangle smaller than this
  const value = field(mask, smooth, rugged)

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

  /** How far from `a` towards `b` the outline is. */
  const crossing = (a: Point, b: Point): number => {
    const start = value(...a) > 0
    let [low, high] = [0, 1]
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2
      if (value(a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid) > 0 === start) low = mid
      else high = mid
    }
    return (low + high) / 2
  }
  const along = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

  // 1 is white, -1 black, and 0 is on the outline
  const side: number[] = vertices.map((p) => (value(...p) > 0 ? 1 : -1))

  // a vertex close to the outline moves onto it, which saves cutting a thin piece off later
  const around = touching(lattice)
  for (let v = 0; v < vertices.length; v++) {
    const near = new Set(around[v].flat())
    let best: { t: number; to: Point } | undefined
    for (const other of near) {
      if (side[v] * side[other] >= 0) continue
      const t = crossing(vertices[v], vertices[other])
      const to = along(vertices[v], vertices[other], t)
      if (t < 0.3 && (!best || t < best.t) && sameBorder(vertices[v], to)) best = { t, to }
    }
    if (best && move(v, best.to, around[v])) side[v] = 0
  }

  // the outline cuts through the triangles that still have both colours
  const cuts = new Map<string, number>()
  const cut = (a: number, b: number): number => {
    const [p, q] = a < b ? [a, b] : [b, a]
    let v = cuts.get(`${p},${q}`)
    if (v === undefined) {
      const t = Math.min(0.8, Math.max(0.2, crossing(vertices[p], vertices[q])))
      v = vertices.push(along(vertices[p], vertices[q], t)) - 1
      side.push(0)
      cuts.set(`${p},${q}`, v)
    }
    return v
  }
  const triangles: [number, number, number][] = []
  const walkable: boolean[] = []
  const ground: number[] = []
  const kindAt = zones && kinds(mask, zones, smooth, rugged)
  const add = (t: [number, number, number], colour: number) => {
    triangles.push(t)
    const [a, b, c] = t.map((v) => vertices[v])
    const [x, z] = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]
    const open = colour ? colour > 0 : value(x, z) > 0
    walkable.push(open)
    ground.push(kindAt ? kindAt(x, z, open) : 0)
  }
  for (const t of lattice) {
    const colours = t.map((v) => side[v])
    if (!colours.includes(1) || !colours.includes(-1)) {
      add(t, colours.find((c) => c !== 0) ?? 0)
      continue
    }
    // turned so that the first corner is the one alone on its side, or the one on the outline
    const zero = colours.indexOf(0)
    const lone = zero >= 0 ? zero : colours.findIndex((c, i) => c !== colours[(i + 1) % 3] && c !== colours[(i + 2) % 3])
    const [a, b, c] = [t[lone], t[(lone + 1) % 3], t[(lone + 2) % 3]]
    if (zero >= 0) {
      const m = cut(b, c)
      add([a, b, m], side[b])
      add([a, m, c], side[c])
      continue
    }
    const [m, n] = [cut(a, b), cut(a, c)]
    add([a, m, n], side[a])
    const length = (p: number, q: number) => Math.hypot(vertices[p][0] - vertices[q][0], vertices[p][1] - vertices[q][1])
    if (length(m, c) < length(b, n)) {
      add([m, b, c], side[b])
      add([m, c, n], side[b])
    } else {
      add([m, b, n], side[b])
      add([b, c, n], side[b])
    }
  }

  // and the outline itself is made jagged
  const final = touching(triangles)
  const on = new Set(triangles.flatMap((t, n) => (walkable[n] ? t : [])))
  const off = new Set(triangles.flatMap((t, n) => (walkable[n] ? [] : t)))
  const keys = new Map([...cuts].map(([key, v]) => [v, key.split(',').map(Number)]))
  for (const v of on) {
    if (!off.has(v)) continue
    const [p, q] = keys.get(v) ?? [v, v]
    const to = shaken(vertices[v], 0.45 * rugged * step, randomAt(p, q, 3))
    if (!move(v, to, final[v])) move(v, along(vertices[v], to, 0.5), final[v])
  }
  return { vertices, triangles, walkable, zones: ground }
}
