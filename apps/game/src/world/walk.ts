import type { Tile } from '@padhang/terrain/grid'
import type { Exit, Facing } from './layout'
import type { Region } from './map'

const FACINGS: Record<string, Facing> = {
  '0,-1': 'N', '1,-1': 'NE', '1,0': 'E', '1,1': 'SE', '0,1': 'S', '-1,1': 'SW', '-1,0': 'W', '-1,-1': 'NW',
}

export type Step = { to: Tile; facing: Facing; exit: Exit | null }

/**
 * One step in any of 8 directions. When a diagonal is blocked, he slides along the obstacle in
 * whichever straight direction is free. Doors only open when he walks straight at them.
 */
export function walk(region: Region, from: Tile, dx: number, dz: number): Step | null {
  if (dx === 0 && dz === 0) return null
  const diagonal = dx !== 0 && dz !== 0
  const ways = diagonal ? [[dx, dz], [dx, 0], [0, dz]] : [[dx, dz]]
  for (const [x, z] of ways) {
    const to = { x: from.x + x, z: from.z + z }
    const facing = FACINGS[`${x},${z}`]
    const free = region.canStep(from, to)
    const exit = free || !diagonal ? region.exitAt(to) : null
    if (exit) return { to: from, facing, exit }
    if (free) return { to, facing, exit: null }
  }
  return { to: from, facing: FACINGS[`${dx},${dz}`], exit: null }
}
