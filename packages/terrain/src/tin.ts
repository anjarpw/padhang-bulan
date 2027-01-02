/**
 * The triangles of a map, made from its paths only at the end: the outlines of the zones and of the walkable
 * ground, and the contour lines, overlapped. Every path is a side of triangles, so flat ground between paths
 * needs none of its own.
 */
import Constrainautor from '@kninnug/constrainautor'
import Delaunator from 'delaunator'
import { distanceTo } from './bevel'
import type { Contours } from './contours'
import { CHUNK } from './grid'
import { heightAt, type Heights } from './heights'
import { quicken } from './marks'
import { simplify } from './paths'
import { insideOf, type Point } from './shapes'
import type { VectorMap } from './svgMap'
import type { Mesh } from './vectorize'
import { KINDS, plainKind } from './zones'

const SNAP = 20 // points are rounded to a twentieth of a tile
const TOUCH = 0.03 // tiles: a point this near a path is taken to be on it
const OFF = 0.12 // units of height a triangle may be off the ground before a point is added
const EVERY = 500 // sides or triangles done between two tellings of how far a long task has come
const CUTS = 4 // passes of cutting the paths, at most
const ROUNDS = 3 // of adding points where the ground bends, at most

/** Told how far the making of the triangles has come. `done` and `total` count the task's own steps. */
export type MeshTold = (task: 'cut' | 'triangulate' | 'refine' | 'zones', done: number, total: number) => void

type Segment = { a: Point; b: Point; outline: boolean }

/** Cuts segments where they cross or touch, so that they meet at their ends only. */
function noded(segments: Segment[]) {
  const ids = new Map<string, number>()
  const points: Point[] = []
  const id = ([x, z]: Point) => {
    const [i, j] = [Math.round(x * SNAP), Math.round(z * SNAP)]
    const key = `${i},${j}`
    let found = ids.get(key)
    if (found === undefined) {
      ids.set(key, (found = points.length))
      points.push([i / SNAP, j / SNAP])
    }
    return found
  }
  const ends = segments.map(({ a, b }) => [points[id(a)], points[id(b)]])
  const cells = new Map<string, number[]>()
  ends.forEach(([a, b], n) => {
    for (let x = Math.floor(Math.min(a[0], b[0]) - TOUCH); x <= Math.floor(Math.max(a[0], b[0]) + TOUCH); x++) {
      for (let z = Math.floor(Math.min(a[1], b[1]) - TOUCH); z <= Math.floor(Math.max(a[1], b[1]) + TOUCH); z++) {
        const list = cells.get(`${x},${z}`)
        if (list) list.push(n)
        else cells.set(`${x},${z}`, [n])
      }
    }
  })
  const cuts: [number, number][][] = segments.map(() => []) // how far along, and the point there
  const tried = new Set<number>()
  const meet = (m: number, n: number) => {
    const [a, b] = ends[m]
    const [c, d] = ends[n]
    const [rx, rz, sx, sz] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]]
    /** Notes p on segment k when it lies on it, between its ends. */
    const touch = (k: number, p: Point) => {
      const [u, v] = ends[k]
      const [dx, dz] = [v[0] - u[0], v[1] - u[1]]
      const length = Math.hypot(dx, dz)
      if (!length) return
      const t = ((p[0] - u[0]) * dx + (p[1] - u[1]) * dz) / (length * length)
      const off = Math.abs((p[0] - u[0]) * dz - (p[1] - u[1]) * dx) / length
      if (off < TOUCH && t * length > TOUCH && (1 - t) * length > TOUCH) cuts[k].push([t, id(p)])
    }
    touch(m, c)
    touch(m, d)
    touch(n, a)
    touch(n, b)
    const cross = rx * sz - rz * sx
    if (Math.abs(cross) < 1e-12) return
    const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / cross
    const u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / cross
    if (t <= 1e-6 || t >= 1 - 1e-6 || u <= 1e-6 || u >= 1 - 1e-6) return
    const at = id([a[0] + rx * t, a[1] + rz * t])
    cuts[m].push([t, at])
    cuts[n].push([u, at])
  }
  for (const list of cells.values()) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const key = list[i] * segments.length + list[j]
        if (tried.has(key)) continue
        tried.add(key)
        meet(list[i], list[j])
      }
    }
  }
  const edges = new Map<string, { from: number; to: number; outline: boolean }>()
  segments.forEach(({ outline }, n) => {
    const chain = [id(ends[n][0]), ...cuts[n].sort((p, q) => p[0] - q[0]).map(([, at]) => at), id(ends[n][1])]
    for (let i = 1; i < chain.length; i++) {
      const [from, to] = [chain[i - 1], chain[i]]
      if (from === to) continue
      const key = from < to ? `${from},${to}` : `${to},${from}`
      const there = edges.get(key)
      if (there) there.outline ||= outline
      else edges.set(key, { from, to, outline })
    }
  })
  return { points, edges: [...edges.values()] }
}

