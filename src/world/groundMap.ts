/**
 * An area's ground and object positions, read from images with 2 pixels to the unit. A pixel of the zoning or of
 * an object image is a square of ground. A pixel of a height image is one corner of those squares.
 */
import type { Color, Image } from './gif'
import type { Rect } from './grid'
import { randomFrom } from './layout'
import { mix } from './terrain'

export const PIXELS = 2
/** The grey of level 0, so that ground can go below it. */
export const ZERO_GREY = 64

export type GroundType = 'grass' | 'sand' | 'water'
export const GROUND_COLORS: Record<GroundType, Color> = { grass: [76, 154, 42], sand: [242, 226, 182], water: [47, 111, 214] }

type Point = { x: number; z: number }
export type GroundImages = { elevation: Image; zoning: Image; waterLevel?: Image }

/** `extra` is 1 for heights: the corners of a row of squares are one more than the squares. */
function sized(land: Rect, name: string, image: Image, extra = 0): Image {
  const [w, h] = [land.w * PIXELS + extra, land.d * PIXELS + extra]
  if (image.width !== w || image.height !== h) throw new Error(`${name} is ${image.width} x ${image.height}, expected ${w} x ${h}`)
  return image
}

const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v))

/** Blends the values of the four nearest pixels. `inset` says how far into its square a pixel's value belongs. */
function blend(land: Rect, width: number, height: number, x: number, z: number, value: (i: number, j: number) => number, inset = 0.5): number {
  const u = clamp((x - land.x) * PIXELS - inset, width - 1)
  const v = clamp((z - land.z) * PIXELS - inset, height - 1)
  const [i, j] = [Math.floor(u), Math.floor(v)]
  const [right, below] = [Math.min(i + 1, width - 1), Math.min(j + 1, height - 1)]
  return mix(mix(value(i, j), value(right, j), u - i), mix(value(i, below), value(right, below), u - i), v - j)
}

const smooth = (land: Rect, { width, height, rgb }: Image, x: number, z: number) =>
  blend(land, width, height, x, z, (i, j) => rgb[(j * width + i) * 3], 0) - ZERO_GREY

/** How far, in pixels, to look for a shore. */
const REACH = 6

/** For every pixel, the distance in units to the edge of the water: positive in water, negative on land. */
function waterDistances({ width, height, rgb }: Image): Float32Array {
  const wet = Uint8Array.from({ length: width * height }, (_, n) => (nearest(rgb, n * 3) === 'water' ? 1 : 0))
  const near: [number, number, number][] = []
  for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) if (dx || dy) near.push([dx, dy, Math.hypot(dx, dy)])
  near.sort((a, b) => a[2] - b[2])
  return Float32Array.from(wet, (is, n) => {
    const [i, j] = [n % width, Math.floor(n / width)]
    const other = near.find(([dx, dy]) => i + dx >= 0 && i + dx < width && j + dy >= 0 && j + dy < height && wet[(j + dy) * width + i + dx] !== is)
    // the edge is half a pixel before the first pixel of the other kind
    const distance = ((other ? other[2] : REACH + 1) - 0.5) / PIXELS
    return is ? distance : -distance
  })
}

function nearest(rgb: Uint8Array, at: number): GroundType {
  const off = (c: Color) => (rgb[at] - c[0]) ** 2 + (rgb[at + 1] - c[1]) ** 2 + (rgb[at + 2] - c[2]) ** 2
  const types = Object.keys(GROUND_COLORS) as GroundType[]
  return types.reduce((best, t) => (off(GROUND_COLORS[t]) < off(GROUND_COLORS[best]) ? t : best))
}

export function groundFrom(land: Rect, images: GroundImages) {
  const elevation = sized(land, 'elevation', images.elevation, 1)
  const zoning = sized(land, 'zoning', images.zoning)
  const water = images.waterLevel && sized(land, 'waterLevel', images.waterLevel, 1)
  const distances = waterDistances(zoning)
  const isSand = (i: number, j: number) => nearest(zoning.rgb, (j * zoning.width + i) * 3) === 'sand'
  return {
    levelAt: (x: number, z: number) => smooth(land, elevation, x, z),
    waterLevelAt: (x: number, z: number) => (water ? smooth(land, water, x, z) : null),
    /** How far inside water a point is, in units. Negative on land. */
    waterDistanceAt: (x: number, z: number) => blend(land, zoning.width, zoning.height, x, z, (i, j) => distances[j * zoning.width + i]),
    /** From 0 to 1, soft at the edges of painted sand. */
    sandAt: (x: number, z: number) => blend(land, zoning.width, zoning.height, x, z, (i, j) => (isSand(i, j) ? 1 : 0)),
    hasWater: distances.some((d) => d > 0),
    typeAt(x: number, z: number): GroundType {
      const i = clamp(Math.floor((x - land.x) * PIXELS), zoning.width - 1)
      const j = clamp(Math.floor((z - land.z) * PIXELS), zoning.height - 1)
      return nearest(zoning.rgb, (j * zoning.width + i) * 3)
    },
  }
}

/** The middle of every white pixel, row by row. These are the places of `determined-many` objects. */
export function dots(land: Rect, area: Image): Point[] {
  const { width, rgb } = sized(land, 'area', area)
  const found: Point[] = []
  for (let n = 0; n < rgb.length / 3; n++) {
    if (rgb[n * 3] > 127) found.push({ x: land.x + ((n % width) + 0.5) / PIXELS, z: land.z + (Math.floor(n / width) + 0.5) / PIXELS })
  }
  return found
}

/** Places for `random-many` objects: each white pixel has the same chance, and the seed fixes the outcome. */
export function scattered(land: Rect, area: Image, probability: number, sources: number, seed: number): (Point & { source: number })[] {
  const random = randomFrom(seed)
  random() // the first numbers from a small seed are always close to 0
  random()
  return dots(land, area).flatMap((p) => (random() < probability ? [{ ...p, source: Math.floor(random() * sources) }] : []))
}
