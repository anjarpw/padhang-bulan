/** One MapConfig per area: the images of its ground, and what stands on it. */
import type { Deck, MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import type { Rect } from './grid'
import type { RegionId } from './layout'
import { LEVEL_HEIGHT } from './terrain'

const gif = (path: string): SourceFile => ({ path, type: 'gif' })

/** Puts the middle of a footprint at x, z, with its ground at a level. */
const placed = (x: number, level: number, z: number) => [[1, 0, 0, x], [0, 1, 0, level * LEVEL_HEIGHT], [0, 0, 1, z], [0, 0, 0, 1]]

/** What the walking rules need to know about a house model, in units from its north-west corner. */
export type Footprint = { w: number; d: number; solid: Rect[] }

/** A Joglo: rooms in the back 5 rows, and a terrace with a chair in each back corner. `wing` is a side room. */
function joglo(w: number, d: number, wing?: 1 | -1): Footprint {
  const [west, east] = [wing === -1 ? 2 : 0, w - 1 - (wing === 1 ? 2 : 0)]
  return { w, d, solid: [{ x: 0, z: 0, w, d: 5 }, { x: west, z: 5, w: 1, d: 1 }, { x: east, z: 5, w: 1, d: 1 }] }
}

export const FOOTPRINTS: Record<string, Footprint> = {
  house: joglo(6, 8),
  'house-kecil': joglo(5, 7),
  'house-lebar': joglo(8, 8),
  'house-sayap-kanan': joglo(8, 8, 1),
  'house-sayap-kiri': joglo(8, 8, -1),
  'house-serambi': joglo(6, 10),
  'house-tinggi': joglo(6, 9),
}

/** The level of the ground in the middle of the village. */
const VILLAGE = 14
/** Only houses with `to` can be entered. `x` and `z` are the north-west corner. */
export const HOUSES: { name: string; model: string; x: number; z: number; wing?: 1 | -1; to?: RegionId }[] = [
  { name: 'Rumah Bagus', model: 'house', x: 40, z: 38, to: 'rumah-bagus' },
  { name: 'Rumah Desi', model: 'house-sayap-kanan', x: 26, z: 52, wing: 1, to: 'rumah-desi' },
  { name: 'Rumah Ratna', model: 'house-serambi', x: 16, z: 36, to: 'rumah-ratna' },
  { name: 'Rumah Kecil', model: 'house-kecil', x: 26, z: 39 },
  { name: 'Rumah Lebar', model: 'house-lebar', x: 14, z: 53 },
  { name: 'Rumah Sayap', model: 'house-sayap-kiri', x: 25, z: 66, wing: -1 },
  { name: 'Rumah Tinggi', model: 'house-tinggi', x: 25, z: 24 },
  { name: 'Rumah Serambi', model: 'house-plan-veranda', x: 5, z: 36 },
  { name: 'Rumah Silang', model: 'house-plan-cross', x: 3, z: 53 },
  { name: 'Rumah Sayap Tiga', model: 'house-plan-wings', x: 12, z: 24 },
]

/** An arched bridge over the village river, two tiles wide. The banks are at the same level on both sides. */
const bridge = (z: number, level: number): Deck => ({ x: 63, z, w: 10, d: 2, level, top: level + 2 })
/** The road to the beach crosses the middle one. */
export const BRIDGES = [bridge(19, 16.5), bridge(48, 14), bridge(76, 12)]
/** The pier at the beach, a little above the sand so that its planks stay clear of it. */
export const DERMAGA: Deck = { x: 34, z: 29, w: 15, d: 2, level: 1.25 }

/** The trees of models/trees.glb. The model tree_NxN is N tiles wide. */
export const TREES = 'models/trees.glb'
const trees = (...sizes: number[]): SourceFile => ({ path: TREES, type: 'glb', nodes: sizes.map((n) => `tree_${n}x${n}`) })

const ground = (id: RegionId, water = false): MapConfig => ({
  name: id,
  zoning: gif(`maps/${id}/zoning.gif`),
  elevation: gif(`maps/${id}/elevation.gif`),
  ...(water && { waterLevel: gif(`maps/${id}/water-level.gif`) }),
  Objects: [],
})

/** Plan houses have their footprint in plans.json. */
export function areaConfigs(plans: Record<string, { foundation: number[]; rooms: number[][] }>) {
  const footprints: Record<string, Footprint> = { ...FOOTPRINTS }
  for (const [model, { foundation: [w, d], rooms }] of Object.entries(plans)) {
    footprints[model] = { w, d, solid: rooms.map(([x1, z1, x2, z2]) => ({ x: x1, z: z1, w: x2 - x1 + 1, d: z2 - z1 + 1 })) }
  }

  const village: ObjectDescription[] = [
    ...HOUSES.map(({ model, x, z }): ObjectDescription => ({
      types: 'determined-single',
      source: { path: `models/${model}.glb`, type: 'glb' },
      transform: placed(x + footprints[model].w / 2, VILLAGE, z + footprints[model].d / 2),
    })),
    { types: 'determined-many', source: trees(3, 4), area: gif('maps/desa/trees.gif') },
  ]
  const forest: ObjectDescription[] = [
    // the old banyan beside the clearing
    { types: 'determined-single', source: trees(7), transform: placed(14.5, 12, 24.5) },
    { types: 'determined-many', source: trees(3, 4, 5), area: gif('maps/hutan/trees.gif') },
    { types: 'random-many', sources: [trees(3, 4), trees(5, 6)], probabilityOfSeeding: 0.06, area: gif('maps/hutan/random-trees.gif') },
  ]

  const configs: Record<RegionId, MapConfig> = {
    desa: { ...ground('desa', true), Objects: village, decks: BRIDGES },
    hutan: { ...ground('hutan', true), Objects: forest },
    lembah: ground('lembah', true),
    bukit: ground('bukit'),
    pantai: { ...ground('pantai', true), decks: [DERMAGA] },
    gua: ground('gua', true),
    'rumah-bagus': ground('rumah-bagus'),
    'rumah-desi': ground('rumah-desi'),
    'rumah-ratna': ground('rumah-ratna'),
  }
  return { configs, footprints }
}
