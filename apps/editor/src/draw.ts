import { cellsAlong, columnName, linesAlong } from '@padhang/terrain/cells'
import type { Color } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { PIXELS } from '@padhang/terrain/groundMap'
import type { Point, Region } from '@padhang/terrain/shapes'
import type { VectorMap } from '@padhang/terrain/svgMap'
import { faceColor } from '@padhang/terrain/zones'
import { plainKind } from '@padhang/terrain/kinds'
import { BOX_COLOUR, darker } from './colours'

/** `x` and `y` are the map pixel in the middle of the canvas, and `scale` is canvas pixels for each map pixel. */
export type View = { x: number; y: number; scale: number }

export type Scene = {
  width: number
  height: number
  /** What is painted, and the contour lines. Places are in tiles. */
  map: VectorMap
  /** The colour of each kind of ground. */
  colors: Color[]
  /** Marker zones, which are not seen. */
  markers?: ReadonlySet<number>
  /** The explorable rectangle, in map pixels, to outline. */
  box: Rect
  /** Whether unpainted ground past the box is shown as padding. */
  padding: boolean
  show: Shown
  /** The outline picked to reshape, in tiles, and the two places that bound the part of it to change. */
  picked?: { ring: Point[]; ends: Point[] }
}

/** How each part of the map is drawn: in its colours, as a faint grey shape, or not at all. */
export type Shown = { explorable: 'full' | 'faint' | 'none'; unexplorable: 'full' | 'faint' | 'none'; contours: boolean }

const VOID_COLOUR = '#000000'
const PADDING_COLOUR = '#242834'

function outlineOf(rings: Region | Point[][], closed = true): Path2D {
  const path = new Path2D()
  for (const ring of rings) {
    ring.forEach(([x, z], n) => (n ? path.lineTo(x * PIXELS, z * PIXELS) : path.moveTo(x * PIXELS, z * PIXELS)))
    if (closed) path.closePath()
  }
  return path
}

/** The outlines themselves, so that they are as smooth as they are saved at any zoom. */
function drawMap(context: CanvasRenderingContext2D, view: View, { width, height, map, colors, markers, box, padding, show }: Scene): void {
  context.fillStyle = padding ? PADDING_COLOUR : VOID_COLOUR
  context.fillRect(0, 0, width, height)
  if (padding) {
    context.fillStyle = VOID_COLOUR
    context.fillRect(box.x, box.z, box.w, box.d)
  }
  const zones = [...map.zones].map(([key, region]) => ({ kind: plainKind(key), path: outlineOf(region) })).filter(({ kind }) => !markers?.has(kind))
  const paint = (colour: string, path: Path2D) => {
    context.fillStyle = colour
    context.fill(path, 'evenodd')
  }
  const explorable = outlineOf(map.explorable)
  if (show.unexplorable !== 'none') {
    context.save()
    // everything but the explorable ground
    const outside = new Path2D()
    outside.rect(0, 0, width, height)
    outside.addPath(explorable)
    context.clip(outside, 'evenodd')
    context.globalAlpha = show.unexplorable === 'faint' ? 0.35 : 1
    // ground to look at only is darker
    for (const { kind, path } of zones) paint(darker(faceColor(kind, 0, colors)), path)
    context.restore()
  }
  if (show.explorable === 'full') {
    context.save()
    context.clip(explorable, 'evenodd')
    paint(faceColor(0, 0, colors), explorable)
    for (const { kind, path } of zones) paint(faceColor(kind, 0, colors), path)
    context.restore()
  }
  context.lineWidth = 1 / view.scale
  if (show.explorable === 'faint') {
    paint('rgba(255, 255, 255, 0.13)', explorable)
    context.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    context.stroke(explorable)
  }
  if (show.contours) drawContours(context, map.contours.lines)
}

/** Each contour line in the colour of its height: blue for the lowest of the map, red for the highest. */
function drawContours(context: CanvasRenderingContext2D, lines: VectorMap['contours']['lines']): void {
  let [low, high] = [Infinity, -Infinity]
  for (const { height } of lines) [low, high] = [Math.min(low, height), Math.max(high, height)]
  for (const line of lines) {
    const up = (line.height - low) / Math.max(high - low, 1)
    context.strokeStyle = `hsl(${Math.round(220 * (1 - up))} 85% 70% / 0.8)`
    context.stroke(outlineOf([line.points], line.closed))
  }
}

