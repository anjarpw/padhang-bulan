import type { GroundSpec } from '@padhang/terrain/ground'
import { contains, type Rect, type Tile } from '@padhang/terrain/grid'
import { deckLevel, deckPlace, type Exit, type MapObject, type Person, type RegionId } from './layout'
import type { Pasture } from './pasture'
import { LEVEL_HEIGHT, SEA_LEVEL } from '@padhang/terrain/terrain'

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

const STEEPEST = 1 // units up for each unit along: ground steeper than this can't be stood on
const KERB = 2 // levels: a raise no higher than this is a kerb, which is stepped up; a higher one is a bank
const BODY = 0.25 // tiles from the middle of someone walking to their sides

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
      // each tile it or a box of it reaches into, which may be only a part of one
      const keys = new Set<string>()
      for (const r of [o, ...(o.solid ?? [])]) {
        for (let x = Math.floor(r.x); x < r.x + r.w; x++) {
          for (let z = Math.floor(r.z); z < r.z + r.d; z++) {
            if (o.kind !== 'deck' || covers(o, { x, z })) keys.add(`${x},${z}`)
          }
        }
      }
      for (const key of keys) this.occupied.set(key, [...(this.occupied.get(key) ?? []), o])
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
    // someone standing in the middle of the tile would be in it
    if (this.boxes(t).some((r) => swept(r, t.x + 0.5, t.z + 0.5, t.x + 0.5, t.z + 0.5))) return null
    const deck = this.deckAt(t)
    if (deck) return deckLevel(deck, t.x + 0.5, t.z + 0.5)
    const floor = this.floorAt(t)
    if (floor !== null) return floor
    const [x, z] = [t.x + 0.5, t.z + 0.5]
    const drawn = this.spec.walkable?.(x, z)
    if (drawn === false || this.slopeAt(x, z) > STEEPEST) return null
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
    // nothing stands in the way between the two, on them or on the tiles a diagonal step passes
    const near = [from, to, { x: from.x, z: to.z }, { x: to.x, z: from.z }]
    if (near.some((t) => this.boxes(t).some((r) => swept(r, from.x + 0.5, from.z + 0.5, to.x + 0.5, to.z + 0.5)))) return false
    const [under, ahead] = [this.deckAt(from), this.deckAt(to)]
    if (under && ahead) return true
    if (under) return pastEnd(under, to)
    if (ahead) return pastEnd(ahead, from)
    const rise = Math.abs(b - a - this.kerbBetween(from.x + 0.5, from.z + 0.5, to.x + 0.5, to.z + 0.5))
    if (from.x === to.x || from.z === to.z) return rise <= 1
    const cornersFree = this.standingLevel({ x: from.x, z: to.z }) !== null && this.standingLevel({ x: to.x, z: from.z }) !== null
    return cornersFree && rise <= Math.SQRT2
  }

  /** How much of the way up from one place to another is a kerb's, which counts for no climb. */
  private kerbBetween(ax: number, az: number, bx: number, bz: number): number {
    const raise = (this.spec.kerb?.(bx, bz) ?? 0) - (this.spec.kerb?.(ax, az) ?? 0)
    return Math.abs(raise) <= KERB ? raise : 0
  }

  /** How steep the ground is across the tile round a place, its kerbs left out. */
  private slopeAt(x: number, z: number): number {
    const climb = (ax: number, az: number, bx: number, bz: number) => this.heightAt(bx, bz) - this.heightAt(ax, az) - this.kerbBetween(ax, az, bx, bz)
    return Math.hypot(climb(x - 0.5, z, x + 0.5, z), climb(x, z - 0.5, x, z + 0.5)) * LEVEL_HEIGHT
  }

  exitAt(t: Tile): Exit | null {
    return this.spec.exits.find((e) => contains(e.area, t)) ?? null
  }

  /** What stands in the way in a tile, as boxes. */
  private boxes(t: Tile): Rect[] {
    return this.at(t).flatMap((o) => (o.walkable ? [] : (o.solid ?? [o])))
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

/** Whether someone walking straight from a to b would meet a box. Only touching it is not meeting it. */
function swept(r: Rect, ax: number, az: number, bx: number, bz: number): boolean {
  let [enter, leave] = [0, 1]
  for (const [a, d, low, high] of [[ax, bx - ax, r.x - BODY, r.x + r.w + BODY], [az, bz - az, r.z - BODY, r.z + r.d + BODY]]) {
    if (d === 0) {
      if (a <= low || a >= high) return false
      continue
    }
    const [one, other] = [(low - a) / d, (high - a) / d]
    enter = Math.max(enter, Math.min(one, other))
    leave = Math.min(leave, Math.max(one, other))
  }
  return enter < leave - 1e-9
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
