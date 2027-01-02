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

/** Four level squares of 10 x 10 tiles side by side: grass, gravel, rock and a map's own garden. */
const painted = [[1], [3], [4], [6, '#567a30', 'garden']].flatMap(([kind, color, name], i) => {
  const [w, e] = [i * 10, i * 10 + 10]
  const face = (...points: [number, number][]) => ({ points, kind: kind as number, steepness: 0, ...(color ? { color: color as string, zones: [name as string] } : {}) })
  return [face([w, 0], [w, 10], [e, 10]), face([w, 0], [e, 10], [e, 0])]
})
const fields = { heightAt: () => 0, spec: { faces: painted, clean: true } } as unknown as Ground
const whole = { x: 0, z: 0, w: 40, d: 10 }

test('grass stands thick in short tufts with bushes, and pebbles lie on gravel, even where the ground is kept clean', () => {
  const items = scatterDetail(fields, whole)
  const squares = (kind: string) => [0, 1, 2, 3].map((i) => items.filter((t) => t.kind === kind && Math.floor(t.x / 10) === i).length / 100)
  const [blades, pebbles] = [squares('lawn'), squares('pebble')]
  expect(items.filter((t) => t.x < 30 && !['lawn', 'bush', 'shrub', 'pebble', 'cobble'].includes(t.kind))).toEqual([])
  expect(blades[0]).toBeGreaterThanOrEqual(35) // a tile: very thick
  expect(blades[0]).toBeLessThan(45)
  expect([blades[1], blades[2], blades[3]]).toEqual([0, 0, 0]) // the garden has plants of its own
  expect(squares('bush')[0] + squares('shrub')[0]).toBeGreaterThan(0.4)
  expect(pebbles[1]).toBeGreaterThanOrEqual(6)
  expect([pebbles[0], pebbles[2], pebbles[3]]).toEqual([0, 0, 0])
})

test('the grass by a fence is of uneven height, mostly short with some twice as tall', () => {
  const blades = scatterDetail(fields, whole).filter((i) => i.kind === 'lawn')
  const tall = blades.map((i) => i.tall!)
  expect(Math.min(...tall)).toBeGreaterThanOrEqual(0.7)
  expect(Math.min(...tall)).toBeLessThan(0.75)
  expect(Math.max(...tall)).toBeGreaterThan(1.9)
  expect(Math.max(...tall)).toBeLessThanOrEqual(2)
  expect(tall.filter((t) => t < 1.2).length).toBeGreaterThan(0.55 * tall.length)
  // drawn so: as high as that, and no wider for it
  const [mesh] = buildDetail(blades)
  const matrix = new THREE.Matrix4()
  mesh.getMatrixAt(0, matrix)
  const [across, up] = [0, 1].map((k) => new THREE.Vector3().setFromMatrixColumn(matrix, k).length())
  expect(up / across).toBeCloseTo(blades[0].tall!, 4)
  const shader = { vertexShader: THREE.ShaderLib.lambert.vertexShader } as THREE.WebGLProgramParametersWithUniforms
  ;(mesh.material as THREE.Material).onBeforeCompile(shader, null!)
  expect(shader.vertexShader).toContain('length(instanceMatrix[1].xyz)')
})

test('grass has the colour of the ground it grows on', () => {
  expect(new Set(scatterDetail(fields, { x: 0, z: 0, w: 10, d: 10 }).map((t) => t.color))).toEqual(new Set(['#7eac4c']))
})

test('tufts and pebbles are in the same places whichever piece of ground they are built with', () => {
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  const halves = [0, 20].flatMap((x) => scatterDetail(fields, { x, z: 0, w: 20, d: 10 }))
  expect(key(halves)).toEqual(key(scatterDetail(fields, whole)))
})

test('a tuft is blades standing up and gravel is flat slabs lying down, each drawn many at a time', () => {
  const meshes = buildDetail(scatterDetail(fields, whole).filter((t) => t.kind === 'lawn' || t.kind === 'pebble'))
  expect(meshes).toHaveLength(2)
  const sizes = meshes.map((mesh) => {
    mesh.geometry.computeBoundingBox()
    const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
    return { x: size.x, z: size.z, high: size.y, count: mesh.count }
  })
  const [tuft, slab] = sizes.sort((a, b) => b.high - a.high)
  expect(tuft.high).toBeGreaterThan(0.15) // to the ankle, at its usual size
  expect(tuft.high).toBeLessThan(0.23)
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
  const meshes = buildDetail(scatterDetail(fields, whole).filter((t) => t.kind === 'lawn' || t.kind === 'cobble'))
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
  for (const mesh of buildDetail(scatterDetail(fields, whole).filter((t) => ['lawn', 'cobble', 'tallgrass', 'alang'].includes(t.kind)))) {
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
    return scatterDetail({ heightAt: () => 0, spec: { ...fields.spec, faces } } as unknown as Ground, whole).filter((i) => i.kind === 'lawn').length
  }
  expect(tufts(0)).toBeGreaterThan(0)
  expect(tufts(0.5) / tufts(0)).toBeCloseTo(0.75, 1)
  expect(tufts(2)).toBe(0)
})

