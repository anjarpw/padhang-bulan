/**
 * Areas of ground as outlines, in tiles from the land's north-west corner. A region is a list of rings: outer
 * rings run one way and holes the other. Painting is done on the outlines themselves, so nothing is lost.
 */
/// <reference path="./clipper-lib.d.ts" />
import ClipperLib from 'clipper-lib'
import type { Rect } from './grid'

export type Point = [number, number]
export type Region = Point[][]
/** An outer ring and its holes. */
export type Piece = { outer: Point[]; holes: Point[][] }

const SCALE = 1000 // the clipper works in whole numbers: a thousandth of a tile
type Path = { X: number; Y: number }[]
const toPaths = (region: Region): Path[] => region.map((ring) => ring.map(([x, z]) => ({ X: Math.round(x * SCALE), Y: Math.round(z * SCALE) })))
const toRing = (path: Path): Point[] => path.map(({ X, Y }) => [X / SCALE, Y / SCALE])

type Op = 'union' | 'difference' | 'intersection'
const OPS = { union: 'ctUnion', difference: 'ctDifference', intersection: 'ctIntersection' } as const

function run(op: Op, a: Region, b: Region) {
  const clipper = new ClipperLib.Clipper()
  clipper.PreserveCollinear = true
  // not StrictlySimple: it takes a hundred times as long on outlines the size of a village
  if (a.length) clipper.AddPaths(toPaths(a), ClipperLib.PolyType.ptSubject, true)
  if (b.length) clipper.AddPaths(toPaths(b), ClipperLib.PolyType.ptClip, true)
  const tree = new ClipperLib.PolyTree()
  const fill = ClipperLib.PolyFillType.pftNonZero
  clipper.Execute(ClipperLib.ClipType[OPS[op]], tree, fill, fill)
  return tree
}

function pieces(tree: any): Piece[] {
  const found: Piece[] = []
  const visit = (node: any) => {
    const holes = node.Childs()
    found.push({ outer: toRing(node.Contour()), holes: holes.map((h: any) => toRing(h.Contour())) })
    holes.forEach((h: any) => h.Childs().forEach(visit))
  }
  tree.Childs().forEach(visit)
  return found
}

/** Outer rings are made to run one way and holes the other. */
function rings(found: Piece[]): Region {
  const wound = (ring: Point[], way: number) => (Math.sign(ringArea(ring)) === way ? ring : [...ring].reverse())
  return found.flatMap(({ outer, holes }) => [wound(outer, 1), ...holes.map((h) => wound(h, -1))])
}

export const union = (a: Region, b: Region): Region => rings(pieces(run('union', a, b)))
export const subtract = (a: Region, b: Region): Region => (a.length ? rings(pieces(run('difference', a, b))) : [])
export const intersect = (a: Region, b: Region): Region => (a.length && b.length ? rings(pieces(run('intersection', a, b))) : [])
/** The connected pieces of a region. */
export const piecesOf = (region: Region): Piece[] => pieces(run('union', region, []))
export const regionOfPiece = (piece: Piece): Region => rings([piece])

/** Positive for a ring that runs from x towards z. */
export function ringArea(ring: Point[]): number {
  let sum = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  return sum / 2
}
export const areaOf = (region: Region) => region.reduce((sum, ring) => sum + ringArea(ring), 0)

export function contains(region: Region, x: number, z: number): boolean {
  let inside = false
  for (const ring of region) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i]
      const [bx, bz] = ring[j]
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
    }
  }
  return inside
}

/** `contains` for a region that is asked about often: it looks only at the edges of the place's row. */
export function insideOf(region: Region): (x: number, z: number) => boolean {
  const rows = new Map<number, [Point, Point][]>()
  for (const ring of region) {
    ring.forEach((a, n) => {
      const b = ring[(n + 1) % ring.length]
      for (let j = Math.floor(Math.min(a[1], b[1])); j <= Math.floor(Math.max(a[1], b[1])); j++) {
        const row = rows.get(j)
        if (row) row.push([a, b])
        else rows.set(j, [[a, b]])
      }
    })
  }
  return (x, z) => {
    let odd = false
    for (const [[ax, az], [bx, bz]] of rows.get(Math.floor(z)) ?? []) {
      if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) odd = !odd
    }
    return odd
  }
}

/** A region grown by `by` tiles, or shrunk when it is below zero. The corners it grows round are rounded. */
export function offset(region: Region, by: number): Region {
  const clipper = new ClipperLib.ClipperOffset(2, 0.02 * SCALE) // arcs are kept within a fiftieth of a tile
  clipper.AddPaths(toPaths(region), ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon)
  const found: Path[] = new ClipperLib.Paths()
  clipper.Execute(found, by * SCALE)
  return found.map(toRing)
}

/** A region moved `by` tiles south east. */
export const moved = (region: Region, by: number): Region => region.map((ring) => ring.map(([x, z]): Point => [x + by, z + by]))

export const box = ({ x, z, w, d }: Rect): Region => [[[x, z], [x + w, z], [x + w, z + d], [x, z + d]]]

const ROUND = 32 // corners of a full circle

/** What a round brush covers on a straight line. */
export function capsule([ax, az]: Point, [bx, bz]: Point, diameter: number): Region {
  const around = ([x, z]: Point) =>
    Array.from({ length: ROUND }, (_, i) => {
      const angle = (i / ROUND) * Math.PI * 2
      return { X: Math.round((x + (Math.cos(angle) * diameter) / 2) * SCALE), Y: Math.round((z + (Math.sin(angle) * diameter) / 2) * SCALE) }
    })
  // the hull of the circles at both ends
  const points = [...around([ax, az]), ...around([bx, bz])].sort((p, q) => p.X - q.X || p.Y - q.Y)
  const cross = (o: Path[0], a: Path[0], b: Path[0]) => (a.X - o.X) * (b.Y - o.Y) - (a.Y - o.Y) * (b.X - o.X)
  const half = (list: Path) => {
    const out: Path = []
    for (const p of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop()
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [toRing([...half(points), ...half([...points].reverse())])]
}

/** Drops corners that are closer than this to the line past them, so that outlines don't grow with every stroke. */
export function tidy(region: Region, within = 0.01): Region {
  return ClipperLib.Clipper.CleanPolygons(toPaths(region), within * SCALE)
    .filter((path: Path) => path.length > 2)
    .map(toRing)
}
