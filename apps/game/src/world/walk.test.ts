import type { Tile } from '@padhang/terrain/grid'
import { Region, type RegionSpec } from './map'
import { walk } from './walk'

const field = (more: Partial<RegionSpec> = {}) => new Region({
  id: 'desa', name: '', bounds: { x: 0, z: 0, w: 20, d: 20 }, margin: 0, start: { x: 0, z: 0 }, exits: [], height: () => 0,
  light: { sky: 0, sun: 1, ambient: 1 }, paleBetween: [20, 30], colors: { base: 0, alt: 0, high: 0 }, objects: [], ...more,
})
const wall = (x: number, z: number, w: number, d: number) => ({ id: 'wall', kind: 'wall' as const, x, z, w, d, height: 1, walkable: false })

/** Where he is after each of so many presses the same way. */
function press(region: Region, from: Tile, dx: number, dz: number, times: number): [number, number][] {
  let at = from
  return Array.from({ length: times }, () => {
    at = walk(region, at, dx, dz)!.to
    return [at.x, at.z]
  })
}

test('with nothing in the way he moves half a tile at a time, in all directions', () => {
  const open = field()
  expect(press(open, { x: 7, z: 7 }, 1, 0, 2)).toEqual([[7.5, 7], [8, 7]])
  expect(press(open, { x: 7, z: 7 }, 0, -1, 2)).toEqual([[7, 6.5], [7, 6]])
  expect(press(open, { x: 7, z: 7 }, -1, 1, 2)).toEqual([[6.5, 7.5], [6, 8]])
})

test('a step is shorter only to reach a wall, and the next one away is back on the half tiles', () => {
  const region = field({ objects: [wall(9.5, 0, 0.25, 20)] }) // as thin as a fence
  expect(press(region, { x: 8, z: 7 }, 1, 0, 3)).toEqual([[8.5, 7], [8.75, 7], [8.75, 7]])
  expect(press(region, { x: 8.75, z: 7 }, -1, 0, 2)).toEqual([[8.5, 7], [8, 7]])
})

test('ground that cannot be stood on stops him as a wall does', () => {
  const region = field({ walkable: (x) => x < 9 })
  expect(press(region, { x: 8, z: 7 }, 1, 0, 2)).toEqual([[8.25, 7], [8.25, 7]])
})

test('he stops short of a cliff from both sides, and walks over a low step', () => {
  const cliff = field({ height: (x) => (x >= 9 ? 2 : 0) })
  expect(press(cliff, { x: 8, z: 7 }, 1, 0, 2)).toEqual([[8.25, 7], [8.25, 7]])
  expect(press(cliff, { x: 9, z: 7 }, -1, 0, 2)).toEqual([[8.75, 7], [8.75, 7]])
  const step = field({ height: (x) => (x >= 9 ? 1 : 0) })
  expect(press(step, { x: 8, z: 7 }, 1, 0, 3)).toEqual([[8.5, 7], [9, 7], [9.5, 7]])
})

test('a diagonal step reaches the wall, and then he slides along it', () => {
  const region = field({ objects: [wall(9, 0, 1, 20)] })
  expect(press(region, { x: 8, z: 7 }, 1, 1, 3)).toEqual([[8.25, 7.25], [8.25, 7.5], [8.25, 8]])
})

test('whoever stands somewhere takes the whole of that tile', () => {
  const region = field({ people: [{ name: 'a', model: 'a', at: { x: 9, z: 7 }, facing: 'S' }] })
  expect(press(region, { x: 8, z: 7 }, 1, 0, 2)).toEqual([[8.25, 7], [8.25, 7]])
})

test('a door opens as he walks into it, though he cannot stand in it', () => {
  const exit = { area: { x: 9, z: 7, w: 1, d: 1 }, to: 'hutan' as const, at: { x: 0, z: 0 }, facing: 'N' as const }
  const region = field({ exits: [exit], objects: [wall(9, 7, 1, 1)] })
  expect(walk(region, { x: 7, z: 7 }, 1, 0)!.exit).toBeNull()
  expect(walk(region, { x: 8, z: 7 }, 1, 0)).toMatchObject({ to: { x: 8, z: 7 }, exit })
})

/** A fence that runs from 5, 5 to 10, 10, slantwise. */
const slant = { id: 'fence', kind: 'fence' as const, x: 5, z: 5, w: 5, d: 5, height: 1, walkable: false, slabs: [{ from: [5, 0, 5] as [number, number, number], to: [10, 0, 10] as [number, number, number], wide: 0.2 }] }

test('a slanting fence stands in the way along its own line, and not in the squares round it', () => {
  const region = field({ objects: [slant] })
  expect(region.canWalk({ x: 8, z: 6 }, { x: 7, z: 7 })).toBe(false) // across it
  expect(region.canWalk({ x: 7, z: 6.25 }, { x: 8, z: 7.25 })).toBe(true) // close along it, well inside the box round it
  expect(region.canWalk({ x: 7, z: 6.25 }, { x: 6.9, z: 6.35 })).toBe(false) // and no nearer
  expect(region.canWalk({ x: 10.5, z: 9 }, { x: 10, z: 10.5 })).toBe(true) // past its end
})
