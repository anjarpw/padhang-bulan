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
