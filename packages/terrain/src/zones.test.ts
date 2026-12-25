import { decodeGif, type Image } from './gif'
import { blankMask, stroke } from './pathMask'
import { vectorize, type Mesh } from './vectorize'
import { blankZones, bucket, faceAt, faceColor, faceSteepness, faceZones, KINDS, KIND_COLORS, paintFaces, SLOPE_SHADES, ZONE_SCALE, zonesFromImage, zonesFromZoning, zonesToGif } from './zones'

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
  const zones = blankZones(blankMask(8, 4)) // 4 x 2 tiles
  expect([zones.width, zones.height]).toEqual([8 * ZONE_SCALE, 4 * ZONE_SCALE])
  /** A dab of one tile across, at a place in tiles. */
  const dab = (x: number, z: number, kind: number) => {
    const at: [number, number] = [x * 2 * ZONE_SCALE, z * 2 * ZONE_SCALE]
    stroke(zones, at, at, 2 * ZONE_SCALE, kind)
  }
  expect(faceZones(mesh, zones)).toEqual([0, 0])
  dab(0.5, 0.5, rock)
  expect(faceZones(mesh, zones)).toEqual([rock, 0])
  dab(3.5, 0.5, sand)
  expect(faceZones(mesh, zones)).toEqual([rock, sand])
})

test('the painting is saved as a colour coded image and read back the same', () => {
  const zones = blankMask(10, 6)
  KINDS.forEach((_, kind) => stroke(zones, [1.5 * kind + 0.5, 3], [1.5 * kind + 0.5, 3], 1.5, kind))
  const saved = decodeGif(zonesToGif(zones))
  expect([saved.width, saved.height]).toEqual([10, 6])
  expect(zonesFromImage(saved, { width: 10 / ZONE_SCALE, height: 6 / ZONE_SCALE })!.pixels).toEqual(zones.pixels)
  expect(new Set(zones.pixels).size).toBe(KINDS.length)
})

test("it starts from the game's zoning map: sand and water stay, and grass is left to the steepness", () => {
  const zoning = image(3, 1, (x) => [[76, 154, 42], [242, 226, 182], [47, 111, 214]][x])
  const zones = zonesFromZoning(zoning)
  expect([zones.width, zones.height]).toEqual([3 * ZONE_SCALE, ZONE_SCALE])
  expect([...zones.pixels.slice(0, zones.width)]).toEqual([0, sand, KINDS.indexOf('water')].flatMap((kind) => Array(ZONE_SCALE).fill(kind)))
})

test('a zoning image saved as coarse as the path is read at full size', () => {
  const coarse = blankMask(3, 2)
  coarse.pixels[4] = rock
  const zones = zonesFromImage(decodeGif(zonesToGif(coarse)), { width: 3, height: 2 })!
  expect(zones.width).toBe(3 * ZONE_SCALE)
  expect(zones.pixels[ZONE_SCALE * zones.width + ZONE_SCALE]).toBe(rock)
  expect(zonesFromImage(decodeGif(zonesToGif(coarse)), { width: 5, height: 5 })).toBeNull()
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

/** Two separate patches of path in 32 x 24 tiles. */
function patches() {
  const mask = blankMask(64, 48)
  stroke(mask, [12, 24], [30, 20], 10, 1)
  stroke(mask, [50, 24], [50, 30], 10, 1)
  return mask
}
const options = { edge: 1, rugged: 1, smooth: 0.75 }

test('the bucket spreads over one connected piece of the path, or of the rest, and paints exactly its faces', () => {
  const mesh = vectorize(patches(), options)
  for (const [x, z, walkable] of [[10, 11, true], [1, 1, false]] as const) {
    const zones = blankZones(patches())
    const faces = bucket(mesh, faceZones(mesh, zones), faceAt(mesh, x, z), false)
    expect(faces.length).toBeGreaterThan(50)
    expect(new Set(faces.map((n) => mesh.walkable[n]))).toEqual(new Set([walkable]))
    paintFaces(zones, mesh, faces, rock)
    const filled = new Set(faces)
    expect(faceZones(mesh, zones).filter((kind, n) => kind !== (filled.has(n) ? rock : 0))).toHaveLength(0)
  }
  // the other patch of path is not joined to the first
  const zones = blankZones(patches())
  const faces = new Set(bucket(mesh, faceZones(mesh, zones), faceAt(mesh, 10, 11), false))
  expect(faces.has(faceAt(mesh, 25, 13))).toBe(false)
})

test('the bucket pastes over other ground, or stops at it', () => {
  const mesh = vectorize(patches(), options)
  const zones = blankZones(patches())
  stroke(zones, [21 * ZONE_SCALE, 0], [21 * ZONE_SCALE, 48 * ZONE_SCALE], 3 * ZONE_SCALE, sand) // across the first patch
  const kinds = faceZones(mesh, zones)
  const start = faceAt(mesh, 7, 12)
  const beyond = faceAt(mesh, 14, 10)
  expect(bucket(mesh, kinds, start, false)).toContain(beyond)
  expect(bucket(mesh, kinds, start, true)).not.toContain(beyond)
  expect(bucket(mesh, kinds, start, true).every((n) => kinds[n] === 0)).toBe(true)
})

test('a place outside the triangles has no face', () => {
  expect(faceAt(mesh, 2, 1.5)).toBe(-1)
})
