import { CHUNK, overlaps, visibleArea } from './grid'

const view = visibleArea({ x: 50, z: 50 })

test('the visible area is 5 x 5 blocks of 10 x 10 tiles, the center in the middle one', () => {
  expect(view).toEqual({ x: 30, z: 30, w: 50, d: 50 })
  expect(visibleArea({ x: 59, z: 59 })).toEqual(view)
  expect(visibleArea({ x: 60, z: 49 })).toEqual({ x: 40, z: 20, w: 50, d: 50 })
  expect(visibleArea({ x: -1, z: -10 })).toEqual({ x: -30, z: -30, w: 50, d: 50 })
})

test('it starts on the edge of a block', () => {
  for (let at = -25; at < 25; at++) expect(Math.abs(visibleArea({ x: at, z: at }).x % CHUNK)).toBe(0)
})

test('an object is visible when a single tile is inside', () => {
  expect(overlaps({ x: 79, z: 48, w: 10, d: 2 }, view)).toBe(true)
  expect(overlaps({ x: 25, z: 40, w: 6, d: 8 }, view)).toBe(true)
})

test('an object that only touches the edge is hidden', () => {
  expect(overlaps({ x: 80, z: 48, w: 10, d: 2 }, view)).toBe(false)
  expect(overlaps({ x: 24, z: 40, w: 6, d: 8 }, view)).toBe(false)
})
