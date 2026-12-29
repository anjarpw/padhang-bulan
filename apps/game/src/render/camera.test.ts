import * as THREE from 'three'
import { anglesOf, cameraDistance, cameraOffset, directionOf, GAME_CAMERA, GAME_DIRECTION, keyQuarters, viewHeightFor } from './camera'

test('the game camera looks as it was set up', () => {
  expect(GAME_DIRECTION).toEqual({ x: 11.5, y: -40, z: -31.5 })
  expect(GAME_CAMERA).toMatchObject({ viewHeight: 12, fov: 25 })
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

/** How far the flat ground in view reaches, east to west or north to south, whichever is more, as three.js sees it. */
function reach(aspect: number, viewHeight: number): number {
  const settings = { ...GAME_CAMERA, viewHeight }
  const camera = new THREE.PerspectiveCamera(settings.fov, aspect, 0.5, 500)
  const at = cameraOffset(settings)
  camera.position.set(at.x, at.y, at.z)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => {
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(x, y), camera)
    return ray.ray.intersectPlane(ground, new THREE.Vector3())!
  })
  const size = new THREE.Box3().setFromPoints(corners).getSize(new THREE.Vector3())
  return Math.max(size.x, size.z)
}

const SCREENS = [16 / 9, 16 / 10, 4 / 3, 1, 3 / 4, 9 / 16]

test('a screen of 16:9 is 12 tiles tall', () => expect(viewHeightFor(GAME_CAMERA, 16 / 9)).toBeCloseTo(12))

test('on every screen the ground in view reaches as far as at 16:9, within 3 blocks of 10 tiles', () => {
  const widest = reach(16 / 9, 12)
  expect(widest).toBeLessThanOrEqual(30)
  for (const aspect of SCREENS) expect(reach(aspect, viewHeightFor(GAME_CAMERA, aspect))).toBeCloseTo(widest)
})

test('a narrower screen is taller in tiles', () => {
  const heights = SCREENS.map((aspect) => viewHeightFor(GAME_CAMERA, aspect))
  expect([...heights].sort((a, b) => a - b)).toEqual(heights)
})

test('a camera that sees the sky keeps the height it was given', () =>
  expect(viewHeightFor({ ...GAME_CAMERA, tilt: 10, fov: 40 }, 1)).toBe(12))
