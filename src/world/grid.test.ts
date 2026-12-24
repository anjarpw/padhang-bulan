import { overlaps, visibleArea } from './grid'

const view = visibleArea({ x: 50, z: 50 })

test('the visible area is 56x56 tiles around the center', () =>
  expect(view).toEqual({ x: 22, z: 22, w: 56, d: 56 }))

test('an object is visible when a single tile is inside', () => {
  expect(overlaps({ x: 77, z: 48, w: 10, d: 2 }, view)).toBe(true)
  expect(overlaps({ x: 17, z: 40, w: 6, d: 8 }, view)).toBe(true)
})

test('an object that only touches the edge is hidden', () => {
  expect(overlaps({ x: 78, z: 48, w: 10, d: 2 }, view)).toBe(false)
  expect(overlaps({ x: 16, z: 40, w: 6, d: 8 }, view)).toBe(false)
})