test('the grass is thin under a tree, so that the leaves show', () => {
  const tufts = (trees: object[]) => scatterDetail({ heightAt: () => 0, spec: { ...fields.spec, trees } } as unknown as Ground, { x: 2, z: 2, w: 4, d: 4 }).filter((i) => i.kind === 'lawn').length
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
  expect(kinds(['grass'])).toEqual(new Set(['pebble', 'bush', 'shrub']))
  expect(kinds(['gravel', 'bush'])).toEqual(new Set(['lawn']))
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

/** The third square of the fields is the map's own garden. */
const plot = { x: 30, z: 0, w: 10, d: 10 }
const growing = (ground: Ground = fields, area = plot) => scatterDetail(ground, area)
const of = (items: { kind: string }[], ...kinds: string[]) => items.filter((i) => kinds.includes(i.kind)).length

test('a garden is grown thick with tall grass and alang-alang, and with tall bushes', () => {
  const found = growing()
  expect(new Set(found.map((i) => i.kind))).toEqual(new Set(['tallgrass', 'alang', 'bush', 'shrub']))
  expect(of(found, 'tallgrass', 'alang')).toBeGreaterThan(320) // many still, on a hundred tiles, but no more than it takes
  expect(of(found, 'tallgrass', 'alang')).toBeLessThan(500)
  expect(of(found, 'alang')).toBeGreaterThan(55)
  expect(of(found, 'bush', 'shrub')).toBeGreaterThan(5)
  expect(of(found, 'bush', 'shrub')).toBeLessThan(20)
  // taller than those among the grass by a fence
  const high = (items: ReturnType<typeof growing>) => items.filter((i) => i.kind === 'bush' || i.kind === 'shrub').map((i) => i.size * (0.2 + 1.2 * i.relief!))
  expect(Math.min(...high(found))).toBeGreaterThan(Math.max(...high(scatterDetail(fields, { x: 0, z: 0, w: 10, d: 10 }))))
})

test('a garden grows unevenly: alang-alang in drifts, thick and thin places, and no two plants the same size', () => {
  const wide = { x: 30, z: 0, w: 10, d: 60 }
  const long = { heightAt: () => 0, spec: { faces: [{ points: [[30, 0], [30, 60], [40, 60]], kind: 6, steepness: 0, color: '#567a30', zones: ['garden'] }, { points: [[30, 0], [40, 60], [40, 0]], kind: 6, steepness: 0, color: '#567a30', zones: ['garden'] }], clean: true } } as unknown as Ground
  const found = growing(long, wide)
  const blocks = (...kinds: string[]) => Array.from({ length: 24 }, (_, n) => of(found.filter((i) => Math.floor((i.x - 30) / 5) === n % 2 && Math.floor(i.z / 5) === Math.floor(n / 2)), ...kinds))
  const alang = blocks('alang')
  expect(Math.min(...alang)).toBeLessThanOrEqual(2)
  expect(Math.max(...alang)).toBeGreaterThan(9)
  const all = blocks('tallgrass', 'alang')
  expect(Math.max(...all) / Math.max(1, Math.min(...all))).toBeGreaterThan(1.2) // thick everywhere, thicker in places
  const sizes = found.map((i) => i.size)
  expect(Math.max(...sizes) / Math.min(...sizes)).toBeGreaterThan(2)
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  expect(key([0, 23].flatMap((z) => growing(long, { x: 30, z, w: 10, d: z ? 37 : 23 })))).toEqual(key(found))
})

test('of a garden, alang-alang and bushes are the sparser plants, among the tall grass', () => {
  const long = { heightAt: () => 0, spec: { faces: [[[30, 0], [30, 60], [40, 60]], [[30, 0], [40, 60], [40, 0]]].map((points) => ({ points, kind: 6, steepness: 0, color: '#567a30', zones: ['garden'] })), clean: true } } as unknown as Ground
  const found = growing(long, { x: 30, z: 0, w: 10, d: 60 }) // 600 tiles
  expect(of(found, 'tallgrass')).toBeGreaterThan(1850)
  expect(of(found, 'alang')).toBeGreaterThan(590) // three fifths of one to a tile and a bit
  expect(of(found, 'alang')).toBeLessThan(730)
  expect(of(found, 'bush', 'shrub')).toBeGreaterThan(45) // about one to eight tiles
  expect(of(found, 'bush', 'shrub')).toBeLessThan(85)
})

test('nothing of a garden reaches over a road, and what is excluded does not grow', () => {
  const road = (x: number) => x >= 34 && x < 36
  const beside = { ...fields, spec: { ...fields.spec, road } } as unknown as Ground
  for (const i of growing(beside)) expect(road(i.x - 0.25) || road(i.x + 0.25)).toBe(false)
  const without = (what: string) => new Set(growing({ ...fields, spec: { ...fields.spec, excluded: [{ floor: [[25, -5], [45, -5], [45, 15], [25, 15]], what: [what] }] } } as unknown as Ground).map((i) => i.kind))
  expect(without('grass')).toEqual(new Set(['bush', 'shrub']))
  expect(without('bush')).toEqual(new Set(['tallgrass', 'alang']))
})

const shape = (kind: string) => {
  const [mesh] = buildDetail(growing().filter((i) => i.kind === kind))
  mesh.geometry.computeBoundingBox()
  return { mesh, box: mesh.geometry.boundingBox! }
}

test('tall grass is over the grass by a fence, and alang-alang stands higher with white plumes', () => {
  const [tall, alang] = [shape('tallgrass'), shape('alang')]
  expect(tall.box.max.y).toBeGreaterThan(0.5)
  expect(alang.box.max.y).toBeGreaterThan(tall.box.max.y)
  expect(tall.box.max.y).toBeLessThan(0.75) // not as tall as it is thick
  expect(tall.box.max.x - tall.box.min.x).toBeGreaterThan(0.6)
  expect(alang.box.max.y).toBeLessThan(1.1) // not much over his head
  // anticlockwise as the camera sees them, or they would not be drawn
  for (const { geometry } of [tall.mesh, alang.mesh]) {
    const [at, corners] = [geometry.getAttribute('position'), Array.from(geometry.index!.array)]
    for (let t = 0; t < corners.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector2(at.getX(corners[t + k]), at.getY(corners[t + k])))
      expect(b.sub(a).cross(c.sub(a))).toBeGreaterThan(0)
    }
  }
  const at = alang.mesh.geometry.getAttribute('position')
  const colour = alang.mesh.geometry.getAttribute('color')
  const pale = Array.from({ length: at.count }, (_, i) => i).filter((i) => Math.min(colour.getX(i), colour.getY(i), colour.getZ(i)) > 0.6)
  expect(pale.length).toBeGreaterThan(9)
  for (const i of pale) expect(at.getY(i)).toBeGreaterThan(alang.box.max.y * 0.45) // at the top of the stalks
  // and the colour of each clump leaves them white
  const tint = new THREE.Color()
  alang.mesh.getColorAt(0, tint)
  expect(Math.max(tint.r, tint.g, tint.b) - Math.min(tint.r, tint.g, tint.b)).toBeLessThan(0.05)
})

test('bushes are solid and leafy all round, each its own height, and cast no shadow of their own', () => {
  for (const kind of ['bush', 'shrub']) {
    const { mesh, box } = shape(kind)
    const size = box.getSize(new THREE.Vector3())
    expect(size.x).toBeGreaterThan(0.4)
    expect(size.z).toBeGreaterThan(0.4)
    expect(size.y).toBeGreaterThan(0.25)
    expect(size.y).toBeLessThan(0.8)
    expect(mesh.geometry.getAttribute('position').count / 3).toBeGreaterThanOrEqual(60)
    expect(mesh.castShadow).toBe(false)
    const [matrix, scale] = [new THREE.Matrix4(), new THREE.Vector3()]
    const high = Array.from({ length: mesh.count }, (_, i) => {
      mesh.getMatrixAt(i, matrix)
      matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), scale)
      return scale.y / scale.x
    })
    expect(Math.max(...high) / Math.min(...high)).toBeGreaterThan(1.2)
  }
})

