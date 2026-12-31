import type { Tile } from '@padhang/terrain/grid'
import type { Person } from './layout'

/** Tiles from which someone looks at Bagus as he comes. */
export const TALKING = 2.5

/** Whom he walks into with a step from a tile. Only then can he talk with them. */
export const personHit = (people: readonly Person[] | undefined, from: Tile, dx: number, dz: number): Person | null =>
  people?.find(({ at }) => at.x === from.x + dx && at.z === from.z + dz) ?? null
