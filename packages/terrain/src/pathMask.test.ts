import { decodeGif } from './gif'
import { blankMask, maskFromImage, maskToGif, stroke, type Mask } from './pathMask'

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
