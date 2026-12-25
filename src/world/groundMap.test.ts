// @vitest-environment node
import type { Image } from './gif'
import { GROUND_COLORS, dots, groundFrom, scattered } from './groundMap'

/** An image from rows of RGB colours. */
const image = (rows: number[][][]): Image => ({ width: rows[0].length, height: rows.length, rgb: Uint8Array.from(rows.flat(2)) })
/** A grey is 0.1 units of height, so a level of 0.5 units is five greys. */
const shade = (value: number) => [value, value, value]
const grey = (level: number) => shade(64 + level * 5)
const { grass, sand, water } = GROUND_COLORS
const WHITE = [255, 255, 255]
const BLACK = [0, 0, 0]
/** 2 x 1 tiles: zoning has 4 x 2 cells of half a unit, elevation has their 5 x 3 corners. */
const land = { x: 10, z: 20, w: 2, d: 1 }

const heights = (rows: number[][]) => image(rows.map((row) => row.map(grey)))
const elevation = heights([[14, 16, -10, -10, -10], [14, 20, -10, -10, -10], [14, 14, -10, -10, -10]])
const zoning = image([[grass, [200, 190, 150], water, water], [grass, sand, water, water]])
const ground = groundFrom(land, { elevation, zoning })

test('a pixel is the height of a corner, and may be below zero', () => {
  expect(ground.levelAt(10, 20)).toBe(14)
  expect(ground.levelAt(10.5, 20)).toBe(16)
  expect(ground.levelAt(10.5, 20.5)).toBe(20)
  expect(ground.levelAt(12, 21)).toBe(-10)
})

test('the middle of a cell is the average of its four corners', () => {
  expect(ground.levelAt(10.25, 20.25)).toBe((14 + 16 + 20 + 14) / 4)
})

test('a cell is four flat triangles around its middle', () => {
  // corners 14, 16, 20, 14 and middle 16; one point inside each triangle: north, east, south, west
  expect(ground.levelAt(10.25, 20.125)).toBe(15.5)
  expect(ground.levelAt(10.375, 20.25)).toBe(17)
  expect(ground.levelAt(10.25, 20.375)).toBe(16.5)
  expect(ground.levelAt(10.125, 20.25)).toBe(15)
  expect(ground.levelAt(10.375, 20.125)).toBe(16) // blending the four corners would give 16.25
})

test('one grey is 0.1 units, a fifth of a level, and an area may set the height its greys start from', () => {
  const fine = heights([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])
  fine.rgb.set(shade(65), 0)
  expect(groundFrom(land, { elevation: fine, zoning }).levelAt(10, 20)).toBe(0.2)
  expect(groundFrom(land, { elevation: fine, zoning, base: 12 }).levelAt(10, 20)).toBe(24.2)
  expect(groundFrom(land, { elevation, zoning, waterLevel: elevation, base: 12 }).waterLevelAt(10, 20)).toBe(14 + 24)
})

test('outside the land, the edge corner is used', () => {
  expect(ground.levelAt(0, 0)).toBe(14)
  expect(ground.levelAt(99, 99)).toBe(-10)
})

test('each half unit has its own ground type, and an off colour snaps to the nearest', () => {
  expect([10.25, 10.75, 11.25].map((x) => ground.typeAt(x, 20.25))).toEqual(['grass', 'sand', 'water'])
})

test('water level is only there when its image is', () => {
  expect(ground.waterLevelAt(11.25, 20.25)).toBeNull()
  const level = heights(Array.from({ length: 3 }, () => [3, 3, 3, 3, 3]))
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
