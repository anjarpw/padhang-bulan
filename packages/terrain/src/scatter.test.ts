// @vitest-environment node
import * as THREE from 'three'
import type { Ground } from './ground'
import { LEVEL_HEIGHT } from './terrain'
import { buildDetail, scatterDetail } from './scatter'

/** Ground rising southwards by `rise` units per unit. */
const slope = (rise: number, spec: object = {}) => ({ heightAt: (_x: number, z: number) => (z * rise) / LEVEL_HEIGHT, spec }) as unknown as Ground
const area = { x: 0, z: 0, w: 20, d: 20 }
const kinds = (rise: number) => scatterDetail(slope(rise), area).map((item) => item.kind)
const share = (rise: number, kind: string) => kinds(rise).filter((k) => k === kind).length / kinds(rise).length

test('flat ground stays clear, and slopes get scrub, brushwood and stones', () => {
  expect(kinds(0)).toEqual([])
  expect(kinds(0.05)).toEqual([])
  expect(new Set(kinds(0.6))).toEqual(new Set(['scrub', 'brush', 'stone']))
})

test('the steeper the ground, the more of it is stones', () => {
  expect(share(0.2, 'scrub')).toBeGreaterThan(0.7)
  expect(share(1.2, 'stone')).toBeGreaterThan(0.7)
})

test('everything sits on the ground, unevenly spread, and always in the same places', () => {
  const items = scatterDetail(slope(0.6), area)
  for (const i of items) expect(i.y).toBeCloseTo(i.z * 0.6)
  expect(new Set(items.map((i) => i.x % 1)).size).toBeGreaterThan(items.length / 2)
  expect(scatterDetail(slope(0.6), area)).toEqual(items)
})

test('pieces of ground next to each other give the same items as one big piece', () => {
  const half = (x: number) => scatterDetail(slope(0.6), { x, z: 0, w: 10, d: 20 })
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  expect(key([...half(0), ...half(10)])).toEqual(key(scatterDetail(slope(0.6), area)))
})

test('nothing grows in water or on painted sand, and a cave has only stones', () => {
  expect(scatterDetail(slope(0.6, { water: () => 1 }), area)).toEqual([])
  expect(scatterDetail(slope(0.6, { sand: () => 1 }), area).filter((i) => i.kind !== 'stone')).toEqual([])
  expect(new Set(scatterDetail(slope(0.6, { bare: true }), area).map((i) => i.kind))).toEqual(new Set(['stone']))
})

test('clean ground has nothing lying on it, however steep', () => {
  expect(scatterDetail(slope(1.2, { clean: true }), area)).toEqual([])
})

/** Four level squares of 10 x 10 tiles side by side: grass, gravel, rock and a map's own dark forest. */
const painted = [[1], [3], [4], [6, '#005a28']].flatMap(([kind, color], i) => {
  const [w, e] = [i * 10, i * 10 + 10]
  const face = (...points: [number, number][]) => ({ points, kind: kind as number, steepness: 0, ...(color ? { color: color as string } : {}) })
  return [face([w, 0], [w, 10], [e, 10]), face([w, 0], [e, 10], [e, 0])]
})
const fields = { heightAt: () => 0, spec: { faces: painted, clean: true } } as unknown as Ground
const whole = { x: 0, z: 0, w: 40, d: 10 }

test('grass stands in tufts on green ground and pebbles lie on gravel, even where the ground is kept clean', () => {
  const items = scatterDetail(fields, whole)
  const squares = (kind: string) => [0, 1, 2, 3].map((i) => items.filter((t) => t.kind === kind && Math.floor(t.x / 10) === i).length / 100)
  const [tufts, pebbles] = [squares('tuft'), squares('pebble')]
  expect(items.filter((t) => !['tuft', 'pebble', 'cobble'].includes(t.kind))).toEqual([])
  for (const i of [0, 3]) expect(tufts[i]).toBeGreaterThanOrEqual(10) // a tile
  expect([tufts[1], tufts[2]]).toEqual([0, 0])
  expect(pebbles[1]).toBeGreaterThanOrEqual(20)
  expect([pebbles[0], pebbles[2], pebbles[3]]).toEqual([0, 0, 0])
})

test('a tuft has the colour of the ground it grows on', () => {
  const colors = (from: number) => new Set(scatterDetail(fields, { x: from, z: 0, w: 10, d: 10 }).map((t) => t.color))
  expect(colors(0)).toEqual(new Set(['#7eac4c']))
  expect(colors(30)).toEqual(new Set(['#005a28']))
})

test('tufts and pebbles are in the same places whichever piece of ground they are built with', () => {
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  const halves = [0, 20].flatMap((x) => scatterDetail(fields, { x, z: 0, w: 20, d: 10 }))
  expect(key(halves)).toEqual(key(scatterDetail(fields, whole)))
})

