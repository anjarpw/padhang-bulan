/** The grid that measures a map: a line every 10 tiles, counted from the north-west corner of the walkable box. */
import { STEP } from '@padhang/terrain/size'

/** `at` is in tiles from the map's edge, and `label` in tiles from the box's corner. */
export type GridMark = { at: number; label: number }

/** The lines along one side of a map `length` tiles long, whose box starts `origin` tiles in. */
export function gridMarks(length: number, origin: number): GridMark[] {
  const marks: GridMark[] = []
  for (let at = origin % STEP; at <= length; at += STEP) marks.push({ at, label: at - origin })
  return marks
}
