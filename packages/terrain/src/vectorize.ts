/**
 * Turns a painted mask into rugged triangles that cover the whole area. Their edges follow the painted
 * outline, and each one is walkable or not. Lengths are in tiles from the mask's north-west corner.
 */
import { PIXELS } from './groundMap'
import type { Mask } from './pathMask'
import { randomFrom } from './random'

export type Mesh = {
  /** x to the east, z to the south. */
  vertices: [number, number][]
  /** Wound so that they face up in the 3D world. */
  triangles: [number, number, number][]
  /** One for each triangle. */
  walkable: boolean[]
}
export type VectorizeOptions = {
  /** How long a triangle's side is, in tiles. */
  edge: number
  /** How uneven the triangles and the outline are, from 0 to 1. */
  rugged: number
}

type Point = [number, number]

/** How far the painted shape reaches past a point: positive inside white, negative inside black. */
function field(mask: Mask): (x: number, z: number) => number {
  const { width, height, pixels } = mask
  const clampX = (i: number) => Math.min(width - 1, Math.max(0, i))
  const clampY = (j: number) => Math.min(height - 1, Math.max(0, j))
  // softened once, so the steps of the pixels don't show in the outline
  const soft = new Float32Array(width * height)
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      let sum = 0
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) sum += pixels[clampY(j + dj) * width + clampX(i + di)] * (2 - Math.abs(di)) * (2 - Math.abs(dj))
      soft[j * width + i] = sum / 16
    }
  }
  const at = (i: number, j: number) => soft[clampY(j) * width + clampX(i)]
  return (x, z) => {
    const [px, pz] = [x * PIXELS - 0.5, z * PIXELS - 0.5]
    const [i, j] = [Math.floor(px), Math.floor(pz)]
    const [u, v] = [px - i, pz - j]
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v - 0.5
  }
}

/** The same place always gets the same numbers. */
function randomAt(a: number, b: number, c: number): () => number {
  const random = randomFrom(((((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0) % 2147483646) + 1)
  random()
  random()
  return random
}

export function vectorize(mask: Mask, { edge, rugged }: VectorizeOptions): Mesh {
  const [wide, deep] = [mask.width / PIXELS, mask.height / PIXELS]
  const [nx, nz] = [Math.max(1, Math.round(wide / edge)), Math.max(1, Math.round(deep / edge))]
  const [sx, sz] = [wide / nx, deep / nz]
  const step = Math.min(sx, sz)
  const smallest = 0.2 * ((sx * sz) / 2) // no move may leave a triangle smaller than this
  const value = field(mask)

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
  const add = (t: [number, number, number], colour: number) => {
    triangles.push(t)
    const [a, b, c] = t.map((v) => vertices[v])
    walkable.push(colour ? colour > 0 : value((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3) > 0)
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
    const to = shaken(vertices[v], 0.35 * rugged * step, randomAt(p, q, 3))
    if (!move(v, to, final[v])) move(v, along(vertices[v], to, 0.5), final[v])
  }
  return { vertices, triangles, walkable }
}
