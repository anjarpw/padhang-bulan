import { decodeGif, type Image } from './gif'
import { flatHeights, heightAt, heightsFromImage, heightsToGif, nodeHeights, softStroke, steepnessAt, type Heights } from './heights'

/** 20 x 10 tiles, flat. */
const flat = () => flatHeights({ width: 40, height: 20 })
const drag = (heights: Heights, amount: number, ...places: [number, number][]) => {
  const before = heights.units.slice()
  const cover = new Float32Array(before.length)
  places.forEach((to, i) => softStroke(heights, before, cover, places[Math.max(0, i - 1)], to, 8, amount))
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
