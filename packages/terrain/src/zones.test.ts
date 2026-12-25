import { decodeGif, type Image } from './gif'
import { blankMask, stroke } from './pathMask'
import { faceColor, KINDS, KIND_COLORS, SLOPE_SHADES, zonesFromImage, zonesFromZoning, zonesToGif } from './zones'

const image = (width: number, height: number, colour: (x: number) => number[]): Image => ({
  width,
  height,
  rgb: new Uint8Array(Array.from({ length: width * height }, (_, i) => colour(i % width)).flat()),
})
const [sand, rock] = [KINDS.indexOf('sand'), KINDS.indexOf('rock')]

test('the kinds of ground', () => {
  expect(KINDS).toEqual(['auto', 'grass', 'sand', 'gravel', 'rock', 'water'])
  expect(KIND_COLORS).toHaveLength(KINDS.length)
})

test('the painting is saved as a colour coded image and read back the same', () => {
  const zones = blankMask(10, 6)
  KINDS.forEach((_, kind) => stroke(zones, [1.5 * kind + 0.5, 3], [1.5 * kind + 0.5, 3], 1.5, kind))
  const saved = decodeGif(zonesToGif(zones))
  expect([saved.width, saved.height]).toEqual([10, 6])
  expect(zonesFromImage(saved, zones)!.pixels).toEqual(zones.pixels)
  expect(new Set(zones.pixels).size).toBe(KINDS.length)
})

test('an image saved 4 times as fine is brought back to the size of the path, and another size is refused', () => {
  const fine = blankMask(12, 8)
  stroke(fine, [6, 6], [6, 6], 3, rock) // the middle of pixel (1, 1) of a 3 x 2 map
  const zones = zonesFromImage(decodeGif(zonesToGif(fine)), { width: 3, height: 2 })!
  expect([zones.width, zones.height, ...zones.pixels]).toEqual([3, 2, 0, 0, 0, 0, rock, 0])
  expect(zonesFromImage(decodeGif(zonesToGif(fine)), { width: 5, height: 5 })).toBeNull()
})

test("it starts from the game's zoning map: sand and water stay, and grass is left to the steepness", () => {
  const zoning = image(3, 1, (x) => [[76, 154, 42], [242, 226, 182], [47, 111, 214]][x])
  expect([...zonesFromZoning(zoning).pixels]).toEqual([0, sand, KINDS.indexOf('water')])
})

test('auto ground is coloured by the steepness chart, and painted ground is not', () => {
  const hex = (colour: number) => `#${colour.toString(16).padStart(6, '0')}`
  const flat = faceColor(0, 0.05)
  expect(flat).toBe(faceColor(KINDS.indexOf('grass'), 3))
  expect([0.2, 0.6, 1, 3].map((s) => faceColor(0, s))).toEqual(SLOPE_SHADES.map(hex))
  expect(faceColor(sand, 3)).toBe(faceColor(sand, 0))
})
