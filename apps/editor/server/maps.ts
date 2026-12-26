/** Reads and writes the game's map folders, for the editor's dev server. A browser page can't do it itself. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
// by path, so that the config's bundler takes it in: node can't load the workspace's TypeScript itself
import { sizeFrom } from '../../../packages/terrain/src/size.ts'
import { zonesFrom } from '../../../packages/terrain/src/kinds.ts'
import type { AreaFiles } from './areaFiles.ts'


const BIGGEST = 20e6 // bytes in one save

export function listAreas(maps: string): string[] {
  return readdirSync(maps).filter((area) => existsSync(join(maps, area, 'zoning.gif'))).sort()
}

function folder(maps: string, area: string): string {
  if (!listAreas(maps).includes(area)) throw new Error(`there is no area "${area}"`)
  return join(maps, area)
}

export function readArea(maps: string, area: string): AreaFiles {
  const dir = folder(maps, area)
  const read = (name: string) => (existsSync(join(dir, name)) ? readFileSync(join(dir, name)) : null)
  return {
    zoning: readFileSync(join(dir, 'zoning.gif')).toString('base64'),
    path: read('path.gif')?.toString('base64') ?? null,
    terrain: read('terrain.gif')?.toString('base64') ?? null,
    elevation: read('elevation.gif')?.toString('base64') ?? null,
    heights: read('height.gif')?.toString('base64') ?? null,
    vector: JSON.parse(read('path.json')?.toString() ?? 'null'),
    size: JSON.parse(read('size.json')?.toString() ?? 'null'),
    zones: JSON.parse(read('zones.json')?.toString() ?? 'null'),
  }
}

/** Step 1: the painting. */
export function writeBitmap(maps: string, area: string, path: string): void {
  writeFileSync(join(folder(maps, area), 'path.gif'), Buffer.from(path, 'base64'))
}

/** Step 2: the triangles made from it. */
export function writeVector(maps: string, area: string, vector: unknown): void {
  writeFileSync(join(folder(maps, area), 'path.json'), JSON.stringify(vector))
}

/** Step 3: the kind of ground, painted by place. */
export function writeTerrain(maps: string, area: string, terrain: string): void {
  writeFileSync(join(folder(maps, area), 'terrain.gif'), Buffer.from(terrain, 'base64'))
}

/** Step 4: the raised ground. It is kept apart from elevation.gif, which the game walks on. */
export function writeHeights(maps: string, area: string, heights: string): void {
  writeFileSync(join(folder(maps, area), 'height.gif'), Buffer.from(heights, 'base64'))
}

/** The area's own kinds of ground, beside the built-in ones. */
export function writeZones(maps: string, area: string, zones: unknown): void {
  const good = zonesFrom(zones) // before anything is written
  writeFileSync(join(folder(maps, area), 'zones.json'), JSON.stringify(good))
}

export type Resize = { size: unknown; path: string; terrain: string; heights: string; vector: unknown }

/** A new size, with every file that is drawn to it. The size is written last, so that it never runs ahead of them. */
export function writeSize(maps: string, area: string, { size, path, terrain, heights, vector }: Resize): void {
  const good = sizeFrom(size) // before anything is written
  writeBitmap(maps, area, path)
  writeTerrain(maps, area, terrain)
  writeHeights(maps, area, heights)
  writeVector(maps, area, vector)
  writeFileSync(join(folder(maps, area), 'size.json'), JSON.stringify(good))
}

/** Answers GET /api/areas and /api/areas/<area>, and POST /api/areas/<area>/bitmap, /terrain, /vector, /heights, /size and /zones. */
export function mapsApi(maps: string) {
  return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const match = /^\/api\/areas(?:\/([a-z0-9-]+)(?:\/(bitmap|vector|terrain|heights|size|zones))?)?$/.exec(request.url ?? '')
    if (!match) return next()
    const [, area, step] = match
    const reply = (status: number, body: unknown) => {
      response.writeHead(status, { 'content-type': 'application/json' })
      response.end(JSON.stringify(body))
    }
    try {
      if (request.method === 'GET' && !step) return reply(200, area ? readArea(maps, area) : listAreas(maps))
      // another website can't send JSON here without the browser asking first
      if (request.method !== 'POST' || !step || request.headers['content-type'] !== 'application/json') return reply(405, { error: 'not allowed' })
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of request) {
        size += chunk.length
        if (size > BIGGEST) return reply(413, { error: 'too big' })
        chunks.push(chunk)
      }
      const body = JSON.parse(Buffer.concat(chunks).toString())
      if (step === 'bitmap') writeBitmap(maps, area, body.path)
      else if (step === 'terrain') writeTerrain(maps, area, body.terrain)
      else if (step === 'heights') writeHeights(maps, area, body.heights)
      else if (step === 'size') writeSize(maps, area, body)
      else if (step === 'zones') writeZones(maps, area, body.zones)
      else writeVector(maps, area, body)
      reply(200, {})
    } catch (error) {
      reply(400, { error: error instanceof Error ? error.message : String(error) })
    }
  }
}
