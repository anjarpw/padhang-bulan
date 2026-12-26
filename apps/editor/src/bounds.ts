/** Where each area can be walked, and how much ground is drawn around that. */
import type { Image } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { PIXELS } from '@padhang/terrain/groundMap'
import type { Heights } from '@padhang/terrain/heights'
import { box, intersect, moved, type Region } from '@padhang/terrain/shapes'
import { frameOf, shifted, type Frame, type MapSize } from '@padhang/terrain/size'
import type { AreaInfo } from '../../game/src/world/build'
import { AREAS } from '../../game/src/world/regions'

export type Layers = { zones: Map<number, Region>; explorable: Region; heights: Heights }

/** The size saved with the area, or else the one the game has. Null when there is neither. */
export function frameFor(area: string, saved: MapSize | null): Frame | null {
  if (saved) return frameOf(saved)
  const spec = (AREAS as Record<string, AreaInfo | undefined>)[area]
  return spec ? { w: spec.bounds.w, d: spec.bounds.d, margin: spec.margin } : null
}

/**
 * The frame a saved picture of the walkable path was made at: the box of `frame`, with whatever padding its
 * size shows. Null when it fits none. A map saved with another padding can so be opened as it is, and resized.
 */
export function madeAt(picture: { width: number; height: number }, frame: Frame): Frame | null {
  const margin = (picture.width / PIXELS - frame.w) / 2
  const fits = Number.isInteger(margin) && margin >= 0 && picture.height === (frame.d + 2 * margin) * PIXELS
  return fits ? { ...frame, margin } : null
}

/** The walkable box, in tiles from the map's north-west corner. */
export const boxOf = ({ w, d, margin }: Frame): Rect => ({ x: margin, z: margin, w, d })

/** The size of a map's pictures. Pictures of cell corners are one more each way. */
export const pixelsOf = ({ w, d, margin }: Frame) => ({ width: (w + 2 * margin) * PIXELS, height: (d + 2 * margin) * PIXELS })

/** How many pixels further into the old picture the new one starts, with the box's north-west corner staying put. */
const shiftOf = (from: Frame, to: Frame) => (from.margin - to.margin) * PIXELS

/**
 * One of the game's own pictures at the size of the map. The game's are drawn for the size it has, `game`, and
 * the editor leaves them alone. `extra` is 1 for pictures of corners. Null means it fits neither.
 */
export function gamePicture(found: Image, extra: number, game: Frame | null, frame: Frame): Image | null {
  const fits = (f: Frame) => found.width === pixelsOf(f).width + extra && found.height === pixelsOf(f).height + extra
  if (!game || !fits(game)) return fits(frame) ? found : null
  const into = { width: pixelsOf(frame).width + extra, height: pixelsOf(frame).height + extra }
  return { ...into, rgb: shifted(found.rgb, found.width, into, shiftOf(game, frame), null, 3) }
}

/** The map's layers at another size. What was walkable outside the old box is left behind. */
export function reframed({ zones, explorable, heights }: Layers, from: Frame, to: Frame): Layers {
  const by = to.margin - from.margin
  const land = box({ x: 0, z: 0, w: to.w + 2 * to.margin, d: to.d + 2 * to.margin })
  const corners = { width: pixelsOf(to).width + 1, height: pixelsOf(to).height + 1 }
  return {
    zones: new Map([...zones].map(([kind, region]) => [kind, intersect(moved(region, by), land)])),
    explorable: intersect(intersect(moved(explorable, by), moved(box(boxOf(from)), by)), box(boxOf(to))),
    heights: { ...corners, units: shifted(heights.units, heights.width, corners, shiftOf(from, to), null) },
  }
}
