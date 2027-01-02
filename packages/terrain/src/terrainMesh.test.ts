// @vitest-environment node
import * as THREE from 'three'
import type { Ground } from './ground'
import { LEVEL_HEIGHT } from './terrain'
import { buildGround, buildWater, facesWithin, SLOPE_SHADES } from './terrainMesh'
import { faceColor, KINDS } from './zones'

const color = 0x808080
const region = {
  heightAt: (x: number, z: number) => x * 2 + z,
  spec: { colors: { base: color, alt: color, high: color }, paleBetween: [50, 60] },
} as unknown as Ground

test('each half unit cell is four triangles from its sides to its middle', () => {
  const g = buildGround(region, { x: 0, z: 0, w: 1, d: 1 })
  const position = g.getAttribute('position')
  const index = g.getIndex()!
  expect(position.count).toBe(9 + 4) // corners, then middles
  expect(index.count).toBe(4 * 4 * 3)
  const isMiddle = (n: number) => position.getX(n) % 0.5 !== 0
  for (let t = 0; t < index.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map((i) => index.getX(t + i))
    expect([a, b, c].filter(isMiddle)).toHaveLength(1)
    // it faces up
    const up = (position.getZ(b) - position.getZ(a)) * (position.getX(c) - position.getX(a)) - (position.getX(b) - position.getX(a)) * (position.getZ(c) - position.getZ(a))
    expect(up).toBeGreaterThan(0)
  }
  for (let n = 0; n < position.count; n++) expect(position.getY(n)).toBeCloseTo((position.getX(n) * 2 + position.getZ(n)) * LEVEL_HEIGHT)
})

test('the drawn ground is exactly the ground that is walked on', () => {
  const step = { ...region, heightAt: (x: number) => (x >= 0.5 ? 1 : 0) } as unknown as Ground
  const position = buildGround(step, { x: 0, z: 0, w: 1, d: 1 }).getAttribute('position')
  const levelAt = (x: number) => position.getY([...Array(position.count).keys()].find((n) => position.getX(n) === x && position.getZ(n) === 0)!) / LEVEL_HEIGHT
  expect([0, 0.5, 1].map(levelAt)).toEqual([0, 1, 1])
})

test('ground colours are averaged with their neighbours, so painted edges are not jagged', () => {
  // flat, one colour, and sand painted hard from x = 0.5 on
  const painted = { ...region, heightAt: () => 0, spec: { ...region.spec, sand: (x: number) => (x >= 0.5 ? 1 : 0) } } as unknown as Ground
  const g = buildGround(painted, { x: 0, z: 0, w: 1, d: 1 })
  const [position, colors] = [g.getAttribute('position'), g.getAttribute('color')]
  const redAt = (x: number, z: number) => colors.getX([...Array(position.count).keys()].find((n) => position.getX(n) === x && position.getZ(n) === z)!)
  const mixed = (sand: number) => new THREE.Color(color).lerp(new THREE.Color(0xe0cd98), sand).r
  for (const [x, sand] of [[0, 0.25], [0.5, 0.75], [1, 1]]) expect(redAt(x, 0.5)).toBeCloseTo(mixed(sand))
  // the middle of a cell is between its corners, not the one colour painted there
  expect(redAt(0.25, 0.25)).toBeCloseTo((redAt(0, 0) + redAt(0.5, 0) + redAt(0, 0.5) + redAt(0.5, 0.5)) / 4)
  expect(redAt(0.75, 0.25)).toBeCloseTo((redAt(0.5, 0) + redAt(1, 0) + redAt(0.5, 0.5) + redAt(1, 0.5)) / 4)
})

