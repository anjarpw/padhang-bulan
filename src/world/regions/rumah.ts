import type { Tile } from '../grid'
import type { AreaInfo } from '../build'
import type { RegionId } from '../layout'

/** Every house has the same room for now: a bare floor. */
function house(id: RegionId, name: string, outside: Tile): AreaInfo {
  return {
    id,
    name,
    bounds: { x: 0, z: 0, w: 10, d: 8 },
    margin: 0,
    start: { x: 4, z: 7 },
    paleBetween: [0, 1],
    colors: { base: 0xb98a58, alt: 0xb08150, high: 0xb98a58, rock: 0xb98a58 },
    light: { sky: 0x1b1a24, sun: 1.6, ambient: 1.5 },
    exits: [{ area: { x: 4, z: 8, w: 1, d: 1 }, to: 'desa', at: outside, facing: 'S' }],
  }
}

export const rumahBagus = house('rumah-bagus', 'Rumah Bagus', { x: 42, z: 43 })
export const rumahDesi = house('rumah-desi', 'Rumah Desi', { x: 28, z: 57 })
export const rumahRatna = house('rumah-ratna', 'Rumah Ratna', { x: 18, z: 41 })
