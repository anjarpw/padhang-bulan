import { heightsFromContours, STEP, traceContours } from './contours'
import type { Heights } from './heights'
import { areaOf, box, capsule, contains } from './shapes'
import { gridLayer, gridOf, pointsOfPath, readSvg, writeSvg, type VectorMap } from './svgMap'
import { fill, paint, VOID, type Painting } from './vectorPaint'
import { TWICE } from './kinds'
import { polygonOf } from './svgMesh'
import { meshFromPaths } from './tin'

const frame = { w: 20, d: 20, margin: 5 }
const size = gridOf(frame)
const hills = (f: (x: number, z: number) => number): Heights => ({
  ...size,
  units: Float32Array.from({ length: size.width * size.height }, (_, n) => f((n % size.width) / 2, Math.floor(n / size.width) / 2)),
})
const bumpy = hills((x, z) => (x < 8 ? 7 : 7 + 3 * Math.sin(x / 4) * Math.cos(z / 5) + x / 10))

test('heights come back within a step, and flat ground stays flat', () => {
  const back = heightsFromContours(traceContours(bumpy), size.width, size.height)
  const worst = bumpy.units.reduce((most, u, n) => Math.max(most, Math.abs(u - back.units[n])), 0)
  expect(worst).toBeLessThanOrEqual(STEP + 1e-4)
  const flat = hills(() => 7)
  expect(heightsFromContours(traceContours(flat), size.width, size.height).units.every((u) => Math.abs(u - 7) < 1e-5)).toBe(true)
})

test('saving again and again does not wear the ground down', () => {
  let at = bumpy
  const step = (h: Heights) => Array.from(h.units, (u) => Math.round(u / STEP))
  for (let n = 0; n < 5; n++) at = heightsFromContours(traceContours(at), size.width, size.height)
  expect(step(at)).toEqual(step(bumpy))
})

const blank: Painting = { frame, zones: new Map(), explorable: [] }
const within = { x: 5, z: 5, w: 20, d: 20 }
const gravel = { explorable: true, kind: 3, box: within, only: new Set<number>() }

test('explorable paint walks only inside the box, and zones do not overlap', () => {
  const painted = paint(blank, capsule([2, 10], [15, 10], 4), gravel)
  expect(contains(painted.explorable, 10, 10)).toBe(true)
  expect(contains(painted.explorable, 3, 10)).toBe(false)
  expect(contains(painted.zones.get(3)!, 3, 10)).toBe(true)
  const river = paint(painted, capsule([10, 5], [10, 15], 2), { ...gravel, explorable: false, kind: 5 })
  expect(contains(river.explorable, 10, 10)).toBe(false)
  expect(contains(river.zones.get(3)!, 10, 10)).toBe(false)
  expect(contains(river.zones.get(5)!, 10, 10)).toBe(true)
  // the river cuts the road in two, so a fill stays on one side of it
  const filled = fill(river, 14, 10, { ...gravel, kind: 2 }, true)
  expect(contains(filled.zones.get(2)!, 14, 10)).toBe(true)
  expect(contains(filled.zones.get(3)!, 7, 10)).toBe(true)
})

test('rubbing out, and painting only over some ground', () => {
  const painted = paint(blank, box(within), gravel)
  const rubbed = paint(painted, box({ x: 8, z: 8, w: 4, d: 4 }), { ...gravel, kind: null })
  expect(areaOf(rubbed.explorable)).toBeCloseTo(400 - 16, 1)
  const held = paint(rubbed, box({ x: 0, z: 0, w: 30, d: 30 }), { ...gravel, kind: 1, only: new Set([VOID]) })
  expect(areaOf(held.zones.get(3)!)).toBeCloseTo(400 - 16, 1)
  expect(contains(held.zones.get(1)!, 10, 10)).toBe(true)
})

