import plans from '../plans.json'
import { areaConfigs } from '../areas'
import { buildSpec, imagesOf, type AreaInfo } from '../build'
import { decodeGif, type Image } from '@padhang/terrain/gif'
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

/** Reads every area's images. `read` gets a path under public/, such as maps/desa/zoning.gif. */
export async function loadMaps(read: (path: string) => Promise<Uint8Array>): Promise<void> {
  await Promise.all((Object.keys(SPECS) as RegionId[]).map(async (id) => {
    const images = new Map<string, Image>()
    await Promise.all(imagesOf(configs[id]).map(async ({ path }) => {
      try {
        images.set(path, decodeGif(await read(path)))
      } catch (e) {
        throw new Error(`Could not load ${path}: ${e instanceof Error ? e.message : e}`, { cause: e })
      }
    }))
    built.set(id, buildSpec(SPECS[id], configs[id], images, footprints))
  }))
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
