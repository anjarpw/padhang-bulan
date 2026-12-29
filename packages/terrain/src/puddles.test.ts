import type { Ground } from './ground'
import type { Face } from './polygonGround'
import { buildPuddles, inPuddle, puddlesIn } from './puddles'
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

test('water does not stay on a slope, nor lie in a house', () => {
  expect(puddlesIn(street(0.3), area)).toEqual([])
  expect(puddlesIn(street(0, { built: [[[6, 0], [14, 0], [14, 40], [6, 40]]] }), area)).toEqual([])
})

test('a puddle is flat, and no pebble sticks out of it', () => {
  const g = buildPuddles(puddlesIn(street(), area))!
  const y = g.getAttribute('position')
  for (let i = 0; i < y.count; i++) expect(y.getY(i)).toBeCloseTo(0.02)
  const puddles = puddlesIn(street(), area)
  const pebbles = scatterDetail(street(), area).filter((i) => i.kind === 'pebble')
  expect(pebbles.length).toBeGreaterThan(100)
  expect(pebbles.filter((i) => puddles.some((p) => inPuddle(p, i.x, i.z)))).toEqual([])
})
