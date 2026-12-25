// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listAreas, readArea, writeBitmap, writeVector } from './maps.ts'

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
  expect(readArea(dir, 'desa')).toEqual({ zoning: base64('zoning'), path: null, vector: null })
  writeBitmap(dir, 'desa', base64('white'))
  expect(readFileSync(join(dir, 'desa', 'path.gif'), 'utf8')).toBe('white')
  expect(readArea(dir, 'desa')).toEqual({ zoning: base64('zoning'), path: base64('white'), vector: null })
  writeVector(dir, 'desa', { edge: 1 })
  expect(readArea(dir, 'desa').vector).toEqual({ edge: 1 })
})

test('nothing can be read or written outside the areas', () => {
  for (const area of ['..', '../desa', 'empty', 'nowhere', '']) {
    expect(() => readArea(dir, area)).toThrow(/area/)
    expect(() => writeBitmap(dir, area, base64('x'))).toThrow(/area/)
    expect(() => writeVector(dir, area, {})).toThrow(/area/)
  }
})
