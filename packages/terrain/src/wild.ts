/**
 * The random shape of the wild ground: how high its hills would stand at each place, as smooth noise that is the
 * same every time, and the outlines of the ground that reaches a given height.
 */
import { isolines } from './contours'
import { simplify } from './paths'
import { randomAt } from './random'
import { insideOf, union, type Point, type Region } from './shapes'
import { smoothstep } from './terrain'

/** How high, in units over the bare ground: from `LOW` up to `LOW + tall`, in lumps `wide` tiles from one to the next. */
const LOW = 0.6
const FOREST = { tall: 3.4, wide: 12, seed: 101 } // rounded hills
const ROCK = { tall: 4.9, wide: 8, seed: 211 } // smaller, sharper crags

const MIXED = 3 // tiles around a place over which rock and forest are mixed, so that no line follows the border
const PAD = 2 // corners of the grid past the land

/** Smooth noise from 0 to 1, between values that belong to the places of a grid `wide` tiles apart. */
function noise(x: number, z: number, { wide, seed }: typeof FOREST): number {
  const [i, j] = [Math.floor(x / wide), Math.floor(z / wide)]
  const [u, v] = [smoothstep(0, 1, x / wide - i), smoothstep(0, 1, z / wide - j)]
  const at = (di: number, dj: number) => randomAt(i + di + seed, j + dj - seed)()
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v
}

/** Noise seldom comes near its ends, so it is stretched for the hills to reach their full height, and the dips the ground. */
const hill = (x: number, z: number, shape: typeof FOREST) => LOW + shape.tall * Math.min(1, Math.max(0, (noise(x, z, shape) - 0.2) / 0.6))

/** For a land of this size, in tiles: the ground where the hills reach `level`. `rock` has crags, the rest hills. */
export function lumps({ w, d }: { w: number; d: number }, rock: Region): (level: number) => Region {
  const [width, height] = [w + 2 * PAD + 1, d + 2 * PAD + 1]
  const inRock = insideOf(rock)
  const stony = Uint8Array.from({ length: width * height }, (_, n) => Number(inRock((n % width) - PAD, Math.floor(n / width) - PAD)))
  const field = new Float64Array(width * height) // the outermost corners stay 0, so that every outline closes
  for (let j = 1; j < height - 1; j++) {
    for (let i = 1; i < width - 1; i++) {
      let [found, seen] = [0, 0]
      for (let y = Math.max(0, j - MIXED); y <= Math.min(height - 1, j + MIXED); y++) {
        for (let x = Math.max(0, i - MIXED); x <= Math.min(width - 1, i + MIXED); x++) {
          found += stony[y * width + x]
          seen++
        }
      }
      const share = found / seen
      const [x, z] = [i - PAD, j - PAD]
      field[j * width + i] = (share < 1 ? (1 - share) * hill(x, z, FOREST) : 0) + (share > 0 ? share * hill(x, z, ROCK) : 0)
    }
  }
  // a hair under the level, so that the flat tops at just that height count
  return (level) => union(isolines(field, width, height, level - 1e-6).map(({ points }) => simplify(points.map(([x, z]): Point => [x - PAD, z - PAD]), true, 0.2)), [])
}
