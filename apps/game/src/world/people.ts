import type { Tile } from '@padhang/terrain/grid'
import type { Person } from './layout'
import { swept } from './map'

/** Tiles from which someone looks at Bagus as he comes. */
export const TALKING = 2.5

/** Whom he walks into with a step from a place, each way -1, 0 or 1. Only then can he talk with them. */
export const personHit = (people: readonly Person[] | undefined, from: Tile, dx: number, dz: number): Person | null => {
  const [x, z] = [from.x + 0.5, from.z + 0.5]
  return people?.find(({ at }) => swept({ ...at, w: 1, d: 1 }, x, z, x + dx / 2, z + dz / 2)) ?? null
}
