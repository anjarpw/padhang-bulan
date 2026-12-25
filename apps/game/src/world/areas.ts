/** One MapConfig per area: the images of its ground, and what stands on it. */
import type { Deck, MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import type { Rect } from '@padhang/terrain/grid'
import type { RegionId } from './layout'
import type plans from './plans.json'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'

const gif = (path: string): SourceFile => ({ path, type: 'gif' })

/** Puts the middle of a footprint at x, z, with its ground at a level. */
const placed = (x: number, level: number, z: number) => [[1, 0, 0, x], [0, 1, 0, level * LEVEL_HEIGHT], [0, 0, 1, z], [0, 0, 0, 1]]

/** As `placed`, and turned about the upright: degrees clockwise on the map, from running west to east. */
export function turned(x: number, level: number, z: number, degrees: number): number[][] {
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)]
  return [[cos, 0, -sin, x], [0, 1, 0, level * LEVEL_HEIGHT], [sin, 0, cos, z], [0, 0, 0, 1]]
}

/** What the walking rules need to know about a house model, in units from its north-west corner. */
export type Footprint = { w: number; d: number; solid: Rect[] }

/** The items too big to walk through. */
const BLOCKING = ['chair']

/**
 * The houses of the village; none stand there now. Each is built from its plan in plans.json, and only houses with
 * `to` can be entered. `x` and `z` are the north-west corner.
 */
export const HOUSES: { name: string; model: keyof typeof plans; x: number; z: number; to?: RegionId }[] = []

/** An arched bridge over the village river. Its ends rest on the ground, a tile onto the road at each side. */
const bridge = (x: number, z: number, degrees: number, length: number, width = 2, ramp?: number): Deck => ({
  length, width, transform: turned(x, 0, z, degrees), onBanks: true, rise: 2, ramp,
})
/** From north to south. The road to the beach crosses the middle one. */
export const BRIDGES = [bridge(58, 27, 0, 26), bridge(63, 43, 135, 27, 6, 0.15), bridge(72, 81, 135, 11)]
/** The pier at the beach, a little above the sand so that its planks stay clear of it. */
export const DERMAGA: Deck = { length: 15, width: 2, transform: turned(41.5, 1.25, 30, 0) }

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
      transform: placed(x + footprints[model].w / 2, 0, z + footprints[model].d / 2),
    })),
  ]
  const forest: ObjectDescription[] = [
    // the old banyan beside the clearing
    { types: 'determined-single', source: trees(7), transform: placed(14.5, 12, 24.5) },
    { types: 'determined-many', source: trees(3, 4, 5), area: gif('maps/hutan/trees.gif') },
    { types: 'random-many', sources: [trees(3, 4), trees(5, 6)], probabilityOfSeeding: 0.06, area: gif('maps/hutan/random-trees.gif') },
  ]

  const configs: Record<RegionId, MapConfig> = {
    desa: { name: 'desa', polygon: { path: 'maps/desa/path.json', type: 'json' }, Objects: village, decks: BRIDGES },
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
