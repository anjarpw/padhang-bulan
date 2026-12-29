import { polygonFrom, type Polygon } from '@padhang/terrain/polygonGround'
import { buildSpec, type AreaInfo } from './build'
import { turned } from './areas'

const info: AreaInfo = {
  id: 'desa', name: 'x', bounds: { x: 0, z: 0, w: 16, d: 16 }, margin: 0, start: { x: 0, z: 0 }, paleBetween: [0, 1],
  colors: { base: 0, alt: 0, high: 0 }, light: { sky: 0, sun: 1, ambient: 1 }, exits: [],
}
const footprints = { house: { w: 4, d: 4, solid: [] } }
/** Level ground, or ground rising a level a tile to the east. */
const land = (rise: number): Polygon => ({
  vertices: [[0, 0], [16, 0], [16, 16], [0, 16]], triangles: [[0, 3, 2], [0, 2, 1]], walkable: [true, true], zones: [1, 1], heights: [0, rise, rise, 0],
})
const built = (rise: number) =>
  buildSpec(info, { name: 'desa', Objects: [{ types: 'determined-single', source: { path: 'models/house.glb', type: 'glb' }, transform: turned(8, 0, 8, 0) }] }, new Map(), footprints, land(rise))

test('a house leaves the ground as it is, however steep', () => {
  const natural = polygonFrom({ x: 0, z: 0, w: 16, d: 16 }, land(8))
  const spec = built(8)
  for (let x = 0; x <= 16; x++) for (let z = 0; z <= 16; z++) expect(spec.height(x, z)).toBeCloseTo(natural.levelAt(x, z))
})

test('on a slope it stands with its floor level with the highest ground under it, on stone down to the lowest', () => {
  const [house] = built(8).objects // the ground under it runs from level 6 to level 10
  expect(house.level! + house.floor!).toBeCloseTo(10)
  expect(house.plinth!.depth).toBeGreaterThan((house.level! - 6) * 0.5)
})

test('on level ground it stands on the ground, with no extra stone', () => {
  const [house] = built(0).objects
  expect(house.level).toBeCloseTo(0)
  expect(house.plinth).toBeUndefined()
})
