/** Talks to the dev server, which reads and writes the game's map folders. */
import { decodeGif, type Image } from '@padhang/terrain/gif'
import { blankMask, maskFromImage, maskToGif, type Mask } from '@padhang/terrain/pathMask'
import { vectorize, type Mesh, type VectorizeOptions } from '@padhang/terrain/vectorize'
import type { AreaFiles } from '../server/areaFiles.ts'

/** The triangles as saved, with the settings and the bitmap they were made from. */
export type Vector = Mesh & VectorizeOptions & { from: string }
/** `bitmap` and `vector` are what is on disk. A missing vector may still leave settings behind. */
export type Area = { zoning: Image; mask: Mask; bitmap: string | null; vector: Vector | null; options: Partial<VectorizeOptions> }

const image = (base64: string) => decodeGif(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))
const base64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))

async function ask(url: string, init?: RequestInit) {
  const response = await fetch(url, init)
  const body = await response.json()
  if (!response.ok) throw new Error(body.error)
  return body
}

export const listAreas = (): Promise<string[]> => ask('/api/areas')

export async function loadArea(name: string): Promise<Area> {
  const files: AreaFiles = await ask(`/api/areas/${name}`)
  const zoning = image(files.zoning)
  const saved = files.path ? maskFromImage(image(files.path)) : null
  // a path painted before the area changed size no longer fits
  const fits = saved && saved.width === zoning.width && saved.height === zoning.height
  const vector = files.vector as Partial<Vector> | null
  const { edge, rugged, smooth } = vector ?? {}
  return {
    zoning,
    mask: fits ? saved : blankMask(zoning.width, zoning.height),
    bitmap: fits ? files.path : null,
    vector: vector?.triangles ? (vector as Vector) : null,
    options: { edge, rugged, smooth },
  }
}

const post = (url: string, body: unknown) => ask(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

/** Step 1. Gives back the file as written. */
export async function saveBitmap(name: string, mask: Mask): Promise<string> {
  const path = base64(maskToGif(mask))
  await post(`/api/areas/${name}/bitmap`, { path })
  return path
}

/** Step 2: makes triangles from the saved bitmap and saves them. */
export async function saveVector(name: string, bitmap: string, options: VectorizeOptions): Promise<Vector> {
  const { vertices, triangles, walkable } = vectorize(maskFromImage(image(bitmap)), options)
  const round = (n: number) => Math.round(n * 1000) / 1000
  const vector: Vector = { ...options, from: bitmap, vertices: vertices.map(([x, z]) => [round(x), round(z)]), triangles, walkable }
  await post(`/api/areas/${name}/vector`, vector)
  return vector
}
