/**
 * Heights as contour lines, and back. Ground is in steps of `STEP` units, and a line runs where one step
 * gives way to the next, with the higher ground on its left. Rebuilding gives every corner back its step, and
 * spreads the height evenly between the lines on either side, so it is never more than a step off.
 */
import type { Bevel } from './bevel'
import { simplify } from './paths'
import type { Heights } from './heights'
import type { Point } from './shapes'

export const STEP = 0.2
const PER_TILE = 2 // corners of a height grid to a tile

/** `height` is halfway between the two steps that the line parts. A `strict` one is an upright step between flat ground. */
export type Line = { height: number; points: Point[]; closed: boolean; strict?: boolean }
/** `base` is the height of the step at the north-west corner, which the lines are counted from. */
export type Contours = { base: number; lines: Line[]; bevels?: Bevel[] }

/**
 * The lines where a field of corner values passes `level`, in corner units, with the higher side on their left
 * (x east, z south). A crossing is kept this far from the corners.
 */
export function isolines(field: ArrayLike<number>, width: number, height: number, level: number, keep = 0.1): { points: Point[]; closed: boolean }[] {
  const points = new Map<number, Point>() // one for each crossed edge
  const next = new Map<number, number>() // from the edge a segment starts on to the one it ends on
  const ends = new Set<number>()
  const above = (i: number, j: number) => field[j * width + i] > level
  const edge = (i: number, j: number, down: number) => {
    const key = (j * width + i) * 2 + down
    if (!points.has(key)) {
      const a = field[j * width + i]
      const b = field[down ? (j + 1) * width + i : j * width + i + 1]
      const t = Math.min(1 - keep, Math.max(keep, (level - a) / (b - a)))
      points.set(key, down ? [i, j + t] : [i + t, j])
    }
    return key
  }
  const join = (from: number, to: number) => {
    next.set(from, to)
    ends.add(to)
  }
  for (let j = 0; j + 1 < height; j++) {
    for (let i = 0; i + 1 < width; i++) {
      const [nw, ne, se, sw] = [above(i, j), above(i + 1, j), above(i + 1, j + 1), above(i, j + 1)]
      if (nw === ne && ne === se && se === sw) continue
      // going round the cell, a line leaves where the ground turns low and enters where it turns high
      const sides = [[nw, ne, () => edge(i, j, 0)], [ne, se, () => edge(i + 1, j, 1)], [se, sw, () => edge(i, j + 1, 0)], [sw, nw, () => edge(i, j, 1)]] as const
      const into = sides.flatMap(([a, b], n) => (!a && b ? [n] : []))
      const out = sides.flatMap(([a, b], n) => (a && !b ? [n] : []))
      if (into.length === 1) {
        join(sides[into[0]][2](), sides[out[0]][2]())
        continue
      }
      // two high corners across from each other: the middle says which pairs belong together
      const middle = (field[j * width + i] + field[j * width + i + 1] + field[(j + 1) * width + i] + field[(j + 1) * width + i + 1]) / 4 > level
      for (const n of into) join(sides[n][2](), sides[(n + (middle ? 3 : 1)) % 4][2]())
    }
  }
  const lines: { points: Point[]; closed: boolean }[] = []
  const seen = new Set<number>()
  const follow = (start: number) => {
    const line: Point[] = []
    let at: number | undefined = start
    while (at !== undefined && !seen.has(at)) {
      seen.add(at)
      line.push(points.get(at)!)
      at = next.get(at)
    }
    lines.push({ points: line, closed: at === start })
  }
  // open lines from their starts at the border first, then the rings
  for (const from of next.keys()) if (!ends.has(from)) follow(from)
  for (const from of next.keys()) if (!seen.has(from)) follow(from)
  return lines
}


const stepOf = (units: number) => Math.round(units / STEP)
const rounded = (n: number) => Math.round(n * 1000) / 1000

export function traceContours({ width, height, units }: Heights): Contours {
  const steps = Int32Array.from(units, stepOf)
  let [low, high] = [steps[0], steps[0]]
  for (const s of steps) [low, high] = [Math.min(low, s), Math.max(high, s)]
  const lines: Line[] = []
  for (let s = low; s < high; s++) {
    // a corner is above the line when its own step is, so that rounding here and there agree
    const field = Float64Array.from(units, (u, n) => {
      const over = u / STEP - (s + 0.5)
      return steps[n] > s ? Math.max(over, 1e-4) : Math.min(over, -1e-4)
    })
    for (const { points, closed } of isolines(field, width, height, 0)) {
      lines.push({ height: rounded((s + 0.5) * STEP), points: simplify(points.map(([x, z]): Point => [x / PER_TILE, z / PER_TILE]), closed, 0.02), closed })
    }
  }
  return { base: rounded(steps[0] * STEP), lines }
}

const ALIKE = 0.6 // tiles that a line may have moved by being traced from a grid

/**
 * Lines traced again, with what a grid of heights can't tell taken from those before: which are strict, and the
 * bevels. A strict line that is still where it was keeps its exact place.
 */
