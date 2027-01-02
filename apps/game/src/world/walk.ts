import type { Tile } from '@padhang/terrain/grid'
import type { Exit, Facing } from './layout'
import type { Region } from './map'

const FACINGS: Record<string, Facing> = {
  '0,-1': 'N', '1,-1': 'NE', '1,0': 'E', '1,1': 'SE', '0,1': 'S', '-1,1': 'SW', '-1,0': 'W', '-1,-1': 'NW',
}

export type Step = { to: Tile; facing: Facing; exit: Exit | null }

/** Tiles he goes at a press. */
const STRIDE = 0.5
/** A step is cut to this only to reach what is in the way: walls and fences end on quarters of a tile. */
const FINE = 0.25

/** The next mark of a size past a place, the way he goes. */
const next = (at: number, way: number, size: number) =>
  way === 0 ? at : (way > 0 ? Math.floor(at / size + 1e-9) + 1 : Math.ceil(at / size - 1e-9) - 1) * size

/**
 * One step in any of 8 directions, half a tile long, or as far as what is in the way. When a diagonal is blocked, he
 * slides along the obstacle in whichever straight direction is free. Doors only open when he walks straight at them.
 */
export function walk(region: Region, from: Tile, dx: number, dz: number): Step | null {
  if (dx === 0 && dz === 0) return null
  const diagonal = dx !== 0 && dz !== 0
  const ways = diagonal ? [[dx, dz], [dx, 0], [0, dz]] : [[dx, dz]]
  for (const [x, z] of ways) {
    for (const size of [STRIDE, FINE]) {
      const to = { x: next(from.x, x, size), z: next(from.z, z, size) }
      const facing = FACINGS[`${x},${z}`]
      const free = region.canWalk(from, to)
      const exit = free || !diagonal ? region.tilesUnder(to).map((t) => region.exitAt(t)).find((e) => e) : null
      if (exit) return { to: from, facing, exit }
      if (free) return { to, facing, exit: null }
    }
  }
  return { to: from, facing: FACINGS[`${dx},${dz}`], exit: null }
}
