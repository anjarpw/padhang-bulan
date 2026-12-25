// Turns height images with one pixel per cell (2N wide) into images of cell corners (2N + 1 wide).
// Images that already hold corners are left alone, so it is safe to run again.
// usage: node --experimental-strip-types tools/corner-maps.mjs [maps folder]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { decodeGif, encodeGif } from '../../../packages/terrain/src/gif.ts'

const maps = process.argv[2] ?? 'public/maps'
const greys = Array.from({ length: 256 }, (_, i) => [i, i, i])

for (const area of readdirSync(maps)) {
  for (const name of ['elevation.gif', 'water-level.gif']) {
    const path = join(maps, area, name)
    if (!existsSync(path)) continue
    const { width, height, rgb } = decodeGif(readFileSync(path))
    if (width % 2 === 1) continue
    const cell = (i, j) => rgb[(Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))) * 3]
    // a corner is the average of the cells that meet there
    const corners = Uint8Array.from({ length: (width + 1) * (height + 1) }, (_, n) => {
      const [i, j] = [n % (width + 1), Math.floor(n / (width + 1))]
      return Math.round((cell(i - 1, j - 1) + cell(i, j - 1) + cell(i - 1, j) + cell(i, j)) / 4)
    })
    writeFileSync(path, encodeGif(width + 1, height + 1, corners, greys))
    console.log(`${path}: ${width} x ${height} -> ${width + 1} x ${height + 1}`)
  }
}