test('the ground is coloured by its steepness, rise over run', () => {
  const green = 0x80b050
  const spec = { colors: { base: green, alt: green, high: green }, paleBetween: [50, 60] }
  /** The balance of red, green and blue, which the sunlight on a slope leaves alone. */
  const balance = (r: number, g: number, b: number) => [r, g, b].map((v) => v / (r + g + b))
  const at = (percent: number) => {
    const slope = percent / 100 / LEVEL_HEIGHT // levels per tile
    const colors = buildGround({ heightAt: (_x: number, z: number) => z * slope, spec } as unknown as Ground, { x: 0, z: 0, w: 1, d: 1 }).getAttribute('color')
    return balance(colors.getX(4), colors.getY(4), colors.getZ(4))
  }
  const shade = (hex: number) => balance(...new THREE.Color(hex).toArray() as [number, number, number]).map((v) => expect.closeTo(v, 3))
  const [darkGreen, sandy, earth, gray] = SLOPE_SHADES
  const chart = [[0, green], [7, green], [13, darkGreen], [34, darkGreen], [47, sandy], [68, sandy], [95, earth], [170, earth], [240, gray]]
  for (const [percent, hex] of chart) expect([percent, at(percent)]).toEqual([percent, shade(hex)])
})

const faceted = {
  heightAt: (x: number, z: number) => x * 2 + z,
  spec: {
    colors: { base: color, alt: color, high: color }, paleBetween: [50, 60],
    faces: [
      { points: [[0, 0], [0, 2], [2, 2]], kind: 2, steepness: 0 },
      { points: [[0, 0], [2, 2], [2, 0]], kind: 4, steepness: 0 },
    ],
  },
} as unknown as Ground

test('ground with triangles of its own is drawn as them, each in one colour of its kind', () => {
  const g = buildGround(faceted, { x: 0, z: 0, w: 2, d: 2 })
  const [position, colors] = [g.getAttribute('position'), g.getAttribute('color')]
  expect(position.count).toBe(2 * 9 * 3) // each triangle is cut into nine, so that it can follow flat places
  for (let n = 0; n < position.count; n++) expect(position.getY(n)).toBeCloseTo((position.getX(n) * 2 + position.getZ(n)) * LEVEL_HEIGHT)
  for (let t = 0; t < position.count; t += 3) {
    const [a, b, c] = [t, t + 1, t + 2]
    const up = (position.getZ(b) - position.getZ(a)) * (position.getX(c) - position.getX(a)) - (position.getX(b) - position.getX(a)) * (position.getZ(c) - position.getZ(a))
    expect(up).toBeGreaterThan(0)
  }
  const hexOf = (kind: number) => new THREE.Color(faceColor(kind, Math.hypot(2, 1) * LEVEL_HEIGHT)).getHex()
  const colorOf = (n: number) => new THREE.Color(colors.getX(n), colors.getY(n), colors.getZ(n)).getHex()
  expect(new Set(Array.from({ length: 27 }, (_, n) => colorOf(n)))).toEqual(new Set([hexOf(2)])) // sand
  expect(colorOf(27)).toBe(hexOf(4)) // rock
})

test('the triangles are split into blocks of 10 x 10 tiles, by where their middles are', () => {
  const face = (x: number, z: number) => ({ points: [[x - 1, z - 1], [x - 1, z + 2], [x + 2, z - 1]] as [number, number][], kind: 0, steepness: 0 })
  const faces = [face(-5, -5), face(3, 3), face(9.5, 3), face(10, 3), face(25, 14)]
  const within = facesWithin(faces)
  const at = (x: number, z: number, w = 10, d = 10) => within({ x, z, w, d }).map((f) => faces.indexOf(f))
  expect([at(0, 0), at(10, 0), at(-10, -10), at(20, 10), at(30, 30)]).toEqual([[1, 2], [3], [0], [4], []])
  // any piece of ground, on the lines between blocks or not
  expect([at(5, 0, 6, 10), at(-10, -10, 40, 30).length]).toEqual([[2, 3], 5])
})

test('a triangle belongs to the piece of ground its middle is in', () => {
  expect(buildGround(faceted, { x: 1, z: 0, w: 1, d: 1 }).getAttribute('position').count).toBe(27)
})

test('water that runs down steeply is broken into white, level water keeps its colour', () => {
  const kind = KINDS.indexOf('water')
  const at = (x: number) => ({ kind, steepness: 0, points: [[x, 0], [x + 1, 0], [x, 1]] })
  const stream = {
    // level up to x = 10, then one unit up for each tile
    waterLevelAt: (x: number) => Math.max(0, x - 10) * 2,
    spec: { water: () => 1, faces: [at(2), at(20)] },
  } as unknown as Ground
  const color = buildWater(stream, { x: 0, z: 0, w: 30, d: 30 })!.getAttribute('color')
  const red = [0, 1, 2, 3, 4, 5].map((n) => color.getX(n))
  expect(red.slice(0, 3)).toEqual([1, 1, 1])
  expect(Math.min(...red.slice(3))).toBeGreaterThan(3) // red is what the water's blue lacks
})

