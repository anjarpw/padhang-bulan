import type { Rect } from './grid'
import type { Face } from './polygonGround'

/** What can be kept out of a piece of ground. */
export const EXCLUDABLE = ['grass', 'rock', 'gravel', 'tree', 'bush', 'puddle'] as const
export type Excludable = (typeof EXCLUDABLE)[number]
/** An area, as its corners in turn, that some things are kept out of. */
export type Exclusion = { floor: readonly (readonly [number, number])[]; what: readonly Excludable[] }

/** The things named in a list with commas, such as "grass, rock". */
export function excludables(list: string): Excludable[] {
  return list.split(',').map((word) => word.trim()).filter(Boolean).map((word) => {
    if (!EXCLUDABLE.includes(word as Excludable)) throw new Error(`"${word}" cannot be excluded: only ${EXCLUDABLE.join(', ')}`)
    return word as Excludable
  })
}

/** What a piece of ground looks like, apart from its height. */
export type GroundSpec = {
  /** The part that matters: contour lines are drawn inside it. */
  bounds: Rect
  /** How far a point is inside water, in tiles. Negative on land. */
  water?: (x: number, z: number) => number
  /** Height of the water surface. Left out, it is sea level. */
  waterLevel?: (x: number, z: number) => number
  /** How much a point belongs to sand, from 0 to 1. */
  sand?: (x: number, z: number) => number
  /** The triangles to draw the ground as. Left out, it is one smooth piece. */
  faces?: Face[]
  /** How many pieces each side of a face is cut into, to follow ground that was flattened within it. */
  faceCuts?: number
  /** Whether a point can be walked on. Huge rocks lie only where it can't. Left out, none lie anywhere. */
  walkable?: (x: number, z: number) => boolean
  /** What stands on the ground, by the tiles it covers, for the rocks to keep clear of. */
  objects?: readonly Rect[]
  /** The floors of what is built on the ground, as their corners in turn. Nothing grows or lies on them. */
  built?: readonly (readonly (readonly [number, number])[])[]
  /** Areas that something is to be kept out of, such as the grass out from under a deck. */
  excluded?: readonly Exclusion[]
  /** The crowns of the trees, by the tiles they cover. Fallen leaves lie under them, and the grass is thinner. */
  trees?: readonly Rect[]
  /** Paths of stepping stones, each by its places in turn, `width` tiles from side to side. */
  trails?: readonly { points: readonly (readonly [number, number])[]; width: number }[]
  /** How much of the height at a place is a raised edge, in levels, which anyone steps up without climbing. */
  kerb?: (x: number, z: number) => number
  /** Whether a place is road, walked on or not. Only its own pebbles lie on it, and no tree stands there. */
  road?: (x: number, z: number) => boolean
  /** Nothing grows here, so only stones lie on the slopes. */
  bare?: boolean
  /** No scrub, brushwood or stones lie on it. */
  clean?: boolean
  /** False for no huge rocks where one cannot walk. */
  boulders?: boolean
  /** Raised ground that cannot be walked on is grown over with tall grass, ferns, flowers, bushes, pines and bamboo. */
  overgrown?: boolean
  /** Grass gets paler between these two levels. */
  paleBetween: [number, number]
  colors: { base: number; alt: number; high: number; slopes?: readonly number[] } // `slopes` replaces the steepness chart
}

/** Enough of a piece of ground to draw it. */
export type Ground = {
  spec: GroundSpec
  heightAt(x: number, z: number): number
  waterLevelAt(x: number, z: number): number
}
