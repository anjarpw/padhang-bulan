// @vitest-environment node
/** The village is drawn like its trees: flat colour in simple shapes, with no fine grain. */
import { readdirSync, readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import type * as THREE from 'three'
import plans from '../world/plans.json'
import { buildHouse } from './house-construction'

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

const PEOPLE = ['bagus.glb', 'ajeng.glb', 'darto.glb', 'dodo.glb', 'gembul.glb'] // a face may be painted
const THE_TREES = ['leaf', 'sprig', 'bark'] // what the rest is modelled on

/** Every picture on the village's models and houses, by the name of its material. */
function pictures() {
  const found = new Map<string, { pixels: ArrayLike<number>; width: number }>()
  for (const plan of Object.values(plans)) {
    for (const { material } of buildHouse(plan).children as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[]) {
      if (!material.map || found.has(material.name)) continue // houses share their pictures
      const { data, width } = material.map.image as unknown as { data: Uint8Array; width: number }
      found.set(material.name, { pixels: data.filter((_, i) => i % 4 !== 3), width })
    }
  }
  for (const name of readdirSync('public/models').filter((f) => f.endsWith('.glb') && !PEOPLE.includes(f))) {
    const file = readFileSync(`public/models/${name}`)
    const length = file.readUInt32LE(12)
    const json = JSON.parse(file.toString('utf8', 20, 20 + length))
    for (const material of json.materials ?? []) {
      const texture = material.pbrMetallicRoughness?.baseColorTexture
      if (!texture || THE_TREES.includes(material.name)) continue
      const view = json.bufferViews[json.images[json.textures[texture.index].source].bufferView]
      found.set(material.name, pixelsOf(file.subarray(28 + length + (view.byteOffset ?? 0), 28 + length + (view.byteOffset ?? 0) + view.byteLength)))
    }
  }
  return found
}

test('the pictures on houses and fences are flat colour, with lines only where one shape meets another', () => {
  const all = pictures()
  expect([...all.keys()]).toEqual(expect.arrayContaining(['wood', 'stone', 'wall-brick', 'roof', 'splitwood', 'floor-tiles-gray']))
  const grainy = [...all].flatMap(([name, { pixels, width }]) => {
    const flat = flatness(pixels, width)
    return flat < 0.88 ? [`${name} ${flat.toFixed(2)}`] : []
  })
  expect(grainy).toEqual([])
}, 30_000) // it builds every house

test('roof tiles are large, so that a roof shows them one by one', () => {
  const roof = buildHouse(plans['house-mini-bata']).children.find((m) => (m as THREE.Mesh<THREE.BufferGeometry, THREE.Material>).material.name === 'roof') as THREE.Mesh
  const corners = roof.geometry.getAttribute('position').count
  expect(corners).toBeLessThan(18_000)
})
