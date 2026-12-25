/** Reads and writes the game's map folders, for the editor's dev server. A browser page can't do it itself. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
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
    settings: JSON.parse(read('path.json')?.toString() ?? 'null'),
  }
}

export function writeArea(maps: string, area: string, { path, settings }: { path: string; settings: unknown }): void {
  const dir = folder(maps, area)
  writeFileSync(join(dir, 'path.gif'), Buffer.from(path, 'base64'))
  writeFileSync(join(dir, 'path.json'), JSON.stringify(settings))
}

/** Answers GET /api/areas, GET /api/areas/<area> and POST /api/areas/<area>. */
export function mapsApi(maps: string) {
  return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const match = /^\/api\/areas(?:\/([a-z0-9-]+))?$/.exec(request.url ?? '')
    if (!match) return next()
    const [, area] = match
    const reply = (status: number, body: unknown) => {
      response.writeHead(status, { 'content-type': 'application/json' })
      response.end(JSON.stringify(body))
    }
    try {
      if (request.method === 'GET') return reply(200, area ? readArea(maps, area) : listAreas(maps))
      // another website can't send JSON here without the browser asking first
      if (request.method !== 'POST' || !area || request.headers['content-type'] !== 'application/json') return reply(405, { error: 'not allowed' })
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of request) {
        size += chunk.length
        if (size > BIGGEST) return reply(413, { error: 'too big' })
        chunks.push(chunk)
      }
      writeArea(maps, area, JSON.parse(Buffer.concat(chunks).toString()))
      reply(200, {})
    } catch (error) {
      reply(400, { error: error instanceof Error ? error.message : String(error) })
    }
  }
}
