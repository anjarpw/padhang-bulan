// One-off: turns height images of whole levels (1 grey = 0.5 units) into fine ones (1 grey = 0.1 units).
// The steps are rounded off on the way, never moving a height by more than half of an old grey.
// Run it ONCE on a coarse map; running it again would stretch the heights five times more.
// usage: node --experimental-strip-types tools/fine-maps.mjs [maps folder]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
const { decodeGif, encodeGif } = await import(pathToFileURL(join(process.cwd(), 'src/world/gif.ts')))

const maps = process.argv[2] ?? 'public/maps'
/** The height, in units, of grey 64 in an area, as in src/world/areas.ts. Zero unless named here. */
const BASE = { bukit: 12 }
const greys = Array.from({ length: 256 }, (_, i) => [i, i, i])

for (const area of readdirSync(maps)) {
  for (const name of ['elevation.gif', 'water-level.gif']) {
    const path = join(maps, area, name)
    if (!existsSync(path)) continue
    const { width, height, rgb } = decodeGif(readFileSync(path))
    const old = Float64Array.from({ length: width * height }, (_, n) => rgb[n * 3] - 64) // in old levels of 0.5 units
    let soft = old
    for (let pass = 0; pass < 60; pass++) {
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        const from = soft
        soft = from.map((v, n) => {
          const [i, j] = [n % width, Math.floor(n / width)]
          const at = (k) => from[Math.min(height - 1, Math.max(0, j + k * dz)) * width + Math.min(width - 1, Math.max(0, i + k * dx))]
          return (at(-1) + 2 * v + at(1)) / 4
        })
      }
      soft = soft.map((v, n) => Math.min(old[n] + 0.5, Math.max(old[n] - 0.5, v)))
    }
    const fine = Uint8Array.from(soft, (v) => {
      const grey = 64 + Math.round((v * 0.5 - (BASE[area] ?? 0)) / 0.1)
      if (grey < 0 || grey > 255) throw new Error(`${path}: a height needs grey ${grey}. Give ${area} another base.`)
      return grey
    })
    writeFileSync(path, encodeGif(width, height, fine, greys))
    console.log(path, `greys ${Math.min(...fine)} to ${Math.max(...fine)}`)
  }
}
