// @vitest-environment node
import * as THREE from 'three'
import type { Ground } from './ground'
import { faceColor } from './zones'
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
  // the rock of a very steep face is painted on it, not strewn
  expect(scatterDetail(slope(3, { clean: true, walkable: () => false, boulders: false }), area)).toEqual([])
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
  expect(pebbles[1]).toBeGreaterThanOrEqual(6)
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

test('a tuft is blades standing up and gravel is flat slabs lying down, each drawn many at a time', () => {
  const meshes = buildDetail(scatterDetail(fields, whole).filter((t) => t.kind !== 'cobble'))
  expect(meshes).toHaveLength(2)
  const sizes = meshes.map((mesh) => {
    mesh.geometry.computeBoundingBox()
    const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
    return { x: size.x, z: size.z, high: size.y, count: mesh.count }
  })
  const [tuft, slab] = sizes.sort((a, b) => b.high - a.high)
  expect(tuft.high).toBeGreaterThan(0.38) // to the knee, at its usual size
  expect(tuft.high).toBeLessThan(0.5)
  expect(tuft.x).toBeGreaterThan(0.35)
  expect(tuft.x).toBeLessThan(0.55)
  // a unit long and shorter across, low: it is drawn about a third of a tile long
  expect(slab.x).toBeCloseTo(1, 1)
  expect(slab.z).toBeGreaterThan(0.6)
  expect(slab.z).toBeLessThan(0.8)
  expect(slab.high).toBeLessThan(0.15)
  expect(Math.min(tuft.count, slab.count)).toBeGreaterThan(500)
})

const gravel = () => scatterDetail(fields, whole).filter((t) => t.kind === 'pebble')

test('the stones of gravel are of many sizes and shapes, set in rows with none on another', () => {
  const slabs = gravel()
  const long = slabs.map((s) => s.size)
  const shape = slabs.map((s) => s.across! / s.size)
  expect(Math.max(...long) / Math.min(...long)).toBeGreaterThan(2)
  expect(Math.max(...long)).toBeLessThan(0.65)
  expect(Math.min(...long)).toBeGreaterThan(0.15)
  expect(Math.min(...shape)).toBeLessThan(0.65) // some long
  expect(Math.max(...shape)).toBeGreaterThan(1.1) // and some as wide as they are long, or wider
  // on the field's gravel, which has no road to turn with, they lie square with the tiles
  const inner = slabs.filter((s) => s.x > 11 && s.x < 19 && s.z > 1 && s.z < 9)
  expect(inner.length / 64).toBeGreaterThanOrEqual(6)
  for (const a of inner) {
    const over = slabs.filter((b) => b !== a && Math.abs(a.x - b.x) < (a.size + b.size) * 0.48 && Math.abs(a.z - b.z) < (a.across! + b.across!) * 0.48)
    expect(over).toEqual([])
  }
})

test('the stones of a road have nearly the colour of its ground, and no dark border', () => {
  const [mesh] = buildDetail(gravel())
  const ground = new THREE.Color(faceColor(3, 0))
  const colour = new THREE.Color()
  for (let i = 0; i < mesh.count; i++) {
    mesh.getColorAt(i, colour)
    expect(Math.hypot(colour.r - ground.r, colour.g - ground.g, colour.b - ground.b)).toBeLessThan(0.1)
  }
  const { color, normal, position } = mesh.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    expect(color.getX(i)).toBeGreaterThan(0.94)
    expect(normal.getY(i)).toBeGreaterThan(0.75) // sloping gently down its sides
  }
})

