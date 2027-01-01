/** The overhead map: the land seen from straight above, north up. */
import type { Rect, Tile } from '@padhang/terrain/grid'
import type { Face } from '@padhang/terrain/polygonGround'
import { KINDS } from '@padhang/terrain/zones'
import type { MapObject } from '../world/layout'
import type { Region } from '../world/map'

const SPAN = 80 // tiles across the map shows
export const PIXELS = 360 // to a side of the map; shown at half that, so that it stays sharp on a dense screen
// triangles filled at once: the time a path takes grows far faster than the number of triangles in it
const BATCH = 1000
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
  const steps = paintSteps(g, region, scale)
  while (!steps.next().done);
}

/** As `paintLand`, stopping after each batch of the ground to tell what share of it is painted. */
export function* paintSteps(g: CanvasRenderingContext2D, region: Region, scale: number): Generator<number, void> {
  const { land, spec, objects } = region
  const px = (x: number) => (x - land.x) * scale
  const pz = (z: number) => (z - land.z) * scale
  const box = ({ x, z, w, d }: Rect) => g.fillRect(px(x), pz(z), w * scale, d * scale)

  if (!spec.faces) {
    g.fillStyle = FLOOR
    box(spec.bounds)
  }
  // a path for many triangles of a colour, which is quicker than one for each
  const colored = new Map<string, Face[]>()
  for (const face of spec.faces ?? []) {
    const color = face.kind < KINDS.length ? GROUND[KINDS[face.kind]] : WOODS
    if (!colored.has(color)) colored.set(color, [])
    colored.get(color)!.push(face)
  }
  let painted = 0
  for (const [color, faces] of colored) {
    g.fillStyle = g.strokeStyle = color
    g.lineWidth = 0.75 // a thin edge in the same colour, so that no seam shows between two batches
    for (let from = 0; from < faces.length; from += BATCH) {
      const batch = faces.slice(from, from + BATCH)
      g.beginPath()
      for (const { points: [a, b, c] } of batch) {
        g.moveTo(px(a[0]), pz(a[1]))
        g.lineTo(px(b[0]), pz(b[1]))
        g.lineTo(px(c[0]), pz(c[1]))
        g.closePath()
      }
      g.fill()
      g.stroke()
      painted += batch.length
      yield painted / spec.faces!.length
    }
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

const pictures = new WeakMap<Region, HTMLCanvasElement>()

/**
 * The picture of all of a region's land, painted once. The loading screen has the first one painted a step at a
 * time, and the map finds it ready.
 */
export function* pictureSteps(region: Region): Generator<number, HTMLCanvasElement> {
  const ready = pictures.get(region)
  if (ready) return ready
  const scale = PIXELS / shownArea(region.land, region.spec.start).w
  const whole = document.createElement('canvas')
  whole.width = region.land.w * scale
  whole.height = region.land.d * scale
  const g = whole.getContext('2d')
  if (g) yield* paintSteps(g, region, scale)
  pictures.set(region, whole)
  return whole
}

export function pictureOf(region: Region): HTMLCanvasElement {
  const steps = pictureSteps(region)
  for (;;) {
    const step = steps.next()
    if (step.done) return step.value
  }
}
