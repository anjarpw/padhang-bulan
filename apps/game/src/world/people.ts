import type { Tile } from '@padhang/terrain/grid'
import type { Person } from './layout'

/** Tiles from which one can talk with someone. */
export const TALKING = 2.5

/** Who is close enough to talk with, the nearest first. */
export function personNear(people: readonly Person[] | undefined, { x, z }: Tile): Person | null {
  const far = ({ at }: Person) => Math.hypot(at.x - x, at.z - z)
  return (people ?? []).filter((p) => far(p) <= TALKING).sort((a, b) => far(a) - far(b))[0] ?? null
}
