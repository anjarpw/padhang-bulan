/** Talks to the dev server, which reads and writes the game's map folders. */
import { decodeGif, type Color, type Image } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { PIXELS } from '@padhang/terrain/groundMap'
import { flatHeights, heightsFromImage, heightsToGif, nodeHeights, type Heights } from '@padhang/terrain/heights'
import { blankMask, maskFromImage, maskToGif, type Mask } from '@padhang/terrain/pathMask'
import { frameOf, sizeFrom, type Frame, type MapSize } from '@padhang/terrain/size'
import { vectorize, type Mesh, type VectorizeOptions } from '@padhang/terrain/vectorize'
import { KINDS, palette, zonesFrom, zonesFromImage, zonesFromZoning, zonesToGif, type Zone } from '@padhang/terrain/zones'
import type { AreaFiles } from '../server/areaFiles.ts'
import { boxOf, frameFor, gamePicture, madeAt, reframed } from './bounds'

/** The triangles as saved: the settings, pictures and explorable bounds they were made from, and the height of each node. */
export type Vector = Mesh & VectorizeOptions & { from: string; zonesFrom: string; within?: Rect | null; kinds: readonly string[]; palette?: Color[]; heights: number[] }
/** `bitmap`, `zonesFile` and `vector` are what is on disk. A missing vector may still leave settings behind. */
export type Area = {
  zoning: Image
  /** The walkable box and the ground around it. Null when neither the game nor the map says. */
  frame: Frame | null
  /** Where white can be walked on, in tiles from the north-west corner. Null is everywhere. */
  within: Rect | null
  /** Whether the size is saved with the map, and not just the one the game has. */
  sized: boolean
  mask: Mask
  zones: Mask
  /** The map's own kinds of ground, numbered after the built-in ones. */
  own: Zone[]
  heights: Heights
  bitmap: string | null
  zonesFile: string
  vector: Vector | null
  options: Partial<VectorizeOptions>
}

const image = (base64: string) => decodeGif(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))
const base64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
const round = (n: number) => Math.round(n * 1000) / 1000

