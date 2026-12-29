import { expect, test } from 'vitest'
import { pick, reshape, type Layers } from './reshape'
import { areaOf, box, contains, intersect, subtract, union, type Point, type Region } from './shapes'

const land = { w: 40, d: 40 }
const square: Region = box({ x: 10, z: 10, w: 10, d: 10 })
/** A square of grass in a field of sand, all of it explorable. */
const layers = (): Layers => ({ zones: new Map([[1, square], [2, subtract(box({ x: 5, z: 5, w: 20, d: 20 }), square)]]), explorable: box({ x: 5, z: 5, w: 20, d: 20 }) })
const gapsAndOverlaps = ({ zones }: Layers) => {
  const [a, b] = [zones.get(1)!, zones.get(2)!]
  return [areaOf(box({ x: 5, z: 5, w: 20, d: 20 })) - areaOf(union(a, b)), areaOf(intersect(a, b))]
}

test('pick finds the nearest ring within reach', () => {
  expect(pick(square, 10.2, 15, 0.5)).toEqual({ ring: square[0], at: expect.any(Number) })
  expect(pick(square, 15, 15, 0.5)).toBeNull()
})

test('a chamfer cuts the corners, and the neighbour fills what is cut off', () => {
  const made = reshape(layers(), square[0], null, { smooth: 0, chamfer: 2 }, land)
  const grass = made.layers.zones.get(1)!
  expect(contains(grass, 10.3, 10.3)).toBe(false)
  expect(contains(made.layers.zones.get(2)!, 10.3, 10.3)).toBe(true)
  expect(contains(grass, 15, 10.1)).toBe(true) // the sides stay
  expect(areaOf(grass)).toBeCloseTo(100 - 4 * 2, 0)
  for (const off of gapsAndOverlaps(made.layers)) expect(Math.abs(off)).toBeLessThan(0.3)
})

test('smoothing rounds the corners without opening gaps', () => {
  const made = reshape(layers(), square[0], null, { smooth: 1.5, chamfer: 0 }, land)
  expect(contains(made.layers.zones.get(1)!, 10.2, 10.2)).toBe(false)
  expect(areaOf(made.layers.zones.get(1)!)).toBeGreaterThan(85)
  for (const off of gapsAndOverlaps(made.layers)) expect(Math.abs(off)).toBeLessThan(0.3)
  expect(areaOf(made.layers.explorable)).toBeCloseTo(400, 0) // its own outline was not picked
})

test('a stretch reshapes only what lies between its ends', () => {
  const at = (x: number, z: number) => pick(square, x, z, 0.5)!.at
  const made = reshape(layers(), square[0], [at(15, 10), at(20, 15)], { smooth: 0, chamfer: 2 }, land)
  const grass = made.layers.zones.get(1)!
  expect(contains(grass, 19.7, 10.3)).toBe(false) // the corner between the two places
  for (const [x, z] of [[10.3, 10.3], [10.3, 19.7], [19.7, 19.7]] as Point[]) expect(contains(grass, x, z)).toBe(true)
})

test('with nothing asked for, nothing changes, and the edge of the land stays put', () => {
  const same = layers()
  expect(reshape(same, square[0], null, { smooth: 0, chamfer: 0 }, land).layers).toBe(same)
  const whole = box({ x: 0, z: 0, w: 40, d: 40 })
  const made = reshape({ zones: new Map(), explorable: whole }, whole[0], null, { smooth: 2, chamfer: 3 }, land)
  expect(areaOf(made.layers.explorable)).toBeCloseTo(1600, 0)
})
