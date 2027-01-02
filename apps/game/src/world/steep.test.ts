// @vitest-environment node
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import { planter } from './build'
import { Region } from './map'
import { SPECS } from './regions'

/** A small field of ground that may all be walked on, with heights given in units. */
const field = (height: (x: number, z: number) => number, kerb?: (x: number, z: number) => number) =>
  new Region({ ...SPECS.desa, bounds: { x: 0, z: 0, w: 8, d: 8 }, margin: 0, objects: [], exits: [], people: [], pastures: [], water: undefined, walkable: () => true, height: (x, z) => height(x, z) / LEVEL_HEIGHT, kerb: kerb && ((x, z) => kerb(x, z) / LEVEL_HEIGHT) })

test('ground steeper than one in one cannot be stood on, and gentler ground can', () => {
  const tile = { x: 3, z: 3 }
  expect(field((x) => x * 0.9).standingLevel(tile)).not.toBeNull()
  expect(field((x) => x * 1.1).standingLevel(tile)).toBeNull()
  // up both ways at once is steeper than either
  expect(field((x, z) => 0.8 * x + 0.8 * z).standingLevel(tile)).toBeNull()
  expect(field((_, z) => -1.1 * z).standingLevel(tile)).toBeNull()
})

test('a low kerb is a step up, not a slope', () => {
  const step = (x: number) => (x < 4 ? 0 : 0.6)
  const region = field(step, step)
  for (const x of [2, 3, 4, 5]) expect(region.standingLevel({ x, z: 3 })).not.toBeNull()
  expect(region.canStep({ x: 3, z: 3 }, { x: 4, z: 3 })).toBe(true)
})

test('a bank that a bevel raises is as steep as any other', () => {
  // the bevel's share of the height is all of it
  const bank = (x: number) => Math.max(0, Math.min(3, (x - 3) * 1.5))
  const region = field(bank, bank)
  expect(region.standingLevel({ x: 3, z: 3 })).toBeNull()
  expect(region.standingLevel({ x: 2, z: 3 })).not.toBeNull()
})

test('a step cannot climb more than its own length, however the heights are made up', () => {
  const wall = (x: number) => (x < 4 ? 0 : 1.4)
  expect(field(wall, wall).canStep({ x: 3, z: 3 }, { x: 4, z: 3 })).toBe(false)
})

test('a tree blocks only its trunk, half a tile across, to a quarter of a tile', () => {
  const [tree] = planter([])({ path: 'models/trees.glb', type: 'glb', nodes: ['palm_3x3'] }, 3.1, 3.5, true)
  expect(tree.solid).toEqual([{ x: 2.75, z: 3.25, w: 0.5, d: 0.5 }])
  // a trunk at the corner of four tiles leaves all of them free, but is not walked through aslant
  const [corner] = planter([])({ path: 'models/trees.glb', type: 'glb', nodes: ['palm_3x3'] }, 4, 4, true)
  const region = new Region({ ...field(() => 0).spec, objects: [corner] })
  expect(region.standingLevel({ x: 3, z: 3 })).not.toBeNull()
  expect(region.standingLevel({ x: 4, z: 4 })).not.toBeNull()
  expect(region.canStep({ x: 3, z: 3 }, { x: 4, z: 4 })).toBe(false)
  expect(region.canStep({ x: 3, z: 3 }, { x: 4, z: 3 })).toBe(true)
})
