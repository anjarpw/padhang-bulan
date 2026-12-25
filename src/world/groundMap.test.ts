// @vitest-environment node
import type { Image } from './gif'
import { GROUND_COLORS, dots, groundFrom, scattered } from './groundMap'

/** An image from rows of RGB colours. */
const image = (rows: number[][][]): Image => ({ width: rows[0].length, height: rows.length, rgb: Uint8Array.from(rows.flat(2)) })
const grey = (level: number) => [level + 64, level + 64, level + 64]
const { grass, sand, water } = GROUND_COLORS
const WHITE = [255, 255, 255]
const BLACK = [0, 0, 0]
/** 2 x 1 tiles, so 4 x 2 pixels of half a unit each. */
const land = { x: 10, z: 20, w: 2, d: 1 }

/** Heights sit on the corners of the pixels of the zoning, so there is one more each way. */
const row = [grey(14), grey(16), grey(20), grey(-10), grey(-10)]
const elevation = image([row, row, row])
const zoning = image([[grass, [200, 190, 150], water, water], [grass, sand, water, water]])
const ground = groundFrom(land, { elevation, zoning })

test('each elevation pixel is the height of one grid corner, with straight slopes between, and may be below zero', () => {
  expect([10, 10.5, 11, 11.5, 12].map((x) => ground.levelAt(x, 20))).toEqual([14, 16, 20, -10, -10])
  expect(ground.levelAt(10.25, 20.25)).toBe(15)
  expect(ground.levelAt(11.75, 21)).toBe(-10)
})

test('outside the land, the edge pixel is used', () => {
  expect(ground.levelAt(0, 0)).toBe(14)
  expect(ground.levelAt(99, 99)).toBe(-10)
})

test('each half unit has its own ground type, and an off colour snaps to the nearest', () => {
  expect([10.25, 10.75, 11.25].map((x) => ground.typeAt(x, 20.25))).toEqual(['grass', 'sand', 'water'])
})

test('water level is only there when its image is', () => {
  expect(ground.waterLevelAt(11.25, 20.25)).toBeNull()
  const flat = [grey(3), grey(3), grey(3), grey(3), grey(3)]
  const level = image([flat, flat, flat])
  expect(groundFrom(land, { elevation, zoning, waterLevel: level }).waterLevelAt(11.25, 20.25)).toBe(3)
})

test('an image of the wrong size is rejected by name', () => {
  expect(() => groundFrom({ ...land, w: 3 }, { elevation, zoning })).toThrow(/elevation is 5 x 3, expected 7 x 3/)
})

test('determined-many puts one object on each white pixel', () => {
  const area = image([[BLACK, WHITE, BLACK, BLACK], [BLACK, BLACK, BLACK, WHITE]])
  expect(dots(land, area)).toEqual([{ x: 10.75, z: 20.25 }, { x: 11.75, z: 20.75 }])
})

test('random-many stays in the white area, follows the probability, and never changes', () => {
  const area = image([[WHITE, WHITE, BLACK, BLACK], [WHITE, WHITE, BLACK, BLACK]])
  expect(scattered(land, area, 0, 2, 5)).toEqual([])
  const all = scattered(land, area, 1, 2, 5)
  expect(all.map(({ x, z }) => [x, z])).toEqual([[10.25, 20.25], [10.75, 20.25], [10.25, 20.75], [10.75, 20.75]])
  expect(all.every((p) => p.source === 0 || p.source === 1)).toBe(true)
  expect(scattered(land, area, 0.5, 2, 5)).toEqual(scattered(land, area, 0.5, 2, 5))
})

test('the distance to water is positive in it, negative outside, and in units', () => {
  expect(ground.waterDistanceAt(10.75, 20.25)).toBeCloseTo(-0.25)
  expect(ground.waterDistanceAt(11.25, 20.25)).toBeCloseTo(0.25)
  expect(ground.waterDistanceAt(10.25, 20.25)).toBeCloseTo(-0.75)
  expect(ground.sandAt(10.75, 20.75)).toBe(1)
  expect(ground.hasWater).toBe(true)
})
