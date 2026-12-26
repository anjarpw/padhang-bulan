/** Makes outlines from the pictures that maps were saved as before, so that what was painted is kept. */
import { isolines } from './contours'
import { PIXELS } from './groundMap'
import { clipped, type Mask } from './pathMask'
import { box, intersect, ringArea, subtract, tidy, union, type Point, type Region } from './shapes'
import type { Rect } from './grid'

/** The outline of the pixels that pass, with the steps of the pixels smoothed away. */
export function outline({ width, height, pixels }: Mask, passes: (value: number) => boolean, level = 0.5): Region {
  // one value at each pixel's middle, with a ring of nothing around, so that every line closes
  const [wide, deep] = [width + 2, height + 2]
  let field = new Float32Array(wide * deep)
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) field[(j + 1) * wide + i + 1] = passes(pixels[j * width + i]) ? 1 : 0
  const inside = (i: number, j: number) => i > 0 && j > 0 && i <= width && j <= height
  for (let pass = 0; pass < 2; pass++) {
    const from = field
    field = new Float32Array(wide * deep)
    for (let j = 1; j <= height; j++) {
      for (let i = 1; i <= width; i++) {
        let sum = 0
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            // past the edge of the picture it goes on as at the edge
            const at = inside(i + di, j + dj) ? (j + dj) * wide + i + di : j * wide + i
            sum += from[at] * (2 - Math.abs(di)) * (2 - Math.abs(dj))
          }
        }
        field[j * wide + i] = sum / 16
      }
    }
  }
  // the ring takes the value beside it, then nothing lies beyond: the outline runs along the map's edge
  const rings = isolines(field, wide, deep, level).map(({ points }) =>
    points.map(([x, z]): Point => [Math.min(width, Math.max(0, x - 0.5)) / PIXELS, Math.min(height, Math.max(0, z - 0.5)) / PIXELS]),
  )
  return tidy(rings.filter((r) => Math.abs(ringArea(r)) > 0.25), 0.04)
}

/** The walkable outline and the zones, from the black and white picture and the picture of kinds. */
export function fromPictures(path: Mask, zones: Mask, within: Rect | null): { explorable: Region; zones: Map<number, Region> } {
  const clip = within && { x: within.x * PIXELS, z: within.z * PIXELS, w: within.w * PIXELS, d: within.d * PIXELS }
  const white = outline(clipped(path, clip), (v) => v === 1)
  const explorable = within ? intersect(white, box(within)) : white
  const found = new Map<number, Region>()
  let taken: Region = []
  for (const kind of [...new Set(zones.pixels)].filter((k) => k > 0).sort((a, b) => b - a)) {
    // taken a little wide, then cut back by the ones before, so that no slivers are left between neighbours
    const region = subtract(outline(zones, (v) => v === kind, 0.45), taken)
    found.set(kind, tidy(region))
    taken = union(taken, region)
  }
  return { explorable, zones: found }
}
