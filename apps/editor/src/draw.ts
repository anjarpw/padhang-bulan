import type { Image } from '@padhang/terrain/gif'
import { PIXELS } from '@padhang/terrain/groundMap'
import type { Mask } from '@padhang/terrain/pathMask'
import type { Mesh } from '@padhang/terrain/vectorize'

/** A canvas holding one pixel for each pixel of a map. */
function picture(width: number, height: number, colour: (i: number) => [number, number, number]): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  const data = context.createImageData(width, height)
  for (let i = 0; i < width * height; i++) data.data.set([...colour(i), 255], i * 4)
  context.putImageData(data, 0, 0)
  return canvas
}

/** `x` and `y` are the map pixel in the middle of the canvas, and `scale` is canvas pixels for each map pixel. */
export type View = { x: number; y: number; scale: number }

/** The triangles, and the colour of each. */
export type Faces = { mesh: Mesh; fill: (n: number) => string }

/** The canvas takes far longer over one huge shape than over many small ones. */
const BATCH = 100

/** Sets the canvas up so that lengths are in map pixels. */
function contextFor(canvas: HTMLCanvasElement, view: View): CanvasRenderingContext2D {
  const context = canvas.getContext('2d')!
  context.setTransform(view.scale, 0, 0, view.scale, canvas.width / 2 - view.x * view.scale, canvas.height / 2 - view.y * view.scale)
  context.imageSmoothingEnabled = false
  return context
}

/** Draws the faces with these numbers over what is there, or all that can be seen. */
export function drawFaces(canvas: HTMLCanvasElement, view: View, { mesh, fill }: Faces, numbers?: number[]): void {
  const context = contextFor(canvas, view)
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
  for (const n of numbers ?? mesh.triangles.keys()) {
    const triangle = mesh.triangles[n]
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

export type Scene = {
  mask: Mask
  /** The zoning map, to see where the water and sand are. */
  ground: Image | null
  /** Shown in place of the painting. */
  faces: Faces | null
}

export function draw(canvas: HTMLCanvasElement, view: View, { mask, ground, faces }: Scene): void {
  const context = canvas.getContext('2d')!
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, canvas.width, canvas.height)
  if (faces) return drawFaces(canvas, view, faces)
  contextFor(canvas, view)
  context.drawImage(picture(mask.width, mask.height, (i) => (mask.pixels[i] ? [255, 255, 255] : [0, 0, 0])), 0, 0)
  if (ground) {
    context.globalAlpha = 0.4
    context.drawImage(picture(ground.width, ground.height, (i) => [ground.rgb[i * 3], ground.rgb[i * 3 + 1], ground.rgb[i * 3 + 2]]), 0, 0)
    context.globalAlpha = 1
  }
}
