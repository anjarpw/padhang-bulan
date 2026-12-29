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

// the material in the file for each choice a plan can make
const WALLS: Record<string, string> = { woodwall: 'wood', brickwall: 'wall-brick', stonewall: 'wall-stone' }
const FLOORS: Record<string, string> = { stones: 'stone', wood: 'floor-wood', tiles: 'floor-tiles' }
const ROOFS: Record<string, string> = { terracotta: 'roof', mossy: 'roof-mossy', dark: 'roof-dark', 'glazed-red': 'roof-glazed', old: 'roof-old', patched: 'roof-patched' }

/** The numbers of one accessor of a plan's model. */
function valuesOf(name: string) {
  const { file, jsonLength, accessors, bufferViews } = read(name)
  return (i: number) => {
    const a = accessors[i]
    const view = bufferViews[a.bufferView]
    const start = 28 + jsonLength + (view.byteOffset ?? 0) + (a.byteOffset ?? 0)
    const width = a.type === 'VEC3' ? 3 : 1
    return Array.from({ length: a.count * width }, (_, k) => {
      if (a.componentType === 5126) return file.readFloatLE(start + Math.floor(k / width) * (view.byteStride ?? width * 4) + (k % width) * 4)
      return a.componentType === 5125 ? file.readUInt32LE(start + k * 4) : file.readUInt16LE(start + k * 2)
    })
  }
}

/** The material of a plan's floor: tiles come in kinds of their own. */
const floorOf = (plan: any) => (plan.floor === 'tiles' ? `floor-tiles-${plan.floorProps.textureType}` : FLOORS[plan.floor])

test('there are at least five kinds of floor tile, white, grey and checker among them', () => {
  const kinds = new Set(Object.values(plans).flatMap((p: any) => (p.floor === 'tiles' ? [p.floorProps.textureType] : [])))
  expect(kinds.size).toBeGreaterThanOrEqual(5)
  expect([...kinds]).toEqual(expect.arrayContaining(['white', 'gray', 'checker']))
})

/** The points (or colours) of a plan's mesh in one material, three numbers at a time. */
function triples(name: string, material: string, attribute = 'POSITION') {
  const { materials, meshes } = read(name)
  const primitive = meshes.flatMap((m: any) => m.primitives).find((p: any) => materials[p.material].name === material)
  const numbers = valuesOf(name)(primitive.attributes[attribute])
  return Array.from({ length: numbers.length / 3 }, (_, i) => numbers.slice(i * 3, i * 3 + 3))
}

test('a terracotta roof has pale cream tiles and dark brown ones among the red', () => {
  const colors = triples('house-mini-bata', 'roof', 'COLOR_0')
  expect(colors.some(([r, g]) => r > 0.55 && g > r * 0.6)).toBe(true)
  expect(colors.some(([r, g]) => r < 0.13 && g < 0.05)).toBe(true)
  expect(colors.some(([r, g]) => r > 0.4 && g < 0.12)).toBe(true)
})

test('an old roof has weathered tiles over orange channels, and no green', () => {
  const colors = triples('house-serambi', 'roof-old', 'COLOR_0')
  expect(colors.some(([r, g]) => g > r * 0.55 && r > 0.08)).toBe(true) // grey-brown
  expect(colors.some(([r, g]) => r > 0.35 && g < r * 0.35)).toBe(true) // orange
  expect(colors.every(([r, g]) => g <= r)).toBe(true)
})

test('a veranda roof with a y-shift and y-scale tucks under the main roof', () => {
  // the house is 6x8: the main roof ends at z = 2, and the veranda roof runs on from there
  const veranda = triples('house', 'roof').filter(([, , z]) => z > 2.2)
  expect(Math.max(...veranda.map(([, y]) => y))).toBeLessThan(2.35)
})

test('walls are trimmed to the height of a lowered roof, and not where the roof is not shifted', () => {
  const walls = triples('house-sayap-kanan', 'wall-brick')
  const top = (points: number[][]) => Math.max(...points.map(([, y]) => y))
  expect(top(walls.filter(([x]) => x > 3.5))).toBeLessThan(2.0) // the wing's outer wall
  expect(top(walls.filter(([x]) => x < -1))).toBeGreaterThan(2.1) // under the main roof
})

