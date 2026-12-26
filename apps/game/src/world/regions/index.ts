import plans from '../plans.json'
import { areaConfigs } from '../areas'
import { buildSpec, imagesOf, type AreaInfo } from '../build'
import { settler } from '../drawn'
import { decodeGif, type Image } from '@padhang/terrain/gif'
import type { Polygon } from '@padhang/terrain/polygonGround'
import type { SourceFile } from '../../render/mapConfig'
import type { RegionId } from '../layout'
import { Region, type RegionSpec } from '../map'
import { bukit } from './bukit'
import { desa } from './desa'
import { gua } from './gua'
import { hutan } from './hutan'
import { lembah } from './lembah'
import { pantai } from './pantai'
import { rumahBagus, rumahDesi, rumahRatna } from './rumah'

export const SPECS: Record<RegionId, AreaInfo> = {
  desa, hutan, lembah, bukit, pantai, gua, 'rumah-bagus': rumahBagus, 'rumah-desi': rumahDesi, 'rumah-ratna': rumahRatna,
}

const { configs, footprints } = areaConfigs(plans)
const built = new Map<RegionId, RegionSpec>()
const ready = new Map<RegionId, Region>()

/** Reads every area's images and polygons. `read` gets a path under public/, such as maps/gua/zoning.gif. */
export async function loadMaps(read: (path: string) => Promise<Uint8Array>): Promise<void> {
  await Promise.all((Object.keys(SPECS) as RegionId[]).map(async (id) => {
    const images = new Map<string, Image>()
    const load = async <T>({ path }: SourceFile, decode: (bytes: Uint8Array) => T): Promise<T> => {
      try {
        return decode(await read(path))
      } catch (e) {
        throw new Error(`Could not load ${path}: ${e instanceof Error ? e.message : e}`, { cause: e })
      }
    }
    await Promise.all(imagesOf(configs[id]).map(async (file) => void images.set(file.path, await load(file, decodeGif))))
    const { polygon } = configs[id]
    const saved = polygon && (await load(polygon, (bytes): Polygon => JSON.parse(new TextDecoder().decode(bytes))))
    built.set(id, buildSpec(SPECS[id], configs[id], images, footprints, saved))
  }))
  ready.clear()
  // a drawing decides where one can be, so the start there and the ways into it move onto its ground
  for (const id of Object.keys(SPECS) as RegionId[]) {
    if (!configs[id].polygon) continue
    const settle = settler(regionOf(id))
    SPECS[id].start = built.get(id)!.start = settle(SPECS[id].start)
    for (const other of Object.values(SPECS)) {
      for (const exit of other.exits) if (exit.to === id) exit.at = settle(exit.at)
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
