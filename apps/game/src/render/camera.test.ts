import { anglesOf, cameraDistance, cameraOffset, directionOf, GAME_CAMERA, GAME_DIRECTION, keyQuarters } from './camera'

test('the game camera looks as it was set up', () => {
  expect(GAME_DIRECTION).toEqual({ x: 11.5, y: -40, z: -31.5 })
  expect(GAME_CAMERA).toMatchObject({ viewHeight: 10, fov: 25 })
})

test('distance follows from view height and lens', () =>
  expect(cameraDistance({ ...GAME_CAMERA, viewHeight: 20, fov: 10 })).toBeCloseTo(114.3, 1))

test('turn 0 looks north, so the camera is in the south', () => {
  const p = cameraOffset({ ...GAME_CAMERA, turn: 0 })
  expect(p.x).toBeCloseTo(0)
  expect(p.z).toBeGreaterThan(0)
  expect(p.y).toBeGreaterThan(0)
})

test('turn 90 looks east, so the camera is in the west', () => {
  const p = cameraOffset({ ...GAME_CAMERA, turn: 90 })
  expect(p.x).toBeLessThan(0)
  expect(p.z).toBeCloseTo(0)
})

test('a direction becomes tilt and turn, and back', () => {
  expect(anglesOf({ x: 10, y: -30, z: -10 })).toEqual({ tilt: 64.8, turn: 45 })
  expect(anglesOf({ x: 0, y: -5, z: 5 }).turn).toBe(180)
  const d = directionOf(GAME_CAMERA)
  expect(d.x / -d.y).toBeCloseTo(GAME_DIRECTION.x / -GAME_DIRECTION.y, 1)
  expect(d.z / -d.y).toBeCloseTo(GAME_DIRECTION.z / -GAME_DIRECTION.y, 1)
})

test.each([[0, 0], [45, 0], [90, 1], [116.6, 1], [180, 2], [-90, 3], [-180, 2]])('turn %i shifts the arrow keys by %i quarters', (turn, quarters) =>
  expect(keyQuarters(turn)).toBe(quarters))
