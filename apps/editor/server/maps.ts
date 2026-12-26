/** Reads and writes the game's map folders, for the editor's dev server. A browser page can't do it itself. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
// by path, so that the config's bundler takes it in: node can't load the workspace's TypeScript itself
import { sizeFrom } from '../../../packages/terrain/src/size.ts'
import type { AreaFiles } from './areaFiles.ts'


const BIGGEST = 20e6 // bytes in one save

export function listAreas(maps: string): string[] {
  return readdirSync(maps).filter((area) => ['map.svg', 'zoning.gif'].some((name) => existsSync(join(maps, area, name)))).sort()
}

function folder(maps: string, area: string): string {
  if (!listAreas(maps).includes(area)) throw new Error(`there is no area "${area}"`)
  return join(maps, area)
}

export function readArea(maps: string, area: string): AreaFiles {
  const dir = folder(maps, area)
  const read = (name: string) => (existsSync(join(dir, name)) ? readFileSync(join(dir, name)) : null)
  return {
    svg: read('map.svg')?.toString() ?? null,
    zoning: read('zoning.gif')?.toString('base64') ?? null,
    path: read('path.gif')?.toString('base64') ?? null,
    terrain: read('terrain.gif')?.toString('base64') ?? null,
    elevation: read('elevation.gif')?.toString('base64') ?? null,
    heights: read('height.gif')?.toString('base64') ?? null,
    vector: JSON.parse(read('path.json')?.toString() ?? 'null'),
    size: JSON.parse(read('size.json')?.toString() ?? 'null'),
    zones: JSON.parse(read('zones.json')?.toString() ?? 'null'),
  }
}

/** The whole map: zoning, explorable ground and contour lines. */
export function writeMap(maps: string, area: string, svg: unknown): void {
  if (typeof svg !== 'string' || !svg.startsWith('<svg')) throw new Error('an SVG map is expected')
  writeFileSync(join(folder(maps, area), 'map.svg'), svg)
}

/** A new size, with the map drawn to it. The size is written last, so that it never runs ahead of the map. */
export function writeSize(maps: string, area: string, { size, svg }: { size: unknown; svg: unknown }): void {
  const good = sizeFrom(size) // before anything is written
  writeMap(maps, area, svg)
  writeFileSync(join(folder(maps, area), 'size.json'), JSON.stringify(good))
}

/** Answers GET /api/areas and /api/areas/<area>, and POST /api/areas/<area>/map and /size. */
export function mapsApi(maps: string) {
  return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const match = /^\/api\/areas(?:\/([a-z0-9-]+)(?:\/(map|size))?)?$/.exec(request.url ?? '')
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
      if (step === 'size') writeSize(maps, area, body)
      else writeMap(maps, area, body.svg)
      reply(200, {})
    } catch (error) {
      reply(400, { error: error instanceof Error ? error.message : String(error) })
    }
  }
}
