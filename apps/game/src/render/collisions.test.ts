// @vitest-environment node
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import type { MapObject } from '../world/layout'
import { Region } from '../world/map'
import { SPECS } from '../world/regions'
import { collisionBoxes } from './collisions'

const thing = (id: string, over: Partial<MapObject>): MapObject => ({ id, kind: 'fence', x: 0, z: 0, w: 1, d: 1, height: 1, walkable: false, ...over })
const region = new Region({
  ...SPECS.desa,
  bounds: { x: 0, z: 0, w: 8, d: 8 },
  margin: 0,
  height: () => 2,
  exits: [],
  objects: [
    thing('fence', { x: 1.25, z: 1, w: 0.5, d: 0.25, solid: [{ x: 1.25, z: 1, w: 0.25, d: 0.25 }, { x: 1.5, z: 1, w: 0.25, d: 0.25 }] }),
    thing('house', { kind: 'house', x: 4, z: 4, w: 2 }),
    thing('rug', { x: 3, z: 6, walkable: true }),
  ],
  people: [{ ...SPECS.desa.people![0], at: { x: 6, z: 2 } }],
})

/** Each box as its lowest corner and how wide and deep it is, from the twelve edges it is drawn with. */
function boxes(points: number[]) {
  return Array.from({ length: points.length / 72 }, (_, i) => {
    const mine = points.slice(i * 72, (i + 1) * 72)
    const of = (a: number) => mine.filter((_, k) => k % 3 === a)
    return [Math.min(...of(0)), Math.min(...of(1)), Math.min(...of(2)), Math.max(...of(0)) - Math.min(...of(0)), Math.max(...of(2)) - Math.min(...of(2))].map((v) => Math.round(v * 20) / 20)
  })
}

test('each box that stands in the way is drawn as big as it is, and nothing that can be walked on', () => {
  expect(boxes(collisionBoxes(region))).toEqual([
    [1.25, 2 * LEVEL_HEIGHT, 1, 0.25, 0.25],
    [1.5, 2 * LEVEL_HEIGHT, 1, 0.25, 0.25],
    [4, 2 * LEVEL_HEIGHT, 4, 2, 1],
    [6.25, 2 * LEVEL_HEIGHT, 2.25, 0.5, 0.5],
  ])
})
