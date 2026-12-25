/// <reference types="node" />
import { readFileSync } from 'node:fs'
import plans from '../world/plans.json'

const TYPES = ['pyramid', 'joglo', 'prism-n', 'prism-e', 'prism-s', 'prism-w', 'prism-center', 'side-n', 'side-e', 'side-s', 'side-w']
const tiles = ([x1, z1, x2, z2]: number[]) => {
  const found: string[] = []
  for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) found.push(`${x},${z}`)
  return found
}

test('the sample plans use every roof type', () => {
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
  const file = readFileSync(`public/models/${name}.glb`)
  const { meshes, accessors } = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
  const boxes = meshes.flatMap((m: any) => m.primitives.map((p: any) => accessors[p.attributes.POSITION]))
  for (const [axis, size] of [[0, w], [2, d]]) {
    for (const b of boxes) expect(Math.max(-b.min[axis], b.max[axis])).toBeLessThan(size / 2 + 0.8)
  }
})