test('a little water that stands up against its shore stays its own colour', () => {
  const kind = KINDS.indexOf('water')
  const pond = {
    // lifted by three quarters of a level over one corner, as over a bed that rises to the bank
    waterLevelAt: (x: number, z: number) => (x === 3 && z === 0 ? 0.75 : 0),
    spec: { water: () => 1, faces: [{ kind, steepness: 0, points: [[2, 0], [3, 0], [2, 1]] }] },
  } as unknown as Ground
  const color = buildWater(pond, { x: 0, z: 0, w: 30, d: 30 })!.getAttribute('color')
  expect([0, 1, 2].map((n) => color.getX(n))).toEqual([1, 1, 1])
})

/** One triangle that climbs 4 levels over a tile, told to be as steep as given. */
const steep = (steepness: number) => ({
  heightAt: () => 0,
  spec: { colors: { base: color, alt: color, high: color }, paleBetween: [50, 60], faceCuts: 1, faces: [{ points: [[0, 0], [0, 1], [1, 0]], kind: 0, steepness, levels: [0, 0, 4] }] },
}) as unknown as Ground

/** The triangles of a drawn piece of ground: where each is, and the colours of its corners. */
function drawn(ground: Ground) {
  const g = buildGround(ground, { x: 0, z: 0, w: 1, d: 1 })
  const [position, colors] = [g.getAttribute('position'), g.getAttribute('color')]
  return Array.from({ length: position.count / 3 }, (_, t) => [0, 1, 2].map((k) => {
    const n = t * 3 + k
    return { x: position.getX(n), level: position.getY(n) / LEVEL_HEIGHT, z: position.getZ(n), color: new THREE.Color(colors.getX(n), colors.getY(n), colors.getZ(n)).getHex() }
  }))
}

test('ground twice as steep as it runs shows its layers, level by level, as a dug bank does', () => {
  const found = drawn(steep(2))
  const layers = new Map<number, Set<number>>()
  for (const corners of found) {
    const layer = Math.floor(Math.min(...corners.map((c) => c.level)) / 0.5 + 1e-4)
    expect(Math.max(...corners.map((c) => c.level))).toBeLessThanOrEqual((layer + 1) * 0.5 + 1e-4) // it keeps within its layer
    for (const c of corners) layers.set(layer, (layers.get(layer) ?? new Set()).add(c.color))
  }
  expect(layers.size).toBe(8)
  expect([...layers.values()].every((c) => c.size === 1)).toBe(true)
  expect(new Set([...layers.values()].map((c) => [...c][0])).size).toBeGreaterThan(3)
  // nothing is lost or added in the cutting
  const area = found.reduce((sum, [a, b, c]) => sum + Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)) / 2, 0)
  expect(area).toBeCloseTo(0.5)
})

test('the layers come out of the ground little by little, from as steep as it runs', () => {
  expect(drawn(steep(1))).toHaveLength(1)
  const plain = drawn(steep(1))[0][0].color
  const strength = (rise: number) => {
    const low = drawn(steep(rise)).find((corners) => corners.every((c) => c.level <= 0.5 + 1e-4))!
    const [a, b] = [new THREE.Color(low[0].color), new THREE.Color(plain)]
    return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b)
  }
  expect(strength(1.25)).toBeGreaterThan(0)
  expect(strength(2)).toBeGreaterThan(strength(1.25) * 2)
  expect(strength(3)).toBeGreaterThanOrEqual(strength(2) * 0.8) // the colour beneath changes with the slope
})

test('steep ground takes the painting of stones, as strongly as its layers show', () => {
  const strength = (rise: number) => {
    const rock = buildGround(steep(rise), { x: 0, z: 0, w: 1, d: 1 }).getAttribute('rock')
    return [...new Set(Array.from({ length: rock.count }, (_, n) => rock.getX(n)))]
  }
  expect([1, 1.5, 3].map(strength)).toEqual([[0], [0.5], [1]])
})
