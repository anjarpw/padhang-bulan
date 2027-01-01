import { regionOf } from '../world/regions'
import { paintLand, paintSteps, shownArea } from './mapDrawing'

/** A drawing surface that only notes what was filled, and in which colour. */
function paper() {
  const filled: string[] = []
  const points: [number, number][] = []
  const boxes: number[][] = []
  const note = (x: number, y: number) => points.push([x, y])
  const g = { fillStyle: '', beginPath() {}, moveTo: note, lineTo: note, closePath() {}, stroke() {}, fill: () => filled.push(g.fillStyle), fillRect: (...box: number[]) => (boxes.push(box), filled.push(g.fillStyle)) }
  return { g: g as unknown as CanvasRenderingContext2D, filled, points, boxes }
}

const land = { x: -40, z: -20, w: 240, d: 240 }

test('shows 80 tiles of ground with Bagus in the middle', () => {
  expect(shownArea(land, { x: 50, z: 47 })).toEqual({ x: 10.5, z: 7.5, w: 80, d: 80 })
})

test('stops at the edges of the land', () => {
  expect(shownArea(land, { x: -40, z: -20 })).toEqual({ x: -40, z: -20, w: 80, d: 80 })
  expect(shownArea(land, { x: 199, z: 219 })).toEqual({ x: 120, z: 140, w: 80, d: 80 })
})

test('a small area is shown whole, in the middle', () => {
  expect(shownArea({ x: 0, z: 0, w: 30, d: 24 }, { x: 5, z: 5 })).toEqual({ x: 0, z: -3, w: 30, d: 30 })
})

test('paints the ground of the village, then its houses and trees', () => {
  const { g, filled } = paper()
  paintLand(g, regionOf('desa'), 4)
  expect(new Set(filled).size).toBeGreaterThan(3)
  expect(filled).toContain('#6b4f2a') // roofs
  expect(filled).toContain('#8a7045') // trees
})

test('the ground is painted a batch of triangles at a time, telling how far it is', () => {
  const { g, filled } = paper()
  const shares = [...paintSteps(g, regionOf('desa'), 4)]
  expect(shares.length).toBeGreaterThan(20)
  expect(shares).toEqual([...shares].sort((a, b) => a - b))
  expect(shares[0]).toBeGreaterThan(0)
  expect(shares.at(-1)).toBe(1)
  expect(filled.length).toBeGreaterThan(shares.length)
})

test('paints a floor for a room, which has no drawn ground', () => {
  const { g, filled } = paper()
  paintLand(g, regionOf('rumah-bagus'), 4)
  expect(filled[0]).toBe('#d9c491')
})

/** The hue of a colour written as #rrggbb, in degrees. */
function hue(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)]
  if (most === least) return NaN
  const sixth = most === r ? ((g - b) / (most - least) + 6) % 6 : most === g ? (b - r) / (most - least) + 2 : (r - g) / (most - least) + 4
  return sixth * 60
}

test('is drawn in one hue, like ink on parchment', () => {
  const { g, filled } = paper()
  for (const id of ['desa', 'rumah-bagus'] as const) paintLand(g, regionOf(id), 4)
  for (const color of new Set(filled)) {
    expect(hue(color)).toBeGreaterThanOrEqual(30)
    expect(hue(color)).toBeLessThanOrEqual(50)
  }
})

test('a turned house is drawn as it stands, not as the box around it', () => {
  const diamond: [number, number][] = [[4, 1], [7, 4], [4, 7], [1, 4]]
  const house = { kind: 'house', x: 1, z: 1, w: 6, d: 6, outline: { base: diamond, rooms: [diamond] } }
  const bounds = { x: 0, z: 0, w: 8, d: 8 }
  const { g, points, boxes } = paper()
  paintLand(g, { land: bounds, spec: { bounds, faces: [] }, objects: [house] } as unknown as Parameters<typeof paintLand>[1], 2)
  expect(boxes).toEqual([])
  expect(points).toEqual([...diamond, ...diamond].map(([x, z]) => [x * 2, z * 2]))
})
