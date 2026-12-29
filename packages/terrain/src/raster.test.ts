import { pixelsOf } from './raster'
import { box, contains, subtract, type Region } from './shapes'

const frame = { w: 4, d: 3, margin: 1 } // 6 x 5 tiles of land, so 12 x 10 cells
const triangle: Region = [[[0.2, 0.1], [5.9, 0.4], [2.6, 4.8]]]
const holed = subtract(box({ x: 1, z: 1, w: 4, d: 3 }), box({ x: 2, z: 2, w: 1.6, d: 1 }))

/** The same question asked one cell at a time, which is what the answer should be. */
const cells = (value: (x: number, z: number) => number) => Array.from({ length: 120 }, (_, i) => value(((i % 12) + 0.5) / 2, (Math.floor(i / 12) + 0.5) / 2))

test('a cell can be walked on when its middle is on explorable ground, holes and all', () => {
  for (const explorable of [triangle, holed]) {
    const { mask } = pixelsOf({ frame, zones: new Map(), explorable })
    expect([mask.width, mask.height]).toEqual([12, 10])
    expect([...mask.pixels]).toEqual(cells((x, z) => Number(contains(explorable, x, z))))
  }
})

test('a cell has the kind of ground under its middle, and 0 where nothing is painted', () => {
  const zones = new Map([[2, holed], [7, box({ x: 2, z: 2, w: 1.6, d: 1 })]])
  const made = pixelsOf({ frame, zones, explorable: [] }).zones
  expect([...made.pixels]).toEqual(cells((x, z) => (contains(holed, x, z) ? 2 : contains(zones.get(7)!, x, z) ? 7 : 0)))
})

test('outlines that run past the land are cut off at its edge', () => {
  const { mask } = pixelsOf({ frame, zones: new Map(), explorable: box({ x: -3, z: -3, w: 20, d: 20 }) })
  expect(mask.pixels.every((v) => v === 1)).toBe(true)
})
