// @vitest-environment node
import type { Region } from '../world/map'
import { LEVEL_HEIGHT } from '../world/terrain'
import { buildGround } from './terrainMesh'

const color = 0x808080
const region = {
  heightAt: (x: number, z: number) => x * 2 + z,
  spec: { colors: { base: color, alt: color, high: color, rock: color }, paleBetween: [50, 60] },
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
