/**
 * Smooths and chamfers an outline that was picked. Whatever shares that line, such as the zone on its other side or
 * the edge of the explorable ground, moves with it, so that no gaps open between them.
 */
import { areaOf, contains, piecesOf, regionOfPiece, subtract, tidy, union, type Point, type Region } from './shapes'

export type Layers = { zones: Map<number, Region>; explorable: Region }
/** A part of a ring between two places, in tiles along it from its first corner. */
export type Stretch = [number, number]
/** `smooth` is how far a wobble is averaged over, and `chamfer` how far back a corner is cut, both in tiles. */
export type How = { smooth: number; chamfer: number }
export type Picked = { ring: Point[]; at: number }

const SPACING = 0.25 // tiles between the points an outline is reshaped with
const ON = 0.02 // tiles: closer than this to the line is on it
const CORNER = (35 * Math.PI) / 180 // a turn sharper than this is a corner to chamfer

const far = ([ax, az]: Point, [bx, bz]: Point) => Math.hypot(bx - ax, bz - az)
const between = ([ax, az]: Point, [bx, bz]: Point, t: number): Point => [ax + (bx - ax) * t, az + (bz - az) * t]

/** How far along segment a-b the nearest point to p is, and how far off. */
function project(p: Point, a: Point, b: Point) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return { t, off: far(p, between(a, b, t)) }
}

/** The nearest place on any of the rings, or null when none is within reach. */
export function pick(rings: Point[][], x: number, z: number, within: number): Picked | null {
  let best: Picked | null = null
  let off = within
  for (const ring of rings) {
    let along = 0
    ring.forEach((a, n) => {
      const b = ring[(n + 1) % ring.length]
      const found = project([x, z], a, b)
      if (found.off <= off) {
        off = found.off
        best = { ring, at: along + found.t * far(a, b) }
      }
      along += far(a, b)
    })
  }
  return best
}

/** The ring as points evenly spaced along it, its own corners left out in favour of the spacing. */
function evenly(ring: Point[]): { points: Point[]; step: number } {
  const lengths = ring.map((a, n) => far(a, ring[(n + 1) % ring.length]))
  const length = lengths.reduce((a, b) => a + b, 0)
  const count = Math.max(3, Math.round(length / SPACING))
  const step = length / count
  const points: Point[] = []
  let [n, start] = [0, 0]
  for (let i = 0; i < count; i++) {
    while (n < ring.length - 1 && start + lengths[n] < i * step) start += lengths[n++]
    points.push(between(ring[n], ring[(n + 1) % ring.length], lengths[n] ? (i * step - start) / lengths[n] : 0))
  }
  return { points, step }
}

/** The indices of the points that may move: all, or those of the shorter way between the ends of the stretch. */
function movable(count: number, step: number, stretch: Stretch | null) {
  if (!stretch) return { first: 0, size: count, closed: true }
  let [a, b] = stretch.map((at) => Math.round(at / step) % count)
  if ((b - a + count) % count > count / 2) [a, b] = [b, a]
  return { first: a, size: ((b - a + count) % count) + 1, closed: false }
}

