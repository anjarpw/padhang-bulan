/**
 * The pictures on the houses, drawn like a cartoon: flat colour in simple shapes, as the trees are, and no grain.
 * The light ones are tinted by each material's colour.
 */
import { randomFrom } from '@padhang/terrain/random'

type Rgb = number[]
/** A square picture. `paint(u, v)` gives [r, g, b] from 0 to 1. */
export type Picture = { size: number; paint: (u: number, v: number) => Rgb }
const picture = (size: number, paint: Picture['paint']): Picture => ({ size, paint })

/** Smooth noise that repeats after `px` by `py` cells, so textures tile without seams. */
function noise(seed: number, px: number, py: number) {
  const random = randomFrom(seed)
  const grid = Array.from({ length: px * py }, random)
  const at = (x: number, y: number) => grid[(((y % py) + py) % py) * px + (((x % px) + px) % px)]
  const ease = (t: number) => t * t * (3 - 2 * t)
  return (u: number, v: number) => {
    const [x, y] = [u * px, v * py]
    const [ix, iy] = [Math.floor(x), Math.floor(y)]
    const [fx, fy] = [ease(x - ix), ease(y - iy)]
    const row = (j: number) => at(ix, j) * (1 - fx) + at(ix + 1, j) * fx
    return row(iy) * (1 - fy) + row(iy + 1) * fy
  }
}

// ---- textures, drawn like a cartoon: flat colour in simple shapes, as the trees are, and no grain
// grayscale-ish, tinted by each material's color
const bend = noise(4, 5, 3)
// a few long lines of grain that wander, each [where across, how thick, which way it bends]
const GRAIN = [[0.08, 0.016, 1], [0.27, 0.01, -1], [0.45, 0.018, 1], [0.66, 0.009, -1], [0.84, 0.014, 1]]
export const wood = picture(256, (u, v) => {
  const away = (at: number) => Math.abs(((((v - at) % 1) + 1.5) % 1) - 0.5)
  const wave = 0.035 * (bend(u, 0.3) - 0.5) * 2
  const line = GRAIN.some(([at, thick, way]) => away(at + wave * way) < thick)
  const band = away(0.56 + wave) < 0.09 || away(0.17 - wave) < 0.06 // broad, paler streaks
  const l = line ? 0.66 : band ? 0.92 : 0.83
  return [l * 1.04, l, l * 0.94]
})
const random = randomFrom(17)
const cells = Array.from({ length: 25 }, (_, i) => [((i % 5) + 0.2 + random() * 0.6) / 5, (Math.floor(i / 5) + 0.2 + random() * 0.6) / 5, [0.76, 0.86, 0.96][Math.floor(random() * 3)]])
export const stone = picture(256, (u, v) => {
  const near = cells.map(([x, y, tone]) => {
    const dx = Math.abs(u - x)
    const dy = Math.abs(v - y)
    return [Math.hypot(Math.min(dx, 1 - dx), Math.min(dy, 1 - dy)), tone]
  }).sort((a, b) => a[0] - b[0])
  const l = near[1][0] - near[0][0] < 0.018 ? 0.48 : near[0][1]
  return [l, l, l * 0.93]
})
export const clay = picture(16, () => [0.95, 0.92, 0.88])

// bricks a quarter of a tile long, eight courses to a unit
export const brick = picture(256, (u, v) => {
  const row = Math.floor(v * 8)
  const along = u * 4 + (row % 2) * 0.5
  const joint = along % 1 < 0.07 || (v * 8) % 1 < 0.14
  const tone = [0.86, 0.94, 1.02][(row * 7 + (Math.floor(along) % 4) * 5) % 3]
  return joint ? [0.8, 0.74, 0.66] : [0.7 * tone, 0.32 * tone, 0.22 * tone]
})
/**
 * Floor tiles half a unit square, with grout between them. `paint(x, y, odd, u, v)` colours a tile: x and y run from
 * -0.5 to 0.5 across it, and `odd` is every other one, as on a chess board.
 */
