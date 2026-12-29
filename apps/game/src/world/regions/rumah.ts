import type { AreaInfo } from '../build'
import type { RegionId } from '../layout'

/** Every house has the same room for now: a bare floor. The way out leads to its door, once the village is read. */
function house(id: RegionId, name: string): AreaInfo {
  return {
    id,
    name,
    bounds: { x: 0, z: 0, w: 10, d: 8 },
    margin: 0,
    start: { x: 4, z: 7 },
    paleBetween: [0, 1],
    colors: { base: 0xb98a58, alt: 0xb08150, high: 0xb98a58 },
    light: { sky: 0x1b1a24, sun: 1.6, ambient: 1.5 },
    exits: [{ area: { x: 4, z: 8, w: 1, d: 1 }, to: 'desa', at: { x: 50, z: 47 }, facing: 'S' }],
  }
}

export const rumahBagus = house('rumah-bagus', 'Rumah Bagus')
export const rumahDesi = house('rumah-desi', 'Rumah Desi')
export const rumahRatna = house('rumah-ratna', 'Rumah Ratna')