function reshapedLine(points: Point[], step: number, stretch: Stretch | null, { smooth, chamfer }: How, fixed: (p: Point) => boolean): Point[] {
  const count = points.length
  const { first, size, closed } = movable(count, step, stretch)
  const at = (k: number) => (first + (((k % count) + count) % count)) % count
  /** How many points to each side of the k-th one may be used, without leaving the stretch. */
  const room = (k: number, most: number) => (closed ? Math.min(most, Math.floor((count - 1) / 2)) : Math.min(most, k, size - 1 - k))
  let line = points.slice()

  const sigma = smooth / step
  if (sigma > 0) {
    const reach = Math.ceil(2.5 * sigma)
    const weights = Array.from({ length: reach + 1 }, (_, i) => Math.exp(-(i * i) / (2 * sigma * sigma)))
    const made = line.slice()
    for (let k = 0; k < size; k++) {
      const half = room(k, reach)
      let [x, z, total] = [0, 0, 0]
      for (let i = -half; i <= half; i++) {
        const [px, pz] = line[at(k + i)]
        const w = weights[Math.abs(i)]
        x += px * w
        z += pz * w
        total += w
      }
      if (!fixed(line[at(k)])) made[at(k)] = [x / total, z / total]
    }
    line = made
  }

  const cut = Math.round(chamfer / step)
  if (cut > 0) {
    // how sharply the line turns at each point, seen from as far off as the cut is long
    const turns = Array.from({ length: size }, (_, k) => {
      const half = room(k, cut)
      if (half < 2) return 0
      const [a, b, c] = [line[at(k - half)], line[at(k)], line[at(k + half)]]
      const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])
      return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))
    })
    const corners: number[] = []
    const apart = (a: number, b: number) => (closed ? Math.min((a - b + count) % count, (b - a + count) % count) : Math.abs(a - b))
    for (const k of [...turns.keys()].filter((k) => turns[k] > CORNER).sort((a, b) => turns[b] - turns[a])) {
      if (corners.every((other) => apart(k, other) >= 2 * cut)) corners.push(k)
    }
    const made = line.slice()
    for (const k of corners) {
      const half = room(k, cut)
      const [a, b] = [line[at(k - half)], line[at(k + half)]]
      for (let i = -half; i <= half; i++) if (!fixed(line[at(k + i)])) made[at(k + i)] = between(a, b, (i + half) / (2 * half))
    }
    line = made
  }
  return line
}

/** Which points of a closed line are needed to stay within `ON` of it. */
function needed(line: Point[]): boolean[] {
  const count = line.length
  const keep = new Array<boolean>(count).fill(false)
  const opposite = count >> 1
  keep[0] = keep[opposite] = true
  const spans: [number, number][] = [[0, opposite], [opposite, count]]
  while (spans.length) {
    const [from, to] = spans.pop()!
    let [worst, off] = [-1, ON / 2]
    for (let i = from + 1; i < to; i++) {
      const found = project(line[i], line[from], line[to % count]).off
      if (found > off) [worst, off] = [i, found]
    }
    if (worst < 0) continue
    keep[worst] = true
    spans.push([from, worst], [worst, to])
  }
  return keep
}

/** Walkable ground that no zone covers. */
const bare = ({ zones, explorable }: Layers) => subtract(explorable, [...zones.values()].reduce((all, zone) => union(all, zone), [] as Region))

/**
 * No two zones cover the same place, and walkable ground that the change left bare goes to the zone it touches
 * most. Ground that was bare before stays so.
 */
function closed(before: Layers, { zones, explorable }: Layers): Layers {
  const made = new Map<number, Region>()
  let taken: Region = []
  for (const [kind, zone] of zones) {
    const own = subtract(zone, taken)
    made.set(kind, own)
    taken = union(taken, own)
  }
  for (const piece of piecesOf(subtract(bare({ zones: made, explorable }), bare(before)))) {
    if (areaOf([piece.outer]) < 0.05) continue // rounding leaves a great many of these
    const gap = regionOfPiece(piece)
    const touches = new Map<number, number>()
    piece.outer.forEach((a, n) => {
      const b = piece.outer[(n + 1) % piece.outer.length]
      const length = far(a, b)
      if (!length) return
      const [x, z] = between(a, b, 0.5)
      const [nx, nz] = [((b[1] - a[1]) / length) * 0.05, ((a[0] - b[0]) / length) * 0.05]
      for (const [kind, zone] of made) {
        if (contains(zone, x + nx, z + nz) || contains(zone, x - nx, z - nz)) touches.set(kind, (touches.get(kind) ?? 0) + length)
      }
    })
    const most = [...touches].sort((p, q) => q[1] - p[1])[0]
    if (most) made.set(most[0], union(made.get(most[0])!, gap))
  }
  return { zones: made, explorable }
}

