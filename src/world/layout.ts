import type { Rect, Tile } from './grid'

export type Facing = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
export type RegionId = 'desa' | 'hutan' | 'lembah' | 'bukit' | 'pantai' | 'gua' | 'rumah-bagus' | 'rumah-desi' | 'rumah-ratna'

export type Kind =
  | 'house' | 'deck' | 'tree' | 'palm' | 'rock' | 'flower' | 'cave' | 'crystal'
  | 'wall' | 'bed' | 'table' | 'stove' | 'rug'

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
  /** How far the walkable part is above the ground it stands on, in levels. */
  floor?: number
  /** The ground level it stands on. Left out, it uses the ground at its middle. */
  level?: number
  /** Decks only: the level in the middle. Left out, the deck is flat. */
  top?: number
  color?: number
}

/** Walking onto this area leads to another region. Doors sit on tiles that otherwise block. */
export type Exit = { area: Rect; to: RegionId; at: Tile; facing: Facing }

/** Height of a deck, in levels. Decks run west to east and can be arched. */
export function deckLevel(deck: MapObject, x: number): number {
  const level = deck.level ?? 0
  const along = Math.min(1, Math.max(0, (x - deck.x) / deck.w))
  return level + ((deck.top ?? level) - level) * Math.sin(Math.PI * along)
}

/** Random numbers from 0 to 1 that are the same every time. */
export function randomFrom(seed: number): () => number {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Tries every tile of an area, and keeps what `make` returns. */
export function scatter(area: Rect, seed: number, make: (x: number, z: number, random: () => number) => MapObject | null): MapObject[] {
  const random = randomFrom(seed)
  const found: MapObject[] = []
  for (let x = area.x; x < area.x + area.w; x++) {
    for (let z = area.z; z < area.z + area.d; z++) {
      const o = make(x, z, random)
      if (o) found.push(o)
    }
  }
  return found
}

export function tree(x: number, z: number, height: number): MapObject {
  return { id: `Pohon ${x},${z}`, kind: 'tree', x, z, w: 1, d: 1, height, walkable: false }
}