/** The picked outline, with a dot at each end of the part to change. */
function drawPicked(context: CanvasRenderingContext2D, view: View, { ring, ends }: NonNullable<Scene['picked']>): void {
  context.lineWidth = 2 / view.scale
  context.strokeStyle = '#ffd23f'
  context.stroke(outlineOf([ring]))
  context.fillStyle = '#fff'
  for (const [x, z] of ends) {
    context.beginPath()
    context.arc(x * PIXELS, z * PIXELS, 4 / view.scale, 0, Math.PI * 2)
    context.fill()
  }
}

const RULER = 16 // canvas pixels across it

/** Faint lines every 10 tiles over the whole map. */
function drawGrid(context: CanvasRenderingContext2D, view: View, width: number, height: number): void {
  context.beginPath()
  for (const at of linesAlong(width / PIXELS)) {
    context.moveTo(at * PIXELS, 0)
    context.lineTo(at * PIXELS, height)
  }
  for (const at of linesAlong(height / PIXELS)) {
    context.moveTo(0, at * PIXELS)
    context.lineTo(width, at * PIXELS)
  }
  context.lineWidth = 1 / view.scale
  context.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  context.stroke()
}

/** The names of the grid's columns and rows, along the top and the left of the map, or of the canvas where the map runs past it. */
function drawRuler(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, view: View, width: number, height: number): void {
  context.setTransform(1, 0, 0, 1, 0, 0)
  const onCanvas = (at: number, middle: number, size: number) => size / 2 + (at * PIXELS - middle) * view.scale
  const top = Math.max(0, onCanvas(0, view.y, canvas.height) - RULER)
  const left = Math.max(0, onCanvas(0, view.x, canvas.width) - 2 * RULER)
  context.fillStyle = 'rgba(29, 32, 41, 0.75)'
  context.fillRect(left, top, canvas.width - left, RULER)
  context.fillRect(left, top + RULER, 2 * RULER, canvas.height - top - RULER)
  context.fillStyle = '#eee'
  context.font = '11px system-ui, sans-serif'
  context.textBaseline = 'middle'
  context.textAlign = 'center'
  for (const { index, middle } of cellsAlong(width / PIXELS)) {
    const x = onCanvas(middle, view.x, canvas.width)
    if (x > left + 2 * RULER) context.fillText(columnName(index), x, top + RULER / 2)
  }
  context.textAlign = 'right'
  for (const { index, middle } of cellsAlong(height / PIXELS)) {
    const y = onCanvas(middle, view.y, canvas.height)
    if (y > top + RULER) context.fillText(String(index + 1), left + 2 * RULER - 4, y)
  }
}

/** What places are called, as big on screen at any zoom. */
function drawNames(context: CanvasRenderingContext2D, view: View, names: NonNullable<VectorMap['names']>): void {
  context.font = `bold ${14 / view.scale}px system-ui, sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineWidth = 3 / view.scale
  context.strokeStyle = '#000'
  context.fillStyle = '#ffe14d'
  for (const { text, at: [x, z] } of names) {
    context.strokeText(text, x * PIXELS, z * PIXELS)
    context.fillText(text, x * PIXELS, z * PIXELS)
  }
}

/** A dashed line around the explorable rectangle, as wide on screen at any zoom. */
function drawBox(context: CanvasRenderingContext2D, view: View, { x, z, w, d }: Rect): void {
  context.setLineDash([8 / view.scale, 5 / view.scale])
  context.lineWidth = 2 / view.scale
  context.strokeStyle = BOX_COLOUR
  context.strokeRect(x, z, w, d)
  context.setLineDash([])
}

export function draw(canvas: HTMLCanvasElement, view: View, scene: Scene): void {
  const { width, height, box } = scene
  const context = canvas.getContext('2d')!
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, canvas.width, canvas.height)
  // from here on, lengths are in map pixels
  context.setTransform(view.scale, 0, 0, view.scale, canvas.width / 2 - view.x * view.scale, canvas.height / 2 - view.y * view.scale)
  drawMap(context, view, scene)
  drawGrid(context, view, width, height)
  drawBox(context, view, box)
  if (scene.map.names) drawNames(context, view, scene.map.names)
  if (scene.picked) drawPicked(context, view, scene.picked)
  drawRuler(context, canvas, view, width, height)
}
