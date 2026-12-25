// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listAreas, readArea, writeArea } from './maps.ts'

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

test('a saved path and its triangle settings are read back', () => {
  expect(readArea(dir, 'desa')).toEqual({ zoning: base64('zoning'), path: null, settings: null })
  writeArea(dir, 'desa', { path: base64('white'), settings: { edge: 1 } })
  expect(readFileSync(join(dir, 'desa', 'path.gif'), 'utf8')).toBe('white')
  expect(readArea(dir, 'desa')).toEqual({ zoning: base64('zoning'), path: base64('white'), settings: { edge: 1 } })
})

test('nothing can be read or written outside the areas', () => {
  for (const area of ['..', '../desa', 'empty', 'nowhere', '']) {
    expect(() => readArea(dir, area)).toThrow(/area/)
    expect(() => writeArea(dir, area, { path: base64('x'), settings: {} })).toThrow(/area/)
  }
})
