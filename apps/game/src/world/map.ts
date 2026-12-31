import type { GroundSpec } from '@padhang/terrain/ground'
import { contains, type Rect, type Tile } from '@padhang/terrain/grid'
import { deckLevel, deckPlace, type Exit, type MapObject, type Person, type RegionId } from './layout'
import type { Pasture } from './pasture'
import { SEA_LEVEL } from '@padhang/terrain/terrain'

export type RegionSpec = Omit<GroundSpec, 'objects'> & {
  id: RegionId
  name: string
  /** Extra land drawn around it, so the camera never sees the end of the world. */
  margin: number
  start: Tile
  height: (x: number, z: number) => number
  /** Whether the ground at a place can be walked on. Left out, all dry ground can. */
  walkable?: (x: number, z: number) => boolean
  light: { sky: number; sun: number; ambient: number; lantern?: boolean }
  objects: MapObject[]
  exits: Exit[]
  /** Who stands there. Bagus walks around them. */
  people?: Person[]
  /** Where animals roam. They step aside for Bagus. */
  pastures?: Pasture[]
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
    this.objects = spec.objects.map((o) => ({ ...o, level: o.level ?? this.heightAt(o.at?.x ?? o.x + o.w / 2, o.at?.z ?? o.z + o.d / 2) }))
    for (const o of this.objects) {
      for (let x = o.x; x < o.x + o.w; x++) {
        for (let z = o.z; z < o.z + o.d; z++) {
          if (o.kind === 'deck' && !covers(o, { x, z })) continue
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
    return deck ? deckLevel(deck, x, z) : (this.floorAt(t) ?? this.heightAt(x, z))
  }

  /** The height someone stands on in this tile, or null when nobody can stand here. */
  standingLevel(t: Tile): number | null {
    if (!contains(this.spec.bounds, t)) return null
    if (this.spec.people?.some(({ at }) => at.x === t.x && at.z === t.z)) return null
    if (this.at(t).some((o) => !o.walkable && (!o.solid || o.solid.some((r) => contains(r, t))))) return null
    const deck = this.deckAt(t)
    if (deck) return deckLevel(deck, t.x + 0.5, t.z + 0.5)
    const floor = this.floorAt(t)
    if (floor !== null) return floor
    const [x, z] = [t.x + 0.5, t.z + 0.5]
    const drawn = this.spec.walkable?.(x, z)
    if (drawn === false) return null
    const level = this.heightAt(x, z)
    // ground drawn as explorable is walked on, water or not
    const wet = !drawn && (this.spec.water?.(x, z) ?? -1) > 0 && level < this.waterLevelAt(x, z)
    return wet ? null : level
  }

  /**
   * Bagus can climb or go down at most one level per tile. Decks have steps, so any height is
   * fine there, but their railings mean he can only get on and off past their ends. A diagonal step is a bit
   * longer, so it may climb a bit more, but it never cuts across a blocked corner.
   */
  canStep(from: Tile, to: Tile): boolean {
    const a = this.standingLevel(from)
    const b = this.standingLevel(to)
    if (a === null || b === null) return false
    const [under, ahead] = [this.deckAt(from), this.deckAt(to)]
    if (under && ahead) return true
    if (under) return pastEnd(under, to)
    if (ahead) return pastEnd(ahead, from)
    const kerb = (t: Tile) => this.spec.kerb?.(t.x + 0.5, t.z + 0.5) ?? 0
    const rise = Math.abs(a - kerb(from) - (b - kerb(to)))
    if (from.x === to.x || from.z === to.z) return rise <= 1
    const cornersFree = this.standingLevel({ x: from.x, z: to.z }) !== null && this.standingLevel({ x: to.x, z: from.z }) !== null
    return cornersFree && rise <= Math.SQRT2
  }

  exitAt(t: Tile): Exit | null {
    return this.spec.exits.find((e) => contains(e.area, t)) ?? null
  }

  private at(t: Tile): PlacedObject[] {
    return this.occupied.get(`${t.x},${t.z}`) ?? []
  }

  /** The floor of something Bagus can step onto, such as a terrace. */
  private floorAt(t: Tile): number | null {
    const o = this.at(t).find((o) => o.floor !== undefined && (!o.floored || o.floored.some((r) => contains(r, t))))
    return o ? o.level + o.floor! : null
  }

  private deckAt(t: Tile): PlacedObject | undefined {
    return this.at(t).find((o) => o.kind === 'deck')
  }
}

/** The middle of a tile, along and across a deck. */
function onDeck(o: MapObject, t: Tile) {
  const [along, aside] = deckPlace(o, t.x + 0.5, t.z + 0.5)
  return { pastEnds: Math.abs(along) > o.deck!.length / 2, beside: Math.abs(aside) > o.deck!.width / 2 + 1e-6 }
}

export function covers(deck: MapObject, t: Tile): boolean {
  const { pastEnds, beside } = onDeck(deck, t)
  return !pastEnds && !beside
}

function pastEnd(deck: MapObject, t: Tile): boolean {
  const { pastEnds, beside } = onDeck(deck, t)
  return pastEnds && !beside
}
