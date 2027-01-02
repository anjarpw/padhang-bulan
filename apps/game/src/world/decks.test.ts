// @vitest-environment node
import type { Deck } from '../render/mapConfig'
import { turned } from './areas'
import { deckObject } from './build'
import { deckLevel } from './layout'
import { Region } from './map'

/** A river 6 tiles wide runs north to south. The west bank is at level 4 and the east bank at level 6. */
const river = (x: number) => x >= 12 && x < 18
const height = (x: number) => (river(x) ? 1 : x < 12 ? 4 : 6)
const bridge: Deck = { length: 16, width: 2, transform: turned(15, 0, 15, 45), onBanks: true, rise: 1 }

const across = (deck: Deck, walkable?: (x: number, z: number) => boolean) => new Region({
  id: 'desa', name: '', bounds: { x: 0, z: 0, w: 30, d: 30 }, margin: 0, start: { x: 0, z: 0 }, exits: [],
  height, water: (x) => (river(x) ? 1 : -1), waterLevel: () => 3, walkable,
  light: { sky: 0, sun: 1, ambient: 1 }, paleBetween: [20, 30], colors: { base: 0, alt: 0, high: 0 },
  objects: [deckObject(deck, height)],
})
const diagonal = Array.from({ length: 14 }, (_, i) => ({ x: 8 + i, z: 8 + i }))
const walks = (region: Region, tiles: { x: number; z: number }[]) => tiles.slice(1).every((t, i) => region.canStep(tiles[i], t))

test('a bridge turned 45° is walked diagonally across the river, both ways', () => {
  const region = across(bridge)
  expect(walks(region, diagonal)).toBe(true)
  expect(walks(region, [...diagonal].reverse())).toBe(true)
})

test('only the tiles under the turned bridge stand above the water', () => {
  const region = across(bridge)
  expect(region.standingLevel({ x: 15, z: 15 })).toBeGreaterThan(5)
  expect(region.standingLevel({ x: 15, z: 11 })).toBeNull() // inside the box around it, but beside it
})

test('a bridge is stepped onto past its ends, never from its sides', () => {
  const region = across(bridge)
  expect(region.canStep({ x: 8, z: 9 }, { x: 9, z: 9 })).toBe(true)
  expect(region.canStep({ x: 11, z: 9 }, { x: 10, z: 9 })).toBe(false)
  expect(region.canStep({ x: 10, z: 9 }, { x: 11, z: 9 })).toBe(false)
})

test('each end of a bridge rests on its bank', () => {
  const region = across(bridge)
  expect(region.surfaceAt(9.4, 9.4)).toBeCloseTo(4, 0)
  expect(region.surfaceAt(20.6, 20.6)).toBeCloseTo(6, 0)
})

test('a bridge can be any length and width, turned any eighth of a circle', () => {
  const north = across({ length: 10, width: 4, transform: turned(15, 7, 15, 90) })
  const [deck] = north.objects
  expect([deck.x, deck.z, deck.w, deck.d]).toEqual([13, 10, 4, 10])
  expect(walks(north, [{ x: 14, z: 11 }, { x: 14, z: 12 }, { x: 14, z: 13 }])).toBe(true)
  expect(north.standingLevel({ x: 16, z: 15 })).toBe(7)
  expect(() => across({ ...bridge, transform: turned(15, 0, 15, 30) })).toThrow(/45/)
})

test('where only some ground can be walked on, a bridge still can', () => {
  const region = across(bridge, () => false)
  expect(region.standingLevel({ x: 3, z: 3 })).toBeNull()
  expect(region.standingLevel({ x: 15, z: 15 })).not.toBeNull()
})

test('an arched bridge rises enough to clear ground that stands higher than its ends', () => {
  const hump = (x: number) => (x >= 18 && x < 19 ? 9 : height(x))
  const deck = deckObject(bridge, hump)
  for (let u = -6; u <= 6; u += 0.5) {
    const at = 15 + u * Math.SQRT1_2
    expect([u, deckLevel(deck, at, at) >= hump(at) - 0.01]).toEqual([u, true])
  }
})

test('a wide bridge clears ground that stands high under one of its sides only', () => {
  // the hump lies beside the middle line, under the north-eastern side
  const hump = (x: number, z: number) => (x - z > 3 && x >= 16 && x < 21 ? 9 : height(x))
  const deck = deckObject({ ...bridge, width: 6 }, hump)
  for (let u = -5; u <= 5; u += 0.5) {
    for (const v of [-3, 0, 3]) {
      const [x, z] = [15 + (u - v) * Math.SQRT1_2, 15 + (u + v) * Math.SQRT1_2]
      expect([u, v, deckLevel(deck, x, z) >= hump(x, z) - 0.01]).toEqual([u, v, true])
    }
  }
})

test('a bridge with short ramps clears a bank near its end without towering over the river', () => {
  const hump = (x: number) => (x >= 18 && x < 19 ? 9 : height(x))
  const [round, levelled] = [bridge, { ...bridge, ramp: 0.2 }].map((deck) => deckObject(deck, hump))
  expect(deckLevel(levelled, 15, 15)).toBeLessThan(deckLevel(round, 15, 15) - 1)
  for (let u = -6; u <= 6; u += 0.5) {
    const at = 15 + u * Math.SQRT1_2
    expect([u, deckLevel(levelled, at, at) >= hump(at) - 0.01]).toEqual([u, true])
  }
})

test('a deck can be a bare platform, without guardrails', () => {
  expect(deckObject({ length: 8, width: 2, transform: turned(15, 0, 15, 0), bare: true }, () => 0).deck!.bare).toBe(true)
})
