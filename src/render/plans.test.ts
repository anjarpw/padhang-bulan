/// <reference types="node" />
import { readFileSync } from 'node:fs'
import plans from '../world/plans.json'

const TYPES = ['pyramid', 'joglo', 'prism-n', 'prism-e', 'prism-s', 'prism-w', 'prism-center', 'side-n', 'side-e', 'side-s', 'side-w']
const ITEMS = ['double-door', 'step', 'chair', 'table', 'pot', 'bench']
const FACINGS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const tiles = ([x1, z1, x2, z2]: number[]) => {
  const found: string[] = []
  for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) found.push(`${x},${z}`)
  return found
}
const read = (name: string) => {
  const file = readFileSync(`public/models/${name}.glb`)
  const jsonLength = file.readUInt32LE(12)
  return { file, jsonLength, ...JSON.parse(file.toString('utf8', 20, 20 + jsonLength)) }
}

test('the plans use every roof type', () => {
  const used = Object.values(plans).flatMap((p) => p.roofs.map((r) => r.type))
  expect([...new Set(used)].sort()).toEqual([...TYPES].sort())
})

test.each(Object.entries(plans))('%s: rooms and roofs stay on the foundation and never overlap', (name, plan) => {
  const [w, d] = plan.foundation
  for (const areas of [plan.rooms, plan.roofs.map((r) => r.area)]) {
    const all = areas.flatMap(tiles)
    expect(new Set(all).size).toBe(all.length)
    for (const [x1, z1, x2, z2] of areas) expect(x1 >= 0 && z1 >= 0 && x2 < w && z2 < d && x1 <= x2 && z1 <= z2).toBe(true)
  }
  const { meshes, accessors } = read(name)
  const boxes = meshes.flatMap((m: any) => m.primitives.map((p: any) => accessors[p.attributes.POSITION]))
  for (const [axis, size] of [[0, w], [2, d]]) {
    for (const b of boxes) expect(Math.max(-b.min[axis], b.max[axis])).toBeLessThan(size / 2 + 0.8)
  }
})

test.each(Object.entries(plans))('%s: every item is a known one, on or beside the foundation, facing a compass way', (_, plan) => {
  const [w, d] = plan.foundation
  for (const { item, at: [x, z], facing } of plan.items) {
    expect(ITEMS).toContain(item)
    expect(FACINGS).toContain(facing)
    expect(x >= 0 && x <= w && z >= 0 && z <= d + 0.5).toBe(true)
  }
})

test.each(Object.entries(plans))('%s.glb has one stone floor, and textures that include a roof to fade', (name, plan) => {
  const [w, d] = plan.foundation
  const { file, jsonLength, materials, meshes, accessors, bufferViews } = read(name)
  const values = (i: number) => {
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
  const position = values(stone.attributes.POSITION)
  const index = values(stone.indices)
  let area = 0
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((v) => position.slice(v * 3, v * 3 + 3))
    if (![a, b, c].every((p) => Math.abs(p[1] - 0.25) < 0.001)) continue
    area += ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / 2
  }
  expect(area).toBeGreaterThan((w - 0.2) * (d - 0.4))
  expect(area).toBeLessThan((w + 0.3) * (d + 0.3)) // one floor at most
  const textured = materials.filter((m: any) => m.pbrMetallicRoughness.baseColorTexture).map((m: any) => m.name)
  expect(textured.sort()).toEqual(['darkwood', 'roof', 'roofwood', 'stone', 'wood'])
})