/** What hue each plant of a kind is given: green, yellowish or brownish. */
const tones = (kind: string, ground: Ground = fields, area = whole) => {
  const [mesh] = buildDetail(scatterDetail(ground, area).filter((i) => i.kind === kind))
  const colour = new THREE.Color()
  return Array.from({ length: mesh.count }, (_, n) => {
    mesh.getColorAt(n, colour)
    const { h, s } = colour.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace)
    return h * 360 > 68 ? 'green' : h * 360 > 46 && s > 0.35 ? 'yellow' : 'brown'
  })
}

test('the grass of a garden is green for the most part, with yellowish among it', () => {
  const found = tones('tallgrass')
  const share = (tone: string) => found.filter((t) => t === tone).length / found.length
  expect(share('green')).toBeGreaterThan(0.45)
  expect(share('yellow')).toBeGreaterThan(0.08)
})

test.each(['lawn', 'tallgrass', 'alang', 'frond'])('a %s has at its root the colour of the ground it grows on', (kind) => {
  const items = scatterDetail(kind === 'frond' ? jungle : fields, whole).filter((i) => i.kind === kind)
  const [mesh] = buildDetail(items)
  const [at, root] = [mesh.geometry.getAttribute('position'), mesh.geometry.getAttribute('root')]
  for (let i = 0; i < at.count; i++) if (at.getY(i) === 0) expect(root.getX(i)).toBe(1)
  expect(Math.min(...Array.from({ length: at.count }, (_, i) => root.getX(i)))).toBe(0)
  const ground = mesh.geometry.getAttribute('ground')
  const own = new THREE.Color(items[0].color)
  expect([ground.getX(0), ground.getY(0), ground.getZ(0)].map((v) => v.toFixed(3))).toEqual([own.r, own.g, own.b].map((v) => v.toFixed(3)))
  const shader = { vertexShader: THREE.ShaderLib.lambert.vertexShader } as THREE.WebGLProgramParametersWithUniforms
  ;(mesh.material as THREE.Material).onBeforeCompile(shader, null!)
  expect(shader.vertexShader).toContain('mix(vColor.rgb, ground, root)')
})

