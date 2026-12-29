/** The saved SVG map, made into the triangles the game walks on and draws. */
import { bareFrom, raiseFrom } from './bevel'
import { heightsFromContours, STEP } from './contours'
import type { Polygon } from './polygonGround'
import { meshFromPaths } from './tin'
import type { Point } from './shapes'
import { gridOf, readSvg } from './svgMap'
import { palette } from './zones'

export function polygonFromSvg(text: string): Polygon {
  const { map, own } = readSvg(text)
  const { width, height } = gridOf(map.frame)
  const heights = heightsFromContours(map.contours, width, height)
  const mesh = meshFromPaths(map, map.contours, heights)
  const bare = bareFrom(map.contours, heights, STEP)
  const raise = raiseFrom(map.contours.bevels ?? [], map.frame)

  // a corner on an upright step has one height for the triangles above it and another for those below
  const known = new Map<string, number>()
  const made: Polygon = { ...mesh, vertices: [], heights: [], raised: [], banks: [], palette: palette(own) }
  made.triangles = mesh.triangles.map((t) => {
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
  return made
}