/** A road of gravel over 20 x 20 tiles, where `road` says. */
const paved = (road: (x: number, z: number) => boolean, heightAt = (_x: number, _z: number) => 0): Ground => {
  const face = (...points: [number, number][]) => ({ points, kind: 3, steepness: 0 })
  return { heightAt, spec: { faces: [face([0, 0], [0, 20], [20, 20]), face([0, 0], [20, 20], [20, 0])], clean: true, road } } as unknown as Ground
}
const middle = { x: 8, z: 8, w: 4, d: 4 }
/** How far a slab is turned from square with the tiles, from 0 to a quarter turn. */
const turned = (turn: number) => ((turn % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2)

test('a slab is a rounded rectangle, a little dented', () => {
  const [mesh] = buildDetail(gravel())
  const at = mesh.geometry.getAttribute('position')
  const corners = Array.from({ length: at.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(at, i))
  const { max } = new THREE.Box3().setFromPoints(corners)
  // its corners are rounded off
  expect(corners.filter((p) => Math.abs(p.x) > 0.9 * max.x && Math.abs(p.z) > 0.9 * max.z)).toEqual([])
  // the middle of its top lies lower than round it
  const middle = corners.filter((p) => Math.hypot(p.x, p.z) < 0.01)
  expect(middle.length).toBeGreaterThan(0)
  for (const p of middle) expect(p.y).toBeLessThan(max.y - 0.01)
  // and its outline is not quite true
  const edge = corners.filter((p) => p.y === max.y && Math.abs(p.x) < 0.05).map((p) => Math.abs(p.z))
  expect(Math.max(...edge) - Math.min(...edge)).toBeGreaterThan(0.01)
})

test('slabs are laid along the road they are on', () => {
  for (const s of scatterDetail(paved((_x, z) => Math.abs(z - 10) < 2), middle)) expect(Math.abs(Math.sin(s.turn))).toBeLessThan(0.1) // long side along it
  // the ground here is gravel all over: only what is on the road itself tells
  const slanting = scatterDetail(paved((x, z) => Math.abs(x - z) < 3), middle).filter((s) => Math.abs(s.x - s.z) < 2)
  expect(slanting.length).toBeGreaterThan(30)
  for (const s of slanting) expect(Math.abs(turned(s.turn) - Math.PI / 4)).toBeLessThan(0.1)
})

test('a slab lies along the slope of the road', () => {
  const [mesh] = buildDetail(scatterDetail(paved(() => true, (x) => x), middle)) // a level up each tile eastward
  const matrix = new THREE.Matrix4()
  mesh.getMatrixAt(0, matrix)
  const up = new THREE.Vector3(0, 1, 0).transformDirection(matrix)
  expect(up.x).toBeCloseTo(-LEVEL_HEIGHT / Math.hypot(1, LEVEL_HEIGHT), 2)
  expect(up.z).toBeCloseTo(0, 2)
  // and none where the ground is too steep to lay one, as at the foot of a bank
  expect(scatterDetail(paved(() => true, (x) => x * 4), middle)).toEqual([])
})

test('grass and pebbles are flat sprites of a few triangles that stand on their spot', () => {
  const meshes = buildDetail(scatterDetail(fields, whole).filter((t) => t.kind !== 'pebble'))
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
  for (const mesh of buildDetail(scatterDetail(fields, whole).filter((t) => t.kind !== 'pebble'))) {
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

test('ground that is to have no huge rocks has none', () => {
  const bare = { ...drawnMap, spec: { ...drawnMap.spec, boulders: false } } as Ground
  expect(scatterDetail(bare, { x: 0, z: 0, w: 40, d: 40 }).filter((i) => i.kind === 'boulder')).toEqual([])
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

test('nothing grows where a house stands, however it is turned', () => {
  const diamond: [number, number][] = [[10, 5], [15, 10], [10, 15], [5, 10]]
  const meadow = { heightAt: () => 0, spec: { ...fields.spec, built: [diamond] } } as unknown as Ground
  const items = scatterDetail(meadow, { x: 0, z: 0, w: 20, d: 20 })
  const from = (i: { x: number; z: number }) => Math.abs(i.x - 10) + Math.abs(i.z - 10) // 5 along the walls
  expect(items.filter((i) => from(i) < 5.3)).toEqual([]) // not right against them either
  expect(items.filter((i) => from(i) < 6).length).toBeGreaterThan(0) // the corners of the box around it stay green
})

/** Level ground with one tree on it, its crown 6 tiles wide around 7, 7. */
const wood = { heightAt: () => 1, spec: { clean: true, trees: [{ x: 4, z: 4, w: 6, d: 6 }] } } as unknown as Ground

test('fallen leaves lie flat under the trees, and only there', () => {
  const leaves = scatterDetail(wood, area).filter((i) => i.kind === 'leaf')
  expect(leaves.length).toBeGreaterThan(50)
  for (const i of leaves) {
    expect(Math.hypot(i.x - 7, i.z - 7)).toBeLessThanOrEqual(4.25) // the crown, and well past it, where they can be seen
    expect(i.y).toBe(LEVEL_HEIGHT)
  }
  const [mesh] = buildDetail(leaves)
  mesh.geometry.computeBoundingBox()
  const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
  expect([size.y, mesh.castShadow]).toEqual([0, false])
  expect(size.x).toBeGreaterThan(size.z) // longer than wide
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  const halves = [0, 7].flatMap((x) => scatterDetail(wood, { x, z: 0, w: x ? 13 : 7, d: 20 }))
  expect(key(halves)).toEqual(key(leaves))
})

test('grass grows on a bank too, thinner the steeper it is, and none on bare soil', () => {
  const tufts = (steepness: number) => {
    const faces = fields.spec.faces!.map((f) => ({ ...f, bank: true, steepness }))
    return scatterDetail({ heightAt: () => 0, spec: { ...fields.spec, faces } } as unknown as Ground, whole).filter((i) => i.kind === 'tuft').length
  }
  expect(tufts(0)).toBeGreaterThan(0)
  expect(tufts(0.5) / tufts(0)).toBeCloseTo(0.75, 1)
  expect(tufts(2)).toBe(0)
})

test('the grass is thin under a tree, so that the leaves show', () => {
  const tufts = (trees: object[]) => scatterDetail({ heightAt: () => 0, spec: { ...fields.spec, trees } } as unknown as Ground, { x: 2, z: 2, w: 4, d: 4 }).filter((i) => i.kind === 'tuft').length
  expect(tufts([{ x: 0, z: 0, w: 8, d: 8 }])).toBeLessThan(tufts([]) / 2)
})

/** Level ground that can be walked on west of x = 10, and raised east of x = 20. */
const slopes = (overgrown: boolean) => ({
  heightAt: () => 2,
  spec: { clean: true, boulders: false, overgrown, walkable: (x: number) => x < 10, kerb: (x: number) => (x < 20 ? 0 : x < 30 ? 2 : 8) },
}) as unknown as Ground
const PLANTS = ['reed', 'fern', 'bloom', 'scrub', 'pine', 'bamboo']
const plants = (ground: Ground) => scatterDetail(ground, { x: 0, z: 0, w: 40, d: 40 }).filter((i) => PLANTS.includes(i.kind))

test('raised ground that cannot be walked on is grown over, with several kinds of plant', () => {
  const found = plants(slopes(true))
  expect(found.length).toBeGreaterThan(200)
  expect(Math.min(...found.map((i) => i.x))).toBeGreaterThanOrEqual(20) // not on what is walked on, nor on what is flat
  expect(new Set(found.map((i) => i.kind))).toEqual(new Set(PLANTS))
  expect(plants(slopes(false))).toEqual([])
})

test('each kind of plant has a shape, and stands as high as a clump of grass or more', () => {
  const meshes = buildDetail(plants(slopes(true)))
  expect(meshes).toHaveLength(PLANTS.length)
  for (const mesh of meshes) {
    mesh.geometry.computeBoundingBox()
    expect(mesh.geometry.boundingBox!.max.y).toBeGreaterThan(0.1)
  }
})

test('pines and bamboo stand above the grass, fewer than it, and back from what is walked on', () => {
  const found = plants(slopes(true))
  const tall = found.filter((i) => i.kind === 'pine' || i.kind === 'bamboo')
  expect(tall.length).toBeGreaterThan(5)
  expect(tall.length).toBeLessThan(found.length / 5)
  for (const mesh of buildDetail(tall)) {
    mesh.geometry.computeBoundingBox()
    expect(mesh.geometry.boundingBox!.max.y).toBeGreaterThan(1.5)
  }
  expect(Math.min(...tall.map((i) => i.x))).toBeGreaterThanOrEqual(20)
})

test('a road is kept clear of rocks, plants, stones and leaves, on the slope or off it', () => {
  const road = (x: number) => x >= 20 && x < 30
  const climbing = { ...slope(0.6, { overgrown: true, bounds: { x: 0, z: 0, w: 1, d: 1 }, walkable: () => false, kerb: () => 2, trees: [{ x: 22, z: 4, w: 6, d: 6 }], road }) }
  const found = scatterDetail(climbing, { x: 0, z: 0, w: 40, d: 40 })
  expect(found.filter((i) => road(i.x))).toEqual([])
  expect(found.filter((i) => !road(i.x)).length).toBeGreaterThan(100)
  // not even reaching over its edge
  expect(found.filter((i) => i.kind === 'boulder' && i.x + i.size / 2 > 20 && i.x - i.size / 2 < 30)).toEqual([])
})

/** A box from 5 to 15 both ways. */
const box: [number, number][] = [[5, 5], [15, 5], [15, 15], [5, 15]]
const inBox = (i: { x: number; z: number }) => i.x > 5 && i.x < 15 && i.z > 5 && i.z < 15

test('what is excluded from a box does not lie in it, and the rest still does', () => {
  const ground = (what: string[]) => slope(0.6, { excluded: [{ floor: box, what }] })
  const inside = (what: string[]) => new Set(scatterDetail(ground(what), area).filter(inBox).map((i) => i.kind))
  expect(inside([])).toEqual(new Set(['scrub', 'brush', 'stone']))
  expect(inside(['bush'])).toEqual(new Set(['stone']))
  expect(inside(['rock'])).toEqual(new Set(['scrub', 'brush']))
  expect(scatterDetail(ground(['rock', 'bush']), area).filter(inBox)).toEqual([])
  expect(scatterDetail(ground(['rock', 'bush']), area).length).toBeGreaterThan(100) // outside it
})

test('grass and gravel are excluded apart from one another, and no big rock reaches into a box', () => {
  const ground = (what: string[]) => ({ ...fields, spec: { ...fields.spec, excluded: [{ floor: box, what }] } }) as unknown as Ground
  const kinds = (what: string[]) => new Set(scatterDetail(ground(what), whole).filter((i) => i.x > 5 && i.x < 15 && i.z > 5).map((i) => i.kind))
  expect(kinds(['grass'])).toEqual(new Set(['pebble']))
  expect(kinds(['gravel'])).toEqual(new Set(['tuft']))
  const walled = { ...drawnMap, spec: { ...drawnMap.spec, excluded: [{ floor: [[22, 0], [28, 0], [28, 40], [22, 40]], what: ['rock'] }] } } as unknown as Ground
  for (const { x, size } of scatterDetail(walled, { x: 0, z: 0, w: 40, d: 40 }).filter((i) => i.kind === 'boulder')) {
    expect(x + size / 2 <= 22 || x - size / 2 >= 28).toBe(true)
  }
})

test('stones stand out of the road by different amounts', () => {
  const [mesh] = buildDetail(gravel())
  const [matrix, scale] = [new THREE.Matrix4(), new THREE.Vector3()]
  const high = Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, matrix)
    matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), scale)
    return scale.y / scale.x
  })
  expect(Math.max(...high) / Math.min(...high)).toBeGreaterThan(3)
  expect(Math.max(...high)).toBeLessThan(1.6)
  // and a raised one shows a side
  const normal = mesh.geometry.getAttribute('normal')
  expect(Math.min(...Array.from({ length: normal.count }, (_, i) => normal.getY(i)))).toBeLessThan(0.9)
})

test('a cobble is cut in flat faces of different light', () => {
  const [{ geometry }] = buildDetail(scatterDetail(fields, whole).filter((t) => t.kind === 'cobble'))
  const light = geometry.getAttribute('color')
  const corners = geometry.index ? Array.from(geometry.index.array) : [...Array(light.count).keys()]
  const faces = Array.from({ length: corners.length / 3 }, (_, f) => new Set([0, 1, 2].map((k) => light.getX(corners[f * 3 + k]).toFixed(3))))
  expect(faces.filter((f) => f.size > 1)).toEqual([])
  expect(new Set(faces.flatMap((f) => [...f])).size).toBeGreaterThanOrEqual(4)
})

test('the rocks are cut with few flat faces, not rounded', () => {
  const [mesh] = buildDetail(boulders({ x: 0, z: 0, w: 40, d: 40 }))
  expect(mesh.geometry.getAttribute('position').count / 3).toBeLessThanOrEqual(20)
  expect((mesh.material as THREE.MeshLambertMaterial).flatShading).toBe(true)
})
