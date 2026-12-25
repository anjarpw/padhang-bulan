/** The fourth layer: how high the ground is, kept by place so it stays put when the triangles are made again. */
import { encodeGif, type Color, type Image } from './gif'
import { GREY_STEP, PIXELS, ZERO_GREY } from './groundMap'
import { smoothstep } from './terrain'
import { inTriangle, type Mesh } from './vectorize'

/** Heights in units at the corners of the cells, 2 cells to a tile: the layout of the elevation image. */
export type Heights = { width: number; height: number; units: Float32Array }

/** What a grey image can hold. */
export const LOWEST = -ZERO_GREY * GREY_STEP
export const HIGHEST = (255 - ZERO_GREY) * GREY_STEP

/** Flat ground under a map of this size, in map pixels. */
export function flatHeights(map: { width: number; height: number }): Heights {
  return { width: map.width + 1, height: map.height + 1, units: new Float32Array((map.width + 1) * (map.height + 1)) }
}

export function heightsFromImage({ width, height, rgb }: Image): Heights {
  return { width, height, units: Float32Array.from({ length: width * height }, (_, i) => (rgb[i * 3] - ZERO_GREY) * GREY_STEP) }
}

export function heightsToGif({ width, height, units }: Heights): Uint8Array {
  const greys = Uint8Array.from(units, (u) => Math.min(255, Math.max(0, Math.round(u / GREY_STEP) + ZERO_GREY)))
  return encodeGif(width, height, greys, Array.from({ length: 256 }, (_, i): Color => [i, i, i]))
}

/** The height at a place, in tiles from the north-west corner. */
export function heightAt({ width, height, units }: Heights, x: number, z: number): number {
  const at = (i: number, j: number) => units[Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))]
  const [px, pz] = [x * PIXELS, z * PIXELS]
  const [i, j] = [Math.floor(px), Math.floor(pz)]
  const [u, v] = [px - i, pz - j]
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
}

const SPAN = 1 // tiles to each side that a slope is measured over, so single steps of the image don't show

/** Rise over run of the ground around a place. */
export function steepnessAt(heights: Heights, x: number, z: number): number {
  // the window is moved inwards at the border, not cut short, so that it is as long everywhere
  const window = (at: number, most: number): [number, number] => {
    const from = Math.max(0, Math.min(at - SPAN, most - 2 * SPAN))
    return [from, Math.min(most, from + 2 * SPAN)]
  }
  const [west, east] = window(x, (heights.width - 1) / PIXELS)
  const [north, south] = window(z, (heights.height - 1) / PIXELS)
  return Math.hypot((heightAt(heights, east, z) - heightAt(heights, west, z)) / (east - west), (heightAt(heights, x, south) - heightAt(heights, x, north)) / (south - north))
}

export const nodeHeights = ({ vertices }: Mesh, heights: Heights): number[] => vertices.map(([x, z]) => heightAt(heights, x, z))

/**
 * One move of a brush, from place to place in tiles: notes in `cover` how strongly each corner has been
 * touched since the stroke began. A soft brush fades to nothing at its edge and a hard one does not fade.
 * Lingering adds nothing. `only` holds back the brush, corner by corner.
 */
export function brushCover(
  { width, height }: Heights,
  cover: Float32Array,
  [ax, az]: [number, number],
  [bx, bz]: [number, number],
  diameter: number,
  peak: number,
  hard: boolean,
  only?: Float32Array | null,
): void {
  const radius = diameter / 2
  const [dx, dz] = [bx - ax, bz - az]
  const length = dx * dx + dz * dz
  for (let j = Math.max(0, Math.ceil((Math.min(az, bz) - radius) * PIXELS)); j < height && j <= (Math.max(az, bz) + radius) * PIXELS; j++) {
    for (let i = Math.max(0, Math.ceil((Math.min(ax, bx) - radius) * PIXELS)); i < width && i <= (Math.max(ax, bx) + radius) * PIXELS; i++) {
      const [x, z] = [i / PIXELS, j / PIXELS]
      const t = length ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / length)) : 0
      const far = Math.hypot(x - ax - t * dx, z - az - t * dz) / radius
      if (far >= 1) continue
      const at = j * width + i
      cover[at] = Math.max(cover[at], (hard ? 1 : (1 - far * far) ** 2) * peak * (only ? only[at] : 1))
    }
  }
}

