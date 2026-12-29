/** The overhead map: the land seen from straight above, north up. */
import type { Rect, Tile } from '@padhang/terrain/grid'
import type { Face } from '@padhang/terrain/polygonGround'
import { KINDS } from '@padhang/terrain/zones'
import type { MapObject } from '../world/layout'
import type { Region } from '../world/map'

const SPAN = 80 // tiles across the map shows
// one hue, like ink on parchment: the streets are the bare paper, and whatever stands on the land is darkest
const FLOOR = '#d9c491' // of a room, which has no drawn ground
const GROUND: Record<(typeof KINDS)[number], string> = { auto: '#cdb985', grass: '#d9c491', sand: '#e6d3a4', gravel: '#f1e4bd', rock: '#b9a373', water: '#a89266' }
const WOODS = '#a68c5c' // a kind of the map's own, such as the forest
const HOUSE = { floor: '#a68a56', rooms: '#6b4f2a' }
const SHOWN: Partial<Record<MapObject['kind'], string>> = { tree: '#8a7045', fence: '#8a7045', deck: '#7a5f36' }

/** The square of land on the map: around Bagus, not past the edges of the land, and the whole of a small area. */
export function shownArea(land: Rect, at: Tile): Rect {
  const side = Math.min(SPAN, Math.max(land.w, land.d))
  const along = (center: number, from: number, length: number) =>
    length <= side ? from - (side - length) / 2 : Math.min(from + length - side, Math.max(from, center - side / 2))
  return { x: along(at.x + 0.5, land.x, land.w), z: along(at.z + 0.5, land.z, land.d), w: side, d: side }
}

/** All of a region's land, `scale` pixels to a tile, from its north-west corner: its ground, and what stands on it. */
export function paintLand(g: CanvasRenderingContext2D, region: Region, scale: number) {
  const { land, spec, objects } = region
  const px = (x: number) => (x - land.x) * scale
  const pz = (z: number) => (z - land.z) * scale
  const box = ({ x, z, w, d }: Rect) => g.fillRect(px(x), pz(z), w * scale, d * scale)

  if (!spec.faces) {
    g.fillStyle = FLOOR
    box(spec.bounds)
  }
  // one path for each colour, which is quicker than one for each triangle and leaves no seams between them
  const colored = new Map<string, Face[]>()
  for (const face of spec.faces ?? []) {
    const color = face.kind < KINDS.length ? GROUND[KINDS[face.kind]] : WOODS
    if (!colored.has(color)) colored.set(color, [])
    colored.get(color)!.push(face)
  }
  for (const [color, faces] of colored) {
    g.fillStyle = color
    g.beginPath()
    for (const { points: [a, b, c] } of faces) {
      g.moveTo(px(a[0]), pz(a[1]))
      g.lineTo(px(b[0]), pz(b[1]))
      g.lineTo(px(c[0]), pz(c[1]))
      g.closePath()
    }
    g.fill()
  }
  // houses as they stand, turned as they are turned
  const houses = objects.flatMap((o) => (o.outline ? [o.outline] : []))
  for (const [color, outlines] of [[HOUSE.floor, houses.map((h) => h.base)], [HOUSE.rooms, houses.flatMap((h) => h.rooms)]] as const) {
    if (outlines.length === 0) continue
    g.fillStyle = color
    g.beginPath()
    for (const [first, ...rest] of outlines) {
      g.moveTo(px(first[0]), pz(first[1]))
      for (const [x, z] of rest) g.lineTo(px(x), pz(z))
      g.closePath()
    }
    g.fill()
  }
  for (const o of objects) {
    const color = SHOWN[o.kind]
    if (!color) continue
    g.fillStyle = color
    for (const part of o.kind === 'fence' ? (o.solid ?? [o]) : [o]) box(part)
  }
}
