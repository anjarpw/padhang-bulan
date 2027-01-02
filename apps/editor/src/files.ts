/** Talks to the dev server, which reads and writes the game's map folders. */
import type { BlockOptions, Blocks } from '@padhang/terrain/blocks'
import { remadeBevels } from '@padhang/terrain/bevel'
import { heightsFromContours, keepStrict, traceContours } from '@padhang/terrain/contours'
import { decodeGif, type Image } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { flatHeights, heightsFromImage, type Heights } from '@padhang/terrain/heights'
import { evened, fromPictures } from '@padhang/terrain/importMap'
import { blankMask, maskFromImage } from '@padhang/terrain/pathMask'
import { frameOf, sizeFrom, type Frame, type MapSize } from '@padhang/terrain/size'
import { gridOf, readSvg, writeSvg, type VectorMap } from '@padhang/terrain/svgMap'
import { palette, zonesFrom, zonesFromImage, zonesFromZoning, type Zone } from '@padhang/terrain/zones'
import type { AreaFiles } from '../server/areaFiles.ts'
import { boxOf, frameFor, gamePicture, madeAt, reframed } from './bounds'

export type Area = {
  /** The walkable box and the ground around it. */
  frame: Frame
  /** Where one can walk, in tiles from the north-west corner of the map. */
  within: Rect
  /** Whether the size is saved with the map, and not just the one the game has. */
  sized: boolean
  /** The outlines and lines, changed in place as they are painted. */
  map: VectorMap
  /** The map's own kinds of ground, numbered after the built-in ones. */
  own: Zone[]
  /** The ground that the brushes shape. Only its contour lines are saved. */
  heights: Heights
  /** Whether the map was made from the old pictures just now, and isn't saved as SVG yet. */
  imported: boolean
  /** The settings of the blocks on disk, if any. */
  blockOptions: Partial<BlockOptions>
}

const image = (base64: string) => decodeGif(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)))

async function ask(url: string, init?: RequestInit) {
  const response = await fetch(url, init)
  const body = await response.json()
  if (!response.ok) throw new Error(body.error)
  return body
}
const post = (url: string, body: unknown) => ask(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

export const listAreas = (): Promise<string[]> => ask('/api/areas')

const blockOptionsOf = ({ blocks }: AreaFiles): Partial<BlockOptions> => (blocks ? { smooth: blocks.smooth, separator: blocks.separator } : {})

/** Makes a map out of the pictures an area was saved as before. */
export function importArea(name: string, files: AreaFiles): Area {
  const size = files.size ? sizeFrom(files.size) : null
  const game = frameFor(name, null)
  const painted = files.path ? image(files.path) : null
  // pictures saved with another padding are opened as they were made
  const wanted = size && painted ? (madeAt(painted, frameFor(name, size)!) ?? frameFor(name, size)) : frameFor(name, size)
  if (!wanted || !files.zoning) throw new Error(`neither a map nor pictures of ${name} were found`)
  const framed = gamePicture(image(files.zoning), 0, game, wanted)
  const zoning = framed ?? image(files.zoning)
  const path = painted && painted.width === zoning.width && painted.height === zoning.height ? maskFromImage(painted) : blankMask(zoning.width, zoning.height)
  const own = zonesFrom(files.zones)
  const zones = (files.terrain ? zonesFromImage(image(files.terrain), zoning, palette(own)) : null) ?? zonesFromZoning(zoning)
  const corners = (found: Image | null) =>
    found && found.width === zoning.width + 1 && found.height === zoning.height + 1 ? heightsFromImage(found) : null
  const elevation = files.elevation ? image(files.elevation) : null
  const heights = evened(
    (files.heights ? corners(image(files.heights)) : null) ??
      corners(elevation && gamePicture(elevation, 1, game, wanted)) ??
      flatHeights(zoning),
  )
  const within = boxOf(wanted)
  const map = { frame: wanted, ...fromPictures(path, zones, within), contours: traceContours(heights) }
  return { frame: wanted, within, sized: size !== null, map, own, heights: heightsFromContours(map.contours, heights.width, heights.height), imported: true, blockOptions: blockOptionsOf(files) }
}

export async function loadArea(name: string): Promise<Area> {
  const files: AreaFiles = await ask(`/api/areas/${name}`)
  if (!files.svg) return importArea(name, files)
  const { map, own } = readSvg(files.svg)
  const { width, height } = gridOf(map.frame)
  return { frame: map.frame, within: boxOf(map.frame), sized: files.size !== null, map, own, heights: heightsFromContours(map.contours, width, height), imported: false, blockOptions: blockOptionsOf(files) }
}

/**
 * Saves the map as SVG. With `shaped`, the contour lines are traced again from the heights, and the heights
 * are then taken from the lines, so that what is on screen is what was saved.
 */
export async function saveMap(name: string, area: Area, shaped: boolean): Promise<void> {
  const contours = shaped ? keepStrict(traceContours(area.heights), area.map.contours) : area.map.contours
  await post(`/api/areas/${name}/map`, { svg: writeSvg({ ...area.map, contours }, area.own) })
  area.map.contours = contours
  if (shaped) area.heights.units.set(heightsFromContours(contours, area.heights.width, area.heights.height).units)
}

/** Makes the map another size, and saves it. */
export async function resizeArea(name: string, area: Area, size: MapSize): Promise<void> {
  const to = frameOf(size)
  const { zones, explorable, heights } = reframed({ ...area.map, heights: area.heights }, area.frame, to)
  const map: VectorMap = { frame: to, zones, explorable, contours: keepStrict(traceContours(heights), { ...area.map.contours, bevels: undefined }) }
  map.guides = area.map.guides // the file holds these from the walkable box, which stays put
  // the outlines were cut to the new size: the bevels made from them are drawn again, and the others cut to it
  if (area.map.contours.bevels) map.contours.bevels = remadeBevels(area.map.contours.bevels, map)
  // the names stay by the places they name
  const shift = to.margin - area.frame.margin
  map.names = area.map.names?.map(({ text, at: [x, z] }) => ({ text, at: [x + shift, z + shift] }))
  await post(`/api/areas/${name}/size`, { size, svg: writeSvg(map, area.own) })
}

/** Step 5: saves the blocks the game is to load. */
export async function saveBlocks(name: string, blocks: Blocks): Promise<void> {
  await post(`/api/areas/${name}/blocks`, blocks)
}
