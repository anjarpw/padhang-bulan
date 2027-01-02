/**
 * How each zone of a map looks, by the word it is named with: the colour of its ground, what grows or lies on it,
 * how often and where, and what its cliffs are faced with. A map may name a zone by any word. One that is not
 * described here has only the colour it was painted.
 *
 * Zones may overlap. The ground has the colour of the one drawn last, and grows what each of them does.
 */
import { KINDS } from './kinds'

/** Single things, at places spread evenly over each tile. */
export type Strewn = {
  item: 'lawn' | 'clod' | 'cobble' | 'bush' | 'frond' | 'broadleaf'
  /** Places tried in a tile, across and down. */
  places: [number, number]
  /** Of them that are used, from 0 to 1. */
  share: number
  /** The smallest, and how much more the biggest is. */
  size: [number, number]
  /** Many of them small and few big. */
  squared?: boolean
  /** How tall the shortest stands, and how much more the tallest, as times its usual height. Few are tall. */
  tall?: [number, number]
}
/** Clumps of tall grass and of alang-alang in drifts, with tall bushes among them. */
export type Thicket = { item: 'thicket'; places: [number, number]; /** of the drifts, mostly alang-alang */ alang: number; /** of the clumps of alang-alang that would fill them, how many stand */ plumes: number; /** the chance of a bush in a tile */ bushes: number }
/** Flat stones in rows along a road. */
export type Paving = { item: 'paving' }
export type Growth = Strewn | Thicket | Paving

export type Look = {
  /** Of the ground of a zone of the map's own. The built-in kinds keep theirs. */
  color?: string
  /** A marker, only to document the map: it is not seen, and nothing grows for it. */
  hidden?: boolean
  /** What the steep faces raised from it show: cut stones, unless it is `bare`. */
  cliff?: 'stones' | 'bare'
  /** What is strewn over it. */
  grows?: Growth[]
}

const garden: Look = {
  color: '#567a30',
  grows: [{ item: 'thicket', places: [3, 2], alang: 0.5, plumes: 0.6, bushes: 0.12 }],
}

export const ZONING: Record<string, Look> = {
  water: { cliff: 'bare' },
  sand: {},
  gravel: { grows: [{ item: 'paving' }] },
  rock: { grows: [{ item: 'cobble', places: [3, 2], share: 1, size: [1.6, 1.5] }] },
  /** Bare earth heaped in clumps. */
  soil: { color: '#5e3b24', grows: [{ item: 'clod', places: [4, 3], share: 0.8, size: [0.07, 0.21], squared: true }] },
  /** Short thick grass and bushes of middle size, as round the fences of a house. */
  grass: {
    color: '#667a34',
    grows: [
      { item: 'lawn', places: [8, 6], share: 0.83, size: [0.8, 0.4], tall: [0.7, 1.3] },
      { item: 'bush', places: [2, 1], share: 0.35, size: [0.4, 0.3] },
    ],
  },
  garden,
  /** Dark ground that the leaves of a rainforest come out of. */
  forest: {
    color: '#18290f',
    grows: [
      { item: 'frond', places: [1, 1], share: 0.8, size: [1.35, 1.35] },
      { item: 'broadleaf', places: [1, 1], share: 0.7, size: [1.15, 1.1] },
    ],
  },
  /** The ground of a house: soil and grass are drawn over it. */
  residential: { hidden: true, color: '#d08040' },
  auto: garden, // ground that no zone is painted on
}

/** The look of a zone, by its name. One of a group is named `kind@group`, and looks as its kind does. */
export const lookOf = (name: string): Look => ZONING[name] ?? ZONING[name.split('@')[0]] ?? {}

/** The name of a kind of ground, by its number, among the built-in ones and those of a map. */
export const nameOf = (kind: number, own: readonly { name: string }[] = []): string => [...KINDS, ...own.map((zone) => zone.name)][kind]
