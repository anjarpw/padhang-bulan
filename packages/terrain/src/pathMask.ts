/** The painted path: a black and white picture of an area, where white is where you can walk. */
import { encodeGif, type Image } from './gif'
import { contains, type Rect } from './grid'

/** `pixels` holds 1 for white and 0 for black, row by row from the north-west corner. The zoning layer is kept the same way, with a kind's number in each. */
export type Mask = { width: number; height: number; pixels: Uint8Array }

export function blankMask(width: number, height: number): Mask {
  return { width, height, pixels: new Uint8Array(width * height) }
}

/** The mask with everything outside a rectangle of pixels black. Null is the mask itself. */
export function clipped(mask: Mask, within: Rect | null): Mask {
  if (!within) return mask
  return { ...mask, pixels: mask.pixels.map((p, i) => (contains(within, { x: i % mask.width, z: Math.floor(i / mask.width) }) ? p : 0)) }
}

/** Calls `visit` for every pixel that a round brush covers along a straight line, in pixels. */
export function swept(map: { width: number; height: number }, [ax, ay]: [number, number], [bx, by]: [number, number], diameter: number, visit: (at: number) => void): void {
  const radius = diameter / 2
  const [dx, dy] = [bx - ax, by - ay]
  const length = dx * dx + dy * dy
  for (let y = Math.max(0, Math.floor(Math.min(ay, by) - radius)); y < Math.min(map.height, Math.max(ay, by) + radius); y++) {
    for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - radius)); x < Math.min(map.width, Math.max(ax, bx) + radius); x++) {
      // how far along the line its nearest point to the middle of this pixel is
      const t = length ? Math.min(1, Math.max(0, ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / length)) : 0
      if (Math.hypot(x + 0.5 - ax - t * dx, y + 0.5 - ay - t * dy) <= radius) visit(y * map.width + x)
    }
  }
}

/** Paints with a round brush along a straight line, in pixels. On the path `value` 1 is white and 0 is black. */
export function stroke(mask: Mask, from: [number, number], to: [number, number], diameter: number, value: number): void {
  swept(mask, from, to, diameter, (at) => (mask.pixels[at] = value))
}

export function maskToGif(mask: Mask): Uint8Array {
  return encodeGif(mask.width, mask.height, mask.pixels, [
    [0, 0, 0],
    [255, 255, 255],
  ])
}

export function maskFromImage(image: Image): Mask {
  const mask = blankMask(image.width, image.height)
  for (let i = 0; i < mask.pixels.length; i++) mask.pixels[i] = image.rgb[i * 3] > 127 ? 1 : 0
  return mask
}

/** The pixels joined side by side to the one at x, y that `joins` lets in. Empty when that is off the map. */
export function patch({ width, height }: { width: number; height: number }, x: number, y: number, joins: (at: number, start: number) => boolean): number[] {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  if (i < 0 || j < 0 || i >= width || j >= height) return []
  const start = j * width + i
  const seen = new Uint8Array(width * height)
  const found = [start]
  seen[start] = 1
  const take = (at: number) => {
    if (seen[at] || !joins(at, start)) return
    seen[at] = 1
    found.push(at)
  }
  for (const at of found) {
    if (at % width > 0) take(at - 1)
    if (at % width < width - 1) take(at + 1)
    if (at >= width) take(at - width)
    if (at < width * (height - 1)) take(at + width)
  }
  return found
}

/**
 * Fills the patch around a pixel: everything joined to it side by side. `joins` says what belongs to the
 * patch; left out, it is the pixels of the same colour.
 */
export function floodFill(mask: Mask, x: number, y: number, value: number, joins?: (at: number, start: number) => boolean): void {
  const { pixels } = mask
  // painted only now, so that `joins` can look at the mask itself
  for (const at of patch(mask, x, y, joins ?? ((at, start) => pixels[at] === pixels[start]))) pixels[at] = value
}
