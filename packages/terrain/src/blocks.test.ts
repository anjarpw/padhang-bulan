import { blockKinds, makeBlocks, type Block } from './blocks'
import { flatHeights, type Heights } from './heights'
import { blankMask, type Mask } from './pathMask'
import { KINDS } from './zones'

const [GRASS, SAND, GRAVEL] = [KINDS.indexOf('grass'), KINDS.indexOf('sand'), KINDS.indexOf('gravel')]
const KERB = blockKinds().indexOf('kerb')
const options = { smooth: 1, separator: 0.5 }

/** 25 x 20 tiles, at 2 pixels a tile. */
const painted = (kind: (x: number, y: number) => number): Mask => {
  const zones = blankMask(50, 40)
  zones.pixels.forEach((_, i) => (zones.pixels[i] = kind(i % 50, Math.floor(i / 50))))
  return zones
}
/** Road in the west, grass in the north east, sand in the south east. */
const three = () => painted((x, y) => (x < 24 ? GRAVEL : y < 20 ? GRASS : SAND))
const lumpy = (): Heights => {
  const heights = flatHeights(blankMask(50, 40))
  heights.units.forEach((_, i) => (heights.units[i] = Math.round(20 * Math.sin((i % 51) / 6) * Math.cos(Math.floor(i / 51) / 5)) / 10))
  return heights
}
const make = (zones = three(), heights = flatHeights(zones), mask = blankMask(50, 40)) => makeBlocks(mask, zones, heights, options)

type Vertex = [number, number, number]
const at = (block: Block, v: number): Vertex => [block.positions[v * 3], block.positions[v * 3 + 1], block.positions[v * 3 + 2]]
const polygons = (blocks: Block[]) =>
  blocks.flatMap((block) => block.polygons.map((polygon, n) => ({ block, polygon, kind: block.kinds[n], points: polygon.map((v) => at(block, v)) })))
/** Seen from above; more than nothing when the polygon faces up. */
const area = (points: Vertex[]) => points.reduce((sum, [x, , z], i) => sum + points[(i + 1) % points.length][0] * z - x * points[(i + 1) % points.length][2], 0) / 2
const place = ([x, , z]: Vertex) => `${x},${z}`
const edges = (points: Vertex[]) => points.map((p, i) => [place(p), place(points[(i + 1) % points.length])].sort().join(' '))

test('the map is cut into blocks of 10 by 10 tiles that cover it once', () => {
  const { index, blocks } = make()
  expect(index).toMatchObject({ size: 10, tiles: [25, 20], columns: 3, rows: 2 })
  expect(blocks.map((b) => [b.x, b.z])).toEqual([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]])
  for (const block of blocks) {
    for (let v = 0; v < block.colors.length; v++) {
      const [x, , z] = at(block, v)
      expect(x).toBeGreaterThanOrEqual(block.x * 10)
      expect(x).toBeLessThanOrEqual(Math.min(25, block.x * 10 + 10))
      expect(z).toBeGreaterThanOrEqual(block.z * 10)
      expect(z).toBeLessThanOrEqual(block.z * 10 + 10)
    }
  }
  const all = polygons(blocks)
  for (const { points } of all) expect(area(points)).toBeGreaterThan(0)
  expect(all.reduce((sum, p) => sum + area(p.points), 0)).toBeCloseTo(25 * 20, 0)
})

test('a kerb lies between the road and any other ground', () => {
  const all = polygons(make().blocks)
  const sides = (kind: number) => new Set(all.filter((p) => p.kind === kind).flatMap((p) => edges(p.points)))
  const road = sides(GRAVEL)
  for (const other of [GRASS, SAND]) expect([...sides(other)].filter((e) => road.has(e))).toEqual([])
  const kerb = all.filter((p) => p.kind === KERB).reduce((sum, p) => sum + area(p.points), 0)
  expect(kerb / 20).toBeGreaterThan(0.35) // wide, over the 20 tiles it runs
  expect(kerb / 20).toBeLessThan(0.65)
})

test('there is no kerb where there is no road', () => {
  expect(polygons(make(painted((x) => (x < 24 ? GRASS : SAND))).blocks).map((p) => p.kind)).not.toContain(KERB)
})

