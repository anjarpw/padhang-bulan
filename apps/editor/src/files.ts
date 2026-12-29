/** Talks to the dev server, which reads and writes the game's map folders. */
import type { BlockOptions, Blocks } from '@padhang/terrain/blocks'
import { decodeGif, type Image } from '@padhang/terrain/gif'
import { flatHeights, heightsFromImage, heightsToGif, nodeHeights, type Heights } from '@padhang/terrain/heights'
import { blankMask, maskFromImage, maskToGif, type Mask } from '@padhang/terrain/pathMask'
import { vectorize, type Mesh, type VectorizeOptions } from '@padhang/terrain/vectorize'
import { KINDS, zonesFromImage, zonesFromZoning, zonesToGif } from '@padhang/terrain/zones'
import type { AreaFiles } from '../server/areaFiles.ts'

/** The triangles as saved: the settings and pictures they were made from, and the height of each node. */
export type Vector = Mesh & VectorizeOptions & { from: string; zonesFrom: string; kinds: readonly string[]; heights: number[] }
/** `bitmap`, `zonesFile` and `vector` are what is on disk. A missing vector may still leave settings behind. */
export type Area = {
  zoning: Image
  mask: Mask
  zones: Mask
  heights: Heights
  bitmap: string | null
  zonesFile: string
  vector: Vector | null
  options: Partial<VectorizeOptions>
  /** The settings of the blocks on disk, if any. */
  blockOptions: Partial<BlockOptions>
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
  const zoning = image(files.zoning)
  // a picture made before the area changed size no longer fits
  const path = files.path ? maskFromImage(image(files.path)) : null
  const fits = path !== null && path.width === zoning.width && path.height === zoning.height
  const zones = (files.terrain ? zonesFromImage(image(files.terrain), zoning) : null) ?? zonesFromZoning(zoning)
  const corners = (file: string | null) => {
    const found = file ? image(file) : null
    return found && found.width === zoning.width + 1 && found.height === zoning.height + 1 ? heightsFromImage(found) : null
  }
  const heights = corners(files.heights) ?? corners(files.elevation) ?? flatHeights(zoning)
  const vector = files.vector as Partial<Vector> | null
  const { edge, rugged, smooth } = vector ?? {}
  return {
    zoning,
    mask: fits ? path : blankMask(zoning.width, zoning.height),
    zones,
    heights,
    bitmap: fits ? files.path : null,
    zonesFile: base64(zonesToGif(zones)),
    vector: vector?.triangles
      ? { ...(vector as Vector), zones: vector.zones ?? vector.triangles.map(() => 0), heights: nodeHeights(vector as Vector, heights) }
      : null,
    options: { edge, rugged, smooth },
    blockOptions: files.blocks ? { smooth: files.blocks.smooth, separator: files.blocks.separator } : {},
  }
}

/** Step 1. Gives back the file as written. */
export async function saveBitmap(name: string, mask: Mask): Promise<string> {
  const path = base64(maskToGif(mask))
  await post(`/api/areas/${name}/bitmap`, { path })
  return path
}

/** Step 2. Gives back the file as written. */
export async function saveZones(name: string, zones: Mask): Promise<string> {
  const terrain = base64(zonesToGif(zones))
  await post(`/api/areas/${name}/terrain`, { terrain })
  return terrain
}

/** Step 3: makes triangles from the two saved pictures and saves them. */
export async function saveVector(name: string, bitmap: string, zonesFile: string, options: VectorizeOptions, heights: Heights): Promise<Vector> {
  const mask = maskFromImage(image(bitmap))
  const mesh = vectorize(mask, options, zonesFromImage(image(zonesFile), mask)!)
  const made = { ...mesh, vertices: mesh.vertices.map(([x, z]): [number, number] => [round(x), round(z)]) }
  const vector: Vector = { ...options, from: bitmap, zonesFrom: zonesFile, kinds: KINDS, ...made, heights: nodeHeights(made, heights).map(round) }
  await post(`/api/areas/${name}/vector`, vector)
  return vector
}

/** Step 4: saves the heights, and writes the height of each node into the triangles. */
export async function saveHeights(name: string, heights: Heights, vector: Vector | null): Promise<Vector | null> {
  const gif = heightsToGif(heights)
  await post(`/api/areas/${name}/heights`, { heights: base64(gif) })
  heights.units.set(heightsFromImage(decodeGif(gif)).units) // the image holds steps of 0.1, so keep to what was saved
  if (!vector) return null
  const updated: Vector = { ...vector, heights: nodeHeights(vector, heights).map(round) }
  await post(`/api/areas/${name}/vector`, updated)
  return updated
}

/** Step 5: saves the blocks the game is to load. */
export async function saveBlocks(name: string, blocks: Blocks): Promise<void> {
  await post(`/api/areas/${name}/blocks`, blocks)
}