test('what a mesh of grass holds for its own is let go with it', () => {
  const [mesh] = buildDetail(scatterDetail(fields, whole).filter((i) => i.kind === 'lawn'))
  let gone = false
  mesh.geometry.addEventListener('dispose', () => (gone = true))
  mesh.dispose()
  expect(gone).toBe(true)
})

/** The squares of the fields, the last of them drawn over with other zones. */
const drawn = (kind: number, color: string, ...zones: string[]) => ({ heightAt: () => 0, spec: { faces: fields.spec.faces!.map((f) => (f.color ? { ...f, kind, color, zones } : f)), clean: true } }) as unknown as Ground
const soil = drawn(6, '#5e3b24', 'soil@residential')
const jungle = drawn(6, '#18290f', 'forest')
const yard = () => scatterDetail(soil, plot)
const meshOf = (kind: string) => buildDetail(yard().filter((i) => i.kind === kind))[0]
const coloursOf = (mesh: THREE.InstancedMesh) => Array.from({ length: mesh.count }, (_, n) => {
  const colour = new THREE.Color()
  mesh.getColorAt(n, colour)
  return colour
})
const far = (a: THREE.Color, b: THREE.Color) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b)

test('soil is heaped with clumps of many sizes, and nothing grows on it', () => {
  const found = yard()
  expect(new Set(found.map((i) => i.kind))).toEqual(new Set(['clod']))
  expect(new Set(found.map((i) => i.color))).toEqual(new Set(['#5e3b24']))
  expect(found.length).toBeGreaterThan(700) // over 100 tiles: heaped everywhere
  expect(Math.max(...found.map((i) => i.size)) / Math.min(...found.map((i) => i.size))).toBeGreaterThan(3)
})

test('a clump of soil is a small uneven lump in nearly the colour of the ground', () => {
  const mesh = meshOf('clod')
  mesh.geometry.computeBoundingBox()
  const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
  const widest = Math.max(...yard().filter((i) => i.kind === 'clod').map((i) => i.size))
  expect(size.x * widest).toBeLessThan(0.5) // tiles
  expect(size.y).toBeLessThan(size.x)
  const ground = new THREE.Color('#5e3b24')
  for (const colour of coloursOf(mesh)) expect(far(colour, ground)).toBeLessThan(0.08)
  expect(Math.max(...coloursOf(mesh).map((colour) => far(colour, ground)))).toBeGreaterThan(0.045) // and yet to be seen on it
})

