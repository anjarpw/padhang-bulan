// @vitest-environment node
import * as THREE from 'three'
import type { Region } from '../world/map'
import { LEVEL_HEIGHT } from '../world/terrain'
import { buildGround, SLOPE_SHADES } from './terrainMesh'

const color = 0x808080
const region = {
  heightAt: (x: number, z: number) => x * 2 + z,
  spec: { colors: { base: color, alt: color, high: color }, paleBetween: [50, 60] },
} as unknown as Region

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

test('a whole step in the heights is drawn as a slope', () => {
  const step = { ...region, heightAt: (x: number) => (x >= 0.5 ? 1 : 0) } as unknown as Region
  const position = buildGround(step, { x: 0, z: 0, w: 1, d: 1 }).getAttribute('position')
  const levelAt = (x: number) => position.getY([...Array(position.count).keys()].find((n) => position.getX(n) === x && position.getZ(n) === 0)!) / LEVEL_HEIGHT
  expect([0, 0.5, 1].map(levelAt)).toEqual([0.25, 0.75, 1].map((h) => expect.closeTo(h)))
})

test('ground colours are averaged with their neighbours, so painted edges are not jagged', () => {
  // flat, one colour, and sand painted hard from x = 0.5 on
  const painted = { ...region, heightAt: () => 0, spec: { ...region.spec, sand: (x: number) => (x >= 0.5 ? 1 : 0) } } as unknown as Region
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
    const colors = buildGround({ heightAt: (_x: number, z: number) => z * slope, spec } as unknown as Region, { x: 0, z: 0, w: 1, d: 1 }).getAttribute('color')
    return balance(colors.getX(4), colors.getY(4), colors.getZ(4))
  }
  const shade = (hex: number) => balance(...new THREE.Color(hex).toArray() as [number, number, number]).map((v) => expect.closeTo(v, 3))
  const [darkGreen, sandy, earth, gray] = SLOPE_SHADES
  const chart = [[0, green], [7, green], [13, darkGreen], [34, darkGreen], [47, sandy], [68, sandy], [95, earth], [170, earth], [240, gray]]
  for (const [percent, hex] of chart) expect([percent, at(percent)]).toEqual([percent, shade(hex)])
})
