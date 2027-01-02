import type { Rect, Tile } from '@padhang/terrain/grid'

export type Facing = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
export type RegionId = 'desa' | 'hutan' | 'lembah' | 'bukit' | 'pantai' | 'gua' | 'rumah-bagus' | 'rumah-desi' | 'rumah-ratna' | 'rumah-kopdes' | 'rumah-kopdes-2'

export type Kind =
  | 'house' | 'deck' | 'tree' | 'palm' | 'rock' | 'flower' | 'cave' | 'crystal'
  | 'wall' | 'bed' | 'table' | 'stove' | 'rug' | 'fence'
  | 'soil' | 'hay' | 'pond' | 'mud'

/**
 * A long block that stands in the way, turned and tilted as it lies: from the middle of one end of its foot to that
 * of the other, each as x, level and z, and how wide it is across.
 */
export type Slab = { from: [number, number, number]; to: [number, number, number]; wide: number }

export type MapObject = Rect & {
  id: string
  kind: Kind
  /** The file in public/models to draw it with, when it isn't the one named after its kind. */
  model?: string
  /** In tiles. */
  height: number
  walkable: boolean
  /** The parts that block, when it isn't all of it. Bagus can walk on the rest. */
  solid?: Rect[]
  /** What blocks, where it does not lie square with the tiles, as a fence does: these, in place of `solid`. */
  slabs?: Slab[]
  /** A house as it stands: the corners of its floor in turn, and of each of its rooms. */
  outline?: { base: [number, number][]; rooms: [number, number][][] }
  /** How far the walkable part is above the ground it stands on, in levels. */
  floor?: number
  /** The parts that have that floor, when it isn't all of it, as under a house that stands at a slant. */
  floored?: Rect[]
  /** A house raised over a slope: the stone under its footprint, `depth` units down. */
  plinth?: { w: number; d: number; depth: number }
  /** The ground level it stands on. Left out, it uses the ground at its middle. */
  level?: number
  /** Decks only: how long and wide it is, the levels of its two ends, and how far its middle arches above them. */
  deck?: { length: number; width: number; ends: [number, number]; rise?: number; ramp?: number; bare?: boolean }
  color?: number
  /** What animals roam around: its edge, in turn. */
  rim?: [number, number][]
  /** The haystacks of a cluster, by the tiles each stands on. */
  stacks?: Rect[]
  /** Where to draw its middle, when that isn't the middle of its tiles. */
  at?: { x: number; z: number }
  /** The 4x4 transform it was placed with, when that turns or shears it. */
  transform?: number[][]
}

/** Walking onto this area leads to another region. Doors sit on tiles that otherwise block. */
export type Exit = { area: Rect; to: RegionId; at: Tile; facing: Facing }

/** Someone of the village, drawn with public/models/<model>.glb. */
export type Person = { model: string; name: string; at: Tile; facing: Facing }

/** Where a place is on a deck, turned as it is: how far along from its middle, and how far to one side. */
export function deckPlace({ at, transform }: MapObject, x: number, z: number): [number, number] {
  const [cos, sin] = [transform![0][0], transform![2][0]]
  const [dx, dz] = [x - at!.x, z - at!.z]
  return [dx * cos + dz * sin, dz * cos - dx * sin]
}

/**
 * How much of its arch a deck has reached, from 0 at the ends to 1. `ramp` is the share of the length that each end
 * climbs over, with the deck level between them; at a half the arch is round.
 */
export const archAt = (t: number, ramp = 0.5) => Math.sin((Math.PI / 2) * Math.min(1, t / ramp, (1 - t) / ramp))

/** Height of a deck, in levels, from 0 at one end to 1 at the other. */
export function deckProfile({ ends: [from, to], rise = 0, ramp }: NonNullable<MapObject['deck']>, along: number): number {
  const t = Math.min(1, Math.max(0, along))
  return from + (to - from) * t + rise * archAt(t, ramp)
}

export const deckLevel = (o: MapObject, x: number, z: number) => deckProfile(o.deck!, deckPlace(o, x, z)[0] / o.deck!.length + 0.5)