test('a tuft is blades standing up and a pebble has a body, each drawn many at a time', () => {
  const meshes = buildDetail(scatterDetail(fields, whole).filter((t) => t.kind !== 'cobble'))
  expect(meshes).toHaveLength(2)
  const sizes = meshes.map((mesh) => {
    mesh.geometry.computeBoundingBox()
    const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
    return { wide: Math.max(size.x, size.z), high: size.y, count: mesh.count }
  })
  const [tuft, pebble] = sizes.sort((a, b) => b.high - a.high)
  expect(tuft.high).toBeGreaterThan(0.38) // to the knee, at its usual size
  expect(tuft.high).toBeLessThan(0.5)
  expect(tuft.wide).toBeGreaterThan(0.35)
  expect(tuft.wide).toBeLessThan(0.55)
  expect(pebble.high).toBeGreaterThan(0.05)
  expect(pebble.wide).toBeLessThan(0.2)
  expect(Math.min(tuft.count, pebble.count)).toBeGreaterThan(500)
})

test('grass and pebbles are flat sprites of a few triangles that stand on their spot', () => {
  const meshes = buildDetail(scatterDetail(fields, whole))
  for (const { geometry } of meshes) {
    const at = geometry.getAttribute('position')
    const corners = geometry.index ? Array.from(geometry.index.array) : [...Array(at.count).keys()]
    expect(corners.length / 3).toBeLessThanOrEqual(5)
    for (let i = 0; i < at.count; i++) {
      expect(at.getZ(i)).toBe(0)
      expect(at.getY(i)).toBeGreaterThanOrEqual(0)
    }
    // anticlockwise as the camera sees them, or they would not be drawn
    for (let t = 0; t < corners.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector2(at.getX(corners[t + k]), at.getY(corners[t + k])))
      expect(b.sub(a).cross(c.sub(a))).toBeGreaterThan(0)
    }
  }
})

test('grass and pebbles are turned to face the camera, wherever it looks from', () => {
  for (const mesh of buildDetail(scatterDetail(fields, whole))) {
    const shader = { vertexShader: THREE.ShaderLib.lambert.vertexShader } as THREE.WebGLProgramParametersWithUniforms
    ;(mesh.material as THREE.Material).onBeforeCompile(shader, null!)
    expect(shader.vertexShader).not.toContain('#include <project_vertex>')
    expect(shader.vertexShader).toContain('mvPosition.xy +=')
  }
})

test('big pebbles, up to half a tile across, lie on rocky ground and nowhere else', () => {
  const cobbles = scatterDetail(fields, whole).filter((t) => t.kind === 'cobble')
  expect(cobbles.length).toBeGreaterThan(200)
  expect(cobbles.filter((t) => t.x < 20 || t.x >= 30)).toEqual([]) // the third square is the rock
  const [{ geometry }] = buildDetail(cobbles)
  geometry.computeBoundingBox()
  const wide = cobbles.map((t) => geometry.boundingBox!.getSize(new THREE.Vector3()).x * t.size)
  expect(Math.min(...wide)).toBeGreaterThanOrEqual(0.25)
  expect(Math.max(...wide)).toBeLessThanOrEqual(0.5)
  expect(Math.max(...wide)).toBeGreaterThan(0.45)
})

/** Level ground that can be walked on west of x = 20, with something standing on x 30 to 34. */
const drawnMap = {
  heightAt: () => 2,
  spec: { clean: true, bounds: { x: 0, z: 0, w: 40, d: 40 }, walkable: (x: number) => x < 20, objects: [{ x: 30, z: 0, w: 4, d: 40 }] },
} as unknown as Ground
const boulders = (area: { x: number; z: number; w: number; d: number }) => scatterDetail(drawnMap, area).filter((i) => i.kind === 'boulder')

test('huge rocks, 1 to 3 tiles across, lie only where one cannot walk, clear of what stands there', () => {
  const found = boulders({ x: 0, z: 0, w: 40, d: 40 })
  expect(found.length).toBeGreaterThan(10)
  for (const { x, y, size } of found) {
    expect(size).toBeGreaterThanOrEqual(1)
    expect(size).toBeLessThanOrEqual(3)
    expect(y).toBe(2 * LEVEL_HEIGHT)
    expect(x - size / 2).toBeGreaterThanOrEqual(20)
    expect(x + size / 2 <= 30 || x - size / 2 >= 34).toBe(true)
  }
  expect(new Set(found.map((i) => Math.round(i.size))).size).toBe(3)
})

test('the rocks are solid, a tile across at size 1, and cast shadows', () => {
  const [mesh] = buildDetail(boulders({ x: 0, z: 0, w: 40, d: 40 }))
  mesh.geometry.computeBoundingBox()
  const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
  expect(Math.max(size.x, size.z)).toBeCloseTo(1)
  expect(size.y).toBeGreaterThan(0.5)
  expect(mesh.castShadow).toBe(true)
})

test('the same rocks come with whichever piece of ground they are built', () => {
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  const halves = [0, 20].flatMap((x) => boulders({ x, z: 0, w: 20, d: 40 }))
  expect(key(halves)).toEqual(key(boulders({ x: 0, z: 0, w: 40, d: 40 })))
})
