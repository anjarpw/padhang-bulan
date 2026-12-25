/**
 * The second layer: what kind of ground each face is. It is painted by place, in an image with a pixel for
 * each map pixel, so it stays put when the triangles are made again.
 */
import { encodeGif, type Color, type Image } from './gif'
import { GREY_STEP, GROUND_COLORS, PIXELS } from './groundMap'
import { blankMask, type Mask } from './pathMask'
import type { Mesh } from './vectorize'

/** `auto` leaves the colour to the steepness. A painted zone holds the number of its kind. */
export const KINDS = ['auto', 'grass', 'sand', 'gravel', 'rock', 'water'] as const

/** On screen and in the saved image, one for each kind. */
export const KIND_COLORS: Color[] = [
  [0, 0, 0],
  [126, 172, 76],
  [229, 207, 152],
  [178, 160, 138],
  [141, 141, 146],
  [47, 111, 214],
]

/** The steepness chart. Ground rising less than 10% is grass; past each of these rises it takes the next shade. */
export const STEEPNESS = [0.1, 0.4, 0.8, 2] // rise over run
export const SLOPE_SHADES = [0x3f6b2a, 0xc49a5a, 0x5c3d24, 0x8d8d92] as const // dark green, sandy brown, earthy dark brown, rocky gray

export function zonesToGif(zones: Mask): Uint8Array {
  return encodeGif(zones.width, zones.height, zones.pixels, KIND_COLORS)
}

/** Colours that aren't a kind's are read as `auto`. */
export function zonesFromImage(image: Image): Mask {
  const zones = blankMask(image.width, image.height)
  for (let i = 0; i < zones.pixels.length; i++) {
    zones.pixels[i] = Math.max(0, KIND_COLORS.findIndex((c) => c.every((v, k) => v === image.rgb[i * 3 + k])))
  }
  return zones
}

/** A first painting from the game's zoning map: its sand and water, with the rest left to the steepness. */
export function zonesFromZoning(zoning: Image): Mask {
  const zones = blankMask(zoning.width, zoning.height)
  const is = (i: number, colour: Color) => colour.every((v, k) => v === zoning.rgb[i * 3 + k])
  for (let i = 0; i < zones.pixels.length; i++) {
    zones.pixels[i] = is(i, GROUND_COLORS.sand) ? KINDS.indexOf('sand') : is(i, GROUND_COLORS.water) ? KINDS.indexOf('water') : 0
  }
  return zones
}

/** The kind painted under the middle of each face. */
export function faceZones({ vertices, triangles }: Mesh, zones: Mask): number[] {
  return triangles.map(([a, b, c]) => {
    const x = Math.floor(((vertices[a][0] + vertices[b][0] + vertices[c][0]) / 3) * PIXELS)
    const y = Math.floor(((vertices[a][1] + vertices[b][1] + vertices[c][1]) / 3) * PIXELS)
    return zones.pixels[Math.min(zones.height - 1, y) * zones.width + Math.min(zones.width - 1, x)]
  })
}

const SPAN = 1 // tiles to each side that a face's slope is measured over, so single steps of the image don't show

/** Rise over run of the ground around each face, from the heights in an elevation image. */
export function faceSteepness({ vertices, triangles }: Mesh, heights: Image | null): number[] {
  if (!heights) return triangles.map(() => 0)
  const at = (i: number, j: number) => heights.rgb[(Math.min(heights.height - 1, j) * heights.width + Math.min(heights.width - 1, i)) * 3]
  // a pixel of this image is a corner of a cell, so pixel 0 is at the edge of the area
  const height = (x: number, z: number) => {
    const [px, pz] = [x * PIXELS, z * PIXELS]
    const [i, j] = [Math.floor(px), Math.floor(pz)]
    const [u, v] = [px - i, pz - j]
    return ((at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v) * GREY_STEP
  }
  const [wide, deep] = [(heights.width - 1) / PIXELS, (heights.height - 1) / PIXELS]
  return triangles.map(([a, b, c]) => {
    const x = (vertices[a][0] + vertices[b][0] + vertices[c][0]) / 3
    const z = (vertices[a][1] + vertices[b][1] + vertices[c][1]) / 3
    const [west, east, north, south] = [Math.max(0, x - SPAN), Math.min(wide, x + SPAN), Math.max(0, z - SPAN), Math.min(deep, z + SPAN)]
    return Math.hypot((height(east, z) - height(west, z)) / (east - west), (height(x, south) - height(x, north)) / (south - north))
  })
}

const hex = (colour: number) => `#${colour.toString(16).padStart(6, '0')}`
const rgb = ([r, g, b]: Color) => hex((r << 16) | (g << 8) | b)

export function faceColor(kind: number, steepness: number): string {
  if (kind) return rgb(KIND_COLORS[kind])
  const steps = STEEPNESS.filter((from) => steepness >= from).length
  return steps ? hex(SLOPE_SHADES[steps - 1]) : rgb(KIND_COLORS[KINDS.indexOf('grass')])
}
