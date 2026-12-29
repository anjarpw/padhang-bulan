// @vitest-environment node
/** The village is drawn like its trees: flat colour in simple shapes, with no fine grain. */
import { readdirSync, readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

/** How much of a picture is flat: the share of pixels that are all but the same as the one to their right. */
function flatness(pixels: ArrayLike<number>, width: number) {
  let flat = 0
  for (let y = 0; y < width; y++) {
    for (let x = 0; x + 1 < width; x++) {
      const at = (y * width + x) * 3 + 1 // green
      if (Math.abs(pixels[at] - pixels[at + 3]) <= 2) flat++
    }
  }
  return flat / (width * (width - 1))
}

/** The pixels of a picture saved by the model tools, which leave every row as it is. */
function pixelsOf(png: Buffer) {
  const parts: Buffer[] = []
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)))
  }
  const width = png.readUInt32BE(16)
  const rows = inflateSync(Buffer.concat(parts))
  const pixels = Buffer.concat(Array.from({ length: width }, (_, y) => rows.subarray(y * (width * 3 + 1) + 1, (y + 1) * (width * 3 + 1))))
  return { pixels, width }
}

const PEOPLE = ['bagus.glb', 'ajeng.glb', 'darto.glb', 'gembul.glb'] // a face may be painted
const THE_TREES = ['leaf', 'sprig', 'bark'] // what the rest is modelled on

/** Every picture on the village's models, by the name of its material. */
function pictures() {
  const found = new Map<string, Buffer>()
  for (const name of readdirSync('public/models').filter((f) => f.endsWith('.glb') && !PEOPLE.includes(f))) {
    const file = readFileSync(`public/models/${name}`)
    const length = file.readUInt32LE(12)
    const json = JSON.parse(file.toString('utf8', 20, 20 + length))
    for (const material of json.materials ?? []) {
      const texture = material.pbrMetallicRoughness?.baseColorTexture
      if (!texture || THE_TREES.includes(material.name)) continue
      const view = json.bufferViews[json.images[json.textures[texture.index].source].bufferView]
      found.set(material.name, file.subarray(28 + length + (view.byteOffset ?? 0), 28 + length + (view.byteOffset ?? 0) + view.byteLength))
    }
  }
  return found
}

test('the pictures on houses and fences are flat colour, with lines only where one shape meets another', () => {
  const all = pictures()
  expect([...all.keys()]).toEqual(expect.arrayContaining(['wood', 'stone', 'wall-brick', 'roof', 'splitwood', 'floor-tiles-gray']))
  const grainy = [...all].flatMap(([name, png]) => {
    const { pixels, width } = pixelsOf(png)
    const flat = flatness(pixels, width)
    return flat < 0.88 ? [`${name} ${flat.toFixed(2)}`] : []
  })
  expect(grainy).toEqual([])
})

test('roof tiles are large, so that a roof shows them one by one', () => {
  const file = readFileSync('public/models/house-mini-bata.glb')
  const json = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
  const roof = json.materials.findIndex((m: { name: string }) => m.name === 'roof')
  const corners = json.meshes.flatMap((m: any) => m.primitives).filter((p: any) => p.material === roof).reduce((sum: number, p: any) => sum + json.accessors[p.attributes.POSITION].count, 0)
  expect(corners).toBeLessThan(18_000)
})
