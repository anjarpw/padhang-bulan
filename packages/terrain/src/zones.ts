/**
 * The second layer: what kind of ground each face is. It is painted by place, in an image finer than the
 * path's, so it stays put when the triangles are made again and can still be told face by face.
 */
import { encodeGif, type Color, type Image } from './gif'
import { GREY_STEP, GROUND_COLORS, PIXELS } from './groundMap'
import { blankMask, type Mask } from './pathMask'
import type { Mesh } from './vectorize'

/** `auto` leaves the colour to the steepness. A painted zone holds the number of its kind. */
export const KINDS = ['auto', 'grass', 'sand', 'gravel', 'rock', 'water'] as const

export const ZONE_SCALE = 4 // zoning pixels across one map pixel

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

type Size = { width: number; height: number }

/** An unpainted zoning layer for a map of this size. */
export const blankZones = (map: Size): Mask => blankMask(map.width * ZONE_SCALE, map.height * ZONE_SCALE)

function enlarged(coarse: Mask): Mask {
  const fine = blankZones(coarse)
  for (let y = 0; y < fine.height; y++) {
    for (let x = 0; x < fine.width; x++) fine.pixels[y * fine.width + x] = coarse.pixels[Math.floor(y / ZONE_SCALE) * coarse.width + Math.floor(x / ZONE_SCALE)]
  }
  return fine
}

/**
 * Reads a saved zoning image for a map of this size. Colours that aren't a kind's are read as `auto`.
 * One saved as coarse as the map is enlarged, and null means it was painted for another size.
 */
export function zonesFromImage(image: Image, map: Size): Mask | null {
  const zones = blankMask(image.width, image.height)
  for (let i = 0; i < zones.pixels.length; i++) {
    zones.pixels[i] = Math.max(0, KIND_COLORS.findIndex((c) => c.every((v, k) => v === image.rgb[i * 3 + k])))
  }
  if (image.width === map.width * ZONE_SCALE && image.height === map.height * ZONE_SCALE) return zones
  return image.width === map.width && image.height === map.height ? enlarged(zones) : null
}

/** A first painting from the game's zoning map: its sand and water, with the rest left to the steepness. */
export function zonesFromZoning(zoning: Image): Mask {
  const zones = blankMask(zoning.width, zoning.height)
  const is = (i: number, colour: Color) => colour.every((v, k) => v === zoning.rgb[i * 3 + k])
  for (let i = 0; i < zones.pixels.length; i++) {
    zones.pixels[i] = is(i, GROUND_COLORS.sand) ? KINDS.indexOf('sand') : is(i, GROUND_COLORS.water) ? KINDS.indexOf('water') : 0
  }
  return enlarged(zones)
}

/** The kind painted under the middle of each face. */
export function faceZones({ vertices, triangles }: Mesh, zones: Mask): number[] {
  return triangles.map(([a, b, c]) => {
    const x = Math.floor(((vertices[a][0] + vertices[b][0] + vertices[c][0]) / 3) * PIXELS * ZONE_SCALE)
    const y = Math.floor(((vertices[a][1] + vertices[b][1] + vertices[c][1]) / 3) * PIXELS * ZONE_SCALE)
    return zones.pixels[Math.min(zones.height - 1, y) * zones.width + Math.min(zones.width - 1, x)]
  })
}

/** Whether a place is in a face, or on its edge. Faces are wound the same way, so it is on one side of all three. */
function inside([ax, az]: [number, number], [bx, bz]: [number, number], [cx, cz]: [number, number], x: number, z: number): boolean {
  return (
    (bx - ax) * (z - az) - (bz - az) * (x - ax) <= 1e-9 &&
    (cx - bx) * (z - bz) - (cz - bz) * (x - bx) <= 1e-9 &&
    (ax - cx) * (z - cz) - (az - cz) * (x - cx) <= 1e-9
  )
}

/** The number of the face at a place, in tiles, or -1. */
export function faceAt({ vertices, triangles }: Mesh, x: number, z: number): number {
  return triangles.findIndex(([a, b, c]) => inside(vertices[a], vertices[b], vertices[c], x, z))
}

const joined = new WeakMap<Mesh['triangles'], number[][]>()

/** For each face, the faces it shares a side with. */
function neighbours({ vertices, triangles }: Mesh): number[][] {
  let found = joined.get(triangles)
  if (found) return found
  found = triangles.map(() => [])
  const sides = new Map<number, number>()
  for (const [n, [a, b, c]] of triangles.entries()) {
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      const side = Math.min(p, q) * vertices.length + Math.max(p, q)
      const other = sides.get(side)
      if (other === undefined) sides.set(side, n)
      else {
        found[n].push(other)
        found[other].push(n)
      }
    }
  }
  joined.set(triangles, found)
  return found
}

/**
 * The faces a paint bucket reaches from one face: those joined to it on the same side of the path, walkable
 * or not. With `stopAtKinds` it also stops where the kind of ground changes.
 */
export function bucket(mesh: Mesh, kinds: number[], start: number, stopAtKinds: boolean): number[] {
  if (start < 0) return []
  const near = neighbours(mesh)
  const reached = new Set([start])
  for (const n of reached) {
    for (const other of near[n]) {
      if (mesh.walkable[other] === mesh.walkable[start] && (!stopAtKinds || kinds[other] === kinds[start])) reached.add(other)
    }
  }
  return [...reached]
}

/** Paints the whole of these faces onto the zoning layer. */
export function paintFaces(zones: Mask, { vertices, triangles }: Mesh, faces: number[], kind: number): void {
  const scale = PIXELS * ZONE_SCALE // zoning pixels in a tile
  const set = (i: number, j: number) => {
    if (i >= 0 && j >= 0 && i < zones.width && j < zones.height) zones.pixels[j * zones.width + i] = kind
  }
  const middles: [number, number][] = []
  for (const n of faces) {
    const [a, b, c] = triangles[n].map((v) => vertices[v])
    const [left, right] = [Math.min(a[0], b[0], c[0]) * scale, Math.max(a[0], b[0], c[0]) * scale]
    const [top, bottom] = [Math.min(a[1], b[1], c[1]) * scale, Math.max(a[1], b[1], c[1]) * scale]
    for (let j = Math.floor(top); j < bottom; j++) {
      for (let i = Math.floor(left); i < right; i++) if (inside(a, b, c, (i + 0.5) / scale, (j + 0.5) / scale)) set(i, j)
    }
    middles.push([Math.floor(((a[0] + b[0] + c[0]) / 3) * scale), Math.floor(((a[1] + b[1] + c[1]) / 3) * scale)])
  }
  // last, so that a neighbour's edge can't take the pixel a face is told by
  for (const [i, j] of middles) set(i, j)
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
