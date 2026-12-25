import { decodeGif } from './gif'
import { blankMask, clipped, floodFill, maskFromImage, maskToGif, stroke, type Mask } from './pathMask'

const painted = (mask: Mask) => mask.pixels.reduce((sum, p) => sum + p, 0)
const at = (mask: Mask, x: number, y: number) => mask.pixels[y * mask.width + x]

test('a new mask is all black, and a dab paints a disc of the brush diameter, in pixels', () => {
  const mask = blankMask(40, 30)
  expect(painted(mask)).toBe(0)
  stroke(mask, [20, 15], [20, 15], 10, 1)
  expect(painted(mask)).toBeGreaterThan(Math.PI * 25 * 0.9)
  expect(painted(mask)).toBeLessThan(Math.PI * 25 * 1.1)
  expect([at(mask, 20, 15), at(mask, 24, 15), at(mask, 26, 15)]).toEqual([1, 1, 0])
})

test('a stroke has no gaps, black erases, and painting over the edge is fine', () => {
  const mask = blankMask(40, 30)
  stroke(mask, [2, 2], [37, 27], 4, 1)
  for (let i = 0; i <= 10; i++) expect(at(mask, Math.floor(2 + 3.5 * i), Math.floor(2 + 2.5 * i))).toBe(1)
  stroke(mask, [2, 2], [37, 27], 8, 0)
  expect(painted(mask)).toBe(0)
  stroke(mask, [-5, -5], [50, 40], 6, 1)
  expect(mask.pixels).toHaveLength(1200)
})

test('it is saved as a black and white image and read back the same', () => {
  const mask = blankMask(12, 8)
  stroke(mask, [3, 3], [8, 5], 3, 1)
  const image = decodeGif(maskToGif(mask))
  expect([image.width, image.height]).toEqual([12, 8])
  expect(new Set(image.rgb)).toEqual(new Set([0, 255]))
  expect(maskFromImage(image).pixels).toEqual(mask.pixels)
})

test('the bucket fills the connected patch of one colour that it is poured on', () => {
  const mask = blankMask(20, 10)
  stroke(mask, [10, 0], [10, 10], 2, 1) // a wall
  floodFill(mask, 2, 2, 1)
  expect([at(mask, 0, 0), at(mask, 8, 9), at(mask, 10, 5), at(mask, 15, 5)]).toEqual([1, 1, 1, 0])
  floodFill(mask, 2, 2, 0) // the wall is joined to it now
  expect(painted(mask)).toBe(0)
  floodFill(mask, 5, 5, 0)
  floodFill(mask, -1, 40, 1)
  expect(painted(mask)).toBe(0)
})

test('a bucket can be held back by something else, such as the path under the zoning', () => {
  const path = blankMask(20, 10)
  stroke(path, [10, 0], [10, 10], 6, 1) // from column 7 to 12
  const zones = blankMask(20, 10)
  zones.pixels[5 * 20 + 9] = 2 // some sand on the path already
  floodFill(zones, 10, 1, 3, (at, start) => path.pixels[at] === path.pixels[start])
  expect([at(zones, 7, 0), at(zones, 9, 5), at(zones, 12, 9), at(zones, 6, 5), at(zones, 13, 5)]).toEqual([3, 3, 3, 0, 0])
  floodFill(zones, 0, 0, 4, (at, start) => path.pixels[at] === path.pixels[start])
  expect([at(zones, 6, 9), at(zones, 7, 0), at(zones, 19, 0)]).toEqual([4, 3, 0])
})

test('held within a rectangle, a stroke leaves the rest as it was', () => {
  const mask = blankMask(40, 30)
  stroke(mask, [2, 15], [38, 15], 4, 1, { x: 10, z: 5, w: 20, d: 20 })
  expect([at(mask, 9, 15), at(mask, 10, 15), at(mask, 29, 15), at(mask, 30, 15)]).toEqual([0, 1, 1, 0])
})

test('held within a rectangle, the bucket fills only inside it, and nothing when poured outside', () => {
  const mask = blankMask(20, 10)
  const within = { x: 5, z: 2, w: 10, d: 6 }
  floodFill(mask, 1, 1, 1, undefined, within)
  expect(painted(mask)).toBe(0)
  floodFill(mask, 8, 4, 1, undefined, within)
  expect(painted(mask)).toBe(60)
  expect([at(mask, 5, 2), at(mask, 14, 7), at(mask, 4, 2), at(mask, 15, 7)]).toEqual([1, 1, 0, 0])
})

test('the explorable part of a mask leaves out what is painted outside, and keeps the painting', () => {
  const mask = blankMask(10, 8)
  mask.pixels.fill(1)
  expect(painted(clipped(mask, { x: 2, z: 1, w: 5, d: 4 }))).toBe(20)
  expect(painted(mask)).toBe(80)
  expect(clipped(mask, null)).toBe(mask)
})
