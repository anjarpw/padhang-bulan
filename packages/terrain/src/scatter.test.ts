// @vitest-environment node
import type { Ground } from './ground'
import { LEVEL_HEIGHT } from './terrain'
import { scatterDetail } from './scatter'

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
})