const map = (): VectorMap => {
  const own = paint(blank, capsule([8, 8], [20, 20], 5), { ...gravel, kind: 6 })
  return { ...own, contours: traceContours(bumpy) }
}

test('a map is read back as it was written', () => {
  const lava = [{ name: 'lava', color: [200, 40, 20] as [number, number, number] }]
  const text = writeSvg(map(), lava)
  const { map: read, own } = readSvg(text)
  expect(own).toEqual(lava)
  expect(writeSvg(read, own)).toBe(text)
  expect(read.frame).toEqual(frame)
  expect(areaOf(read.explorable)).toBeCloseTo(areaOf(map().explorable), 0)
  expect(() => readSvg('<svg></svg>')).toThrow()
})

test('flat ground takes few triangles, none wider than a block, and they cover the land once', () => {
  const flat = hills(() => 7)
  const mesh = meshFromPaths({ frame, zones: new Map(), explorable: [] }, traceContours(flat), flat)
  expect(mesh.triangles.length).toBeLessThan(200)
  const bent = polygonOf(meshFromPaths(map(), map().contours, bumpy), bumpy)
  let total = 0
  for (const t of bent.triangles) {
    const [[ax, az], [bx, bz], [cx, cz]] = t.map((v) => bent.vertices[v])
    expect(Math.max(ax, bx, cx) - Math.min(ax, bx, cx)).toBeLessThanOrEqual(10)
    total += Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2
  }
  expect(total).toBeCloseTo(900, 0)
})

test('a path of cubic Bezier curves is read as points along them, as finely as they bend', () => {
  const [{ points, closed }] = pointsOfPath('M0 0C0 10 10 10 10 0L10 -2Z', 20)
  expect(closed).toBe(true)
  expect(points[0]).toEqual([20, 20])
  expect(points.at(-1)).toEqual([30, 18])
  expect(points.length).toBeGreaterThan(12)
  // the top of the arch, three quarters of the way to its controls
  expect(Math.max(...points.map(([, z]) => z))).toBeCloseTo(27.5, 1)
  for (let i = 1; i < points.length - 1; i++) expect(Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])).toBeLessThan(1)
  // a curve may follow a curve, and a map may hold them
  expect(pointsOfPath('M0 0C1 0 2 0 3 0C4 0 5 0 6 0', 0)[0].points.at(-1)).toEqual([6, 0])
  const text = writeSvg(map(), [{ name: 'lava', color: [200, 40, 20] }]).replace(/(<path data-kind="[a-z]+"[^>]*?) d="[^"]*"\/>/, '$1 d="M0 0C0 8 8 8 8 0Z"/>')
  expect(areaOf([...readSvg(text).map.zones.values()][0])).not.toBe(0)
  expect(() => pointsOfPath('M0 0Q1 1 2 0', 0)).toThrow()
  expect(() => pointsOfPath('M0 0c1 1 2 2 3 3', 0)).toThrow()
})

test('a bevel that cuts ground out is still one after writing and reading', () => {
  const { map } = readSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" data-w="20" data-d="20" data-margin="0"><g id="zoning"></g><g id="explorable"></g><g id="contour" data-base="0"><path data-bevel="valley" data-height="0" data-cut="true" data-bank="2" d="M2 2L8 2L8 8Z"/></g></svg>`)
  expect(map.contours.bevels![0].cut).toBe(true)
  expect(readSvg(writeSvg(map)).map.contours.bevels![0]).toMatchObject({ cut: true, bank: 2 })
})

test('guide lines are kept just as they were drawn, curves and all', () => {
  const guides = [{ id: 'fence-1', d: 'M1 2L3 2C4 2 4 3 4 4Z' }, { id: 'fence-2', d: 'M5 5L9 5' }]
  const plain: VectorMap = { frame, zones: new Map(), explorable: [], contours: traceContours(bumpy) }
  const svg = writeSvg({ ...plain, guides })
  expect(svg).toContain('<path id="fence-1" d="M1 2L3 2C4 2 4 3 4 4Z"/>')
  expect(readSvg(svg).map.guides).toEqual(guides)
  expect(readSvg(writeSvg(plain)).map.guides).toBeUndefined()
})

