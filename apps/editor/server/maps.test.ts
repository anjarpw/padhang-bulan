// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listAreas, readArea, writeMap, writeSize } from './maps.ts'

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

test('an area is a folder with a map, or with a zoning picture to make one from', () => {
  expect(listAreas(dir)).toEqual(['bukit', 'desa'])
})

test('the map is saved as SVG and read back', () => {
  writeFileSync(join(dir, 'desa', 'elevation.gif'), 'hills')
  expect(readArea(dir, 'desa')).toEqual({ svg: null, zoning: base64('zoning'), path: null, vector: null, terrain: null, elevation: base64('hills'), heights: null, size: null, zones: null })
  writeMap(dir, 'desa', '<svg/>')
  expect(readFileSync(join(dir, 'desa', 'map.svg'), 'utf8')).toBe('<svg/>')
  expect(readArea(dir, 'desa').svg).toBe('<svg/>')
  expect(() => writeMap(dir, 'desa', 'nonsense')).toThrow(/SVG/)
})

test('a new size is saved with the map drawn to it', () => {
  writeSize(dir, 'bukit', { size: { N: 9, M: 8 }, svg: '<svg a/>' })
  expect(readArea(dir, 'bukit')).toMatchObject({ size: { N: 9, M: 8 }, svg: '<svg a/>' })
  expect(() => writeSize(dir, 'bukit', { size: { N: 0, M: 8 }, svg: '<svg b/>' })).toThrow(/size/)
  expect(readArea(dir, 'bukit').svg).toBe('<svg a/>')
})

test('nothing can be read or written outside the areas', () => {
  for (const area of ['..', '../desa', 'empty', 'nowhere', '']) {
    expect(() => readArea(dir, area)).toThrow(/area/)
    expect(() => writeMap(dir, area, '<svg/>')).toThrow(/area/)
    expect(() => writeSize(dir, area, { size: { N: 1, M: 1 }, svg: '<svg/>' })).toThrow(/area/)
  }
})