/** What is done to the heights: raised by an amount, brought to a level, or evened out. */
export type Change = { raise: number } | { flatten: number } | { smooth: true }

const EVEN = 3 // corners to each side that smoothing takes the average of

/** Sets the covered corners to the heights as they were `before`, changed as far as they are covered. */
export function reshape({ width, height, units }: Heights, before: Float32Array, cover: Float32Array, change: Change): void {
  const average = (at: number) => {
    const [x, y] = [at % width, Math.floor(at / width)]
    let [sum, count] = [0, 0]
    for (let j = Math.max(0, y - EVEN); j <= Math.min(height - 1, y + EVEN); j++) {
      for (let i = Math.max(0, x - EVEN); i <= Math.min(width - 1, x + EVEN); i++) {
        sum += before[j * width + i]
        count++
      }
    }
    return sum / count
  }
  for (let at = 0; at < units.length; at++) {
    if (!cover[at]) continue
    const by = 'raise' in change ? change.raise : ('flatten' in change ? change.flatten : average(at)) - before[at]
    units[at] = Math.min(HIGHEST, Math.max(LOWEST, before[at] + by * cover[at]))
  }
}

/** Lowers each distance, in tiles, to the shortest way to it over the grid from another corner. */
function spreadOut({ width, height }: Heights, far: Float32Array): void {
  const [straight, across] = [1 / PIXELS, Math.SQRT2 / PIXELS]
  // once from the north-west and once from the south-east: each looks at the corners it has passed
  for (const way of [1, -1]) {
    for (let n = 0; n < far.length; n++) {
      const at = way > 0 ? n : far.length - 1 - n
      const [x, y] = [at % width, Math.floor(at / width)]
      const [west, up] = [x - way, y - way]
      const rowPassed = up >= 0 && up < height
      let least = far[at]
      if (west >= 0 && west < width) least = Math.min(least, far[y * width + west] + straight)
      if (rowPassed) {
        least = Math.min(least, far[up * width + x] + straight)
        if (x > 0) least = Math.min(least, far[up * width + x - 1] + across)
        if (x < width - 1) least = Math.min(least, far[up * width + x + 1] + across)
      }
      far[at] = least
    }
  }
}

/**
 * How far each corner belongs to the triangles of some kinds of ground: wholly on and right beside them,
 * fading out over `fade` tiles around.
 */
export function selectionCover(heights: Heights, { vertices, triangles, zones }: Mesh, kinds: ReadonlySet<number>, fade: number): Float32Array {
  const { width, height } = heights
  const far = new Float32Array(width * height).fill(Infinity) // from the selection, in tiles
  const margin = Math.SQRT2 / PIXELS // takes in every corner of a cell that a triangle reaches into
  triangles.forEach((triangle, n) => {
    if (!kinds.has(zones[n])) return
    const [a, b, c] = triangle.map((v) => vertices[v])
    const sides = [[a, b], [b, c], [c, a]]
    const range = (k: 0 | 1, most: number) => [
      Math.max(0, Math.ceil((Math.min(a[k], b[k], c[k]) - margin) * PIXELS)),
      Math.min(most - 1, Math.floor((Math.max(a[k], b[k], c[k]) + margin) * PIXELS)),
    ]
    const [[west, east], [north, south]] = [range(0, width), range(1, height)]
    for (let j = north; j <= south; j++) {
      for (let i = west; i <= east; i++) {
        const at = j * width + i
        if (far[at] === 0) continue
        const [x, z] = [i / PIXELS, j / PIXELS]
        const beside = sides.some(([p, q]) => {
          const [dx, dz] = [q[0] - p[0], q[1] - p[1]]
          const t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1)))
          return Math.hypot(x - p[0] - t * dx, z - p[1] - t * dz) <= margin
        })
        if (beside || inTriangle(x, z, a, b, c)) far[at] = 0
      }
    }
  })
  if (fade) spreadOut(heights, far)
  return far.map((d) => (d === 0 ? 1 : fade ? 1 - smoothstep(0, fade, d) : 0))
}
