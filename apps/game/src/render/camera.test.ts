import * as THREE from 'three'
import { touches, type Corners } from '@padhang/terrain/grid'
import { anglesOf, cameraDistance, cameraOffset, directionOf, GAME_CAMERA, GAME_DIRECTION, groundInView, headTilt, keyQuarters, viewHeightFor } from './camera'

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

/** What the game camera, looking at someone who stands so high at 0, 0, sees of flat ground at a height. */
function cornersFrom(his: number) {
  const camera = new THREE.PerspectiveCamera(GAME_CAMERA.fov, 16 / 9, 0.5, 500)
  const at = cameraOffset(GAME_CAMERA)
  camera.position.set(at.x, at.y + his, at.z)
  camera.lookAt(0, his, 0)
  camera.updateMatrixWorld()
  return (height: number): Corners => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => {
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(x, y), camera)
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -height), new THREE.Vector3())!
    return [hit.x, hit.z]
  })
}
const area = (shape: Corners) => Math.abs(shape.reduce((sum, [x, z], n) => sum + x * shape[(n + 1) % shape.length][1] - shape[(n + 1) % shape.length][0] * z, 0)) / 2
/** A hill so high at 0, 0, on flat ground. */
const hillOf = (his: number) => (x: number, z: number) => (Math.hypot(x, z) < 4 ? his : 0)
const inView = (his: number) => groundInView(cornersFrom(his), his, hillOf(his))!

test('on flat ground what is in view is what the camera sees at his height', () => {
  const flat = groundInView(cornersFrom(0), 0, () => 0)!
  expect(flat.view).toEqual(cornersFrom(0)(0))
  expect(flat.floor).toBe(0)
})

test('the higher he stands over the land, the more ground is in view', () => {
  expect(inView(12).floor).toBe(0)
  expect(area(inView(6).view)).toBeGreaterThan(1.2 * area(inView(0).view))
  expect(area(inView(12).view)).toBeGreaterThan(1.3 * area(inView(6).view))
})

test('what is in view from a height takes in both the ground far below and the ground at his feet', () => {
  const { view } = inView(12)
  const corners = [...cornersFrom(12)(0), ...cornersFrom(12)(12)]
  for (const [x, z] of corners) expect(touches({ x: x - 0.05, z: z - 0.05, w: 0.1, d: 0.1 }, view)).toBe(true)
})

test('where there is no land there is no lower ground to see, and a camera that sees the sky sees no edge', () => {
  expect(groundInView(cornersFrom(12), 12, () => null)!.view).toEqual(cornersFrom(12)(12))
  expect(groundInView(() => null, 3, () => 0)).toBeNull()
})

/** The way someone faces, as their turn about the upright: 0 faces south, and a quarter turn faces east. */
const facing = (degrees: number) => (degrees * Math.PI) / 180

test('he holds his head up 24 degrees when he faces the camera, and 14 when he is side on', () => {
  // the camera of `turn` 0 looks north, from the south of him
  expect(headTilt(0, facing(0))).toBeCloseTo(24)
  expect(headTilt(0, facing(90))).toBeCloseTo(14)
  expect(headTilt(0, facing(-90))).toBeCloseTo(14)
  // and one that looks east, from the west of him
  expect(headTilt(90, facing(-90))).toBeCloseTo(24)
  expect(headTilt(90, facing(0))).toBeCloseTo(14)
})

test('his head comes down gradually as he turns away, and no lower than side on', () => {
  const tilts = [0, 30, 60, 90].map((d) => headTilt(0, facing(d)))
  expect([...tilts].sort((a, b) => b - a)).toEqual(tilts)
  expect(tilts[1]).toBeLessThan(24)
  expect(tilts[2]).toBeGreaterThan(14)
  expect(headTilt(0, facing(180))).toBeCloseTo(14)
})
