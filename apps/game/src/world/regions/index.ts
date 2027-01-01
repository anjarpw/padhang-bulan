import plans from '../plans.json'
import { areaConfigs } from '../areas'
import { buildSpec, doorsOf, imagesOf, type AreaInfo } from '../build'
import { mainGround, settler, wayOut } from '../drawn'
import { decodeGif, type Image } from '@padhang/terrain/gif'
import { polygonFromSvg } from '@padhang/terrain/loadSvg'
import type { MapConfig, SourceFile } from '../../render/mapConfig'
import type { RegionId } from '../layout'
import type { Report } from '../loading'
import type { Tile } from '@padhang/terrain/grid'
import { Region, type RegionSpec } from '../map'
import { bukit } from './bukit'
import { desa } from './desa'
import { gua } from './gua'
import { hutan } from './hutan'
import { lembah } from './lembah'
import { pantai } from './pantai'
import { kopdes, kopdes2, rumahBagus, rumahDesi, rumahRatna } from './rumah'

/** Every area as it is written, in the game or not. The terrain editor edits the maps of all of them. */
export const AREAS: Record<RegionId, AreaInfo> = {
  desa, hutan, lembah, bukit, pantai, gua, 'rumah-bagus': rumahBagus, 'rumah-desi': rumahDesi, 'rumah-ratna': rumahRatna, 'rumah-kopdes': kopdes, 'rumah-kopdes-2': kopdes2,
}

/** Areas that are out of the game for now. Their maps and files are kept: take a name off to bring its area back. */
const CLOSED: ReadonlySet<RegionId> = new Set<RegionId>(['bukit', 'gua', 'hutan', 'lembah', 'pantai'])

/** The areas of the game, with no way into a closed one, so that nothing asks for one of those. */
export const SPECS = Object.fromEntries(
  Object.entries(AREAS)
    .filter(([id]) => !CLOSED.has(id as RegionId))
    .map(([id, area]) => [id, { ...area, exits: area.exits.filter((e) => !CLOSED.has(e.to)) }]),
) as Record<RegionId, AreaInfo>

const { configs, footprints } = areaConfigs(plans)
const built = new Map<RegionId, RegionSpec>()
const ready = new Map<RegionId, Region>()

/** Reads every area's images and maps. `read` gets a path under public/, such as maps/gua/zoning.gif. */
export async function loadMaps(read: (path: string) => Promise<Uint8Array>, report: Report = () => {}): Promise<void> {
  await Promise.all((Object.keys(SPECS) as RegionId[]).map(async (id) => {
    const images = new Map<string, Image>()
    const load = async <T>({ path }: SourceFile, decode: (bytes: Uint8Array) => T): Promise<T> => {
      try {
        return decode(await read(path))
      } catch (e) {
        throw new Error(`Could not load ${path}: ${e instanceof Error ? e.message : e}`, { cause: e })
      }
    }
    const { saved: beside } = configs[id]
    const config: MapConfig = beside ? { ...configs[id], ...(await load(beside, (bytes) => JSON.parse(new TextDecoder().decode(bytes)) as Partial<MapConfig>)) } : configs[id]
    for (const door of doorsOf(config, plans)) {
      const to = door.to as RegionId
      const way = { area: door.area, to, at: { x: 4, z: 7 }, facing: 'N' as const }
      const there = SPECS[id].exits.findIndex((e) => e.to === to)
      SPECS[id].exits.splice(there < 0 ? SPECS[id].exits.length : there, there < 0 ? 0 : 1, way)
      for (const exit of SPECS[to].exits) if (exit.to === id) exit.at = door.outside
    }
    await Promise.all(imagesOf(config).map(async (file) => void images.set(file.path, await load(file, decodeGif))))
    const { polygon } = config
    let ground
    if (polygon) {
      const text = await load(polygon, (bytes) => new TextDecoder().decode(bytes))
      await report({ stage: 'ground' })
      try {
        ground = polygonFromSvg(text)
      } catch (e) {
        throw new Error(`Could not load ${polygon.path}: ${e instanceof Error ? e.message : e}`, { cause: e })
      }
      await report({ stage: 'village' })
    }
    built.set(id, buildSpec(SPECS[id], config, images, footprints, ground))
  }))
  ready.clear()
  await report({ stage: 'paths' })
  // a drawing decides where one can be, so its ways out, the start there and the ways into it move onto its ground
  for (const id of Object.keys(SPECS) as RegionId[]) {
    if (!configs[id].polygon) continue
    const region = regionOf(id)
    const main = mainGround(region)
    const ground = new Set(main.map((t) => `${t.x},${t.z}`))
    const inside = new Map<RegionId, Tile>() // by where the way out that moved leads
    for (const exit of SPECS[id].exits) {
      const found = wayOut(region.spec.bounds, exit, ground)
      if (!found) continue
      exit.area = found.area
      inside.set(exit.to, found.inside)
    }
    const settle = settler(region, main) // once the ways out are in place, so that it keeps off them
    SPECS[id].start = built.get(id)!.start = settle(SPECS[id].start)
    for (const person of SPECS[id].people ?? []) person.at = settle(person.at)
    for (const other of Object.values(SPECS)) {
      for (const exit of other.exits) if (exit.to === id) exit.at = settle(inside.get(other.id) ?? exit.at)
    }
  }
  ready.clear()
}

/** Regions are prepared the first time Bagus goes there. */
export function regionOf(id: RegionId): Region {
  let r = ready.get(id)
  if (!r) {
    const spec = built.get(id)
    if (!spec) throw new Error(`The map of ${id} is not loaded`)
    ready.set(id, (r = new Region(spec)))
  }
  return r
}
