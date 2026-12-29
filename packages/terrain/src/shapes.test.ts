import { areaOf, box, contains, offset } from './shapes'

test('a region shrinks by a margin, and grown back its corners are round', () => {
  const square = box({ x: 0, z: 0, w: 10, d: 10 })
  const shrunk = offset(square, -2)
  expect(areaOf(shrunk)).toBeCloseTo(36, 1)
  const rounded = offset(shrunk, 1.5)
  expect(contains(rounded, 0.6, 5)).toBe(true) // half a tile inside the square's edge
  expect(contains(rounded, 0.4, 5)).toBe(false)
  expect(contains(rounded, 0.65, 0.65)).toBe(false) // the corner is cut round
  expect(rounded[0].length).toBeGreaterThan(8)
})
