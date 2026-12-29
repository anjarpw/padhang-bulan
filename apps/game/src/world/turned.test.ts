import { houseObject } from './build'
import { turned } from './areas'
import { Region } from './map'

// 6 x 8 tiles, with rooms over the back 5 rows and a terrace in front
const footprints = { house: { w: 6, d: 8, solid: [{ x: 0, z: 0, w: 6, d: 5 }] } }
const house = (degrees: number) =>
  houseObject({ types: 'determined-single', source: { path: 'models/house.glb', type: 'glb' }, transform: turned(20, 0, 20, degrees) }, footprints)
const region = (degrees: number) =>
  new Region({
    id: 'desa', name: 'x', bounds: { x: 0, z: 0, w: 40, d: 40 }, margin: 0, start: { x: 0, z: 0 }, paleBetween: [0, 1],
    colors: { base: 0, alt: 0, high: 0 }, light: { sky: 0, sun: 1, ambient: 1 }, exits: [], height: () => 0, objects: [house(degrees)],
  })

test('a house on the diagonal blocks and raises only the tiles it covers, not the box around it', () => {
  const r = region(45)
  const o = r.objects[0]
  // the corner of the box around it is open ground
  expect(r.standingLevel({ x: o.x, z: o.z })).toBe(0)
  // its rooms are at the back, which a turn of 45 degrees puts to the north east
  expect(r.standingLevel({ x: 21, z: 18 })).toBeNull()
  // its terrace is at the front, to the south west, half a level up
  expect(r.standingLevel({ x: 17, z: 22 })).toBe(0.5)
})

test('a house turned a quarter is blocked where its rooms went', () => {
  const r = region(90) // the front looks west, so the rooms are to the east
  expect([r.objects[0].w, r.objects[0].d]).toEqual([8, 6])
  expect(r.standingLevel({ x: 22, z: 20 })).toBeNull()
  expect(r.standingLevel({ x: 17, z: 20 })).toBe(0.5)
})
