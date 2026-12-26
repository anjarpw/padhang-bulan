/** How big a map is. The terrain editor saves it with the map as size.json, and the game follows it. */

/** A map is 10N tiles wide and 10M deep, not counting its padding. */
export type MapSize = { N: number; M: number }
export const STEP = 10
/** Tiles of ground on every side that are drawn, zoned and shaped, but never walked on. */
export const PADDING = 20

/** In tiles: the walkable box, and how far the ground goes past it on every side. */
export type Frame = { w: number; d: number; margin: number }

export function sizeFrom(json: unknown): MapSize {
  const { N, M } = (json ?? {}) as Partial<MapSize>
  const whole = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1
  if (!whole(N) || !whole(M)) throw new Error(`a map's size is two whole numbers N and M, not ${JSON.stringify(json)}`)
  return { N, M }
}

export const frameOf = ({ N, M }: MapSize): Frame => ({ w: N * STEP, d: M * STEP, margin: PADDING })

/**
 * Copies a grid into one of another size, starting `shift` cells further into the old one. Past the old grid
 * each cell is `fill`, or with null the nearest old one. A cell is `per` numbers.
 */
export function shifted<T extends Uint8Array | Float32Array>(
  cells: T,
  width: number,
  into: { width: number; height: number },
  shift: number,
  fill: number | null,
  per = 1,
): T {
  const height = cells.length / per / width
  const made = new (cells.constructor as new (length: number) => T)(into.width * into.height * per)
  const near = (v: number, most: number) => Math.min(most - 1, Math.max(0, v))
  for (let j = 0; j < into.height; j++) {
    for (let i = 0; i < into.width; i++) {
      const [x, y] = [i + shift, j + shift]
      const past = x < 0 || y < 0 || x >= width || y >= height
      const from = (near(y, height) * width + near(x, width)) * per
      for (let k = 0; k < per; k++) made[(j * into.width + i) * per + k] = past && fill !== null ? fill : cells[from + k]
    }
  }
  return made
}
