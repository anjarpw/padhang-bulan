// @vitest-environment node
import type { SourceFile } from '../render/mapConfig'
import { SPECIES, TREES } from './areas'
import { buildSpec, planter } from './build'

const source = (...nodes: string[]): SourceFile => ({ path: TREES, type: 'glb', nodes })
/** What grows at many places far apart. */
const grow = (from: SourceFile) => {
  const plant = planter([])
  return Array.from({ length: 200 }, (_, i) => plant(from, (i % 20) * 30 + 0.5, Math.floor(i / 20) * 30 + 0.5, false)).flat()
}
const kinds = (from: SourceFile) => new Set(grow(from).map((t) => t.model))

test('there are six kinds of tree', () => {
  expect(Object.keys(SPECIES).sort()).toEqual(['bamboo', 'beringin', 'cemara', 'moringa', 'palm', 'trembesi'])
})

test('a source may name one kind, which grows in all its sizes and no other', () => {
  expect(kinds(source('palm'))).toEqual(new Set(['palm_3x3', 'palm_4x4']))
  expect(kinds(source('moringa'))).toEqual(new Set(['moringa_3x3']))
})

test('a source may name several kinds, to grow a mix of them, or single sizes', () => {
  const found = grow(source('beringin', 'moringa'))
  const beringin = found.filter((t) => t.model!.startsWith('beringin')).length
  expect(beringin).toBeGreaterThan(60) // a kind is picked first, and its size after
  expect(found.length - beringin).toBeGreaterThan(60)
  expect(kinds(source('cemara_4x4', 'palm_3x3'))).toEqual(new Set(['cemara_4x4', 'palm_3x3']))
})

test('where there is too little room, a painted tree is the smallest of its own kind', () => {
  const plant = planter([])
  plant(source('beringin_7x7'), 0, 0, true)
  expect(plant(source('beringin_7x7'), 1, 1, true)[0].model).toBe('beringin_5x5')
  expect(plant(source('palm_4x4'), 2, 0, true)[0].model).toBe('palm_3x3')
})

test('a name that is no tree is told', () => {
  expect(() => grow(source('oak'))).toThrow('"oak" is not a kind of tree')
})

test('a single tree stands on the ground, unless it is given a height', () => {
  const info = { id: 'desa', name: 'Desa', bounds: { x: 0, z: 0, w: 10, d: 10 }, margin: 0, start: { x: 5, z: 5 }, paleBetween: [16, 30] as [number, number], colors: { base: 0, alt: 0, high: 0 }, exits: [], people: [] }
  const black = (side: number) => ({ width: side, height: side, rgb: new Uint8Array(side * side * 3) })
  const at = (x: number, y: number) => ({ types: 'determined-single' as const, source: source('beringin_5x5'), transform: [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, 5], [0, 0, 0, 1]] })
  const file = (path: string) => ({ path, type: 'gif' as const })
  const spec = buildSpec(info as never, { name: 'desa', zoning: file('z'), elevation: file('e'), Objects: [at(2, 0), at(8, 3)] }, new Map([['z', black(20)], ['e', black(21)]]), {})
  const [low, high] = spec.objects.filter((o) => o.kind === 'tree')
  expect(low.model).toBe('beringin_5x5')
  expect(low.level).toBeUndefined() // the map puts it on the ground
  expect(high.level).toBe(6)
})
