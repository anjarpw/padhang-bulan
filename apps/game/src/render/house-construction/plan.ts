/** How a house is described, in `world/plans.json`, and what its parts ask of that description. */

/** Places are in tiles, with z = 0 at the back. An area is [x1, z1, x2, z2], both ends included. */
export type HousePlan = {
  foundation: number[]
  floor: string
  floorProps?: { textureType: string }
  walls: string
  rooms: number[][]
  roofs: { type: string; area: number[]; pitch?: number; props?: { textureType?: string; 'y-shift'?: number; 'y-scale'?: number } }[]
  items: { item: string; at: number[]; facing: string; size?: number; look?: string }[]
}

/** Puts a place of the plan where it is in the model, whose middle is at 0, 0. */
export type At = (x: number, y: number, z: number) => [number, number, number]

export const inside = ([x1, z1, x2, z2]: number[], x: number, z: number) => x >= x1 && x <= x2 && z >= z1 && z <= z2

export const shiftOf = (roof: HousePlan['roofs'][number]) => roof.props?.['y-shift'] ?? 0
