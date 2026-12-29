/** A map's outlines turned into cells half a tile to a side, for what works on a grid: the blocks. */
import { PIXELS } from './groundMap'
import { blankMask, type Mask } from './pathMask'
import type { Region } from './shapes'
import type { VectorMap } from './svgMap'

/** Calls `visit` for every cell whose middle is inside the region, row by row. It agrees with `contains`. */
function eachCell(region: Region, width: number, height: number, visit: (at: number) => void): void {
  const crossings = Array.from({ length: height }, (): number[] => [])
  for (const ring of region) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i]
      const [bx, bz] = ring[j]
      // only the rows whose middles lie between the two ends can be crossed
      const last = Math.min(height - 1, Math.ceil(Math.max(az, bz) * PIXELS))
      for (let row = Math.max(0, Math.floor(Math.min(az, bz) * PIXELS) - 1); row <= last; row++) {
        const z = (row + 0.5) / PIXELS
        if (az > z !== bz > z) crossings[row].push(((bx - ax) * (z - az)) / (bz - az) + ax)
      }
    }
  }
  crossings.forEach((found, row) => {
    found.sort((a, b) => a - b)
    for (let n = 0; n + 1 < found.length; n += 2) {
      const from = Math.max(0, Math.ceil(found[n] * PIXELS - 0.5))
      const to = Math.min(width, Math.ceil(found[n + 1] * PIXELS - 0.5))
      for (let column = from; column < to; column++) visit(row * width + column)
    }
  })
}

/** Where one can walk and what kind of ground it is, cell by cell over the whole land, padding included. */
export function pixelsOf({ frame: { w, d, margin }, zones, explorable }: Pick<VectorMap, 'frame' | 'zones' | 'explorable'>): { mask: Mask; zones: Mask } {
  const [width, height] = [(w + 2 * margin) * PIXELS, (d + 2 * margin) * PIXELS]
  const mask = blankMask(width, height)
  const kinds = blankMask(width, height)
  eachCell(explorable, width, height, (at) => (mask.pixels[at] = 1))
  for (const [kind, region] of zones) eachCell(region, width, height, (at) => (kinds.pixels[at] = kind))
  return { mask, zones: kinds }
}
