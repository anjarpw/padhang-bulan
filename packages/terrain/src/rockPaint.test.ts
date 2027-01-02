import * as THREE from 'three'
import { paintRock, rockTexture } from './rockPaint'
import { BAND, layerOf, SHADES } from './strata'

const { image, wrapS, wrapT } = rockTexture()
const { width, height, data } = image as { width: number; height: number; data: Uint8Array }
/** Of a pixel: 0 whether it is stone, 1 which shade the stone has, 2 how steep the ground must be for it. */
const at = (x: number, y: number, k = 0) => data[(y * width + x) * 4 + k]
const pixels = Array.from({ length: width * height }, (_, n) => ({ stone: data[n * 4], shade: data[n * 4 + 1], from: data[n * 4 + 2], y: Math.floor(n / width) }))
const stones = pixels.filter((p) => p.stone === 255)
const LAYER = height / (2 * SHADES.length) // pixels: the painting is as high as two turns of the layers' shades

/** The stones of the painting, each the pixels of stone that touch one another, round the seams too. */
const patches = (() => {
  const seen = new Uint8Array(width * height)
  const found: [number, number][][] = []
  for (let n = 0; n < width * height; n++) {
    if (seen[n] || data[n * 4] !== 255) continue
    const patch: [number, number][] = []
    const waiting = [[n % width, Math.floor(n / width)]]
    seen[n] = 1
    for (let p = waiting.pop(); p; p = waiting.pop()) {
      const [x, y] = p
      patch.push([x, y]) // y is not brought round, so that a stone over the seam stays in one
      for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const k = ((j + height) % height) * width + ((i + width) % width)
        if (!seen[k] && data[k * 4] === 255) {
          seen[k] = 1
          waiting.push([i, j])
        }
      }
    }
    found.push(patch)
  }
  return found
})()

test('a pixel is wholly stone or wholly not, and stones lie in plenty of plain ground', () => {
  expect(new Set(pixels.map((p) => p.stone))).toEqual(new Set([0, 255]))
  expect(stones.length / pixels.length).toBeGreaterThan(0.15)
  expect(stones.length / pixels.length).toBeLessThan(0.5)
})

test('stones lie across the layers, not a row to each', () => {
  const across = patches.filter((p) => new Set(p.map(([, y]) => Math.floor(y / LAYER))).size > 1)
  expect(across.length / patches.length).toBeGreaterThan(0.5)
  // nor at one height within a layer
  const middles = patches.map((p) => (((p.reduce((sum, [, y]) => sum + y, 0) / p.length) % LAYER) + LAYER) % LAYER)
  expect(new Set(middles.map((y) => Math.floor((y / LAYER) * 8))).size).toBe(8)
})

test('the stones are of all sizes from the smallest to three times as big', () => {
  const sizes = patches.map((p) => Math.sqrt(p.length)).sort((a, b) => a - b)
  expect(sizes[0]).toBeGreaterThan(15) // about a fifth of a tile across, and as much up
  expect(sizes[0]).toBeLessThan(23)
  expect(sizes.at(-1)! / sizes[0]).toBeGreaterThan(2.5)
  expect(sizes.at(-1)! / sizes[0]).toBeLessThan(3.5)
  expect(sizes.filter((s) => s > sizes[0] * 1.5 && s < sizes[0] * 2.5).length).toBeGreaterThan(5)
})

test('each stone is solid in one shade, and not that of a layer it lies over', () => {
  for (const patch of patches) {
    const shades = new Set(patch.map(([x, y]) => at((x + width) % width, (y + height) % height, 1) / 50))
    expect(shades.size).toBe(1)
    const under = new Set(patch.map(([, y]) => (((Math.floor(y / LAYER) % SHADES.length) + SHADES.length) % SHADES.length)))
    expect(under.has([...shades][0])).toBe(false)
  }
  expect(new Set(stones.map((p) => p.shade / 50))).toEqual(new Set([0, 1, 2, 3, 4]))
})

test('the stones come a few at first and then all, as the ground is steeper', () => {
  const upTo = (rock: number) => stones.filter((p) => p.from / 255 < rock).length / stones.length
  expect(upTo(0)).toBe(0)
  expect(upTo(0.3)).toBeGreaterThan(0.1)
  expect(upTo(0.3)).toBeLessThan(0.55)
  expect(upTo(1)).toBe(1)
})

test('it repeats without a seam', () => {
  expect([wrapS, wrapT]).toEqual([THREE.RepeatWrapping, THREE.RepeatWrapping])
  const changed = Array.from({ length: height }, (_, y) => at(0, y) !== at(width - 1, y)).filter(Boolean).length
  expect(changed / height).toBeLessThan(0.1)
  const upward = Array.from({ length: width }, (_, x) => at(x, 0) !== at(x, height - 1)).filter(Boolean).length
  expect(upward / width).toBeLessThan(0.1)
})

test('the layers are close in shade', () => {
  const light = Array.from({ length: SHADES.length }, (_, n) => {
    const hex = layerOf(n * BAND)
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
    return 0.3 * r + 0.59 * g + 0.11 * b
  })
  expect(Math.max(...light) - Math.min(...light)).toBeLessThan(40)
  expect(Math.max(...light) - Math.min(...light)).toBeGreaterThan(15) // and still told apart
})

