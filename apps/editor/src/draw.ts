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

export type Scene = {
  mask: Mask
  /** The zoning map, to see where the water and sand are. */
  ground: Image | null
  /** Shown in place of the painting. */
  mesh: Mesh | null
}

export function draw(canvas: HTMLCanvasElement, view: View, { mask, ground, mesh }: Scene): void {
  const context = canvas.getContext('2d')!
  const { width, height } = canvas
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, width, height)
  // from here on, lengths are in map pixels
  context.setTransform(view.scale, 0, 0, view.scale, width / 2 - view.x * view.scale, height / 2 - view.y * view.scale)
  context.imageSmoothingEnabled = false

  if (mesh) {
    const [halfWide, halfHigh] = [width / 2 / view.scale, height / 2 / view.scale]
    const seen = ([x, z]: [number, number]) => Math.abs(x * PIXELS - view.x) < halfWide + 8 && Math.abs(z * PIXELS - view.y) < halfHigh + 8
    const [off, on] = [new Path2D(), new Path2D()]
    for (const [n, triangle] of mesh.triangles.entries()) {
      if (!triangle.some((v) => seen(mesh.vertices[v]))) continue
      const path = mesh.walkable[n] ? on : off
      const [a, b, c] = triangle.map((v) => mesh.vertices[v])
      path.moveTo(a[0] * PIXELS, a[1] * PIXELS)
      path.lineTo(b[0] * PIXELS, b[1] * PIXELS)
      path.lineTo(c[0] * PIXELS, c[1] * PIXELS)
      path.closePath()
    }
    context.fillStyle = '#000'
    context.fill(off)
    context.fillStyle = '#fff'
    context.fill(on)
    // edges would only be noise when the triangles are a few canvas pixels wide
    if (view.scale >= 4) {
      context.lineWidth = 1 / view.scale
      context.strokeStyle = '#456'
      context.stroke(off)
      context.strokeStyle = '#789'
      context.stroke(on)
    }
  } else {
    context.drawImage(picture(mask.width, mask.height, (i) => (mask.pixels[i] ? [255, 255, 255] : [0, 0, 0])), 0, 0)
  }

  if (ground) {
    context.globalAlpha = 0.4
    context.drawImage(picture(ground.width, ground.height, (i) => [ground.rgb[i * 3], ground.rgb[i * 3 + 1], ground.rgb[i * 3 + 2]]), 0, 0)
    context.globalAlpha = 1
  }
}
