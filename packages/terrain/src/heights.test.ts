import { decodeGif, type Image } from './gif'
import { flatHeights, heightAt, brushCover, heightsFromImage, heightsToGif, nodeHeights, reshape, selectionCover, steepnessAt, type Change, type Heights } from './heights'

/** 20 x 10 tiles, flat. */
const flat = () => flatHeights({ width: 40, height: 20 })
type Brush = { peak?: number; hard?: boolean; only?: Float32Array }
/** One stroke of a brush 8 tiles wide through these places. */
function stroke(heights: Heights, change: Change, places: [number, number][], { peak = 1, hard = false, only }: Brush = {}) {
  const before = heights.units.slice()
  const cover = new Float32Array(before.length)
  places.forEach((to, i) => {
    brushCover(heights, cover, places[Math.max(0, i - 1)], to, 8, peak, hard, only)
    reshape(heights, before, cover, change)
  })
}
const drag = (heights: Heights, by: number, ...places: [number, number][]) => stroke(heights, { raise: by }, places)
/** Rising 1 unit a tile eastwards. */
const ramp = () => {
  const heights = flat()
  heights.units.forEach((_, i) => (heights.units[i] = (i % heights.width) / 2))
  return heights
}
const image = (width: number, height: number, grey: (x: number) => number): Image => ({
  width,
  height,
  rgb: new Uint8Array(Array.from({ length: width * height }, (_, i) => Array(3).fill(grey(i % width))).flat()),
})

test('heights are kept at the corners of the cells, 2 to a tile', () => {
  const heights = flat()
  expect([heights.width, heights.height]).toEqual([41, 21])
  expect(heightAt(heights, 7.3, 4.1)).toBe(0)
})

test('the soft brush raises its middle by the whole amount, and less towards its edge', () => {
  const heights = flat()
  drag(heights, 2, [8, 5])
  expect(heightAt(heights, 8, 5)).toBeCloseTo(2)
  expect(heightAt(heights, 10, 5)).toBeGreaterThan(0.5)
  expect(heightAt(heights, 10, 5)).toBeLessThan(1.6)
  expect(heightAt(heights, 11.5, 5)).toBeGreaterThan(0)
  expect(heightAt(heights, 11.5, 5)).toBeLessThan(0.3)
  expect(heightAt(heights, 12.5, 5)).toBe(0)
})

test('one stroke goes up evenly however long it lingers, and another goes higher', () => {
  const heights = flat()
  drag(heights, 1, [4, 5], [12, 5], [4, 5], [12, 5])
  for (const x of [4, 6, 9, 12]) expect(heightAt(heights, x, 5)).toBeCloseTo(1)
  drag(heights, 1, [8, 5])
  expect(heightAt(heights, 8, 5)).toBeCloseTo(2)
  drag(heights, -3, [8, 5])
  expect(heightAt(heights, 8, 5)).toBeCloseTo(-1)
})

test('it starts from an elevation image, and is saved in the same form', () => {
  const heights = heightsFromImage(image(5, 3, (x) => 64 + x * 5))
  expect(heightAt(heights, 0, 0)).toBeCloseTo(0)
  expect(heightAt(heights, 1.5, 0.5)).toBeCloseTo(1.5)
  const again = heightsFromImage(decodeGif(heightsToGif(heights)))
  expect([...again.units]).toEqual([...heights.units])
  drag(heights, 100, [1, 0.5]) // as high as the image can hold
  expect(Math.max(...heights.units)).toBeCloseTo(19.1)
})

test('steepness is rise over run', () => {
  // 5 greys a pixel is 1 unit a tile, going east of x = 4
  const heights = heightsFromImage(image(21, 5, (x) => 64 + Math.max(0, x - 8) * 5))
  expect(steepnessAt(heights, 1, 1)).toBeCloseTo(0)
  expect(steepnessAt(heights, 7, 1)).toBeCloseTo(1)
  expect(steepnessAt(heights, 10, 1)).toBeCloseTo(1) // against the edge of the area
})

