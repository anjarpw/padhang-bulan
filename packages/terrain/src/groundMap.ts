/**
 * An area's ground and object positions, read from images of cells half a unit wide.
 * Heights have one pixel for every cell corner, so 2N + 1 across N units. The others have one for every cell, so 2N.
 */
import type { Color, Image } from './gif'
import type { Rect } from './grid'
import { randomFrom } from './random'
import { LEVEL_HEIGHT, mix } from './terrain'

export const PIXELS = 2
/** The grey of an area's base height, so that ground can go below it. */
export const ZERO_GREY = 64
/** How many units of height one grey step is. */
export const GREY_STEP = 0.1

export type GroundType = 'grass' | 'sand' | 'water'
export const GROUND_COLORS: Record<GroundType, Color> = { grass: [76, 154, 42], sand: [242, 226, 182], water: [47, 111, 214] }

type Point = { x: number; z: number }
/** `base` is the height in units that ZERO_GREY stands for in this area; left out, 0. */
export type GroundImages = { elevation: Image; zoning: Image; waterLevel?: Image; base?: number }

/** `extra` is 1 for images of corners. */
function sized(land: Rect, name: string, image: Image, extra = 0): Image {
  const [w, h] = [land.w * PIXELS + extra, land.d * PIXELS + extra]
  if (image.width !== w || image.height !== h) throw new Error(`${name} is ${image.width} x ${image.height}, expected ${w} x ${h}`)
  return image
}

const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v))

/** Blends the values of the four nearest pixel centres. */
function blend(land: Rect, width: number, height: number, x: number, z: number, value: (i: number, j: number) => number): number {
  const u = clamp((x - land.x) * PIXELS - 0.5, width - 1)
  const v = clamp((z - land.z) * PIXELS - 0.5, height - 1)
  const [i, j] = [Math.floor(u), Math.floor(v)]
  const [right, below] = [Math.min(i + 1, width - 1), Math.min(j + 1, height - 1)]
  return mix(mix(value(i, j), value(right, j), u - i), mix(value(i, below), value(right, below), u - i), v - j)
}

/**
 * The level of an image of corners, above the area's base level. A cell with corners A, B, C, D and middle X, the average of the four,
 * is the flat triangles ABX, BCX, CDX and DAX.
 */
function surface(land: Rect, { width, height, rgb }: Image, base: number, x: number, z: number): number {
  const u = clamp((x - land.x) * PIXELS, width - 1)
  const v = clamp((z - land.z) * PIXELS, height - 1)
  const [i, j] = [Math.min(Math.floor(u), width - 2), Math.min(Math.floor(v), height - 2)]
  const [fx, fz] = [u - i, v - j]
  const at = (di: number, dj: number) => base + (rgb[((j + dj) * width + i + di) * 3] - ZERO_GREY) / (LEVEL_HEIGHT / GREY_STEP)
  const [a, b, c, d] = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]
  // for each side: its two corners, how far along it the point is, and how far in from it
  const sides = [[a, b, fx, fz], [b, c, fz, 1 - fx], [c, d, 1 - fx, 1 - fz], [d, a, 1 - fz, fx]]
  const [from, to, along, inward] = sides.reduce((near, side) => (side[3] < near[3] ? side : near))
  return from * (1 - along - inward) + to * (along - inward) + ((a + b + c + d) / 4) * 2 * inward
}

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

/** The water and the sand of a zoning image, read in between its pixels. */
export function shoresOf(land: Rect, zoning: Image) {
  const distances = waterDistances(zoning)
  const isSand = (i: number, j: number) => nearest(zoning.rgb, (j * zoning.width + i) * 3) === 'sand'
  return {
    /** How far inside water a point is, in units. Negative on land. */
    waterDistanceAt: (x: number, z: number) => blend(land, zoning.width, zoning.height, x, z, (i, j) => distances[j * zoning.width + i]),
    /** From 0 to 1, soft at the edges of painted sand. */
    sandAt: (x: number, z: number) => blend(land, zoning.width, zoning.height, x, z, (i, j) => (isSand(i, j) ? 1 : 0)),
    hasWater: distances.some((d) => d > 0),
  }
}

export function groundFrom(land: Rect, images: GroundImages) {
  const elevation = sized(land, 'elevation', images.elevation, 1)
  const zoning = sized(land, 'zoning', images.zoning)
  const water = images.waterLevel && sized(land, 'waterLevel', images.waterLevel, 1)
  const base = (images.base ?? 0) / LEVEL_HEIGHT // in levels
  return {
    ...shoresOf(land, zoning),
    levelAt: (x: number, z: number) => surface(land, elevation, base, x, z),
    waterLevelAt: (x: number, z: number) => (water ? surface(land, water, base, x, z) : null),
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