/** Whether a point stands off every path, so that adding it splits none. */
function clearOf(points: Point[], edges: { from: number; to: number }[]): (at: Point) => boolean {
  const OFF_PATH = 0.05
  const cells = new Map<string, [Point, Point][]>()
  for (const { from, to } of edges) {
    const [a, b] = [points[from], points[to]]
    for (let x = Math.floor(Math.min(a[0], b[0]) - OFF_PATH); x <= Math.floor(Math.max(a[0], b[0]) + OFF_PATH); x++) {
      for (let z = Math.floor(Math.min(a[1], b[1]) - OFF_PATH); z <= Math.floor(Math.max(a[1], b[1]) + OFF_PATH); z++) {
        const list = cells.get(`${x},${z}`)
        if (list) list.push([a, b])
        else cells.set(`${x},${z}`, [[a, b]])
      }
    }
  }
  return ([x, z]) =>
    (cells.get(`${Math.floor(x)},${Math.floor(z)}`) ?? []).every(([a, b]) => {
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) > OFF_PATH
    })
}

export function meshFromPaths(map: Pick<VectorMap, 'frame' | 'zones' | 'explorable'>, contours: Contours, heights: Heights, told: MeshTold = () => {}, hidden: (kind: number) => boolean = () => false): Mesh {
  const [wide, deep] = [(heights.width - 1) / 2, (heights.height - 1) / 2]
  const segments: Segment[] = []
  const path = (line: Point[], closed: boolean, outline: boolean) => {
    for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) segments.push({ a: line[i], b: line[(i + 1) % line.length], outline })
  }
  // a marker zone is not seen, and gives no lines to the ground
  const seen = [...map.zones].map(([key, region]) => ({ kind: plainKind(key), region })).filter(({ kind }) => !hidden(kind))
  for (const region of [map.explorable, ...seen.map((zone) => zone.region)]) for (const ring of region) path(simplify(ring, true, 0.08), true, true)
  for (const line of contours.lines) path(simplify(line.points, line.closed, 0.1), line.closed, false)
  // a bevel begins at the outline of a zone, which is there already: a second line a hair off it would leave slivers
  const outlined = distanceTo(contours.bevels ? segments.filter((s) => s.outline).map(({ a, b }) => [a, b]) : [])
  for (const { region } of contours.bevels ?? []) {
    for (const ring of region) {
      const line = simplify(ring, true, 0.05)
      line.forEach((a, i) => {
        const b = line[(i + 1) % line.length]
        const middle: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        if (![a, middle, b].every((p) => outlined(p) < 0.11)) segments.push({ a, b, outline: false })
      })
    }
  }
  // the sides of the blocks the game loads, so that no triangle is wider than one; cut short to be quick to cross
  const straight = (from: Point, to: Point) => {
    const pieces = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 2.5)
    path(Array.from({ length: pieces + 1 }, (_, i): Point => [from[0] + ((to[0] - from[0]) * i) / pieces, from[1] + ((to[1] - from[1]) * i) / pieces]), false, false)
  }
  for (let x = 0; x < wide + CHUNK; x += CHUNK) straight([Math.min(x, wide), 0], [Math.min(x, wide), deep])
  for (let z = 0; z < deep + CHUNK; z += CHUNK) straight([0, Math.min(z, deep)], [wide, Math.min(z, deep)])

  // cutting a path moves it by up to the rounding, which can bring it onto another: cut until nothing changes
  told('cut', 0, CUTS)
  let cut = noded(segments)
  for (let round = 1; round < CUTS; round++) {
    told('cut', round, CUTS)
    const again = noded(cut.edges.map(({ from, to, outline }) => ({ a: cut.points[from], b: cut.points[to], outline })))
    const same = again.edges.length === cut.edges.length
    cut = again
    if (same) break
  }
  const { points, edges } = cut
  const clear = clearOf(points, edges)
  // water gets points away from its banks: its level is taken at the corners, and with all of them on a bank the
  // surface would lie under the bed
  const water = seen.filter((zone) => zone.kind === KINDS.indexOf('water')).flatMap((zone) => zone.region)
  if (water.length) {
    const wet = insideOf(water)
    for (let x = 1; x < wide; x += 2) {
      for (let z = 1; z < deep; z += 2) {
        if ([[0, 0], [-0.6, 0], [0.6, 0], [0, -0.6], [0, 0.6]].every(([dx, dz]) => wet(x + dx, z + dz)) && clear([x, z])) points.push([x, z])
      }
    }
  }

  const triangulate = (put: (done: number) => void) => {
    const delaunay = Delaunator.from(points)
    const constrained = new Constrainautor(delaunay)
    quicken(constrained, delaunay)
    for (let n = 0; n < edges.length; n++) {
      if (n % EVERY === 0) put(n)
      const { from, to } = edges[n]
      try {
        constrained.constrainOne(from, to)
      } catch {
        // rounding left this one across another; the triangles there are a hair off the path
      }
    }
    return delaunay
  }

  // ground between paths can bend without a line to show it, as at the top of a hill: points are added there
  let delaunay = triangulate((done) => told('triangulate', done, edges.length))
  for (let round = 0; round < ROUNDS; round++) {
    told('refine', round, ROUNDS)
    const worst = new Map<string, { off: number; at: Point }>() // one for each square of 2 x 2 tiles
    const { triangles } = delaunay
    for (let t = 0; t < triangles.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => points[triangles[t + k]])
      const [ha, hb, hc] = [a, b, c].map(([x, z]) => heightAt(heights, x, z))
      const area = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
      if (Math.abs(area) < 0.5) continue
      for (const [u, v] of [[1 / 3, 1 / 3], [0.5, 0.5], [0.5, 0], [0, 0.5], [0.6, 0.2], [0.2, 0.6], [0.2, 0.2]]) {
        const w = 1 - u - v
        const at: Point = [a[0] * u + b[0] * v + c[0] * w, a[1] * u + b[1] * v + c[1] * w]
        const off = Math.abs(heightAt(heights, ...at) - (ha * u + hb * v + hc * w))
        const key = `${Math.floor(at[0] / 2)},${Math.floor(at[1] / 2)}`
        if (off > OFF && off > (worst.get(key)?.off ?? 0) && clear(at)) worst.set(key, { off, at })
      }
    }
    if (!worst.size) break
    for (const { at } of worst.values()) points.push(at)
    delaunay = triangulate((done) => told('refine', round + done / edges.length, ROUNDS))
  }

  // each triangle is asked for itself: where rounding left a path unmade, only the triangles on it can be wrong
  const { triangles } = delaunay
  const walk = insideOf(map.explorable)
  const zones = seen.map(({ kind, region }) => ({ kind, holds: insideOf(region) }))

  const made: Mesh = { vertices: points, triangles: [], walkable: [], zones: [], covers: [] }
  for (let t = 0; t < triangles.length; t += 3) {
    if (t % (3 * EVERY) === 0) told('zones', t / 3, triangles.length / 3)
    const [i, j, k] = [triangles[t], triangles[t + 1], triangles[t + 2]]
    const [a, b, c] = [points[i], points[j], points[k]]
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if (Math.abs(turn) < 1e-6) continue
    // wound to face up, with x east and z south
    made.triangles.push(turn < 0 ? [i, j, k] : [i, k, j])
    const [x, z] = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]
    made.walkable.push(walk(x, z))
    // every zone over it, from the one drawn first: the last of them is the one that is seen
    const over = zones.filter((zone) => zone.holds(x, z)).map((zone) => zone.kind)
    made.zones.push(over.at(-1) ?? 0)
    made.covers!.push(over)
  }
  return made
}
