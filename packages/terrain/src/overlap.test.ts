// @vitest-environment node
import { traceContours, heightsFromContours } from './contours'
import { polygonFromSvg } from './loadSvg'
import { polygonFrom } from './polygonGround'
import { box } from './shapes'
import { writeSvg } from './svgMap'

const frame = { w: 20, d: 20, margin: 0 }
const flat = heightsFromContours({ base: 7, lines: [] }, 41, 41)
const own = [
  { name: 'residential', color: [208, 128, 64] as [number, number, number] },
  { name: 'soil@residential', color: [94, 59, 36] as [number, number, number] },
  { name: 'grass@residential', color: [102, 122, 52] as [number, number, number] },
]
// a marker round everything, soil over the west three quarters, and grass over the east half, on top of it
const zones = new Map([[7, box({ x: 0, z: 0, w: 15, d: 20 })], [8, box({ x: 10, z: 0, w: 10, d: 20 })], [6, box({ x: 0, z: 0, w: 20, d: 20 })]])
const ground = polygonFrom({ x: 0, z: 0, w: 20, d: 20 }, polygonFromSvg(writeSvg({ frame, zones, explorable: box({ x: 0, z: 0, w: 20, d: 20 }), contours: traceContours(flat) }, own)))
const faceAt = (x: number) => ground.faces.find((f) => {
  const sides = f.points.map(([ax, az], i) => (f.points[(i + 1) % 3][0] - ax) * (10 - az) - (f.points[(i + 1) % 3][1] - az) * (x - ax))
  return sides.every((s) => s >= 0) || sides.every((s) => s <= 0)
})!

test('where zones overlap, the ground has the colour of the one drawn last, and grows what each of them does', () => {
  expect(faceAt(5).zones).toEqual(['soil@residential'])
  expect(faceAt(12).zones).toEqual(['soil@residential', 'grass@residential'])
  expect(faceAt(18).zones).toEqual(['grass@residential'])
  expect(faceAt(12).color).toBe(faceAt(18).color)
  expect(faceAt(12).color).not.toBe(faceAt(5).color)
})

test('a marker zone gives the ground neither its colour nor anything on it, though it is drawn last', () => {
  expect(ground.faces.flatMap((f) => f.zones ?? [])).not.toContain('residential')
})
