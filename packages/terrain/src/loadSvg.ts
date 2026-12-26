/** The saved SVG map, made into the triangles the game walks on and draws. */
import { heightsFromContours } from './contours'
import type { Polygon } from './polygonGround'
import { meshOf, polygonOf } from './svgMesh'
import { gridOf, readSvg } from './svgMap'
import { palette } from './zones'

export function polygonFromSvg(text: string): Polygon {
  const { map, own } = readSvg(text)
  const { width, height } = gridOf(map.frame)
  const heights = heightsFromContours(map.contours, width, height)
  return { ...polygonOf(meshOf(map, heights), heights), palette: palette(own) }
}