test('a ground material paints the stones solid, in the shades of the layers', () => {
  const material = paintRock(new THREE.MeshLambertMaterial({ vertexColors: true }))
  const { vertexShader, fragmentShader } = THREE.ShaderLib.lambert
  const shader = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader, fragmentShader }
  material.onBeforeCompile(shader as never, null as never)
  expect(shader.vertexShader).toContain('attribute float rock')
  expect(shader.vertexShader).toContain('vRock = rock')
  expect(shader.fragmentShader).toContain('texture2D(rockMap')
  expect(shader.fragmentShader).toContain(`vRockAt.y / ${(2 * SHADES.length * BAND * 0.5).toFixed(4)}`) // in step with the layers
  expect(shader.fragmentShader).toContain('diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * rockShades[')
  expect(shader.uniforms.rockMap.value).toBeInstanceOf(THREE.DataTexture)
  expect(shader.uniforms.rockShades.value).toEqual(SHADES.map((hex) => new THREE.Color(hex)))
})

/** How a pixel is lit: 128 leaves its colour as it is, more brightens it and less darkens it. */
const lightAt = (x: number, y: number) => at((x + width) % width, (y + height + height) % height, 3)
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** The corners a shape needs when its outline is drawn with straight sides, never more than `slack` pixels off. */
function cornersOf(patch: [number, number][], slack: number) {
  const points = [...patch].sort(([a, b], [c, d]) => a - c || b - d)
  const turns = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: [number, number][]) => list.reduce<[number, number][]>((hull, p) => {
    while (hull.length > 1 && turns(hull[hull.length - 2], hull[hull.length - 1], p) <= 0) hull.pop()
    return [...hull, p]
  }, []).slice(0, -1)
  const hull = [...half(points), ...half([...points].reverse())]
  const off = (p: number[], a: number[], b: number[]) => Math.abs(turns(a, b, p)) / Math.hypot(b[0] - a[0], b[1] - a[1])
  /** The places kept between two of the outline, its ends left off. */
  const kept = (line: [number, number][]): [number, number][] => {
    const far = line.slice(1, -1).map((p) => off(p, line[0], line[line.length - 1]))
    const most = Math.max(0, ...far)
    if (most <= slack) return []
    const i = far.indexOf(most) + 1
    return [...kept(line.slice(0, i + 1)), line[i], ...kept(line.slice(i))]
  }
  const across = hull.reduce((best, p, i) => (Math.hypot(p[0] - hull[0][0], p[1] - hull[0][1]) > Math.hypot(hull[best][0] - hull[0][0], hull[best][1] - hull[0][1]) ? i : best), 0)
  return 2 + kept(hull.slice(0, across + 1)).length + kept([...hull.slice(across), hull[0]]).length
}

test('a stone is a flat polygon of some six to ten sides, each stone its own', () => {
  const big = patches.filter((p) => Math.sqrt(p.length) > 30)
  expect(big.length).toBeGreaterThan(5)
  const corners = big.map((p) => cornersOf(p, 1.2))
  expect(Math.min(...corners)).toBeGreaterThanOrEqual(6)
  expect(Math.max(...corners)).toBeLessThanOrEqual(12) // the pixels' steps count for one or two
  expect(new Set(corners).size).toBeGreaterThanOrEqual(3)
  for (const patch of big) {
    const [wide, high] = [0, 1].map((k) => Math.max(...patch.map((p) => p[k])) - Math.min(...patch.map((p) => p[k])) + 1)
    expect(patch.length / (wide * high)).toBeLessThan(0.88) // no rectangle
  }
})

test('a stone has one flat face, and a narrow rim round it that is lit at the top and shaded at the foot', () => {
  for (const patch of patches.filter((p) => Math.sqrt(p.length) > 30)) {
    const lights = patch.map(([x, y]) => lightAt(x, y))
    expect(new Set(lights).size).toBeLessThanOrEqual(6)
    const face = [...new Set(lights)].reduce((a, b) => (lights.filter((l) => l === b).length > lights.filter((l) => l === a).length ? b : a))
    expect(lights.filter((l) => l === face).length / lights.length).toBeGreaterThan(0.5)
    const [low, high] = [Math.min(...patch.map((p) => p[1])), Math.max(...patch.map((p) => p[1]))] // a higher row is higher up the bank
    const column = (row: number) => Math.round(mean(patch.filter(([, y]) => y === row).map(([x]) => x)))
    expect(lightAt(column(high - 1), high - 1)).toBeGreaterThan(face + 10)
    expect(lightAt(column(low + 1), low + 1)).toBeLessThan(face - 15)
  }
})

test('a stone throws a shadow on the ground below it', () => {
  const shaded = patches.filter((patch) => {
    const low = patch.reduce((a, b) => (b[1] < a[1] ? b : a))
    return lightAt(low[0], low[1] - 2) < 110
  })
  expect(shaded.length / patches.length).toBeGreaterThan(0.9)
  expect(pixels.filter((p, n) => p.stone === 0 && data[n * 4 + 3] === 128).length / pixels.length).toBeGreaterThan(0.4) // most ground is untouched
})

test('a ground material lights the faces of the stones and the shadows under them', () => {
  const material = paintRock(new THREE.MeshLambertMaterial({ vertexColors: true }))
  const shader = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }
  material.onBeforeCompile(shader as never, null as never)
  expect(shader.fragmentShader).toContain('float light = stone.a')
  expect(shader.fragmentShader).toContain('min(light, 1.0)') // the shadow
  expect(shader.fragmentShader).toContain('rockShades[int(shade)] * light') // the faces
})
