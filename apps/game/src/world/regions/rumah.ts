import type { AreaInfo } from '../build'
import type { RegionId } from '../layout'

/** Every house has the same room for now: a bare floor. The way out leads to its door, once the village is read. */
function house(id: RegionId, name: string, people?: AreaInfo['people']): AreaInfo {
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
    ...(people && { people }),
  }
}

export const rumahBagus = house('rumah-bagus', 'Rumah Bagus')
export const rumahDesi = house('rumah-desi', 'Rumah Desi')
export const rumahRatna = house('rumah-ratna', 'Rumah Ratna')

/** The village cooperative, a small shop whose keeper stands behind the counter. Two of them stand in the village. */
const keeper = () => [{ model: 'penjaga', name: 'Penjaga Kopdes', at: { x: 4, z: 2 }, facing: 'S' as const }]
export const kopdes = house('rumah-kopdes', 'Kopdes Merah Putih', keeper())
export const kopdes2 = house('rumah-kopdes-2', 'Kopdes Merah Putih', keeper())
