/** Talks to the dev server, which reads and writes the game's map folders. */
import { decodeGif, type Image } from '@padhang/terrain/gif'
import { blankMask, maskFromImage, maskToGif, type Mask } from '@padhang/terrain/pathMask'
import type { VectorizeOptions } from '@padhang/terrain/vectorize'
import type { AreaFiles } from '../server/areaFiles.ts'

export type Area = { zoning: Image; mask: Mask; options: VectorizeOptions | null }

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
  return { zoning, mask: fits ? saved : blankMask(zoning.width, zoning.height), options: files.settings as VectorizeOptions | null }
}

/** The triangles aren't saved: `vectorize` makes the same ones from the painting and these settings every time. */
export async function saveArea(name: string, mask: Mask, options: VectorizeOptions): Promise<void> {
  const body = JSON.stringify({ path: base64(maskToGif(mask)), settings: options })
  await ask(`/api/areas/${name}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body })
}
