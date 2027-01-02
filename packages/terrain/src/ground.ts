import type { Rect } from './grid'
import type { Face } from './polygonGround'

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
  /** The crowns of the trees, by the tiles they cover. Fallen leaves lie under them, and the grass is thinner. */
  trees?: readonly Rect[]
  /** How much of the height at a place is a raised edge, in levels, which anyone steps up without climbing. */
  kerb?: (x: number, z: number) => number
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