const tiling = (grout: Rgb, paint: (x: number, y: number, odd: boolean) => Rgb) => picture(256, (u, v) => {
  const [x, y] = [(u * 2) % 1, (v * 2) % 1]
  const odd = (Math.floor(u * 2) + Math.floor(v * 2)) % 2 === 1
  return x < 0.035 || y < 0.035 ? grout : paint(x - 0.5, y - 0.5, odd)
})
/** The kinds of floor tile, by their `textureType`. */
export const TILES = {
  white: tiling([0.6, 0.6, 0.58], (_x, _y, odd) => (odd ? [0.97, 0.97, 0.95] : [0.91, 0.91, 0.89])),
  // with a paler corner, where the light catches the glaze
  gray: tiling([0.3, 0.31, 0.33], (x, y, odd) => {
    const l = (odd ? 0.6 : 0.53) + (x + y < -0.55 ? 0.1 : 0)
    return [l * 0.97, l, l * 1.04]
  }),
  checker: tiling([0.45, 0.45, 0.45], (_x, _y, odd) => (odd ? [0.1, 0.1, 0.11] : [0.95, 0.94, 0.9])),
  terracotta: tiling([0.78, 0.72, 0.62], (_x, _y, odd) => (odd ? [0.74, 0.38, 0.23] : [0.66, 0.32, 0.2])),
  // a diamond in the middle of each, in the two colours the other way round
  motif: tiling([0.45, 0.42, 0.38], (x, y, odd) => (odd === Math.abs(x) + Math.abs(y) < 0.2 ? [0.88, 0.82, 0.66] : [0.22, 0.45, 0.42])),
}

/** Flat colour: the paint of a plastered wall or a red board. */
export const plain = picture(16, () => [1, 1, 1])
// a 5x7 pixel face for the letters of the sign
const LETTERS: Record<string, string[]> = {
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
}
/** A red board, edged in white, that says KOPDES. It is laid on a board 2.5 wide and 1 high. */
export const signboard = picture(256, (u, v) => {
  const [x, y] = [u * 2.5, v]
  if (x < 0.08 || x > 2.42 || y < 0.08 || y > 0.92) return [0.97, 0.96, 0.93]
  const [col, row] = [(x - 0.2) / 0.1, (y - 0.3) / 0.1]
  const [letter, at] = [Math.floor(col / 6), Math.floor(col) % 6]
  const name = 'KOPDES'[letter]
  if (name && at < 5 && row >= 0 && row < 7 && LETTERS[name][Math.floor(row)][at] === '1') return [0.98, 0.97, 0.94]
  return [0.79, 0.15, 0.17]
})

/** Whether a line of text covers a point: its top left corner is at `left`, `top`, and its pixels are `dot` wide. y runs up. */
const written = (text: string, left: number, top: number, dot: number) => (x: number, y: number) => {
  const [col, row] = [(x - left) / dot, (top - y) / dot]
  const [letter, at] = [LETTERS[text[Math.floor(col / 6)]], Math.floor(col) % 6]
  return Boolean(letter) && at < 5 && row >= 0 && row < 7 && letter[Math.floor(row)][at] === '1'
}
const [TITLE, VILLAGE] = [written('KOPDES', 0.68, 0.81, 0.033), written('PADHANG BULAN', 0.235, 0.33, 0.02)]
/** The board on the big Kopdes: its name and the village's, with a full moon. It is laid on a board 2 wide and 1 high. */
export const kopdesBoard = picture(512, (u, v) => {
  const [x, y] = [u * 2, v]
  if (x < 0.05 || x > 1.95 || y < 0.05 || y > 0.95) return [0.79, 0.15, 0.17]
  if (y < 0.42) return VILLAGE(x, y) ? [0.98, 0.97, 0.94] : [0.79, 0.15, 0.17]
  if (Math.hypot(x - 0.37, y - 0.69) < 0.19) return Math.hypot(x - 0.3, y - 0.74) < 0.04 || Math.hypot(x - 0.43, y - 0.63) < 0.055 ? [0.9, 0.66, 0.2] : [0.98, 0.79, 0.32]
  return TITLE(x, y) ? [0.79, 0.15, 0.17] : [0.98, 0.97, 0.94]
})
