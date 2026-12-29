import { makeBevels, raiseFrom } from './bevel'
import { heightsFromContours } from './contours'
import { polygonFromSvg } from './loadSvg'
import { polygonFrom } from './polygonGround'
import { box } from './shapes'
import { readSvg, writeSvg, type VectorMap } from './svgMap'
import { KINDS } from './zones'

const kind = (name: (typeof KINDS)[number]) => KINDS.indexOf(name)
const frame = { w: 30, d: 20, margin: 0 }
/** From west to east: rock to look at (0 to 10), a street (10 to 14) and a grass plot (14 to 30). */
const plain = (): VectorMap => ({
  frame,
  zones: new Map([[kind('rock'), box({ x: 0, z: 0, w: 10, d: 20 })], [kind('gravel'), box({ x: 10, z: 0, w: 4, d: 20 })], [kind('grass'), box({ x: 14, z: 0, w: 16, d: 20 })]]),
  explorable: box({ x: 10, z: 0, w: 20, d: 20 }),
  contours: { base: 5, lines: [] },
})
const beveled = (map = plain()): VectorMap => ({ ...map, contours: { ...map.contours, bevels: makeBevels(map) } })
const land = { x: 0, z: 0, w: 30, d: 20 }
const groundOf = (map: VectorMap) => polygonFrom(land, polygonFromSvg(writeSvg(map)))
const units = (map: VectorMap) => {
  const ground = groundOf(map)
  return (x: number, z = 9.3) => ground.levelAt(x, z) / 2 - 5
}

test('a plot steps up 0.1 from the street, and then climbs half a unit, 1 up for 2 along', () => {
  const at = units(beveled())
  expect(at(12)).toBeCloseTo(0)
  expect(at(13.99)).toBeCloseTo(0)
  expect(at(14.01)).toBeCloseTo(0.105, 2)
  expect(at(14.5)).toBeCloseTo(0.35, 2)
  expect(at(15)).toBeCloseTo(0.6, 2)
  expect(at(22)).toBeCloseTo(0.6, 2)
  expect(at(29.9)).toBeCloseTo(0.6, 2) // the edge of the land is not the edge of a plot
})

test('forest and rock that are only to look at climb a unit and a half, as far up as along', () => {
  const at = units(beveled())
  expect(at(9.5)).toBeCloseTo(0.5, 2)
  expect(at(8.5)).toBeCloseTo(1.5, 2)
  expect(at(3)).toBeCloseTo(1.5, 2)
})

test('next to a plot, the rock climbs from the height of the plot', () => {
  const map = plain()
  map.zones = new Map([[kind('rock'), box({ x: 0, z: 0, w: 14, d: 20 })], [kind('grass'), box({ x: 14, z: 0, w: 16, d: 20 })]])
  map.explorable = box({ x: 14, z: 0, w: 16, d: 20 })
  const at = units(beveled(map))
  expect(at(15)).toBeCloseTo(0.6, 2)
  expect(at(13.99)).toBeCloseTo(0.61, 1)
  expect(at(13.5)).toBeCloseTo(1.1, 1)
  expect(at(12)).toBeCloseTo(1.5, 2)
})

test('the bevel stands on the ground under it, and the game can tell the two apart', () => {
  const ground = groundOf(beveled())
  expect(ground.kerbAt(22, 9)).toBeCloseTo(1.2) // in levels
  expect(ground.kerbAt(12, 9)).toBeCloseTo(0)
  expect(ground.levelAt(22, 9) - ground.kerbAt(22, 9)).toBeCloseTo(10)
})

test('a strict edge has an upright side, and its slopes are banks', () => {
  const { faces } = groundOf(beveled())
  const walls = faces.filter((f) => f.wall)
  expect(walls.length).toBeGreaterThan(0)
  for (const { points, levels } of walls) {
    for (const [x] of points) expect(x).toBeCloseTo(14)
    expect(Math.max(...levels!) - Math.min(...levels!)).toBeCloseTo(0.2) // 0.1 unit
  }
  const banks = faces.filter((f) => f.bank && !f.wall)
  for (const { points } of banks) for (const [x] of points) expect((x > 8.4 && x < 10.1) || (x > 13.9 && x < 15.1)).toBe(true)
  expect(banks.length).toBeGreaterThan(0)
})

test('bevels are kept in the map file, and its numbers are what counts', () => {
  const text = writeSvg(beveled())
  expect(text).toContain('data-elevation-strict="true"')
  expect(writeSvg(readSvg(text).map)).toBe(text)
  const higher = readSvg(text.replaceAll('data-height="0.6"', 'data-height="0.8"')).map
  expect(raiseFrom(higher.contours.bevels!, higher.frame).at([22, 9], [22, 9])).toBeCloseTo(0.8)
})

test('a strict contour line is a step between flat ground, not a slope', () => {
  const map = plain()
  map.zones = new Map()
  const line = (x: number, height: number) => ({ height, points: [[x, 0], [x, 20]] as [number, number][], closed: false, strict: true })
  map.contours.lines = [line(10, 5.1), line(11, 5.3), line(12, 5.5)]
  const grid = heightsFromContours(map.contours, 61, 41)
  expect([...new Set(Array.from(grid.units, (u) => Math.round(u * 1000) / 1000))].sort()).toEqual([5, 5.2, 5.4, 5.6])
  const at = units(readSvg(writeSvg(map)).map)
  for (const [x, up] of [[5, 0], [9.98, 0], [10.02, 0.2], [10.98, 0.2], [11.02, 0.4], [11.98, 0.4], [12.02, 0.6], [25, 0.6]]) expect(at(x)).toBeCloseTo(up, 2)
  expect(groundOf(map).faces.filter((f) => f.wall).length).toBeGreaterThan(5)
})
