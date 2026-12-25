/** One MapConfig per area: the images of its ground, and what stands on it. */
import type { Deck, MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import type { Rect } from '@padhang/terrain/grid'
import type { RegionId } from './layout'
import type plans from './plans.json'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'

const gif = (path: string): SourceFile => ({ path, type: 'gif' })

/** Puts the middle of a footprint at x, z, with its ground at a level. */
const placed = (x: number, level: number, z: number) => [[1, 0, 0, x], [0, 1, 0, level * LEVEL_HEIGHT], [0, 0, 1, z], [0, 0, 0, 1]]

/** What the walking rules need to know about a house model, in units from its north-west corner. */
export type Footprint = { w: number; d: number; solid: Rect[] }

/** The items too big to walk through. */
const BLOCKING = ['chair']

/** The level of the ground in the middle of the village. */
const VILLAGE = 14
/** Each house is built from its plan in plans.json. Only houses with `to` can be entered. `x` and `z` are the north-west corner. */
export const HOUSES: { name: string; model: keyof typeof plans; x: number; z: number; to?: RegionId }[] = [
  { name: 'Rumah Bagus', model: 'house', x: 40, z: 38, to: 'rumah-bagus' },
  { name: 'Rumah Desi', model: 'house-sayap-kanan', x: 26, z: 52, to: 'rumah-desi' },
  { name: 'Rumah Ratna', model: 'house-serambi', x: 16, z: 36, to: 'rumah-ratna' },
  { name: 'Rumah Kecil', model: 'house-kecil', x: 26, z: 39 },
  { name: 'Rumah Lebar', model: 'house-lebar', x: 14, z: 53 },
  { name: 'Rumah Sayap', model: 'house-sayap-kiri', x: 25, z: 66 },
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

type Plan = { foundation: number[]; rooms: number[][]; items: { item: string; at: number[] }[] }

/** A house's footprint comes from its plan: the rooms and the chairs block. */
export function areaConfigs(plans: Record<string, Plan>) {
  const footprints: Record<string, Footprint> = {}
  for (const [model, { foundation: [w, d], rooms, items }] of Object.entries(plans)) {
    const solid = [
      ...rooms.map(([x1, z1, x2, z2]) => ({ x: x1, z: z1, w: x2 - x1 + 1, d: z2 - z1 + 1 })),
      ...items.filter((i) => BLOCKING.includes(i.item)).map(({ at }) => ({ x: Math.floor(at[0]), z: Math.floor(at[1]), w: 1, d: 1 })),
    ]
    footprints[model] = { w, d, solid }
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
    bukit: { ...ground('bukit'), base: 12 }, // high enough that its greys start from 12 units
    pantai: { ...ground('pantai', true), decks: [DERMAGA] },
    gua: ground('gua', true),
    'rumah-bagus': ground('rumah-bagus'),
    'rumah-desi': ground('rumah-desi'),
    'rumah-ratna': ground('rumah-ratna'),
  }
  return { configs, footprints }
}
