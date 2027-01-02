// @vitest-environment node
import * as THREE from 'three'
import { polygonFrom, type Polygon } from './polygonGround'
import type { Ground } from './ground'
import { LEVEL_HEIGHT } from './terrain'
import { layerOf } from './strata'
import { buildGround } from './terrainMesh'
import { faceColor } from './zones'

const land = { x: 10, z: 20, w: 8, d: 8 }
/** Rises 4 units to the east. The south-west half is a walkable field, the north-east half is water. */
const square: Polygon = {
  vertices: [[0, 0], [8, 0], [8, 8], [0, 8]],
  triangles: [[0, 3, 2], [0, 2, 1]],
  walkable: [true, false],
  zones: [1, 5],
  heights: [0, 4, 4, 0],
}

test('the height is read off the triangle a place is in, in levels', () => {
  const ground = polygonFrom(land, square)
  expect(ground.levelAt(10, 24)).toBeCloseTo(0)
  expect(ground.levelAt(14, 24)).toBeCloseTo(4) // 2 units are 4 levels
  expect(ground.levelAt(18, 24)).toBeCloseTo(8)
})

test('a place outside the land takes the height of its edge', () => {
  const ground = polygonFrom(land, square)
  expect(ground.levelAt(5, 24)).toBeCloseTo(0)
  expect(ground.levelAt(30, 40)).toBeCloseTo(8)
})

test('each triangle says whether it can be walked on, and what kind of ground it is', () => {
  const ground = polygonFrom(land, square)
  expect([ground.walkableAt(11, 27), ground.walkableAt(17, 21)]).toEqual([true, false])
  expect(ground.hasWater).toBe(true)
  expect(ground.waterDistanceAt(17, 21)).toBeGreaterThan(0)
  expect(ground.waterDistanceAt(11, 27)).toBeLessThan(0)
})

test('water stands above its bed, and level with the banks beside it', () => {
  // a ditch 2 units deep running north to south, between flat banks
  const ditch: Polygon = {
    vertices: [0, 3, 4, 5, 8].flatMap((x): [number, number][] => [[x, 0], [x, 8]]),
    triangles: [0, 2, 4, 6].flatMap((a): [number, number, number][] => [[a, a + 1, a + 3], [a, a + 3, a + 2]]),
    walkable: Array(8).fill(false),
    zones: [1, 1, 5, 5, 5, 5, 1, 1],
    heights: [4, 4, 4, 4, 2, 2, 4, 4, 4, 4],
  }
  const ground = polygonFrom(land, ditch)
  const surface = ground.waterLevelAt(14, 24)
  expect(surface).toBeGreaterThan(ground.levelAt(14, 24) + 1)
  expect(surface).toBeLessThan(8) // the banks are 8 levels high
  expect(surface).toBeGreaterThan(7)
})

test('a flat place is level with the ground at its middle, and eases back around it', () => {
  const house = { x: 12, z: 22, w: 4, d: 4 }
  const ground = polygonFrom(land, square, [house])
  const middle = polygonFrom(land, square).levelAt(14, 24)
  for (const [x, z] of [[12, 22], [15.9, 25.9], [13, 23]]) expect(ground.levelAt(x, z)).toBeCloseTo(middle)
  expect(ground.levelAt(18, 28)).toBeGreaterThan(middle)
  const far = polygonFrom({ ...land, w: 8 }, square, [{ x: 10, z: 20, w: 1, d: 1 }])
  expect(far.levelAt(17, 27)).toBeCloseTo(7)
})

test('two flat places beside each other each stay flat', () => {
  const [west, east] = [{ x: 11, z: 22, w: 2, d: 2 }, { x: 14, z: 22, w: 2, d: 2 }]
  const ground = polygonFrom(land, square, [west, east])
  for (const x of [11.1, 12, 12.9]) expect(ground.levelAt(x, 23)).toBeCloseTo(2)
  for (const x of [14.1, 15, 15.9]) expect(ground.levelAt(x, 23)).toBeCloseTo(5)
})

test('each triangle keeps its corners, its kind and how steep it is, for drawing', () => {
  const [field, pond] = polygonFrom(land, square).faces
  expect(field.points).toEqual([[10, 20], [10, 28], [18, 28]])
  expect([field.kind, pond.kind]).toEqual([1, 5])
  expect(field.steepness).toBeCloseTo(0.5) // 4 units up over 8 tiles
})

test('a polygon made for another size is refused', () => {
  expect(() => polygonFrom({ ...land, w: 20 }, square)).toThrow(/8 x 8.*20 x 8/)
})

test('where the ground is far from a flat place, the way back to it is long enough to walk', () => {
  const wide = { x: 0, z: 0, w: 64, d: 8 }
  const slope: Polygon = { ...square, vertices: [[0, 0], [64, 0], [64, 8], [0, 8]], heights: [0, 8, 8, 0], zones: [1, 1] }
  const ground = polygonFrom(wide, slope, [{ x: 16, z: 2, w: 32, d: 4 }])
  for (let x = 0; x < 63; x++) expect([x, Math.abs(ground.levelAt(x + 1.5, 4) - ground.levelAt(x + 0.5, 4)) <= 1]).toEqual([x, true])
})

test('between two flat places at different heights the ground falls evenly', () => {
  const wide = { x: 0, z: 0, w: 64, d: 8 }
  const slope: Polygon = { ...square, vertices: [[0, 0], [64, 0], [64, 8], [0, 8]], heights: [0, 12, 12, 0], zones: [1, 1] }
  // levels 4.5 and 9.75, seven tiles apart
  const ground = polygonFrom(wide, slope, [{ x: 8, z: 2, w: 8, d: 4 }, { x: 23, z: 2, w: 6, d: 4 }])
  for (let x = 16; x < 23; x++) expect([x, Math.abs(ground.levelAt(x + 1, 4) - ground.levelAt(x, 4)) <= 1]).toEqual([x, true])
})

test('ground of a kind of the map\'s own is drawn in its colour', () => {
  const lava = { ...square, zones: [6, 5], palette: [...Array(6).fill([0, 0, 0]), [200, 40, 20]] as [number, number, number][] }
  const [own, pond] = polygonFrom(land, lava).faces
  expect([own.color, pond.color]).toEqual(['#c82814', undefined])
})

test('soil shows through on a bank, half as much as it is steep, and on a very steep one its layers', () => {
  const colour = (rise: number) => {
    const levels = [0, rise / LEVEL_HEIGHT, 0]
    const faces = [{ points: [[0, 0], [1, 0], [0, 1]], kind: 0, steepness: rise, bank: rise > 0, levels }]
    const ground = { heightAt: () => 0, spec: { faces, faceCuts: 1, bounds: { x: 0, z: 0, w: 1, d: 1 } } } as unknown as Ground
    const colors = buildGround(ground, { x: 0, z: 0, w: 1, d: 1 }).getAttribute('color')
    return new THREE.Color().fromBufferAttribute(colors as THREE.BufferAttribute, 0).getHexString()
  }
  expect([0, 0.5, 2, 5].map((rise) => `#${colour(rise)}`)).toEqual([faceColor(0, 0), faceColor(0, 0.5), layerOf(0), layerOf(0)])
})

test('a road is gravel that one can walk on', () => {
  const both = (walkable: boolean[], zones: number[]) => {
    const ground = polygonFrom(land, { ...square, walkable, zones })
    return [ground.roadAt(11, 27), ground.roadAt(17, 21)]
  }
  expect(both([true, false], [3, 3])).toEqual([true, false]) // gravel, but only one half can be walked on
  expect(both([true, true], [1, 3])).toEqual([false, true]) // grass is no road
})
