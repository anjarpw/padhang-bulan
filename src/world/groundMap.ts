/** An area's ground and object positions, read from images with 2 pixels to the unit. */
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

function sized(land: Rect, name: string, image: Image): Image {
  const [w, h] = [land.w * PIXELS, land.d * PIXELS]
  if (image.width !== w || image.height !== h) throw new Error(`${name} is ${image.width} x ${image.height}, expected ${w} x ${h}`)
  return image
}

const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v))

/** Blends the greys of the four nearest pixel centres into a level. */
function smooth(land: Rect, { width, height, rgb }: Image, x: number, z: number): number {
  const u = clamp((x - land.x) * PIXELS - 0.5, width - 1)
  const v = clamp((z - land.z) * PIXELS - 0.5, height - 1)
  const [i, j] = [Math.floor(u), Math.floor(v)]
  const grey = (a: number, b: number) => rgb[(Math.min(b, height - 1) * width + Math.min(a, width - 1)) * 3]
  return mix(mix(grey(i, j), grey(i + 1, j), u - i), mix(grey(i, j + 1), grey(i + 1, j + 1), u - i), v - j) - ZERO_GREY
}

function nearest(rgb: Uint8Array, at: number): GroundType {
  const off = (c: Color) => (rgb[at] - c[0]) ** 2 + (rgb[at + 1] - c[1]) ** 2 + (rgb[at + 2] - c[2]) ** 2
  const types = Object.keys(GROUND_COLORS) as GroundType[]
  return types.reduce((best, t) => (off(GROUND_COLORS[t]) < off(GROUND_COLORS[best]) ? t : best))
}

export function groundFrom(land: Rect, images: GroundImages) {
  const elevation = sized(land, 'elevation', images.elevation)
  const zoning = sized(land, 'zoning', images.zoning)
  const water = images.waterLevel && sized(land, 'waterLevel', images.waterLevel)
  return {
    levelAt: (x: number, z: number) => smooth(land, elevation, x, z),
    waterLevelAt: (x: number, z: number) => (water ? smooth(land, water, x, z) : null),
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
