import { blankMask, stroke, type Mask } from './pathMask'
import { faceAt, vectorize, type Mesh } from './vectorize'

const options = { edge: 1, rugged: 0.7, smooth: 0.75 }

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
  for (const r of radii(mesh)) expect(Math.abs(r - 8)).toBeLessThan(1.5)
})

test('no triangle is flipped or a sliver, and neighbours share their edges', () => {
  for (const rugged of [0, 0.6, 1]) {
    const mesh = vectorize(disc(), { edge: 1.5, rugged, smooth: 0.75 })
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

test('smoothing takes the wobbles out of the painted edge', () => {
  // the western half, its edge stepping a tile to each side every two rows of pixels
  const toothed = blankMask(48, 48)
  for (let y = 0; y < 48; y++) for (let x = 0; x < (Math.floor(y / 2) % 2 ? 26 : 22); x++) toothed.pixels[y * 48 + x] = 1
  const wobble = (smooth: number) => spread(outline(vectorize(toothed, { edge: 0.5, rugged: 0, smooth })).map(([x]) => x))
  expect(wobble(1.5)).toBeLessThan(wobble(0) / 3)
})

test('ruggedness bites well into the outline', () => {
  const uneven = (rugged: number) => spread(radii(vectorize(disc(), { ...options, rugged })))
  expect(uneven(0)).toBeLessThan(0.15)
  expect(uneven(1)).toBeGreaterThan(0.4)
})

test('a path four tiles wide stays in one piece at full ruggedness', () => {
  const mask = blankMask(96, 96)
  for (const y of [16, 48, 80]) stroke(mask, [6, y], [90, y], 8, 1)
  const mesh = vectorize(mask, { ...options, rugged: 1 })
  // walkable triangles that share a side, gathered into pieces
  const piece = mesh.triangles.map((_, n) => n)
  const find = (n: number): number => (piece[n] === n ? n : (piece[n] = find(piece[n])))
  const sides = new Map<string, number>()
  mesh.triangles.forEach(([a, b, c], n) => {
    if (!mesh.walkable[n]) return
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      const key = `${Math.min(p, q)},${Math.max(p, q)}`
      const other = sides.get(key)
      if (other === undefined) sides.set(key, n)
      else piece[find(n)] = find(other)
    }
  })
  /** The piece under a place, in tiles. */
  const under = (x: number, z: number) => {
    const n = mesh.triangles.findIndex((t, i) => {
      if (!mesh.walkable[i]) return false
      const [cx, cz] = [0, 1].map((k) => (mesh.vertices[t[0]][k] + mesh.vertices[t[1]][k] + mesh.vertices[t[2]][k]) / 3)
      return Math.hypot(cx - x, cz - z) < 1.5
    })
    expect(n).toBeGreaterThanOrEqual(0)
    return find(n)
  }
  for (const z of [8, 24, 40]) expect(under(4, z)).toBe(under(44, z))
})

test('the same painting gives the same triangles, and painting elsewhere leaves them alone', () => {
  expect(vectorize(disc(), options)).toEqual(vectorize(disc(), options))
  const more = disc()
  stroke(more, [4, 4], [4, 4], 6, 1)
  const near = (mesh: Mesh) =>
    mesh.triangles.map((t) => t.map((v) => mesh.vertices[v])).filter((t) => t.every(([x, z]) => x > 10 && z > 10)).map((t) => JSON.stringify(t)).sort()
  expect(near(vectorize(more, options))).toEqual(near(vectorize(disc(), options)))
})

/** Gravel on the whole disc of path, rock on everything around it: what two pours of the bucket give. */
function zoned(): Mask {
  const zones = disc()
  zones.pixels.forEach((walkable, i) => (zones.pixels[i] = walkable ? 3 : 4))
  return zones
}

test('each triangle takes the kind of ground painted on its own side of the path', () => {
  const mesh = vectorize(disc(), { ...options, rugged: 1 }, zoned())
  expect(mesh.zones).toEqual(mesh.walkable.map((walkable) => (walkable ? 3 : 4)))
  expect(new Set(vectorize(disc(), options).zones)).toEqual(new Set([0]))
})

test('the edges between kinds of ground are made rugged like the path', () => {
  const halves = blankMask(48, 48)
  halves.pixels.forEach((_, i) => (halves.pixels[i] = i % 48 < 24 ? 2 : 1))
  const edge = (rugged: number) => {
    const mesh = vectorize(blankMask(48, 48), { ...options, rugged }, halves)
    const on = (kind: number) => new Set(mesh.triangles.flatMap((t, n) => (mesh.zones[n] === kind ? t : [])))
    const east = on(1)
    return [...on(2)].filter((v) => east.has(v)).map((v) => mesh.vertices[v][0])
  }
  expect(spread(edge(0))).toBeLessThan(0.1)
  expect(spread(edge(1))).toBeGreaterThan(0.4)
})

/** Where faces of two kinds of ground meet. */
function between(mesh: Mesh, a: number, b: number): [number, number][] {
  const on = (kind: number) => new Set(mesh.triangles.flatMap((t, n) => (mesh.zones[n] === kind ? t : [])))
  const other = on(b)
  return [...on(a)].filter((v) => other.has(v)).map((v) => mesh.vertices[v])
}
const painted = (kind: (x: number, y: number) => number): Mask => {
  const zones = blankMask(48, 48)
  zones.pixels.forEach((_, i) => (zones.pixels[i] = kind(i % 48, Math.floor(i / 48))))
  return zones
}

test('triangles are fitted to the edges of the zoning, not stepped along them', () => {
  const mesh = vectorize(blankMask(48, 48), { edge: 1.5, rugged: 0, smooth: 0.75 }, painted((x, y) => (x > y ? 2 : 1)))
  const edge = between(mesh, 1, 2).filter(([x, z]) => x > 2 && x < 22 && z > 2 && z < 22)
  expect(edge.length).toBeGreaterThan(12)
  for (const [x, z] of edge) expect(Math.abs(x - z) / Math.SQRT2).toBeLessThan(0.25)
})

test('smoothing takes the wobbles out of the edges of the zoning too', () => {
  const toothed = painted((x, y) => (x < (Math.floor(y / 2) % 2 ? 26 : 22) ? 2 : 1))
  const wobble = (smooth: number) => spread(between(vectorize(blankMask(48, 48), { edge: 0.5, rugged: 0, smooth }, toothed), 1, 2).map(([x]) => x))
  expect(wobble(1.5)).toBeLessThan(wobble(0) / 3)
})

test('where kinds of ground meet each other and the path, the triangles stay sound', () => {
  const zones = painted((x, y) => (x < 24 ? 1 : y < 24 ? 2 : 3))
  for (const rugged of [0, 0.7, 1]) {
    const mesh = vectorize(disc(), { edge: 1.5, rugged, smooth: 0.75 }, zones)
    for (const t of mesh.triangles) expect(-signedArea(mesh, t)).toBeGreaterThan(0.03)
    expect(totalArea(mesh)).toBeCloseTo(24 * 24)
    const edges = new Map<string, number>()
    for (const [a, b, c] of mesh.triangles) for (const [p, q] of [[a, b], [b, c], [c, a]]) edges.set(`${Math.min(p, q)},${Math.max(p, q)}`, (edges.get(`${Math.min(p, q)},${Math.max(p, q)}`) ?? 0) + 1)
    for (const [key, count] of edges) {
      const [[px, pz], [qx, qz]] = key.split(',').map((v) => mesh.vertices[Number(v)])
      expect(count).toBe((px === qx && (px === 0 || px === 24)) || (pz === qz && (pz === 0 || pz === 24)) ? 1 : 2)
    }
    expect(new Set(mesh.zones)).toEqual(new Set([1, 2, 3]))
  }
})

test('the face at a place', () => {
  const mesh = vectorize(disc(), options)
  expect(mesh.walkable[faceAt(mesh, 12, 12)]).toBe(true)
  expect(mesh.walkable[faceAt(mesh, 1, 1)]).toBe(false)
  expect(faceAt(mesh, 30, 1)).toBe(-1)
})

/** The middle 12 x 12 tiles of the 24 x 24. */
const within = { x: 6, z: 6, w: 12, d: 12 }
const allWhite = () => {
  const mask = blankMask(48, 48)
  mask.pixels.fill(1)
  return mask
}

test('nothing is walkable outside the explorable rectangle, however far the white goes', () => {
  for (const rugged of [0, 1]) {
    const mesh = vectorize(allWhite(), { ...options, rugged }, undefined, within)
    mesh.triangles.forEach((t, n) => {
      if (!mesh.walkable[n]) return
      for (const k of [0, 1]) {
        const middle = (mesh.vertices[t[0]][k] + mesh.vertices[t[1]][k] + mesh.vertices[t[2]][k]) / 3
        expect(middle).toBeGreaterThanOrEqual(6)
        expect(middle).toBeLessThanOrEqual(18)
      }
    })
    expect(totalArea(mesh)).toBeCloseTo(24 * 24) // the padding still has its triangles
    expect(totalArea(mesh, true)).toBeGreaterThan(144 * 0.9)
    expect(totalArea(mesh, true)).toBeLessThan(144 * 1.1)
  }
})

test('a road that runs out of the rectangle is walkable right up to its edge', () => {
  const road = blankMask(48, 48)
  stroke(road, [0, 24], [48, 24], 8, 1) // from 10 to 14 tiles south
  const mesh = vectorize(road, { edge: 1, rugged: 0, smooth: 2 }, undefined, within)
  for (const x of [6.1, 17.9]) {
    for (const z of [10.5, 12, 13.5]) expect(mesh.walkable[faceAt(mesh, x, z)]).toBe(true)
  }
})

test('outside the rectangle, ground painted over old white keeps its kind', () => {
  const zones = blankMask(48, 48)
  stroke(zones, [4, 24], [4, 24], 6, 3)
  const mesh = vectorize(allWhite(), { edge: 1, rugged: 0, smooth: 0.75 }, zones, within)
  expect(mesh.zones[faceAt(mesh, 2, 12)]).toBe(3)
})
