/// <reference types="node" />
import { readFileSync } from 'node:fs'

const file = readFileSync('public/models/house.glb')
const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12))) as {
  materials: { name: string; pbrMetallicRoughness: { baseColorTexture?: object } }[]
  meshes: { primitives: { attributes: { POSITION: number } }[] }[]
  accessors: { min: number[]; max: number[] }[]
}

test('house.glb fits its 6x8 tiles, with only the eaves and pots reaching out a little', () => {
  const boxes = gltf.meshes.flatMap((m) => m.primitives.map((p) => gltf.accessors[p.attributes.POSITION]))
  const low = [0, 1, 2].map((a) => Math.min(...boxes.map((b) => b.min[a])))
  const high = [0, 1, 2].map((a) => Math.max(...boxes.map((b) => b.max[a])))
  expect(Math.max(-low[0], high[0])).toBeLessThan(3.7)
  expect(Math.max(-low[2], high[2])).toBeLessThan(4.6)
  expect(high[1]).toBeGreaterThan(5)
})

test('its wood, stone and roof have textures, and the roof can be faded by name', () => {
  const textured = gltf.materials.filter((m) => m.pbrMetallicRoughness.baseColorTexture).map((m) => m.name)
  expect(textured.sort()).toEqual(['darkwood', 'roof', 'roofwood', 'stone', 'wood'])
})

const SHAPES: [string, number, number][] = [
  ['house', 6, 8],
  ['house-kecil', 5, 7],
  ['house-lebar', 8, 8],
  ['house-sayap-kanan', 8, 8],
  ['house-sayap-kiri', 8, 8],
  ['house-serambi', 6, 10],
  ['house-tinggi', 6, 9],
]

test.each(SHAPES)('%s.glb fits its %i x %i tiles, with a single stone floor so it does not flicker', (name, w, d) => {
  const file = readFileSync(`public/models/${name}.glb`)
  const jsonLength = file.readUInt32LE(12)
  const { materials, meshes, accessors, bufferViews } = JSON.parse(file.toString('utf8', 20, 20 + jsonLength))
  const read = (i: number) => {
    const a = accessors[i]
    const view = bufferViews[a.bufferView]
    const start = 28 + jsonLength + (view.byteOffset ?? 0) + (a.byteOffset ?? 0)
    const width = a.type === 'VEC3' ? 3 : 1
    return Array.from({ length: a.count * width }, (_, k) => {
      if (a.componentType === 5126) return file.readFloatLE(start + Math.floor(k / width) * (view.byteStride ?? width * 4) + (k % width) * 4)
      return a.componentType === 5125 ? file.readUInt32LE(start + k * 4) : file.readUInt16LE(start + k * 2)
    })
  }
  const stone = meshes.flatMap((m: any) => m.primitives).find((p: any) => materials[p.material].name === 'stone')
  const position = read(stone.attributes.POSITION)
  const index = read(stone.indices)
  let area = 0
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((v) => position.slice(v * 3, v * 3 + 3))
    if (![a, b, c].every((p) => Math.abs(p[1] - 0.25) < 0.001)) continue
    area += ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / 2
  }
  expect(area).toBeGreaterThan((w - 0.2) * (d - 0.4))
  expect(area).toBeLessThan(w * d) // one floor at most
  const boxes = meshes.flatMap((m: any) => m.primitives.map((p: any) => accessors[p.attributes.POSITION]))
  expect(Math.max(...boxes.map((b: any) => Math.max(-b.min[0], b.max[0])))).toBeLessThan(w / 2 + 0.7)
  expect(Math.max(...boxes.map((b: any) => Math.max(-b.min[2], b.max[2])))).toBeLessThan(d / 2 + 0.6)
  expect(materials.filter((m: any) => m.pbrMetallicRoughness.baseColorTexture)).toHaveLength(5)
})
