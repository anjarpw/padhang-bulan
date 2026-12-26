import type { Image } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { PIXELS } from '@padhang/terrain/groundMap'
import { steepnessAt, type Heights } from '@padhang/terrain/heights'
import type { Mask } from '@padhang/terrain/pathMask'
import type { Mesh } from '@padhang/terrain/vectorize'
import { faceColor } from '@padhang/terrain/zones'
import { BOX_COLOUR, darker } from './colours'
import { gridMarks, type GridMark } from './grid'

type Rgb = [number, number, number]

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb

/** The steepness of the ground at each map pixel, for the colour of unpainted ground. */
export function slopesOf(map: Mask, heights: Heights): Float32Array {
  const { width } = map
  return Float32Array.from(map.pixels, (_, i) => steepnessAt(heights, ((i % width) + 0.5) / PIXELS, (Math.floor(i / width) + 0.5) / PIXELS))
}

/** The colour of each map pixel by its kind of ground, darker where `path` says one can't walk. */
export function groundColours(path: Uint8Array, zones: Mask, slopes: Float32Array): (i: number) => Rgb {
  const known = new Map<string, Rgb>()
  return (i) => {
    const plain = faceColor(zones.pixels[i], slopes[i])
    const hex = path[i] ? plain : darker(plain)
    let found = known.get(hex)
    if (!found) known.set(hex, (found = rgb(hex)))
    return found
  }
}

/** A canvas holding one pixel for each pixel of a map. */
function picture(width: number, height: number, colour: (i: number) => Rgb): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  const data = context.createImageData(width, height)
  for (let i = 0; i < width * height; i++) {
    const [r, g, b] = colour(i)
    data.data[i * 4] = r
    data.data[i * 4 + 1] = g
    data.data[i * 4 + 2] = b
    data.data[i * 4 + 3] = 255
  }
  context.putImageData(data, 0, 0)
  return canvas
}

/** `x` and `y` are the map pixel in the middle of the canvas, and `scale` is canvas pixels for each map pixel. */
export type View = { x: number; y: number; scale: number }

/** The triangles, and the colour of each. */
export type Faces = { mesh: Mesh; fill: (n: number) => string }

export type Scene = {
  width: number
  height: number
  /** The colour of each map pixel. */
  pixel: (i: number) => Rgb
  /** The zoning map, to see where the water and sand are. */
  ground: Image | null
  /** Shown in place of the pixels. */
  faces: Faces | null
  /** The explorable rectangle, in map pixels, to outline. */
  box: Rect | null
}

/** The canvas takes far longer over one huge shape than over many small ones. */
const BATCH = 100

function drawFaces(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, view: View, { mesh, fill }: Faces): void {
  const [halfWide, halfHigh] = [canvas.width / 2 / view.scale, canvas.height / 2 / view.scale]
  const seen = ([x, z]: [number, number]) => Math.abs(x * PIXELS - view.x) < halfWide + 8 && Math.abs(z * PIXELS - view.y) < halfHigh + 8
  context.lineWidth = 1 / view.scale
  context.strokeStyle = 'rgba(80, 100, 120, 0.6)'
  const paint = (colour: string, path: Path2D) => {
    context.fillStyle = colour
    context.fill(path)
    // edges would only be noise when the triangles are a few canvas pixels wide
    if (view.scale >= 4) context.stroke(path)
  }
  const batches = new Map<string, { path: Path2D; size: number }>() // one for each colour
  for (const [n, triangle] of mesh.triangles.entries()) {
    if (!triangle.some((v) => seen(mesh.vertices[v]))) continue
    const colour = fill(n)
    let batch = batches.get(colour)
    if (!batch) batches.set(colour, (batch = { path: new Path2D(), size: 0 }))
    const [a, b, c] = triangle.map((v) => mesh.vertices[v])
    batch.path.moveTo(a[0] * PIXELS, a[1] * PIXELS)
    batch.path.lineTo(b[0] * PIXELS, b[1] * PIXELS)
    batch.path.lineTo(c[0] * PIXELS, c[1] * PIXELS)
    batch.path.closePath()
    if (++batch.size === BATCH) {
      paint(colour, batch.path)
      batches.delete(colour)
    }
  }
  for (const [colour, batch] of batches) paint(colour, batch.path)
}

const RULER = 16 // canvas pixels across it

/** Faint lines every 10 tiles over the whole map. */
function drawGrid(context: CanvasRenderingContext2D, view: View, width: number, height: number, across: GridMark[], down: GridMark[]): void {
  context.beginPath()
  for (const { at } of across) {
    context.moveTo(at * PIXELS, 0)
    context.lineTo(at * PIXELS, height)
  }
  for (const { at } of down) {
    context.moveTo(0, at * PIXELS)
    context.lineTo(width, at * PIXELS)
  }
  context.lineWidth = 1 / view.scale
  context.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  context.stroke()
}

/** The numbers of the grid's lines, along the top and the left of the map, or of the canvas where the map runs past it. */
function drawRuler(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, view: View, across: GridMark[], down: GridMark[]): void {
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
  for (const { at, label } of across) {
    const x = onCanvas(at, view.x, canvas.width)
    if (x > left + 2 * RULER) context.fillText(String(label), x, top + RULER / 2)
  }
  context.textAlign = 'right'
  for (const { at, label } of down) {
    const y = onCanvas(at, view.y, canvas.height)
    if (y > top + RULER) context.fillText(String(label), left + 2 * RULER - 4, y)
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

export function draw(canvas: HTMLCanvasElement, view: View, { width, height, pixel, ground, faces, box }: Scene): void {
  const context = canvas.getContext('2d')!
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, canvas.width, canvas.height)
  // from here on, lengths are in map pixels
  context.setTransform(view.scale, 0, 0, view.scale, canvas.width / 2 - view.x * view.scale, canvas.height / 2 - view.y * view.scale)
  context.imageSmoothingEnabled = false
  if (faces) {
    drawFaces(context, canvas, view, faces)
  } else {
    context.drawImage(picture(width, height, pixel), 0, 0)
    if (ground) {
      context.globalAlpha = 0.4
      context.drawImage(picture(ground.width, ground.height, (i) => [ground.rgb[i * 3], ground.rgb[i * 3 + 1], ground.rgb[i * 3 + 2]]), 0, 0)
      context.globalAlpha = 1
    }
  }
  const across = gridMarks(width / PIXELS, box ? box.x / PIXELS : 0)
  const down = gridMarks(height / PIXELS, box ? box.z / PIXELS : 0)
  drawGrid(context, view, width, height, across, down)
  if (box) drawBox(context, view, box)
  drawRuler(context, canvas, view, across, down)
}
