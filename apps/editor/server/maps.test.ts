// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listAreas, readArea, writeBitmap, writeHeights, writeSize, writeTerrain, writeVector, writeZones } from './maps.ts'

let dir: string
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'maps-'))
  for (const area of ['desa', 'bukit']) {
    mkdirSync(join(dir, area))
    writeFileSync(join(dir, area, 'zoning.gif'), 'zoning')
  }
  mkdirSync(join(dir, 'empty'))
})
afterAll(() => rmSync(dir, { recursive: true, force: true }))

const base64 = (text: string) => Buffer.from(text).toString('base64')

test('an area is a folder with a zoning map', () => {
  expect(listAreas(dir)).toEqual(['bukit', 'desa'])
})

test('the bitmap is saved first, and the triangles made from it after', () => {
  expect(readArea(dir, 'desa')).toEqual({ zoning: base64('zoning'), path: null, vector: null, terrain: null, elevation: null, heights: null, size: null, zones: null })
  writeBitmap(dir, 'desa', base64('white'))
  expect(readFileSync(join(dir, 'desa', 'path.gif'), 'utf8')).toBe('white')
  expect(readArea(dir, 'desa')).toMatchObject({ path: base64('white'), vector: null })
  writeVector(dir, 'desa', { edge: 1 })
  expect(readArea(dir, 'desa').vector).toEqual({ edge: 1 })
})

test('the zoning is saved, and the heights already there are read', () => {
  writeFileSync(join(dir, 'desa', 'elevation.gif'), 'hills')
  writeTerrain(dir, 'desa', base64('rocks'))
  expect(readFileSync(join(dir, 'desa', 'terrain.gif'), 'utf8')).toBe('rocks')
  expect(readArea(dir, 'desa')).toMatchObject({ terrain: base64('rocks'), elevation: base64('hills') })
})

test('the raised heights are saved beside the game\'s, not over them', () => {
  writeHeights(dir, 'desa', base64('mountains'))
  expect(readFileSync(join(dir, 'desa', 'height.gif'), 'utf8')).toBe('mountains')
  expect(readArea(dir, 'desa')).toMatchObject({ heights: base64('mountains'), elevation: base64('hills') })
})

test('a new size is saved with every file it changes', () => {
  const files = { path: base64('p'), terrain: base64('t'), heights: base64('h'), vector: { edge: 2 } }
  writeSize(dir, 'bukit', { size: { N: 9, M: 8 }, ...files })
  expect(readArea(dir, 'bukit')).toMatchObject({ size: { N: 9, M: 8 }, ...files })
  expect(JSON.parse(readFileSync(join(dir, 'bukit', 'size.json'), 'utf8'))).toEqual({ N: 9, M: 8 })
  expect(() => writeSize(dir, 'bukit', { size: { N: 0, M: 8 }, ...files, path: base64('x') })).toThrow(/size/)
  expect(readArea(dir, 'bukit').path).toBe(base64('p'))
})

test("a map's own kinds of ground are saved, if they are sound", () => {
  const lava = [{ name: 'lava', color: [200, 40, 20] }]
  writeZones(dir, 'bukit', lava)
  expect(readArea(dir, 'bukit').zones).toEqual(lava)
  expect(() => writeZones(dir, 'bukit', [{ name: '', color: [1, 2, 3] }])).toThrow(/zone/)
  expect(readArea(dir, 'bukit').zones).toEqual(lava)
})

test('nothing can be read or written outside the areas', () => {
  for (const area of ['..', '../desa', 'empty', 'nowhere', '']) {
    expect(() => readArea(dir, area)).toThrow(/area/)
    expect(() => writeBitmap(dir, area, base64('x'))).toThrow(/area/)
    expect(() => writeVector(dir, area, {})).toThrow(/area/)
    expect(() => writeTerrain(dir, area, base64('x'))).toThrow(/area/)
    expect(() => writeHeights(dir, area, base64('x'))).toThrow(/area/)
    expect(() => writeZones(dir, area, [])).toThrow(/area/)
    expect(() => writeSize(dir, area, { size: { N: 1, M: 1 }, path: '', terrain: '', heights: '', vector: null })).toThrow(/area/)
  }
})
