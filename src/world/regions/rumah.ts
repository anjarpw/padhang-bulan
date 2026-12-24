import type { Tile } from '../grid'
import type { Kind, MapObject, RegionId } from '../layout'
import type { RegionSpec } from '../map'

/** Every house has the same room for now, with its own rug and bed colors. */
function house(id: RegionId, name: string, color: number, outside: Tile): RegionSpec {
  const item = (label: string, kind: Kind, x: number, z: number, w: number, d: number, height: number, walkable = false): MapObject => ({
    id: label, kind, x, z, w, d, height, walkable, level: 0, color,
  })
  return {
    id,
    name,
    bounds: { x: 0, z: 0, w: 10, d: 8 },
    margin: 0,
    start: { x: 4, z: 7 },
    height: () => 0,
    paleBetween: [0, 1],
    colors: { base: 0xb98a58, alt: 0xb08150, high: 0xb98a58, path: 0xb98a58, rock: 0xb98a58 },
    light: { sky: 0x1b1a24, sun: 1.6, ambient: 1.5 },
    objects: [
      { ...item('Dinding utara', 'wall', 0, 0, 10, 1, 2.6), color: undefined },
      { ...item('Dinding timur', 'wall', 9, 1, 1, 7, 2.6), color: undefined },
      { ...item('Dinding barat', 'wall', 0, 1, 1, 7, 0.5), color: undefined }, // low, because the camera looks over it
      item('Tempat tidur', 'bed', 7, 1, 2, 3, 0.7),
      item('Meja', 'table', 5, 4, 2, 1, 0.8),
      item('Dapur', 'stove', 1, 1, 3, 1, 1),
      item('Tikar', 'rug', 2, 3, 3, 3, 0.03, true),
    ],
    exits: [{ area: { x: 4, z: 8, w: 1, d: 1 }, to: 'desa', at: outside, facing: 'S' }],
  }
}

export const rumahBagus = house('rumah-bagus', 'Rumah Bagus', 0xc4553f, { x: 42, z: 46 })
export const rumahDesi = house('rumah-desi', 'Rumah Desi', 0x7d6fc2, { x: 28, z: 60 })
export const rumahRatna = house('rumah-ratna', 'Rumah Ratna', 0x3f8f82, { x: 18, z: 44 })