test('the grass by a fence is very near the colour of its ground', () => {
  const ground = new THREE.Color('#7eac4c')
  const [mesh] = buildDetail(scatterDetail(fields, whole).filter((i) => i.kind === 'lawn'))
  for (const colour of coloursOf(mesh)) expect(far(colour, ground)).toBeLessThan(0.12)
})

test('a forest is dark ground that great leaves come out of, none reaching over a road', () => {
  const found = scatterDetail(jungle, plot)
  expect(new Set(found.map((i) => i.kind))).toEqual(new Set(['frond', 'broadleaf']))
  expect(found.length).toBeGreaterThan(120) // over 100 tiles
  expect(found.length).toBeLessThan(180)
  for (const mesh of buildDetail(found)) {
    mesh.geometry.computeBoundingBox()
    const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
    expect(size.y).toBeGreaterThan(0.6) // well over a tile's half, at their usual size
    expect(size.x).toBeGreaterThan(0.9)
    const [at, corners] = [mesh.geometry.getAttribute('position'), Array.from(mesh.geometry.index!.array)]
    for (let t = 0; t < corners.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector2(at.getX(corners[t + k]), at.getY(corners[t + k])))
      expect(b.sub(a).cross(c.sub(a))).toBeGreaterThan(0)
    }
  }
  const road = (x: number) => x >= 34 && x < 36
  for (const i of scatterDetail({ ...jungle, spec: { ...jungle.spec, road } } as unknown as Ground, plot)) expect(road(i.x - 0.5) || road(i.x + 0.5)).toBe(false)
})

test('where zones overlap, what each of them grows is there', () => {
  const both = scatterDetail(drawn(6, '#667a34', 'soil@residential', 'grass@residential'), plot)
  expect(new Set(both.map((i) => i.kind))).toEqual(new Set(['clod', 'lawn', 'bush', 'shrub']))
})

test('nothing grows for a zone that is not described, nor in water though it lies over a garden', () => {
  expect(scatterDetail(drawn(6, '#aa2200', 'lava'), plot)).toEqual([])
  expect(scatterDetail(drawn(5, '#2f6fd6', 'garden', 'water'), plot)).toEqual([])
})

const path = { points: [[2, 5], [18, 5]] as [number, number][], width: 1.5 }
const trodden = { ...fields, spec: { ...fields.spec, trails: [path] } } as unknown as Ground
const steps = (area = whole) => scatterDetail(trodden, area).filter((i) => i.kind === 'step')

test('a path is strewn with many flat little stones, each where it fell', () => {
  const found = steps().sort((a, b) => a.x - b.x)
  expect(found.length).toBeGreaterThan(75) // over 16 tiles of path
  expect(found.length).toBeLessThan(130)
  for (const s of found) {
    expect(Math.abs(s.z - 5)).toBeLessThan(0.75) // none off the path
    expect(s.size).toBeGreaterThan(0.27)
    expect(s.size).toBeLessThan(0.5) // half a stepping stone of old
    expect(s.across!).toBeGreaterThan(0.2)
    expect(s.across!).toBeLessThan(0.4)
  }
  expect(found.filter((s) => Math.abs(s.z - 5) > 0.35).length / found.length).toBeGreaterThan(0.35) // over all its width
  expect(new Set(found.map((s) => s.turn.toFixed(1))).size).toBeGreaterThan(40) // turned every way
  const gaps = found.slice(1).map((s, i) => s.x - found[i].x)
  expect(Math.max(...gaps)).toBeGreaterThan(3 * Math.min(...gaps) + 0.05) // in no row
  expect(scatterDetail(fields, whole).filter((i) => i.kind === 'step')).toEqual([])
  const geometry = buildDetail(found)[0].geometry
  geometry.computeBoundingBox()
  const size = geometry.boundingBox!.getSize(new THREE.Vector3())
  const [matrix, scale] = [new THREE.Matrix4(), new THREE.Vector3()]
  buildDetail(found)[0].getMatrixAt(0, matrix)
  matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), scale)
  expect(size.y * scale.y).toBeLessThan(0.05) // lying flat, hardly over the ground
  expect(size.y * scale.y).toBeLessThan(0.15 * size.x * scale.x)
})