export function reshape(layers: Layers, ring: Point[], stretch: Stretch | null, how: How, land: { w: number; d: number }): { layers: Layers; ring: Point[] } {
  if (!how.smooth && !how.chamfer) return { layers, ring }
  const { points, step } = evenly(ring)
  const count = points.length
  // what runs along the edge of the land stays there
  const fixed = ([x, z]: Point) => x < ON || z < ON || x > land.w - ON || z > land.d - ON
  const line = reshapedLine(points, step, stretch, how, fixed)
  const keep = needed(line)

  // the segments of the ring as it was, found by the tiles they are in
  const lengths = ring.map((p, n) => far(p, ring[(n + 1) % ring.length]))
  const starts = lengths.map((_, n) => lengths.slice(0, n).reduce((a, b) => a + b, 0))
  const near = new Map<string, number[]>()
  ring.forEach((a, n) => {
    const b = ring[(n + 1) % ring.length]
    for (let x = Math.floor(Math.min(a[0], b[0]) - ON); x <= Math.floor(Math.max(a[0], b[0]) + ON); x++) {
      for (let z = Math.floor(Math.min(a[1], b[1]) - ON); z <= Math.floor(Math.max(a[1], b[1]) + ON); z++) {
        const list = near.get(`${x},${z}`)
        if (list) list.push(n)
        else near.set(`${x},${z}`, [n])
      }
    }
  })
  /** Where p is on the picked ring, in points of `line` along it, or null when it is off it. */
  const locate = (p: Point): number | null => {
    let [found, off] = [null as number | null, ON]
    for (const n of near.get(`${Math.floor(p[0])},${Math.floor(p[1])}`) ?? []) {
      const to = project(p, ring[n], ring[(n + 1) % ring.length])
      if (to.off < off) [found, off] = [(starts[n] + to.t * lengths[n]) / step, to.off]
    }
    return found
  }
  const movedTo = (at: number) => between(line[Math.floor(at) % count], line[(Math.floor(at) + 1) % count], at - Math.floor(at))

  // the points of the picked line, by the tiles they are in
  const spots = new Map<string, number[]>()
  points.forEach(([x, z], i) => {
    const key = `${Math.floor(x)},${Math.floor(z)}`
    const list = spots.get(key)
    if (list) list.push(i)
    else spots.set(key, [i])
  })
  /** The points of the picked line that lie on edge a-b, between its ends, in order. */
  const on = (a: Point, b: Point) => {
    const found = new Map<number, number>() // index to how far along the edge
    const pieces = Math.ceil(far(a, b)) || 1
    for (let n = 0; n <= pieces; n++) {
      const [x, z] = between(a, b, n / pieces).map(Math.floor)
      for (const dx of [-1, 0, 1]) {
        for (const dz of [-1, 0, 1]) {
          for (const i of spots.get(`${x + dx},${z + dz}`) ?? []) {
            const to = project(points[i], a, b)
            if (to.off < ON && to.t > 1e-4 && to.t < 1 - 1e-4) found.set(i, to.t)
          }
        }
      }
    }
    return [...found].sort((p, q) => p[1] - q[1]).map(([i]) => i)
  }
  const next = (i: number, j: number) => (i + 1) % count === j || (j + 1) % count === i

  const follow = (region: Region): Region => {
    let touched = false
    const made = region.map((other) => {
      const out: Point[] = []
      other.forEach((a, n) => {
        const b = other[(n + 1) % other.length]
        const from = locate(a)
        out.push(from === null ? a : movedTo(from))
        const along = on(a, b)
        if (from !== null || along.length) touched = true
        // where the edge runs along the picked line, it takes on the line's new shape
        along.forEach((i, k) => {
          const runsOn = k > 0 && k < along.length - 1 && next(along[k - 1], i) && next(i, along[k + 1])
          if (keep[i] || !runsOn) out.push(line[i])
        })
      })
      return out
    })
    return touched ? tidy(made, 0.005) : region
  }

  const followed = { zones: new Map([...layers.zones].map(([kind, region]) => [kind, follow(region)])), explorable: follow(layers.explorable) }
  return {
    layers: closed(layers, followed),
    ring: line.filter((_, i) => keep[i]),
  }
}
