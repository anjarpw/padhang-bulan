import type { RegionId } from '../layout'
import { Region, type RegionSpec } from '../map'
import { bukit } from './bukit'
import { desa } from './desa'
import { gua } from './gua'
import { hutan } from './hutan'
import { lembah } from './lembah'
import { pantai } from './pantai'
import { rumahBagus, rumahDesi, rumahRatna } from './rumah'

export const SPECS: Record<RegionId, RegionSpec> = {
  desa, hutan, lembah, bukit, pantai, gua, 'rumah-bagus': rumahBagus, 'rumah-desi': rumahDesi, 'rumah-ratna': rumahRatna,
}

const ready = new Map<RegionId, Region>()

/** Regions are prepared the first time Bagus goes there. */
export function regionOf(id: RegionId): Region {
  let r = ready.get(id)
  if (!r) ready.set(id, (r = new Region(SPECS[id])))
  return r
}
