/** The saved SVG map, made into the triangles the game walks on and draws. */
import { bareFrom, raiseFrom } from './bevel'
import { heightsFromContours, STEP } from './contours'
import type { Polygon } from './polygonGround'
import { meshFromPaths, type MeshTold } from './tin'
import type { Point } from './shapes'
import { gridOf, pointsOfPath, readSvg } from './svgMap'
import { KINDS, palette } from './zones'
import { lookOf } from './zoning'

/** Tiles between the points of a guide line's curves: close enough that a small round corner stays round. */
const GUIDE_STEP = 0.15

/** What is done to a saved map, in turn. */
export const TASKS = ['read', 'heights', 'cut', 'triangulate', 'refine', 'zones', 'raise'] as const
export type Task = (typeof TASKS)[number]
export type Told = (task: Task, done: number, total: number) => void

export function polygonFromSvg(text: string, told: Told = () => {}): Polygon {
  told('read', 0, 1)
  const { map, own } = readSvg(text)
  const { width, height } = gridOf(map.frame)
  told('heights', 0, map.contours.lines.length)
  const heights = heightsFromContours(map.contours, width, height)
  const names = [...KINDS, ...own.map((zone) => zone.name)]
  const mesh = meshFromPaths(map, map.contours, heights, told satisfies MeshTold, (kind) => !!lookOf(names[kind]).hidden)
  const bare = bareFrom(map.contours, heights, STEP)
  const raise = raiseFrom(map.contours.bevels ?? [], map.frame)

  // a corner on an upright step has one height for the triangles above it and another for those below
  const known = new Map<string, number>()
  const made: Polygon = { ...mesh, vertices: [], heights: [], raised: [], banks: [], palette: palette(own), names }
  made.triangles = mesh.triangles.map((t, n) => {
    if (n % 500 === 0) told('raise', n, mesh.triangles.length)
    const [x, z] = [0, 1].map((k) => (mesh.vertices[t[0]][k] + mesh.vertices[t[1]][k] + mesh.vertices[t[2]][k]) / 3)
    const middle: Point = [x, z]
    made.banks!.push(raise.climbs(middle))
    return t.map((v) => {
      const at = mesh.vertices[v]
      const [low, up] = [bare(at, middle), raise.at(at, middle)].map((h) => Math.round(h * 200) / 200)
      const key = `${v},${low},${up}`
      let found = known.get(key)
      if (found === undefined) {
        known.set(key, (found = made.vertices.push(at) - 1))
        made.heights.push(low + up)
        made.raised!.push(up)
      }
      return found
    }) as [number, number, number]
  })
  made.guides = Object.fromEntries((map.guides ?? []).map(({ id, d }) => [
    id,
    pointsOfPath(d, map.frame.margin, GUIDE_STEP).map(({ points, closed }) => (closed ? [...points, points[0]] : points)),
  ]))
  return made
}
