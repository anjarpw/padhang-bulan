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
  expect(sizes[0]).toBeGreaterThan(15) // about a quarter of a tile across, as they were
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
