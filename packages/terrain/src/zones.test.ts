import { decodeGif, type Image } from './gif'
import { blankMask, stroke } from './pathMask'
import type { Mesh } from './vectorize'
import { faceColor, faceSteepness, faceZones, KINDS, KIND_COLORS, SLOPE_SHADES, zonesFromImage, zonesFromZoning, zonesToGif } from './zones'

const image = (width: number, height: number, colour: (x: number, y: number) => number[]): Image => ({
  width,
  height,
  rgb: new Uint8Array(Array.from({ length: width * height }, (_, i) => colour(i % width, Math.floor(i / width))).flat()),
})
/** Two faces of 1 tile each side: one in the west of a 4 x 2 tile area, one in the east. */
const mesh: Mesh = {
  vertices: [[0, 0], [0, 1], [1, 1], [3, 0], [3, 1], [4, 1]],
  triangles: [[0, 1, 2], [3, 4, 5]],
  walkable: [true, false],
}
const [sand, rock] = [KINDS.indexOf('sand'), KINDS.indexOf('rock')]

test('the kinds of ground', () => {
  expect(KINDS).toEqual(['auto', 'grass', 'sand', 'gravel', 'rock', 'water'])
  expect(KIND_COLORS).toHaveLength(KINDS.length)
})

test('a face is the kind painted under its middle', () => {
  const zones = blankMask(8, 4) // 2 pixels to a tile
  expect(faceZones(mesh, zones)).toEqual([0, 0])
  stroke(zones, [1, 1], [1, 1], 2, rock)
  expect(faceZones(mesh, zones)).toEqual([rock, 0])
  stroke(zones, [7, 1], [7, 1], 2, sand)
  expect(faceZones(mesh, zones)).toEqual([rock, sand])
})

test('the painting is saved as a colour coded image and read back the same', () => {
  const zones = blankMask(10, 6)
  KINDS.forEach((_, kind) => stroke(zones, [1.5 * kind + 0.5, 3], [1.5 * kind + 0.5, 3], 1.5, kind))
  const saved = decodeGif(zonesToGif(zones))
  expect([saved.width, saved.height]).toEqual([10, 6])
  expect(zonesFromImage(saved).pixels).toEqual(zones.pixels)
  expect(new Set(zones.pixels).size).toBe(KINDS.length)
})

test("it starts from the game's zoning map: sand and water stay, and grass is left to the steepness", () => {
  const zoning = image(3, 1, (x) => [[76, 154, 42], [242, 226, 182], [47, 111, 214]][x])
  expect([...zonesFromZoning(zoning).pixels]).toEqual([0, sand, KINDS.indexOf('water')])
})

test('steepness is rise over run, from the corner heights of the elevation image', () => {
  // 2 pixels to a tile: 5 greys a pixel is 1 unit a tile, going east of x = 2
  const heights = image(9, 5, (x) => Array(3).fill(64 + Math.max(0, x - 4) * 5))
  const steep = faceSteepness(mesh, heights)
  expect(steep[0]).toBeCloseTo(0)
  expect(steep[1]).toBeCloseTo(1)
  expect(faceSteepness(mesh, null)).toEqual([0, 0])
})

test('the steps of the heights don\'t make gentle ground look steep', () => {
  // rising 4% eastwards, which the image can only show as a step of 0.1 units every 2.5 tiles
  const heights = image(41, 9, (x) => Array(3).fill(64 + Math.floor(x / 5)))
  const vertices: [number, number][] = []
  for (let x = 0; x <= 20; x++) vertices.push([x, 0], [x, 4])
  const triangles = Array.from({ length: 20 }, (_, i): [number, number, number] => [2 * i, 2 * i + 1, 2 * i + 2])
  for (const steepness of faceSteepness({ vertices, triangles, walkable: [] }, heights)) expect(steepness).toBeLessThan(0.1)
})

test('auto ground is coloured by the steepness chart, and painted ground is not', () => {
  const hex = (colour: number) => `#${colour.toString(16).padStart(6, '0')}`
  const flat = faceColor(0, 0.05)
  expect(flat).toBe(faceColor(KINDS.indexOf('grass'), 3))
  expect([0.2, 0.6, 1, 3].map((s) => faceColor(0, s))).toEqual(SLOPE_SHADES.map(hex))
  expect(faceColor(sand, 3)).toBe(faceColor(sand, 0))
})
