/// <reference types="node" />
import { readFileSync } from 'node:fs'

const file = readFileSync('public/models/trees.glb')
const { nodes, meshes, accessors } = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))

test.each([3, 4, 5, 6, 7])('the %i tile tree fills its footprint, stands on the ground and is tall', (size) => {
  const tree = nodes.find((n: any) => n.name === `tree_${size}x${size}`)
  const boxes = tree.children.flatMap((c: number) => meshes[nodes[c].mesh].primitives.map((p: any) => accessors[p.attributes.POSITION]))
  const low = [0, 1, 2].map((a) => Math.min(...boxes.map((b: any) => b.min[a])))
  const high = [0, 1, 2].map((a) => Math.max(...boxes.map((b: any) => b.max[a])))
  for (const a of [0, 2]) {
    expect(high[a] - low[a]).toBeGreaterThan(size * 0.85)
    expect(Math.max(-low[a], high[a])).toBeLessThan(size / 2 + 0.2)
  }
  expect(low[1]).toBeGreaterThan(-0.2)
  expect(high[1]).toBeGreaterThan(size)
})
