/**
 * The second layer: what kind of ground it is. It is painted by place, over the path's black and white
 * picture, and each triangle takes the kind under it when they are made.
 */
import { encodeGif, type Color, type Image } from './gif'
import { GROUND_COLORS } from './groundMap'
import { KIND_COLORS, KINDS } from './kinds'
import { blankMask, type Mask } from './pathMask'

export * from './kinds'

/** The steepness chart. Ground rising less than 10% is grass; past each of these rises it takes the next shade. */
export const STEEPNESS = [0.1, 0.4, 0.8, 2] // rise over run
export const SLOPE_SHADES = [0x3f6b2a, 0xc49a5a, 0x5c3d24, 0x8d8d92] as const // dark green, sandy brown, earthy dark brown, rocky gray

export function zonesToGif(zones: Mask, colors: Color[] = KIND_COLORS): Uint8Array {
  return encodeGif(zones.width, zones.height, zones.pixels, colors)
}

/**
 * Reads a saved zoning image for a map of this size. Colours that aren't a kind's are read as `auto`. An
 * earlier editor saved it 4 times as fine as the map. Null means it was painted for another size.
 */
export function zonesFromImage(image: Image, map: { width: number; height: number }, colors: Color[] = KIND_COLORS): Mask | null {
  const fine = image.width / map.width
  if ((fine !== 1 && fine !== 4) || image.height !== map.height * fine) return null
  const zones = blankMask(map.width, map.height)
  const middle = Math.floor(fine / 2)
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const at = ((y * fine + middle) * image.width + x * fine + middle) * 3
      zones.pixels[y * map.width + x] = Math.max(0, colors.findIndex((c) => c.every((v, k) => v === image.rgb[at + k])))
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

const SOIL: Color = [0x4a, 0x31, 0x1e] // dark brown
const DARK_ROCK: Color = [0x3b, 0x3a, 0x3d]
const BARE = 2 // rise over run from which nothing but soil shows

/** How much of the soil shows through on a slope: none on flat ground, and nothing else from 200% up. */
export const soilShare = (steepness: number) => Math.min(1, steepness / BARE)

/** The colour of a kind of ground on a slope: its own, mixed with the soil under it, or with dark rock on rocky ground. */
export function onSlope(base: string, kind: number, steepness: number): string {
  if (KINDS[kind] === 'water') return base
  const under = KINDS[kind] === 'rock' ? DARK_ROCK : SOIL
  const x = soilShare(steepness)
  return `#${under.map((soil, k) => {
    const own = parseInt(base.slice(1 + k * 2, 3 + k * 2), 16)
    return Math.round(own * (1 - x) + soil * x).toString(16).padStart(2, '0')
  }).join('')}`
}

const rgb = (color: Color) => `#${color.map((v) => v.toString(16).padStart(2, '0')).join('')}`

/** The colour of a triangle. Ground that isn't painted is grass. */
export function faceColor(kind: number, steepness: number, colors: Color[] = KIND_COLORS): string {
  return onSlope(rgb(kind ? colors[kind] : KIND_COLORS[KINDS.indexOf('grass')]), kind, steepness)
}