test('the stepping stones are the same in whichever piece of ground they are built', () => {
  const key = (items: { x: number; z: number }[]) => items.map((i) => `${i.x},${i.z}`).sort()
  expect(key([...steps({ x: 0, z: 0, w: 9, d: 10 }), ...steps({ x: 9, z: 0, w: 31, d: 10 })])).toEqual(key(steps()))
  const [mesh] = buildDetail(steps())
  expect([mesh.castShadow, mesh.receiveShadow]).toEqual([false, true])
})

test('the leaves of a bush are lumps of uneven faces, not cubes', () => {
  for (const kind of ['bush', 'shrub']) {
    const at = shape(kind).mesh.geometry.getAttribute('position')
    const corner = (i: number) => new THREE.Vector3().fromBufferAttribute(at, i)
    const faces = Array.from({ length: at.count / 3 }, (_, f) => {
      const [a, b, c] = [0, 1, 2].map((k) => corner(3 * f + k))
      return b.sub(a).cross(c.sub(a)).normalize().toArray().map((v) => v.toFixed(3)).join()
    })
    expect(new Set(faces).size / faces.length).toBeGreaterThan(0.85)
  }
})

test('stepping stones are flat uneven polygons of five to eight corners, not rectangles', () => {
  const meshes = buildDetail(steps())
  const corners = meshes.map(({ geometry }) => {
    const at = geometry.getAttribute('position')
    const top = new Map<string, number>() // the corners of its flat top, round the middle of it
    for (let i = 0; i < at.count; i++) {
      const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]
      if (y > 0 && Math.hypot(x, z) > 0.05) top.set(`${x.toFixed(3)},${z.toFixed(3)}`, Math.hypot(x, z / 0.72))
    }
    const far = [...top.values()]
    expect(Math.max(...far) / Math.min(...far)).toBeGreaterThan(1.1) // uneven
    geometry.computeBoundingBox()
    const size = geometry.boundingBox!.getSize(new THREE.Vector3())
    expect(size.y).toBeLessThan(0.2 * size.x) // flat
    return top.size
  })
  expect(Math.min(...corners)).toBeGreaterThanOrEqual(5)
  expect(Math.max(...corners)).toBeLessThanOrEqual(8)
  expect(new Set(corners).size).toBeGreaterThanOrEqual(3)
  expect(meshes.reduce((sum, mesh) => sum + mesh.count, 0)).toBe(steps().length)
})

/** The triangles of one of a shape. */
const faces = (geometry: THREE.BufferGeometry) => (geometry.index ?? geometry.attributes.position).count / 3
/** Those of all that is drawn for a field of a hundred tiles, to a tile. */
const toATile = (ground: Ground) => buildDetail(scatterDetail(ground, plot)).reduce((sum, mesh) => sum + mesh.count * faces(mesh.geometry), 0) / 100

test('ornament is cheap to draw: few triangles to a plant, and to a tile of garden or of jungle', () => {
  const most = { tallgrass: 18, alang: 36, frond: 32, broadleaf: 20, bush: 80, shrub: 60 }
  for (const [kind, count] of Object.entries(most)) {
    const [mesh] = buildDetail(scatterDetail(kind === 'frond' || kind === 'broadleaf' ? jungle : fields, plot).filter((i) => i.kind === kind))
    expect([kind, faces(mesh.geometry) <= count]).toEqual([kind, true])
    if (kind === 'bush' || kind === 'shrub') expect(mesh.castShadow).toBe(false) // a shadow would draw them all again
  }
  expect(toATile(fields)).toBeLessThan(160)
  expect(toATile(jungle)).toBeLessThan(45)
})

test('a plant is darker the lower down it is', () => {
  for (const kind of ['tallgrass', 'alang', 'frond', 'broadleaf', 'bush', 'shrub']) {
    const [mesh] = buildDetail(scatterDetail(kind === 'frond' || kind === 'broadleaf' ? jungle : fields, plot).filter((i) => i.kind === kind))
    const { position, color } = mesh.geometry.attributes
    const high = Math.max(...Array.from({ length: position.count }, (_, i) => position.getY(i)))
    const light = (from: number, to: number) => {
      const found = Array.from({ length: position.count }, (_, i) => i).filter((i) => position.getY(i) >= from * high && position.getY(i) <= to * high)
      return found.reduce((sum, i) => sum + color.getX(i) + color.getY(i) + color.getZ(i), 0) / found.length
    }
    expect([kind, light(0, 0.3) < 0.65 * light(0.65, 1)]).toEqual([kind, true])
  }
})
