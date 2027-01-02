/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { SPECIES } from '../world/areas'

const file = readFileSync('public/models/trees.glb')
const { nodes, meshes, accessors } = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))

/** The box around a tree of the file. */
function boxOf(name: string) {
  const tree = nodes.find((n: any) => n.name === name)
  const boxes = tree.children.flatMap((c: number) => meshes[nodes[c].mesh].primitives.map((p: any) => accessors[p.attributes.POSITION]))
  return { low: [0, 1, 2].map((a) => Math.min(...boxes.map((b: any) => b.min[a]))), high: [0, 1, 2].map((a) => Math.max(...boxes.map((b: any) => b.max[a]))) }
}
const all = Object.entries(SPECIES).flatMap(([kind, sizes]) => sizes.map((size) => [kind, size] as const))

test.each(all)('the %s of %i tiles keeps to its footprint, stands on the ground and is tall', (kind, size) => {
  const { low, high } = boxOf(`${kind}_${size}x${size}`)
  for (const a of [0, 2]) expect(Math.max(-low[a], high[a])).toBeLessThan(size / 2 + 0.2)
  expect(low[1]).toBeGreaterThan(-0.2)
  expect(high[1]).toBeGreaterThan(size * 0.9)
})

test.each(all.filter(([kind]) => kind === 'trembesi' || kind === 'beringin'))('the broad %s of %i tiles fills its footprint', (kind, size) => {
  const { low, high } = boxOf(`${kind}_${size}x${size}`)
  for (const a of [0, 2]) expect(high[a] - low[a]).toBeGreaterThan(size * 0.85)
})

const binary = file.subarray(28 + file.readUInt32LE(12))
const { bufferViews, materials } = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))

/** The three numbers of each corner of a shape: the tool writes them as plain floats, in order. */
function corners(accessor: number) {
  const { bufferView, byteOffset = 0, count } = accessors[accessor]
  const from = (bufferViews[bufferView].byteOffset ?? 0) + byteOffset
  return Array.from({ length: count }, (_, i) => [0, 1, 2].map((a) => binary.readFloatLE(from + i * 12 + a * 4)))
}
/** Which corners make each triangle: the tool shares a corner between triangles that agree on all of it. */
function cornerNumbers(accessor: number) {
  const { bufferView, byteOffset = 0, count, componentType } = accessors[accessor]
  const from = (bufferViews[bufferView].byteOffset ?? 0) + byteOffset
  return Array.from({ length: count }, (_, i) => (componentType === 5125 ? binary.readUInt32LE(from + i * 4) : binary.readUInt16LE(from + i * 2)))
}
const shapesOf = (name: string) => nodes.find((n: any) => n.name === name).children.flatMap((c: number) => meshes[nodes[c].mesh].primitives) as any[]

test.each(all)('the %s of %i tiles is cut in few flat faces, with no rounded ball', (kind, size) => {
  const shapes = shapesOf(`${kind}_${size}x${size}`)
  expect(shapes.reduce((sum, p) => sum + accessors[p.indices].count / 3, 0)).toBeLessThan(3500)
  for (const p of shapes.filter((p) => ['leaf', 'sprig'].includes(materials[p.material].name))) {
    const normals = corners(p.attributes.NORMAL)
    const used = cornerNumbers(p.indices).map((i) => normals[i])
    // the three corners of a face look the same way, as on a block and unlike on a smooth ball
    expect(used.filter((n, i) => n.some((v, a) => Math.abs(v - used[i - (i % 3)][a]) > 1e-3))).toHaveLength(0)
  }
})

test.each(all.filter(([kind]) => ['trembesi', 'beringin', 'moringa'].includes(kind)))('the leaves of the %s of %i tiles are lumps of uneven faces, not cubes', (kind, size) => {
  for (const p of shapesOf(`${kind}_${size}x${size}`).filter((p) => ['leaf', 'sprig'].includes(materials[p.material].name))) {
    const normals = corners(p.attributes.NORMAL)
    const used = cornerNumbers(p.indices)
    const faces = Array.from({ length: used.length / 3 }, (_, f) => normals[used[3 * f]].map((v) => v.toFixed(3)).join())
    // a cube's faces come in pairs of triangles that look the same way: uneven ones each look their own
    expect(new Set(faces).size / faces.length).toBeGreaterThan(0.85)
  }
})
