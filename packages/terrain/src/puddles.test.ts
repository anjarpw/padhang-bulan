import type { Ground } from './ground'
import type { Face } from './polygonGround'
import { buildPuddles, inPuddle, puddlesIn, SOAKED } from './puddles'
import { scatterDetail } from './scatter'
import { LEVEL_HEIGHT } from './terrain'
import { KINDS } from './zones'

/** A street 6 tiles wide running south between grass, rising southwards by `rise` units per unit. */
const street = (rise = 0, spec: object = {}): Ground => {
  const strip = (from: number, to: number, kind: string): Face[] => {
    const shared = { kind: KINDS.indexOf(kind as (typeof KINDS)[number]), steepness: 0 }
    return [{ ...shared, points: [[from, 0], [from, 40], [to, 40]] }, { ...shared, points: [[from, 0], [to, 40], [to, 0]] }]
  }
  const faces = [...strip(0, 7, 'grass'), ...strip(7, 13, 'gravel'), ...strip(13, 20, 'grass')]
  return { heightAt: (_x: number, z: number) => (z * rise) / LEVEL_HEIGHT, spec: { faces, clean: true, ...spec } } as unknown as Ground
}
const area = { x: 0, z: 0, w: 20, d: 40 }

test('puddles lie on the street only, always in the same places', () => {
  const found = puddlesIn(street(), area)
  expect(found.length).toBeGreaterThan(2)
  for (const { rim } of found) for (const [x] of rim) expect(x > 7 && x < 13).toBe(true)
  expect(puddlesIn(street(), area)).toEqual(found)
})

test('each piece of ground has its own, which add up to those of the whole', () => {
  const place = (list: { x: number; z: number }[]) => list.map((p) => `${p.x},${p.z}`).sort()
  const halves = [0, 20].flatMap((z) => puddlesIn(street(), { ...area, z, d: 20 }))
  expect(place(halves)).toEqual(place(puddlesIn(street(), area)))
})

test('water does not stay on a slope, where it is only damp, nor lie in a house', () => {
  const damp = puddlesIn(street(0.3), area)
  expect(damp.filter((p) => p.soak < SOAKED).length).toBeGreaterThan(0)
  for (const { soak, rim, edge } of damp) {
    const rises = rim.map(([, z]) => z * 0.3 + 0.02)
    if (soak < SOAKED) rises.forEach((y, n) => expect(edge[n]).toBeCloseTo(y))
    else expect(Math.max(...rises) - Math.min(...rises)).toBeLessThan(0.13) // too small to run off
  }
  expect(puddlesIn(street(1), area)).toEqual([])
  expect(puddlesIn(street(0, { built: [[[6, 0], [14, 0], [14, 40], [6, 40]]] }), area)).toEqual([])
})

test('some are soaked and others only damp, and none lies over another', () => {
  const found = puddlesIn(street(), area)
  const soaked = found.filter((p) => p.soak >= SOAKED)
  expect(soaked.length).toBeGreaterThan(2)
  expect(found.length - soaked.length).toBeGreaterThan(2)
  for (const a of found) for (const b of found) if (a !== b) expect(b.rim.some(([x, z]) => inPuddle(a, x, z))).toBe(false)
})

test('a puddle is flat, and no pebble sticks out of it, but they do where it is only damp', () => {
  const g = buildPuddles(puddlesIn(street(), area))!
  const y = g.getAttribute('position')
  for (let i = 0; i < y.count; i++) expect(y.getY(i)).toBeCloseTo(0.02)
  const puddles = puddlesIn(street(), area)
  const pebbles = scatterDetail(street(), area).filter((i) => i.kind === 'pebble')
  expect(pebbles.length).toBeGreaterThan(100)
  const under = (soaked: boolean) => pebbles.filter((i) => puddles.some((p) => p.soak >= SOAKED === soaked && inPuddle(p, i.x, i.z)))
  expect(under(true)).toEqual([])
  expect(under(false).length).toBeGreaterThan(0)
})

test('no puddle lies in a box that excludes them', () => {
  const all = puddlesIn(street(0), { x: 0, z: 0, w: 40, d: 40 })
  const [x, z] = [all[0].x, all[0].z]
  const floor = [[x - 0.5, z - 0.5], [x + 0.5, z - 0.5], [x + 0.5, z + 0.5], [x - 0.5, z + 0.5]]
  const kept = (what: string[]) => {
    const ground = street(0)
    ground.spec.excluded = [{ floor: floor as [number, number][], what: what as never }]
    return puddlesIn(ground, { x: 0, z: 0, w: 40, d: 40 }).filter((p) => inPuddle(p, x, z)).length
  }
  expect(kept(['grass'])).toBe(1)
  expect(kept(['puddle'])).toBe(0)
})

test('most puddles are shallow enough to see through, and deep ones that mirror are few', () => {
  const corners: [number, number][] = [[0, 0], [0, 100], [100, 100], [100, 0]]
  const faces = [[0, 1, 2], [0, 2, 3]].map((t) => ({ kind: KINDS.indexOf('gravel'), steepness: 0, points: t.map((n) => corners[n]) }))
  const found = puddlesIn({ heightAt: () => 0, spec: { faces, clean: true } } as unknown as Ground, { x: 0, z: 0, w: 100, d: 100 })
  const share = (which: (soak: number) => boolean) => found.filter((p) => which(p.soak)).length / found.length
  expect(share((soak) => soak < SOAKED)).toBeGreaterThan(0.7)
  expect(share((soak) => soak >= 0.75)).toBeLessThan(0.1)
  expect(share((soak) => soak >= 0.75)).toBeGreaterThan(0.02)
})