test('every cell of the grid is marked with its own coordinate, in small writing', () => {
  const grid = gridLayer(frame) // 30 tiles each way: three columns and three rows
  const small = /<g font-size="1.2"[^>]*>([\s\S]*?)<\/g>/.exec(grid)![1]
  const marks = [...small.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)">([A-Z]+\d+)<\/text>/g)]
  expect(marks.map((m) => m[3]).sort()).toEqual(['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'])
  // in the north-west corner of its cell, which starts 5 tiles outside the walkable box
  const [, x, y] = marks.find((m) => m[3] === 'B3')!.map(Number)
  expect(x - 5).toBeGreaterThan(0)
  expect(x - 5).toBeLessThan(1)
  expect(y - 15).toBeGreaterThan(0)
  expect(y - 15).toBeLessThan(2)
})

test('grounds of one group are saved by their own kind and the group they belong to', () => {
  const own = [{ name: 'soil@residential', color: [94, 59, 36] as [number, number, number] }, { name: 'grass@residential', color: [102, 122, 52] as [number, number, number] }]
  const flat = heightsFromContours({ base: 7, lines: [] }, size.width, size.height)
  const zones = new Map([[1, box({ x: 2, z: 2, w: 3, d: 3 })], [6, box({ x: 8, z: 2, w: 3, d: 3 })], [7, box({ x: 14, z: 2, w: 3, d: 3 })]])
  const text = writeSvg({ frame, zones, explorable: [], contours: traceContours(flat) }, own)
  expect(text).toContain('data-kind="soil" data-zone-group="residential"')
  expect(text).toContain('data-kind="grass" data-zone-group="residential"')
  expect(text).toContain('<path data-kind="grass" fill="#7eac4c"') // the grass of no group stays as it was
  const read = readSvg(text)
  expect(read.own).toEqual(own)
  expect([...read.map.zones.keys()]).toEqual([1, 6, 7])
})

test('a zone may be drawn twice over, and they are kept and saved in the order they were drawn', () => {
  const own = [{ name: 'soil', color: [94, 59, 36] as [number, number, number] }]
  const at = (x: number) => `M${x} 2L${x + 3} 2L${x + 3} 5L${x} 5Z`
  const flat = heightsFromContours({ base: 7, lines: [] }, size.width, size.height)
  const plain = writeSvg({ frame, zones: new Map(), explorable: [], contours: traceContours(flat) }, own)
  const zoning = `<g id="zoning">\n<path data-kind="grass" fill="#7eac4c" d="${at(2)}"/>\n<path data-kind="soil" fill="#5e3b24" d="${at(3)}"/>\n<path data-kind="grass" fill="#7eac4c" d="${at(4)}"/>`
  const { map: read, own: kinds } = readSvg(plain.replace('<g id="zoning">', zoning))
  expect([...read.zones.keys()]).toEqual([1, 6, 1 + TWICE])
  const text = writeSvg(read, kinds)
  const order = [...text.matchAll(/<path data-kind="(grass|soil)"/g)].map((m) => m[1])
  expect(order).toEqual(['grass', 'soil', 'grass'])
})

test('a marker zone is saved so that it is not seen', () => {
  const own = [{ name: 'residential', color: [208, 128, 64] as [number, number, number] }]
  const flat = heightsFromContours({ base: 7, lines: [] }, size.width, size.height)
  const text = writeSvg({ frame, zones: new Map([[6, box({ x: 2, z: 2, w: 3, d: 3 })]]), explorable: [], contours: traceContours(flat) }, own)
  expect(text).toMatch(/<path data-kind="residential" fill="#[0-9a-f]{6}" fill-opacity="0"/)
})