test('a mossy roof is weathered grey, with orange lichen and a little #a1a55c moss', () => {
  const colors = triples('house-kecil', 'roof-mossy', 'COLOR_0')
  // vertex colours are linear; a shade of a colour keeps the ratios between its parts
  const [r, g, b] = [0xa1, 0xa5, 0x5c].map((c) => (c / 255) ** 2.2)
  const moss = colors.filter((c) => Math.abs(c[1] / c[0] - g / r) < 0.01 && Math.abs(c[2] / c[0] - b / r) < 0.01)
  expect(moss.length).toBeGreaterThan(0)
  expect(moss.length).toBeLessThan(colors.length * 0.15) // not greenish
  expect(colors.some((c) => c[0] > 0.3 && c[1] < c[0] * 0.55)).toBe(true) // lichen
  expect(colors.filter((c) => c[1] > c[0] * 0.7 && c[2] > c[0] * 0.6).length).toBeGreaterThan(colors.length * 0.6) // grey
})

test('the glazed roof is an even, deep red', () => {
  for (const [r, g] of triples('house-tinggi', 'roof-glazed', 'COLOR_0')) expect(r < 0.36 && g < r * 0.2).toBe(true)
})

test('a patched roof combines red, grey and cream tiles', () => {
  const colors = triples('house-mini-kayu', 'roof-patched', 'COLOR_0')
  expect(colors.some(([r, g]) => r > 0.35 && g < r * 0.3)).toBe(true)
  expect(colors.some(([r, g, b]) => r > 0.08 && g > r * 0.75 && b > r * 0.6)).toBe(true)
  expect(colors.some(([r, g]) => r > 0.55 && g > r * 0.6)).toBe(true)
})

test('walls grow under a raised roof, and the wings keep their slope under it', () => {
  const tops = (name: string, material: string) => Math.max(...triples(name, material).map(([, y]) => y))
  expect(tops('house-plan-veranda', 'wall-brick')).toBeGreaterThan(2.4)
  for (const name of ['house-plan-veranda', 'house-plan-wings']) {
    for (const r of (plans as any)[name].roofs) if (r.type.startsWith('side')) expect(r.props['y-scale']).toBeGreaterThanOrEqual(0.4)
  }
})

test('the roofs of one house share a texture, and the houses differ', () => {
  const looks = Object.values(plans).map((p: any) => new Set(p.roofs.map((r: any) => r.props.textureType)))
  for (const mine of looks) expect(mine.size).toBe(1)
  expect(new Set(looks.map((mine) => [...mine][0])).size).toBe(Object.keys(ROOFS).length)
})

test('the plans use every kind of wall, floor and roof texture', () => {
  const all = Object.values(plans)
  const used = (of: string[]) => [...new Set(of)].sort()
  expect(used(all.map((p) => p.walls))).toEqual(Object.keys(WALLS).sort())
  expect(used(all.map((p) => p.floor))).toEqual(Object.keys(FLOORS).sort())
  expect(used(all.flatMap((p) => p.roofs.map((r) => r.props.textureType)))).toEqual(Object.keys(ROOFS).sort())
})

test.each(Object.entries(plans))('%s.glb is built with its own walls and roof textures', (name, plan) => {
  const materials: any[] = read(name).materials
  const names = materials.map((m) => m.name)
  for (const special of ['wall-brick', 'wall-stone']) expect([special, names.includes(special)]).toEqual([special, special === WALLS[plan.walls]])
  const roofs = [...new Set(plan.roofs.map((r) => ROOFS[r.props.textureType]))]
  expect(names.filter((n) => Object.values(ROOFS).includes(n)).sort()).toEqual(roofs.sort())
  // glazed tiles shine
  const glazed = materials.find((m) => m.name === 'roof-glazed')
  if (glazed) expect(glazed.pbrMetallicRoughness.roughnessFactor).toBeLessThan(0.5)
})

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

test.each(Object.entries(plans))('%s.glb has one floor of its kind, and textures that include a roof to fade', (name, plan) => {
  const [w, d] = plan.foundation
  const { materials, meshes } = read(name)
  const values = valuesOf(name)
  const floor = meshes.flatMap((m: any) => m.primitives).find((p: any) => materials[p.material].name === floorOf(plan))
  const position = values(floor.attributes.POSITION)
  const index = values(floor.indices)
  let area = 0
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((v) => position.slice(v * 3, v * 3 + 3))
    if (![a, b, c].every((p) => Math.abs(p[1] - 0.25) < 0.001)) continue
    area += ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / 2
  }
  expect(area).toBeGreaterThan((w - 0.2) * (d - 0.4))
  expect(area).toBeLessThan((w + 0.3) * (d + 0.3)) // one floor at most
  const bare = materials.filter((m: any) => !m.pbrMetallicRoughness.baseColorTexture).map((m: any) => m.name)
  expect(bare.filter((n: string) => !['rattan', 'pot', 'leaf'].includes(n))).toEqual([])
  expect(materials.some((m: any) => m.name.startsWith('roof'))).toBe(true)
})
