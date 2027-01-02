import { makeBevels, raiseFrom, remadeBevels } from './bevel'
import { heightsFromContours } from './contours'
import { polygonFromSvg } from './loadSvg'
import { polygonFrom } from './polygonGround'
import { areaOf, box, subtract } from './shapes'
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
const OWN = [{ name: 'forest', color: [31, 80, 40] as [number, number, number] }]
const landOf = ({ frame: { w, d } }: VectorMap) => ({ x: 0, z: 0, w, d })
const groundOf = (map: VectorMap) => polygonFrom(landOf(map), polygonFromSvg(writeSvg(map, OWN)))
const units = (map: VectorMap) => {
  const ground = groundOf(map)
  return (x: number, z = 9.3) => ground.levelAt(x, z) / 2 - 5
}

const between = (value: number, low: number, high: number) => {
  expect(value).toBeGreaterThanOrEqual(low)
  expect(value).toBeLessThanOrEqual(high)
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
  for (const x of [8.5, 3]) between(at(x), 0.55, 4)
})

test('next to a plot, the rock climbs from the height of the plot', () => {
  const map = plain()
  map.zones = new Map([[kind('rock'), box({ x: 0, z: 0, w: 14, d: 20 })], [kind('grass'), box({ x: 14, z: 0, w: 16, d: 20 })]])
  map.explorable = box({ x: 14, z: 0, w: 16, d: 20 })
  const at = units(beveled(map))
  expect(at(15)).toBeCloseTo(0.6, 2)
  expect(at(13.99)).toBeCloseTo(0.61, 1)
  between(at(13.5), 0.6, 1.15)
  between(at(12), 0.6, 2)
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
  for (const { points } of banks) for (const [x] of points) expect(x < 10.1 || (x > 13.9 && x < 15.1)).toBe(true)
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

/** Rock to the north and forest to the south, both far from the street and the plot along the east side. */
const wide = (): VectorMap => ({
  frame: { w: 80, d: 80, margin: 0 },
  zones: new Map([
    [kind('rock'), box({ x: 0, z: 0, w: 70, d: 40 })], [KINDS.length, box({ x: 0, z: 40, w: 70, d: 40 })],
    [kind('gravel'), box({ x: 70, z: 0, w: 4, d: 80 })], [kind('grass'), box({ x: 74, z: 0, w: 6, d: 80 })],
  ]),
  explorable: box({ x: 70, z: 0, w: 10, d: 80 }),
  contours: { base: 5, lines: [] },
})
let ground: ReturnType<typeof units> | undefined
const up = (x: number, z: number) => (ground ??= units(beveled(wide())))(x, z)
/** The heights well away from the street, between two rows. */
const interior = (north: number, south: number) => {
  const found: number[] = []
  for (let x = 1; x <= 45; x++) for (let z = north; z <= south; z += 2) found.push(up(x, z))
  return found
}

test('forest away from the paths has hills, and rock higher crags', () => {
  const [forest, rock] = [interior(44, 78), interior(2, 36)]
  expect(Math.max(...forest)).toBeGreaterThan(3)
  expect(Math.max(...forest)).toBeLessThanOrEqual(4.01)
  expect(Math.max(...rock)).toBeGreaterThan(4)
  expect(Math.max(...rock)).toBeLessThanOrEqual(5.51)
  for (const heights of [forest, rock]) expect(Math.min(...heights)).toBeLessThan(2)
})

test('hills grow taller only further from the paths', () => {
  for (let z = 1; z < 80; z += 2) {
    for (let d = 1.5; d < 9; d += 0.5) expect(up(70 - d, z)).toBeLessThanOrEqual(1.5 + (d - 1.5) * 0.5 + 0.15)
  }
})

test('the same map gives the same hills', () => {
  expect(makeBevels(wide())).toEqual(makeBevels(wide()))
})

test('each wild line lies inside the one under it', () => {
  const wild = makeBevels(wide()).filter((b) => b.name === 'wild')
  for (let i = 1; i < wild.length; i++) expect(areaOf(subtract(wild[i].region, wild[i - 1].region))).toBeLessThan(0.5)
})

test('rock and forest meet without a cliff, and hills run to the edge of the land', () => {
  for (let x = 1; x < 50; x++) {
    for (let z = 36; z < 44; z += 0.25) expect(Math.abs(up(x, z + 0.25) - up(x, z))).toBeLessThan(0.6)
  }
  for (let z = 2; z < 78; z += 4) expect(Math.abs(up(0.05, z) - up(1, z))).toBeLessThan(1.3)
})

test('a narrow strip of rock has only its rim, and a map without rock or forest none', () => {
  const wild = (rock: number) => {
    const map = plain()
    if (rock) map.zones.set(kind('rock'), box({ x: 10 - rock, z: 0, w: rock, d: 20 }))
    else map.zones.delete(kind('rock'))
    map.zones.set(kind('grass'), [...box({ x: 0, z: 0, w: 10 - rock, d: 20 }), ...box({ x: 14, z: 0, w: 16, d: 20 })])
    return makeBevels(map).filter((b) => b.name === 'wild')
  }
  expect(wild(2).length).toBeGreaterThan(0)
  expect(Math.max(...wild(2).map((b) => b.height))).toBeLessThanOrEqual(1.5)
  expect(wild(0)).toEqual([])
})

test('bevels of different names may overlap, and what they raise adds up', () => {
  const frame = { w: 30, d: 20, margin: 0 }
  const plot = { name: 'garden', height: 1, strict: false, region: box({ x: 5, z: 0, w: 20, d: 20 }) }
  const flat = { name: 'pond', height: 0, strict: false, region: box({ x: 10, z: 5, w: 10, d: 10 }) }
  const bed = { name: 'pond', height: -0.5, strict: false, region: box({ x: 12, z: 7, w: 6, d: 6 }) }
  const at = (x: number, z: number) => raiseFrom([plot, flat, bed], frame).at([x, z], [x, z])
  expect(at(7, 10)).toBeCloseTo(1) // on the garden alone
  expect(at(11, 10)).toBeCloseTo(0.75) // half way down into the pond
  expect(at(15, 10)).toBeCloseTo(0.5) // its bed, half a unit under the garden
  expect(at(2, 10)).toBeCloseTo(0)
  // in whichever order they are listed
  expect(raiseFrom([flat, bed, plot], frame).at([15, 10], [15, 10])).toBeCloseTo(0.5)
})

test('shapes that share a name may stand apart, each raised by its own lines', () => {
  const frame = { w: 30, d: 20, margin: 0 }
  const line = (height: number, x: number, w: number) => ({ name: 'house', height, strict: false, region: box({ x, z: (20 - w) / 2, w, d: w }) })
  const house = (x: number, height: number) => [line(0, x, 8), line(height, x + 2, 4)]
  const { at } = raiseFrom([...house(2, 0.5), ...house(20, 1)], frame)
  expect(at([6, 10], [6, 10])).toBeCloseTo(0.5)
  expect(at([24, 10], [24, 10])).toBeCloseTo(1)
  expect(at([3, 10], [3, 10])).toBeCloseTo(0.25) // half way up the first one's slope
})

test('inside one line, each shape of the same name is climbed to at its own height', () => {
  const frame = { w: 40, d: 20, margin: 0 }
  const line = (height: number, x: number, z: number, w: number, d: number) => ({ name: 'land', height, strict: false, region: box({ x, z, w, d }) })
  const { at } = raiseFrom([line(0, 1, 1, 38, 18), line(1, 5, 5, 5, 10), line(0.5, 30, 5, 5, 10)], frame)
  expect(at([32, 10], [32, 10])).toBeCloseTo(0.5)
  expect(at([7, 10], [7, 10])).toBeCloseTo(1)
  // a tile from one, 19 from the other, and 9 from the outline
  expect(at([29, 10], [29, 10])).toBeCloseTo((0.5 + 1 / 19) / (1 + 1 / 19 + 1 / 9))
  expect(at([11, 10], [11, 10])).toBeCloseTo((1 + 0.5 / 19) / (1 + 1 / 19 + 1 / 9))
})

test('bevels drawn by hand are kept when the others are made again', () => {
  const river = { name: 'river', height: -0.5, strict: false, region: box({ x: 20, z: 0, w: 20, d: 20 }) }
  const map = { ...plain(), explorable: plain().explorable }
  const own = remadeBevels([river], map)
  expect(own.map((b) => b.name)).toEqual(['river'])
  expect(areaOf(own[0].region)).toBeCloseTo(200) // cut to the land, which ends at 30
  const both = remadeBevels([river, { name: 'yard', height: 9, strict: false, region: box({ x: 0, z: 0, w: 1, d: 1 }) }], map)
  expect([...new Set(both.map((b) => b.name))]).toEqual(['river', 'yard'])
  expect(Math.max(...both.map((b) => b.height))).toBeCloseTo(0.6) // the yard is made from the paint again
})

test('ground that a bevel is cut out of stays as it is, right up to an upright edge', () => {
  const line = (height: number, x: number) => ({ name: 'valley', height, strict: false, region: box({ x, z: 0, w: 20 - x, d: 20 }) })
  const plot = { name: 'valley', height: 0, strict: false, cut: true, region: box({ x: 10, z: 5, w: 5, d: 5 }) }
  const { at } = raiseFrom([line(0, 2), line(-2, 8), plot], { w: 20, d: 20, margin: 0 })
  const on = (x: number, z: number) => at([x, z], [x, z])
  expect(on(10.01, 7)).toBe(0) // inside the plot
  expect(on(9.99, 7)).toBe(-2) // the ground beside it goes on down
})

test('the edge of ground with a bank slopes from what lies outside it, over its run', () => {
  const pad = { name: 'pad', height: 3, strict: false, region: box({ x: 5, z: 5, w: 10, d: 10 }) }
  const bank = { name: 'edge', height: 0, strict: false, cut: true, bank: 2, region: pad.region }
  const { at } = raiseFrom([pad, bank], { w: 20, d: 20, margin: 0 })
  const on = (x: number, z: number) => at([x, z], [x, z])
  expect(on(4.9, 10)).toBe(0) // outside
  expect(on(5.01, 10)).toBeCloseTo(0, 1)
  expect(on(6, 10)).toBeCloseTo(1.5)
  expect(on(7, 10)).toBeCloseTo(3)
  expect(on(10, 10)).toBe(3)
  // a corner of a triangle that lies on the edge takes its side from inside the triangle
  expect(at([5, 10], [5.3, 10])).toBeCloseTo(0)
  expect(at([5, 10], [4.7, 10])).toBe(0)
})
