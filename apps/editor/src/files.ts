/** Talks to the dev server, which reads and writes the game's map folders. */
import { decodeGif, type Image } from '@padhang/terrain/gif'
import { blankMask, maskFromImage, maskToGif, type Mask } from '@padhang/terrain/pathMask'
import { vectorize, type Mesh, type VectorizeOptions } from '@padhang/terrain/vectorize'
import { faceZones, KINDS, zonesFromImage, zonesFromZoning, zonesToGif } from '@padhang/terrain/zones'
import type { AreaFiles } from '../server/areaFiles.ts'

/** The triangles as saved: the settings and bitmap they were made from, and the kind of each one. */
export type Vector = Mesh & VectorizeOptions & { from: string; kinds: readonly string[]; zones: number[] }
/** `bitmap` and `vector` are what is on disk. A missing vector may still leave settings behind. */
export type Area = {
  zoning: Image
  elevation: Image | null
  mask: Mask
  bitmap: string | null
  vector: Vector | null
  options: Partial<VectorizeOptions>
  /** The painted kinds of ground, on screen and on disk. */
  zones: Mask
  savedZones: Mask
}

const image = (base64: string) => decodeGif(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))
const base64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
const copy = (mask: Mask): Mask => ({ ...mask, pixels: mask.pixels.slice() })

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
  // a painting made before the area changed size no longer fits
  const fitting = (mask: Mask | null) => (mask && mask.width === zoning.width && mask.height === zoning.height ? mask : null)
  const path = fitting(files.path ? maskFromImage(image(files.path)) : null)
  const zones = (files.terrain ? zonesFromImage(image(files.terrain), zoning) : null) ?? zonesFromZoning(zoning)
  const vector = files.vector as Partial<Vector> | null
  const { edge, rugged, smooth } = vector ?? {}
  return {
    zoning,
    elevation: files.elevation ? image(files.elevation) : null,
    mask: path ?? blankMask(zoning.width, zoning.height),
    bitmap: path ? files.path : null,
    vector: vector?.triangles ? { ...(vector as Vector), zones: faceZones(vector as Vector, zones) } : null,
    options: { edge, rugged, smooth },
    zones,
    savedZones: copy(zones),
  }
}

/** Step 1. Gives back the file as written. */
export async function saveBitmap(name: string, mask: Mask): Promise<string> {
  const path = base64(maskToGif(mask))
  await post(`/api/areas/${name}/bitmap`, { path })
  return path
}

/** Step 2: makes triangles from the saved bitmap and saves them. */
export async function saveVector(name: string, bitmap: string, options: VectorizeOptions, zones: Mask): Promise<Vector> {
  const mesh = vectorize(maskFromImage(image(bitmap)), options)
  const round = (n: number) => Math.round(n * 1000) / 1000
  const vertices = mesh.vertices.map(([x, z]): [number, number] => [round(x), round(z)])
  const made = { ...mesh, vertices }
  const vector: Vector = { ...options, from: bitmap, kinds: KINDS, ...made, zones: faceZones(made, zones) }
  await post(`/api/areas/${name}/vector`, vector)
  return vector
}

/** Step 3: saves the painting, and writes the kind of each face into the triangles. */
export async function saveZones(name: string, zones: Mask, vector: Vector | null): Promise<{ savedZones: Mask; vector: Vector | null }> {
  const savedZones = copy(zones)
  await post(`/api/areas/${name}/terrain`, { terrain: base64(zonesToGif(savedZones)) })
  if (!vector) return { savedZones, vector }
  const updated: Vector = { ...vector, kinds: KINDS, zones: faceZones(vector, savedZones) }
  await post(`/api/areas/${name}/vector`, updated)
  return { savedZones, vector: updated }
}
