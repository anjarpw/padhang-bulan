/**
 * The second layer: what kind of ground it is. It is painted by place, over the path's black and white
 * picture, and each triangle takes the kind under it when they are made.
 */
import { encodeGif, type Color, type Image } from './gif'
import { GROUND_COLORS } from './groundMap'
import { blankMask, type Mask } from './pathMask'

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

/**
 * Reads a saved zoning image for a map of this size. Colours that aren't a kind's are read as `auto`. An
 * earlier editor saved it 4 times as fine as the map. Null means it was painted for another size.
 */
export function zonesFromImage(image: Image, map: { width: number; height: number }): Mask | null {
  const fine = image.width / map.width
  if ((fine !== 1 && fine !== 4) || image.height !== map.height * fine) return null
  const zones = blankMask(map.width, map.height)
  const middle = Math.floor(fine / 2)
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const at = ((y * fine + middle) * image.width + x * fine + middle) * 3
      zones.pixels[y * map.width + x] = Math.max(0, KIND_COLORS.findIndex((c) => c.every((v, k) => v === image.rgb[at + k])))
    }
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

const hex = (colour: number) => `#${colour.toString(16).padStart(6, '0')}`
const rgb = ([r, g, b]: Color) => hex((r << 16) | (g << 8) | b)

export function faceColor(kind: number, steepness: number): string {
  if (kind) return rgb(KIND_COLORS[kind])
  const steps = STEEPNESS.filter((from) => steepness >= from).length
  return steps ? hex(SLOPE_SHADES[steps - 1]) : rgb(KIND_COLORS[KINDS.indexOf('grass')])
}
