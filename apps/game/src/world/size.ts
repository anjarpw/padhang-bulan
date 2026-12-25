/** The size the terrain editor saves with a map. The game's bounds, and the ways in and out, follow it. */
import type { Rect, Tile } from '@padhang/terrain/grid'
import { frameOf, sizeFrom, type MapSize } from '@padhang/terrain/size'
import { areaConfigs } from './areas'
import type { AreaInfo } from './build'
import type { RegionId } from './layout'
import plans from './plans.json'

/** Moves a tile with a rectangle whose far edges move: what was at them stays at them. */
const mover = (from: Rect, to: Rect) => ({ x, z }: Tile): Tile => {
  const along = (at: number, end: number, newEnd: number) => (end - at <= 2 ? newEnd - (end - at) : Math.min(at, newEnd - 1))
  return { x: along(x, from.x + from.w, to.x + to.w), z: along(z, from.z + from.d, to.z + to.d) }
}

/** The area at another size. Its north-west corner stays, so what was built in it keeps its place. */
export function resized(spec: AreaInfo, size: MapSize): AreaInfo {
  const { w, d, margin } = frameOf(size)
  const bounds = { ...spec.bounds, w, d }
  const moved = mover(spec.bounds, bounds)
  return { ...spec, bounds, margin, start: moved(spec.start), exits: spec.exits.map((e) => ({ ...e, area: { ...e.area, ...moved(e.area) } })) }
}

type Read = (path: string) => Promise<Uint8Array>

async function savedSize(id: RegionId, read: Read): Promise<MapSize | null> {
  let text
  try {
    text = new TextDecoder().decode(await read(`maps/${id}/size.json`))
  } catch {
    return null
  }
  // a server may answer with its own page for a file that isn't there
  return text.trimStart().startsWith('<') ? null : sizeFrom(JSON.parse(text))
}

/** Only an area drawn from the editor's polygon can take another size: the images of the others are the size the game has. */
function drawnFromPolygon(id: RegionId): boolean {
  return 'polygon' in areaConfigs(plans).configs[id]
}

/**
 * Resizes the areas that have a saved size and can take it, in place, before their maps are loaded.
 */
export async function applySizes(specs: Record<RegionId, AreaInfo>, read: Read, takes = drawnFromPolygon): Promise<void> {
  for (const id of Object.keys(specs) as RegionId[]) {
    if (!takes(id)) continue
    const size = await savedSize(id, read)
    if (!size) continue
    const old = specs[id].bounds
    Object.assign(specs[id], resized(specs[id], size))
    const moved = mover(old, specs[id].bounds)
    for (const other of Object.values(specs)) {
      for (const exit of other.exits) if (exit.to === id) exit.at = moved(exit.at)
    }
  }
}
