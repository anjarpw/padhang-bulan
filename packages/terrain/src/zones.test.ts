import { decodeGif, type Image } from './gif'
import { blankMask, stroke } from './pathMask'
import { faceColor, KINDS, KIND_COLORS, palette, zonesFrom, zonesFromImage, zonesFromZoning, zonesToGif } from './zones'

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

test('the steeper the ground, the more soil shows, and nothing else from 200% up', () => {
  const parts = (colour: string) => [1, 3, 5].map((k) => parseInt(colour.slice(k, k + 2), 16))
  for (const kind of [0, sand, KINDS.indexOf('rock')]) {
    const [flat, half, steep] = [0, 1, 2].map((s) => parts(faceColor(kind, s)))
    half.forEach((v, k) => expect(Math.abs(v - (flat[k] + steep[k]) / 2)).toBeLessThanOrEqual(0.5))
    expect(parts(faceColor(kind, 5))).toEqual(steep)
  }
  expect(faceColor(sand, 2)).toBe(faceColor(0, 2)) // the same soil everywhere
  expect(faceColor(KINDS.indexOf('rock'), 2)).not.toBe(faceColor(0, 2)) // but dark rock on rocky ground
  expect(faceColor(KINDS.indexOf('water'), 2)).toBe(faceColor(KINDS.indexOf('water'), 0))
})

const lava = { name: 'lava', color: [200, 40, 20] as [number, number, number] }

test('a map can have kinds of ground of its own, saved in the zoning with their colours', () => {
  const colors = palette([lava])
  expect(colors).toHaveLength(KINDS.length + 1)
  const zones = blankMask(2, 1)
  zones.pixels.set([KINDS.length, sand])
  expect([...zonesFromImage(decodeGif(zonesToGif(zones, colors)), zones, colors)!.pixels]).toEqual([KINDS.length, sand])
  expect(faceColor(KINDS.length, 0, colors)).toBe('#c82814')
})

test('a kind of its own needs a name and a colour that no other has', () => {
  expect(zonesFrom([lava])).toEqual([lava])
  expect(zonesFrom(null)).toEqual([])
  const bad = [{ ...lava, name: ' ' }, { ...lava, name: 'Water' }, { ...lava, name: 'void' }, { ...lava, color: [0, 0, 0] }, { ...lava, color: KIND_COLORS[sand] }, { ...lava, color: [300, 0, 0] }]
  for (const zone of bad) expect(() => zonesFrom([zone])).toThrow(/zone/)
  expect(() => zonesFrom([lava, { ...lava, name: 'magma' }])).toThrow(/zone/)
})
