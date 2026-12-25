/** The fourth layer: how high the ground is, kept by place so it stays put when the triangles are made again. */
import { encodeGif, type Color, type Image } from './gif'
import { GREY_STEP, PIXELS, ZERO_GREY } from './groundMap'
import type { Mesh } from './vectorize'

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
 * One move of the soft brush, from place to place in tiles. A stroke raises its middle by `amount` and fades
 * to nothing at its edge, however long it lingers: `before` holds the heights as the stroke began, and
 * `cover` how strongly the stroke has touched each corner so far.
 */
export function softStroke(
  { width, height, units }: Heights,
  before: Float32Array,
  cover: Float32Array,
  [ax, az]: [number, number],
  [bx, bz]: [number, number],
  diameter: number,
  amount: number,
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
      cover[at] = Math.max(cover[at], (1 - far * far) ** 2)
      units[at] = Math.min(HIGHEST, Math.max(LOWEST, before[at] + amount * cover[at]))
    }
  }
}
