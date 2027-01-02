// @vitest-environment node
import { readFileSync } from 'node:fs'

const file = readFileSync('public/models/fences.glb')
const json = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))

/** How big a named model is, from the corners its meshes give. */
function sizeOf(name: string) {
  const node = json.nodes.find((n: any) => n.name === name)
  const meshes = [node, ...(node.children ?? []).map((c: number) => json.nodes[c])].filter((n: any) => n.mesh !== undefined)
  const boxes = meshes.flatMap((n: any) => json.meshes[n.mesh].primitives.map((p: any) => json.accessors[p.attributes.POSITION]))
  return [0, 1, 2].map((i) => Math.max(...boxes.map((a: any) => a.max[i])) - Math.min(...boxes.map((a: any) => a.min[i])))
}

test.each([['wood', 0.2], ['bamboo', 0.08], ['grass', 0.2]])('the %s fence comes 1 and 2 units long, with an end piece, from %s to 0.5 thick', (kind, least) => {
  for (const long of [1, 2]) {
    const [x, y, z] = sizeOf(`fence_${kind}_${long}`)
    // a post stands at the near end, so it reaches half a post past the length
    expect(x).toBeGreaterThan(long - 0.05)
    expect(x).toBeLessThan(long + 0.3)
    expect(y).toBeGreaterThan(0.8)
    expect(z).toBeGreaterThanOrEqual(least as number)
    expect(z).toBeLessThanOrEqual(0.5)
  }
  expect(sizeOf(`fence_${kind}_0`)[0]).toBeLessThanOrEqual(0.5)
})

test('the grass fence is a solid hedge in leaves, and the bamboo one is open', () => {
  const material = (name: string) => json.materials.findIndex((m: any) => m.name === name)
  expect(json.materials[material('leaf')].pbrMetallicRoughness.baseColorTexture).toBeDefined()
  const triangles = (name: string, only?: number) => {
    const node = json.nodes.find((n: any) => n.name === name)
    const meshes = [node, ...(node.children ?? []).map((c: number) => json.nodes[c])].filter((n: any) => n.mesh !== undefined)
    const all = meshes.flatMap((n: any) => json.meshes[n.mesh].primitives).filter((p: any) => only === undefined || p.material === only)
    return all.reduce((sum: number, p: any) => sum + json.accessors[p.indices ?? p.attributes.POSITION].count / 3, 0)
  }
  expect(triangles('fence_grass_1', material('leaf'))).toBeGreaterThan(0)
  // a plain screen of canes
  expect(sizeOf('fence_bamboo_1')[2]).toBeLessThan(0.14)
  expect(triangles('fence_bamboo_1')).toBeLessThan(250)
})

test('a piece is drawn in at most two goes, as there are thousands of them', () => {
  for (const kind of ['wood', 'bamboo', 'grass']) {
    const node = json.nodes.find((n: any) => n.name === `fence_${kind}_2`)
    const meshes = [node, ...(node.children ?? []).map((c: number) => json.nodes[c])].filter((n: any) => n.mesh !== undefined)
    expect(meshes.flatMap((n: any) => json.meshes[n.mesh].primitives).length, kind).toBeLessThanOrEqual(2)
  }
})

test('the hedge has the colour and leaf picture of the trees', () => {
  const trees = readFileSync('public/models/trees.glb')
  const theirs = JSON.parse(trees.toString('utf8', 20, 20 + trees.readUInt32LE(12)))
  for (const name of ['leaf', 'sprig']) {
    const [mine, tree] = [json, theirs].map((file) => file.materials.find((m: any) => m.name === name))
    expect(mine.pbrMetallicRoughness.baseColorFactor, name).toEqual(tree.pbrMetallicRoughness.baseColorFactor)
    expect(mine.pbrMetallicRoughness.baseColorTexture, name).toBeDefined()
  }
})

test('a barrier of stones is boulders about waist high, in pieces of 1 and 2 units and one to end with', () => {
  for (const long of [0, 1, 2]) {
    const [x, y, z] = sizeOf(`fence_stones_${long}`)
    if (long) {
      expect(x).toBeGreaterThan(long - 0.05)
      expect(x).toBeLessThan(long + 0.5)
    } else expect(x).toBeLessThan(0.8)
    expect(y).toBeGreaterThan(0.45)
    expect(y).toBeLessThan(0.9)
    expect(z).toBeGreaterThan(0.4)
    expect(z).toBeLessThan(0.9)
  }
})

test('a barrier boulder is cut with few faces, not rounded', () => {
  const node = json.nodes.find((n: any) => n.name === 'fence_stones_0')
  const meshes = [node, ...(node.children ?? []).map((c: number) => json.nodes[c])].filter((n: any) => n.mesh !== undefined)
  const corners = meshes.flatMap((n: any) => json.meshes[n.mesh].primitives).reduce((sum: number, p: any) => sum + json.accessors[p.attributes.POSITION].count, 0)
  expect(corners / 3).toBeLessThanOrEqual(20)
})
