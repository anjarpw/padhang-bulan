import { regionOf } from '../world/regions'
import { paintLand, shownArea } from './mapDrawing'

/** A drawing surface that only notes what was filled, and in which colour. */
function paper() {
  const filled: string[] = []
  const g = { fillStyle: '', beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill: () => filled.push(g.fillStyle), fillRect: () => filled.push(g.fillStyle) }
  return { g: g as unknown as CanvasRenderingContext2D, filled }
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