test('polygons meet edge to edge, across blocks too, with no gaps', () => {
  const seen = new Map<string, number>()
  for (const { points } of polygons(make(three(), lumpy()).blocks)) for (const edge of edges(points)) seen.set(edge, (seen.get(edge) ?? 0) + 1)
  for (const [edge, count] of seen) {
    const [[ax, az], [bx, bz]] = edge.split(' ').map((p) => p.split(',').map(Number))
    const border = (ax === bx && (ax === 0 || ax === 25)) || (az === bz && (az === 0 || az === 20))
    expect([edge, count]).toEqual([edge, border ? 1 : 2])
  }
})

test('where blocks meet, both sides have the same height and shading', () => {
  const found = new Map<string, string>()
  for (const block of make(three(), lumpy()).blocks) {
    for (let v = 0; v < block.colors.length; v++) {
      const key = `${place(at(block, v))} ${block.colors[v]}`
      const value = `${at(block, v)[1]} ${block.normals.slice(v * 3, v * 3 + 3)}`
      expect(found.get(key) ?? value).toBe(value)
      found.set(key, value)
    }
  }
})

test('the edges of the road come out smooth', () => {
  const toothed = painted((x, y) => (x < (Math.floor(y / 2) % 2 ? 27 : 21) ? GRAVEL : GRASS))
  const xs = polygons(make(toothed).blocks)
    .filter((p) => p.kind === KERB)
    .flatMap((p) => p.points)
    .filter(([, , z]) => z > 4 && z < 16) // at the border the outline runs on with the last tooth
    .map(([x]) => x)
  expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(1) // the teeth were 3 tiles deep
})

test('steps in the height image are evened out, and the shading is by unit normals facing up', () => {
  const steps = flatHeights(blankMask(50, 40))
  steps.units.forEach((_, i) => (steps.units[i] = (i % 2) / 10))
  const [block] = make(three(), steps).blocks
  const ys = block.positions.filter((_, i) => i % 3 === 1)
  expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(0.04)
  for (let v = 0; v < block.colors.length; v++) {
    const [x, y, z] = block.normals.slice(v * 3, v * 3 + 3)
    expect(Math.hypot(x, y, z)).toBeCloseTo(1, 1)
    expect(y).toBeGreaterThan(0)
  }
})

test('unpainted ground shades smoothly with its steepness, and painted ground keeps one colour', () => {
  const bowl = flatHeights(blankMask(50, 40))
  bowl.units.forEach((_, i) => (bowl.units[i] = (i % 51) ** 2 / 250))
  const colours = (zones: Mask) => new Set(make(zones, bowl).blocks.flatMap((b) => b.colors)).size
  expect(colours(painted(() => 0))).toBeGreaterThan(20)
  expect(colours(painted(() => GRASS))).toBe(1)
})

test('each block says which of its half tiles can be walked on', () => {
  const mask = blankMask(50, 40)
  mask.pixels[1 * 50 + 22] = 1
  const { blocks } = make(three(), flatHeights(mask), mask)
  expect(blocks[1].walkable).toHaveLength(20)
  expect(blocks[1].walkable[1]).toBe(`00100000000000000000`)
  expect(blocks[1].walkable[0]).toBe(`00000000000000000000`)
  expect(blocks[2].walkable[0]).toHaveLength(10)
})

test('a kind of ground the map adds keeps its own colour, and is not taken for the kerb', () => {
  const lawn = KINDS.length // the first of a map's own kinds
  const zones = painted((x) => (x < 24 ? GRAVEL : lawn))
  const { index, blocks } = makeBlocks(blankMask(50, 40), zones, flatHeights(zones), options, [{ name: 'lawn', color: [10, 20, 30] }])
  expect(index.kinds).toEqual([...KINDS, 'lawn', 'kerb'])
  const all = polygons(blocks)
  const coloursOf = (kind: string) => new Set(all.filter((p) => p.kind === index.kinds.indexOf(kind)).flatMap((p) => p.polygon.map((v) => p.block.colors[v])))
  expect([...coloursOf('lawn')]).toEqual([0x0a141e])
  expect([...coloursOf('kerb')]).toEqual([0x5b5147])
})