export function keepStrict(traced: Contours, before: Contours): Contours {
  const near = ([x, z]: Point, { points, closed }: Line) => points.some(([ax, az], n) => {
    if (!closed && n === points.length - 1) return false
    const [bx, bz] = points[(n + 1) % points.length]
    const [dx, dz] = [bx - ax, bz - az]
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < ALIKE
  })
  const strict = before.lines.filter((line) => line.strict)
  const lines = traced.lines.map((line) => {
    for (const old of strict) {
      if (Math.abs(old.height - line.height) > 1e-6) continue
      const along = line.points.filter((p) => near(p, old)).length
      if (along === line.points.length && old.points.every((p) => near(p, line))) return old
      if (along > line.points.length / 2) return { ...line, strict: true }
    }
    return line
  })
  return { ...traced, lines, ...(before.bevels && { bevels: before.bevels }) }
}

type Crossing = { at: number; line: number; turn: 1 | -1; strict: boolean }

/** `width` and `height` are of the grid of corners. */
export function heightsFromContours({ base, lines }: Contours, width: number, height: number): Heights {
  // where the lines cross each row and each column of corners, nudged off the corners themselves
  const rows: Crossing[][] = Array.from({ length: height }, () => [])
  const cols: Crossing[][] = Array.from({ length: width }, () => [])
  const NUDGE = 1e-5
  const scan = (into: Crossing[][], k: 0 | 1, p: Point, q: Point, line: number, turn: 1 | -1, strict: boolean) => {
    const most = into.length - 1
    const [from, to] = [Math.min(p[k], q[k]) * PER_TILE, Math.max(p[k], q[k]) * PER_TILE]
    for (let n = Math.max(0, Math.floor(from)); n <= Math.min(most, Math.ceil(to)); n++) {
      const at = n === most ? n - NUDGE : n + NUDGE
      if (at < from || at >= to) continue
      const t = (at - p[k] * PER_TILE) / ((q[k] - p[k]) * PER_TILE)
      into[n].push({ at: (p[1 - k] + (q[1 - k] - p[1 - k]) * t) * PER_TILE, line, turn, strict })
    }
  }
  for (const { height: level, points, closed, strict = false } of lines) {
    const line = Math.round(level / STEP - 0.5) // the step under it
    for (let n = 0; n + (closed ? 0 : 1) < points.length; n++) {
      const [p, q] = [points[n], points[(n + 1) % points.length]]
      // going east, a line that heads south has the higher ground beyond it
      if (p[1] !== q[1]) scan(rows, 1, p, q, line, q[1] > p[1] ? 1 : -1, strict)
      if (p[0] !== q[0]) scan(cols, 0, p, q, line, q[0] < p[0] ? 1 : -1, strict)
    }
  }
  for (const list of [...rows, ...cols]) list.sort((a, b) => a.at - b.at)

  const steps = new Int32Array(width * height)
  let [step, n] = [stepOf(base), 0]
  const west = cols[0]
  const firsts = Array.from({ length: height }, (_, j) => {
    while (n < west.length && west[n].at < j) step += west[n++].turn
    return step
  })
  // how far each corner is from the line under its step and the line over it
  const under = new Float32Array(width * height).fill(Infinity)
  const over = new Float32Array(width * height).fill(Infinity)
  for (let j = 0; j < height; j++) {
    let [s, c] = [firsts[j], 0]
    for (let i = 0; i < width; i++) {
      while (c < rows[j].length && rows[j][c].at < i) s += rows[j][c++].turn
      steps[j * width + i] = s
    }
  }
  const note = (i: number, j: number, far: number, line: number) => {
    const at = j * width + i
    if (line === steps[at] - 1) under[at] = Math.min(under[at], far)
    else if (line === steps[at]) over[at] = Math.min(over[at], far)
  }
  // the ground does not slope towards a strict line, so those are left out
  rows.forEach((list, j) => list.forEach(({ at, line, strict }) => !strict && [Math.floor(at), Math.ceil(at)].forEach((i) => i >= 0 && i < width && note(i, j, Math.abs(i - at), line))))
  cols.forEach((list, i) => list.forEach(({ at, line, strict }) => !strict && [Math.floor(at), Math.ceil(at)].forEach((j) => j >= 0 && j < height && note(i, j, Math.abs(j - at), line))))

  // the distances spread over corners of the same step
  for (const far of [under, over]) {
    for (let pass = 0; pass < 3; pass++) {
      for (const way of [1, -1]) {
        for (let k = 0; k < far.length; k++) {
          const at = way > 0 ? k : far.length - 1 - k
          const [x, y] = [at % width, Math.floor(at / width)]
          let least = far[at]
          for (const [dx, dy, step] of [[-way, 0, 1], [0, -way, 1], [-way, -way, Math.SQRT2], [way, -way, Math.SQRT2]]) {
            const [i, j] = [x + dx, y + dy]
            if (i < 0 || j < 0 || i >= width || j >= height) continue
            const from = j * width + i
            if (steps[from] === steps[at]) least = Math.min(least, far[from] + step)
          }
          far[at] = least
        }
      }
    }
  }
  const units = Float32Array.from(steps, (s, at) => {
    const [a, b] = [under[at], over[at]]
    // between two lines the height runs evenly from one to the other; next to one line only, the ground is flat
    const share = a < Infinity && b < Infinity ? Math.min(0.49, Math.max(-0.49, a / (a + b) - 0.5)) : 0
    return (s + share) * STEP
  })
  return { width, height, units }
}