async function ask(url: string, init?: RequestInit) {
  const response = await fetch(url, init)
  const body = await response.json()
  if (!response.ok) throw new Error(body.error)
  return body
}
const post = (url: string, body: unknown) => ask(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

export const listAreas = (): Promise<string[]> => ask('/api/areas')

export async function loadArea(name: string): Promise<Area> {
  const files: AreaFiles = await ask(`/api/areas/${name}`)
  const size = files.size ? sizeFrom(files.size) : null
  const game = frameFor(name, null)
  const painted = files.path ? image(files.path) : null
  // pictures saved with another padding are opened as they were made
  const wanted = size && painted ? (madeAt(painted, frameFor(name, size)!) ?? frameFor(name, size)) : frameFor(name, size)
  const framed = wanted && gamePicture(image(files.zoning), 0, game, wanted)
  const frame = framed ? wanted : null
  const zoning = framed ?? image(files.zoning)
  // a picture made before the area changed size no longer fits
  const path = painted ? maskFromImage(painted) : null
  const fits = path !== null && path.width === zoning.width && path.height === zoning.height
  const own = zonesFrom(files.zones)
  const colors = palette(own)
  const zones = (files.terrain ? zonesFromImage(image(files.terrain), zoning, colors) : null) ?? zonesFromZoning(zoning)
  const corners = (found: Image | null) =>
    found && found.width === zoning.width + 1 && found.height === zoning.height + 1 ? heightsFromImage(found) : null
  const raised = files.heights ? corners(image(files.heights)) : null
  const elevation = files.elevation ? image(files.elevation) : null
  const heights = raised ?? corners(elevation && frame ? gamePicture(elevation, 1, game, frame) : elevation) ?? flatHeights(zoning)
  const vector = files.vector as Partial<Vector> | null
  const { edge, rugged, smooth } = vector ?? {}
  // triangles made for another size cover other ground
  const covers = (k: 0 | 1, pixels: number) => vector!.vertices!.reduce((most, v) => Math.max(most, v[k]), 0) === pixels / PIXELS
  const usable = vector?.triangles && covers(0, zoning.width) && covers(1, zoning.height) ? (vector as Vector) : null
  return {
    zoning,
    frame,
    within: frame && boxOf(frame),
    sized: size !== null,
    mask: fits ? path : blankMask(zoning.width, zoning.height),
    zones,
    own: own,
    heights,
    bitmap: fits ? files.path : null,
    // as on disk when it fits, so that triangles made from it are still known to be up to date
    zonesFile: files.terrain && zonesFromImage(image(files.terrain), zoning, colors) ? files.terrain : base64(zonesToGif(zones, colors)),
    vector: usable
      ? { ...usable, zones: usable.zones ?? usable.triangles.map(() => 0), heights: nodeHeights(usable, heights) }
      : null,
    options: { edge, rugged, smooth },
  }
}

/** Where one can walk. Gives back the file as written. */
export async function saveBitmap(name: string, mask: Mask): Promise<string> {
  const path = base64(maskToGif(mask))
  await post(`/api/areas/${name}/bitmap`, { path })
  return path
}

/** The kinds of ground, painted by place. Gives back the file as written. */
export async function saveZones(name: string, zones: Mask, own: Zone[]): Promise<string> {
  const terrain = base64(zonesToGif(zones, palette(own)))
  await post(`/api/areas/${name}/terrain`, { terrain })
  return terrain
}

export async function saveZoneList(name: string, own: Zone[]): Promise<void> {
  await post(`/api/areas/${name}/zones`, { zones: own })
}

/** Triangles from the two pictures as saved, at their heights. */
function makeVector(bitmap: string, zonesFile: string, own: Zone[], options: VectorizeOptions, heights: Heights, within: Rect | null): Vector {
  const colors = palette(own)
  const mask = maskFromImage(image(bitmap))
  const mesh = vectorize(mask, options, zonesFromImage(image(zonesFile), mask, colors)!, within)
  const made = { ...mesh, vertices: mesh.vertices.map(([x, z]): [number, number] => [round(x), round(z)]) }
  return { ...options, from: bitmap, zonesFrom: zonesFile, within, kinds: [...KINDS, ...own.map((zone) => zone.name)], palette: colors, ...made, heights: nodeHeights(made, heights).map(round) }
}

/** Step 4: makes triangles from the two saved pictures and saves them. */
export async function saveVector(name: string, bitmap: string, zonesFile: string, own: Zone[], options: VectorizeOptions, heights: Heights, within: Rect | null): Promise<Vector> {
  const vector = makeVector(bitmap, zonesFile, own, options, heights, within)
  await post(`/api/areas/${name}/vector`, vector)
  return vector
}

/** Makes the map another size, and saves every file that changes with it. */
export async function resizeArea(name: string, area: Area, size: MapSize, options: VectorizeOptions): Promise<void> {
  const to = frameOf(size)
  const { mask, zones, heights } = reframed(area, area.frame!, to)
  const path = base64(maskToGif(mask))
  const terrain = base64(zonesToGif(zones, palette(area.own)))
  const gif = heightsToGif(heights)
  const vector = makeVector(path, terrain, area.own, options, heightsFromImage(decodeGif(gif)), boxOf(to))
  await post(`/api/areas/${name}/size`, { size, path, terrain, heights: base64(gif), vector })
}

/** Step 5: saves the heights, and writes the height of each node into the triangles. */
export async function saveHeights(name: string, heights: Heights, vector: Vector | null): Promise<Vector | null> {
  const gif = heightsToGif(heights)
  await post(`/api/areas/${name}/heights`, { heights: base64(gif) })
  heights.units.set(heightsFromImage(decodeGif(gif)).units) // the image holds steps of 0.1, so keep to what was saved
  if (!vector) return null
  const updated: Vector = { ...vector, heights: nodeHeights(vector, heights).map(round) }
  await post(`/api/areas/${name}/vector`, updated)
  return updated
}
