/** An area of tiles. x grows east, z grows south; (x, z) is the north-west corner. */
export type Rect = { x: number; z: number; w: number; d: number }
export type Tile = { x: number; z: number }

/** The ground is built in blocks of this many tiles to a side. */
export const CHUNK = 10
/** The game only draws what touches 5 x 5 blocks, Bagus in the middle one: at least 20 tiles each way from him. */
export const VISIBLE = 5 * CHUNK

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.z < b.z + b.d && a.z + a.d > b.z
}

export function contains(area: Rect, t: Tile): boolean {
  return t.x >= area.x && t.x < area.x + area.w && t.z >= area.z && t.z < area.z + area.d
}

export function visibleArea(center: Tile): Rect {
  const from = (at: number) => (Math.floor(at / CHUNK) - 2) * CHUNK // on the edge of a block, so that no sixth one shows
  return { x: from(center.x), z: from(center.z), w: VISIBLE, d: VISIBLE }
}
