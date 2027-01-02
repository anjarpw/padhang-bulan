import { expect, test } from 'vitest'
import { flowOf } from './flow'
import type { Ground } from './ground'

/** A river 3 tiles wide runs from north to south into a pond 12 tiles wide, falling a level every 10 tiles. */
const water = (x: number, z: number) => (z < 30 ? 1.5 - Math.abs(x - 10) : Math.min(6 - Math.abs(x - 10), z - 29.5, 44 - z))
const ground = { waterLevelAt: (_: number, z: number) => 5 - Math.min(z, 30) / 10, spec: { bounds: { x: 0, z: 0, w: 20, d: 46 }, water } } as unknown as Ground

test('a river streams down its course', () => {
  const [x, z] = flowOf(ground)(10, 12)
  expect(Math.abs(x)).toBeLessThan(0.1)
  expect(z).toBeGreaterThan(0.9)
  expect(flowOf(ground)(9, 12)[1]).toBeGreaterThan(0.9)
})

test('wide water lies still, and so does water that falls nowhere', () => {
  expect(flowOf(ground)(10, 37)).toEqual([0, 0])
  const level = { ...ground, waterLevelAt: () => 3 } as Ground
  expect(flowOf(level)(10, 12)).toEqual([0, 0])
})