test("the steps of the heights don't make gentle ground look steep", () => {
  // rising 4% eastwards, which the image can only show as a step of 0.1 units every 2.5 tiles
  const heights = heightsFromImage(image(41, 9, (x) => 64 + Math.floor(x / 5)))
  for (let x = 0; x <= 20; x += 0.25) expect(steepnessAt(heights, x, 2)).toBeLessThan(0.1)
})

test('every node of the triangles gets the height under it', () => {
  const heights = heightsFromImage(image(5, 3, (x) => 64 + x * 5))
  const mesh = { vertices: [[0, 0], [2, 1], [0.5, 0.5]] as [number, number][], triangles: [], walkable: [], zones: [] }
  expect(nodeHeights(mesh, heights).map((h) => Math.round(h * 10) / 10)).toEqual([0, 2, 0.5])
})

test('strict flattening puts all under the brush at the height asked for, and nothing else', () => {
  const heights = ramp()
  stroke(heights, { flatten: 3 }, [[8, 5]], { hard: true })
  for (const x of [5, 8, 11]) expect(heightAt(heights, x, 5)).toBeCloseTo(3)
  expect(heightAt(heights, 13, 5)).toBeCloseTo(13)
})

test('gradual flattening moves part of the way, less towards the edge of the brush', () => {
  const heights = ramp()
  stroke(heights, { flatten: 0 }, [[8, 5]], { peak: 0.5 })
  expect(heightAt(heights, 8, 5)).toBeCloseTo(4)
  expect(heightAt(heights, 10, 5)).toBeGreaterThan(6)
  expect(heightAt(heights, 10, 5)).toBeLessThan(9)
  expect(heightAt(heights, 13, 5)).toBeCloseTo(13)
})

test('smoothing takes the edge off a step and leaves even ground alone', () => {
  const heights = flat()
  heights.units.forEach((_, i) => (heights.units[i] = i % heights.width < 16 ? 0 : 4)) // a cliff at x = 8
  stroke(heights, { smooth: true }, [[8, 5]])
  expect(heightAt(heights, 7.5, 5)).toBeGreaterThan(0.5)
  expect(heightAt(heights, 8, 5)).toBeLessThan(3.5)
  expect(heightAt(heights, 5, 5)).toBeCloseTo(0)
  expect(heightAt(heights, 11, 5)).toBeCloseTo(4)
})

/** A face of sand in the west and one of rock in the east. */
const two = {
  vertices: [[2, 2], [2, 6], [6, 6], [12, 2], [12, 6], [16, 6]] as [number, number][],
  triangles: [[0, 1, 2], [3, 4, 5]] as [number, number, number][],
  walkable: [true, false],
  zones: [2, 4],
}

test('a selection of kinds of ground covers their triangles and nodes, and no others', () => {
  const heights = flat()
  const only = selectionCover(heights, two, new Set([2]), 0)
  stroke(heights, { raise: 2 }, [[8, 4], [3, 4], [15, 4]], { only })
  expect(heightAt(heights, 3, 5)).toBeGreaterThan(0)
  expect(heightAt(heights, 14, 5)).toBe(0)
  const whole = flat()
  reshape(whole, whole.units.slice(), only, { raise: 2 })
  for (const h of nodeHeights(two, whole).slice(0, 3)) expect(h).toBeCloseTo(2)
  expect(heightAt(whole, 3, 5)).toBeCloseTo(2)
  expect(nodeHeights(two, whole).slice(3)).toEqual([0, 0, 0])
})

test('a selection can fade out around its edge', () => {
  const only = selectionCover(flat(), two, new Set([4]), 3)
  const at = (x: number, z: number) => only[z * 2 * 41 + x * 2]
  expect(at(13, 5)).toBe(1)
  expect(at(10, 4)).toBeGreaterThan(0.1)
  expect(at(10, 4)).toBeLessThan(0.9)
  expect(at(10, 4)).toBeGreaterThan(at(9, 4))
  expect(at(5, 4)).toBe(0)
})
