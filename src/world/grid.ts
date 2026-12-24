/** An area of tiles. x grows east, z grows south; (x, z) is the north-west corner. */
export type Rect = { x: number; z: number; w: number; d: number }
export type Tile = { x: number; z: number }

/** The game only draws what touches this many tiles around Bagus. Downhill, the camera sees up to 28 tiles away. */
export const VISIBLE = 56
export const CHUNK = 10

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.z < b.z + b.d && a.z + a.d > b.z
}

export function contains(area: Rect, t: Tile): boolean {
  return t.x >= area.x && t.x < area.x + area.w && t.z >= area.z && t.z < area.z + area.d
}

export function visibleArea(center: Tile): Rect {
  return { x: center.x - VISIBLE / 2, z: center.z - VISIBLE / 2, w: VISIBLE, d: VISIBLE }
}
