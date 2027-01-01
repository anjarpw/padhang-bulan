import plans from '../plans.json'
import { areaConfigs } from '../areas'
import { buildSteps, doorsOf, imagesOf, type AreaInfo, type Part } from '../build'
import { mainGround, settler, wayOut } from '../drawn'
import { decodeGif, type Image } from '@padhang/terrain/gif'
import { polygonFromSvg, type Told } from '@padhang/terrain/loadSvg'
import type { Polygon } from '@padhang/terrain/polygonGround'
import type { MapConfig, SourceFile } from '../../render/mapConfig'
import type { RegionId } from '../layout'
import { count, groundProgress, type Report } from '../loading'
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

/** Makes the ground of a saved map. The game does this in a worker (see ground.ts). */
export type Shape = (text: string, told: Told) => Promise<Polygon>

const PARTS: Record<Part, string> = {
  ground: 'tanah, air, dan tepinya',
  houses: 'mendirikan rumah',
  trees: 'menanam pohon',
  bridges: 'memasang jembatan',
  fences: 'memasang pagar dan kandang',
}
const STEPS = Object.keys(PARTS)

/** Reads every area's images and maps. `read` gets a path under public/, such as maps/gua/zoning.gif. */
export async function loadMaps(read: (path: string) => Promise<Uint8Array>, report: Report = () => {}, shape: Shape = async (text, told) => polygonFromSvg(text, told)): Promise<void> {
  const ids = Object.keys(SPECS) as RegionId[]
  let fetched = 0
  await report({ stage: 'maps', detail: `Membaca peta ${ids.length} tempat`, share: 0 })
  const areas = await Promise.all(ids.map(async (id) => {
    const images = new Map<string, Image>()
    const load = async <T>({ path }: SourceFile, decode: (bytes: Uint8Array) => T): Promise<T> => {
      try {
        return decode(await read(path))
      } catch (e) {
        throw new Error(`Could not load ${path}: ${e instanceof Error ? e.message : e}`, { cause: e })
      }
    }
    const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes)
    const { saved: beside } = configs[id]
    const config: MapConfig = beside ? { ...configs[id], ...(await load(beside, (bytes) => JSON.parse(text(bytes)) as Partial<MapConfig>)) } : configs[id]
    for (const door of doorsOf(config, plans)) {
      const to = door.to as RegionId
      const way = { area: door.area, to, at: { x: 4, z: 7 }, facing: 'N' as const }
      const there = SPECS[id].exits.findIndex((e) => e.to === to)
      SPECS[id].exits.splice(there < 0 ? SPECS[id].exits.length : there, there < 0 ? 0 : 1, way)
      for (const exit of SPECS[to].exits) if (exit.to === id) exit.at = door.outside
    }
    await Promise.all(imagesOf(config).map(async (file) => void images.set(file.path, await load(file, decodeGif))))
    const drawing = config.polygon && { path: config.polygon.path, svg: await load(config.polygon, text) }
    fetched++
    await report({ stage: 'maps', detail: `Peta ${SPECS[id].name} terbaca (${fetched} dari ${ids.length})`, share: fetched / ids.length })
    return { id, config, images, drawing, ground: undefined as Polygon | undefined }
  }))

  const drawn = areas.filter((a) => a.drawing)
  for (const [n, area] of drawn.entries()) {
    const { path, svg } = area.drawing!
    const tell = (task: Parameters<Told>[0], done: number, total: number) => {
      const progress = groundProgress(task, done, total)
      return report({ ...progress, detail: `${SPECS[area.id].name}: ${progress.detail}`, share: (n + progress.share!) / drawn.length })
    }
    await tell('read', 0, 1)
    try {
      area.ground = await shape(svg, (...telling) => void tell(...telling))
    } catch (e) {
      throw new Error(`Could not load ${path}: ${e instanceof Error ? e.message : e}`, { cause: e })
    }
  }

  // a drawn area takes far longer to put together than a room, and counts for more of the bar
  const weight = (a: (typeof areas)[number]) => (a.drawing ? 20 : 1)
  const all = areas.reduce((sum, a) => sum + weight(a), 0)
  let put = 0
  for (const area of areas) {
    const steps = buildSteps(SPECS[area.id], area.config, area.images, footprints, area.ground)
    for (;;) {
      const step = steps.next()
      if (step.done) {
        built.set(area.id, step.value)
        break
      }
      await report({ stage: 'village', detail: `${SPECS[area.id].name}: ${PARTS[step.value]}`, share: (put + (weight(area) * STEPS.indexOf(step.value)) / STEPS.length) / all })
    }
    put += weight(area)
  }

  ready.clear()
  // a drawing decides where one can be, so its ways out, the start there and the ways into it move onto its ground
  const moved = ids.filter((id) => configs[id].polygon)
  for (const [n, id] of moved.entries()) {
    const tell = (share: number, detail: string) => report({ stage: 'paths', detail: `${SPECS[id].name}: ${detail}`, share: (n + share) / moved.length })
    await tell(0, 'mencari tanah yang bisa dijalani')
    const region = regionOf(id)
    const main = mainGround(region)
    const ground = new Set(main.map((t) => `${t.x},${t.z}`))
    await tell(0.7, `menentukan jalan keluar di ${count(main.length)} petak`)
    const inside = new Map<RegionId, Tile>() // by where the way out that moved leads
    for (const exit of SPECS[id].exits) {
      const found = wayOut(region.spec.bounds, exit, ground)
      if (!found) continue
      exit.area = found.area
      inside.set(exit.to, found.inside)
    }
    await tell(0.85, 'menempatkan Bagus dan warga')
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
