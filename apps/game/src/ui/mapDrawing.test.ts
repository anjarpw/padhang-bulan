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
  expect(filled).toContain('#b4552f') // roofs
  expect(filled).toContain('#2f5a22') // trees
})

test('paints a floor for a room, which has no drawn ground', () => {
  const { g, filled } = paper()
  paintLand(g, regionOf('rumah-bagus'), 4)
  expect(filled[0]).toBe('#8a7a5c')
})
