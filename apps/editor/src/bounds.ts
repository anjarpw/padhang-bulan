/** Where each area can be walked, as the game has it. The rest of its map is padding: drawn, but never explored. */
import { PIXELS } from '@padhang/terrain/groundMap'
import type { Rect } from '@padhang/terrain/grid'
import type { AreaInfo } from '../../game/src/world/build'
import { SPECS } from '../../game/src/world/regions'

/**
 * The part of an area's map that can be walked, in tiles from the map's north-west corner. Null when the game
 * knows no such area, or the map is not of its size.
 */
export function explorableOf(area: string, map: { width: number; height: number }): Rect | null {
  const spec = (SPECS as Record<string, AreaInfo | undefined>)[area]
  if (!spec) return null
  const { bounds: { w, d }, margin } = spec
  const fits = map.width === (w + 2 * margin) * PIXELS && map.height === (d + 2 * margin) * PIXELS
  return fits ? { x: margin, z: margin, w, d } : null
}
