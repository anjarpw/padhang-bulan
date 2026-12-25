import { blankMask, stroke, type Mask } from './pathMask'
import { vectorize, type Mesh } from './vectorize'

const options = { edge: 1, rugged: 0.6 }

/** 24 x 24 tiles, 2 pixels to a tile, with a disc of radius 8 tiles painted in the middle. */
function disc(): Mask {
  const mask = blankMask(48, 48)
  stroke(mask, [24, 24], [24, 24], 32, 1)
  return mask
}

/** Negative for a triangle that faces up, with x east and z south. */
function signedArea({ vertices }: Mesh, [a, b, c]: number[]) {
  const [[ax, az], [bx, bz], [cx, cz]] = [vertices[a], vertices[b], vertices[c]]
  return ((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / 2
}
const totalArea = (mesh: Mesh, walkable?: boolean) =>
  mesh.triangles.reduce((sum, t, n) => (walkable === undefined || mesh.walkable[n] === walkable ? sum - signedArea(mesh, t) : sum), 0)

/** The vertices where walkable ground meets the rest. */
function outline(mesh: Mesh): [number, number][] {
  const on = new Set(mesh.triangles.flatMap((t, n) => (mesh.walkable[n] ? t : [])))
  const off = new Set(mesh.triangles.flatMap((t, n) => (mesh.walkable[n] ? [] : t)))
  return [...on].filter((v) => off.has(v)).map((v) => mesh.vertices[v])
}
const radii = (mesh: Mesh) => outline(mesh).map(([x, z]) => Math.hypot(x - 12, z - 12))
const spread = (values: number[]) => {
  const mean = values.reduce((a, b) => a + b) / values.length
  return Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length)
}

test('the triangles cover the whole area, walkable or not as painted', () => {
  const black = vectorize(blankMask(20, 12), options)
  expect(totalArea(black)).toBeCloseTo(10 * 6)
  expect(black.walkable.some(Boolean)).toBe(false)
  const white = blankMask(20, 12)
  white.pixels.fill(1)
  expect(vectorize(white, options).walkable.every(Boolean)).toBe(true)
})

test('the walkable triangles follow the painted shape', () => {
  const mesh = vectorize(disc(), options)
  expect(totalArea(mesh)).toBeCloseTo(24 * 24)
  expect(totalArea(mesh, true)).toBeGreaterThan(Math.PI * 64 * 0.9)
  expect(totalArea(mesh, true)).toBeLessThan(Math.PI * 64 * 1.1)
  for (const r of radii(mesh)) expect(Math.abs(r - 8)).toBeLessThan(1)
})

test('no triangle is flipped or a sliver, and neighbours share their edges', () => {
  for (const rugged of [0, 0.6, 1]) {
    const mesh = vectorize(disc(), { edge: 1.5, rugged })
    for (const t of mesh.triangles) expect(-signedArea(mesh, t)).toBeGreaterThan(0.05)
    const edges = new Map<string, number>()
    for (const [a, b, c] of mesh.triangles) {
      for (const [p, q] of [[a, b], [b, c], [c, a]]) edges.set(`${Math.min(p, q)},${Math.max(p, q)}`, (edges.get(`${Math.min(p, q)},${Math.max(p, q)}`) ?? 0) + 1)
    }
    for (const [key, count] of edges) {
      const [[px, pz], [qx, qz]] = key.split(',').map((v) => mesh.vertices[Number(v)])
      const onBorder = (px === qx && (px === 0 || px === 24)) || (pz === qz && (pz === 0 || pz === 24))
      expect(count).toBe(onBorder ? 1 : 2)
    }
  }
})

test('ruggedness makes the outline uneven', () => {
  expect(spread(radii(vectorize(disc(), { edge: 1, rugged: 1 })))).toBeGreaterThan(2 * spread(radii(vectorize(disc(), { edge: 1, rugged: 0 }))))
})

test('the same painting gives the same triangles, and painting elsewhere leaves them alone', () => {
  expect(vectorize(disc(), options)).toEqual(vectorize(disc(), options))
  const more = disc()
  stroke(more, [4, 4], [4, 4], 6, 1)
  const near = (mesh: Mesh) =>
    mesh.triangles.map((t) => t.map((v) => mesh.vertices[v])).filter((t) => t.every(([x, z]) => x > 10 && z > 10)).map((t) => JSON.stringify(t)).sort()
  expect(near(vectorize(more, options))).toEqual(near(vectorize(disc(), options)))
})
