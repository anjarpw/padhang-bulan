import { contains, type Rect, type Tile } from './grid'
import { deckLevel, type Exit, type MapObject, type RegionId } from './layout'
import { SEA_LEVEL } from './terrain'

export type RegionSpec = {
  id: RegionId
  name: string
  /** Where Bagus can walk. */
  bounds: Rect
  /** Extra land drawn around it, so the camera never sees the end of the world. */
  margin: number
  start: Tile
  height: (x: number, z: number) => number
  /** Distance to the edge of a path: negative on the path. */
  path?: (x: number, z: number) => number
  /** How far a point is inside water, in tiles. Negative on land. */
  water?: (x: number, z: number) => number
  /** Height of the water surface. Left out, it is sea level. */
  waterLevel?: (x: number, z: number) => number
  /** How much a point belongs to rice fields or sand, from 0 to 1. */
  field?: (x: number, z: number) => number
  sand?: (x: number, z: number) => number
  /** Grass gets paler between these two levels. */
  paleBetween: [number, number]
  colors: { base: number; alt: number; high: number; path: number; rock: number }
  light: { sky: number; sun: number; ambient: number; lantern?: boolean }
  objects: MapObject[]
  exits: Exit[]
}

export type PlacedObject = MapObject & { level: number }

/** A separate map, with the rules for where Bagus can stand and walk. */
export class Region {
  readonly spec: RegionSpec
  readonly objects: PlacedObject[]
  /** Everything that is drawn, including the land Bagus can't reach. */
  readonly land: Rect
  private readonly occupied = new Map<string, PlacedObject[]>()

  constructor(spec: RegionSpec) {
    this.spec = spec
    const { bounds: b, margin: m } = spec
    this.land = { x: b.x - m, z: b.z - m, w: b.w + 2 * m, d: b.d + 2 * m }
    this.objects = spec.objects.map((o) => ({ ...o, level: o.level ?? this.heightAt(o.x + o.w / 2, o.z + o.d / 2) }))
    for (const o of this.objects) {
      for (let x = o.x; x < o.x + o.w; x++) {
        for (let z = o.z; z < o.z + o.d; z++) {
          const key = `${x},${z}`
          this.occupied.set(key, [...(this.occupied.get(key) ?? []), o])
        }
      }
    }
  }

  heightAt(x: number, z: number): number {
    return this.spec.height(x, z)
  }

  waterLevelAt(x: number, z: number): number {
    return this.spec.waterLevel?.(x, z) ?? SEA_LEVEL
  }

  /** The surface at any point, including decks. */
  surfaceAt(x: number, z: number): number {
    const t = { x: Math.floor(x), z: Math.floor(z) }
    const deck = this.deckAt(t)
    return deck ? deckLevel(deck, x) : (this.floorAt(t) ?? this.heightAt(x, z))
  }

  /** The height someone stands on in this tile, or null when nobody can stand here. */
  standingLevel(t: Tile): number | null {
    if (!contains(this.spec.bounds, t)) return null
    if (this.at(t).some((o) => !o.walkable && (!o.solid || o.solid.some((r) => contains(r, t))))) return null
    const deck = this.deckAt(t)
    if (deck) return deckLevel(deck, t.x + 0.5)
    const floor = this.floorAt(t)
    if (floor !== null) return floor
    const [x, z] = [t.x + 0.5, t.z + 0.5]
    const level = this.heightAt(x, z)
    const wet = (this.spec.water?.(x, z) ?? -1) > 0 && level < this.waterLevelAt(x, z)
    return wet ? null : level
  }

  /**
   * Bagus can climb or go down at most one level per tile. Decks have steps, so any height is
   * fine there, but their railings mean he can only walk along them. A diagonal step is a bit
   * longer, so it may climb a bit more, but it never cuts across a blocked corner.
   */
  canStep(from: Tile, to: Tile): boolean {
    const a = this.standingLevel(from)
    const b = this.standingLevel(to)
    if (a === null || b === null) return false
    const decks = Number(!!this.deckAt(from)) + Number(!!this.deckAt(to))
    if (decks > 0) return decks === 2 || from.z === to.z
    if (from.x === to.x || from.z === to.z) return Math.abs(a - b) <= 1
    const cornersFree = this.standingLevel({ x: from.x, z: to.z }) !== null && this.standingLevel({ x: to.x, z: from.z }) !== null
    return cornersFree && Math.abs(a - b) <= Math.SQRT2
  }

  exitAt(t: Tile): Exit | null {
    return this.spec.exits.find((e) => contains(e.area, t)) ?? null
  }

  private at(t: Tile): PlacedObject[] {
    return this.occupied.get(`${t.x},${t.z}`) ?? []
  }

  /** The floor of something Bagus can step onto, such as a terrace. */
  private floorAt(t: Tile): number | null {
    const o = this.at(t).find((o) => o.floor !== undefined)
    return o ? o.level + o.floor! : null
  }

  private deckAt(t: Tile): PlacedObject | undefined {
    return this.at(t).find((o) => o.kind === 'deck')
  }
}
