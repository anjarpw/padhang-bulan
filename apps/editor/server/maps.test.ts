// @vitest-environment node
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listAreas, readArea, writeBitmap, writeBlocks, writeHeights, writeTerrain, writeVector } from './maps.ts'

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
  expect(readArea(dir, 'desa')).toEqual({ zoning: base64('zoning'), path: null, vector: null, terrain: null, elevation: null, heights: null, blocks: null })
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

test('nothing can be read or written outside the areas', () => {
  for (const area of ['..', '../desa', 'empty', 'nowhere', '']) {
    expect(() => readArea(dir, area)).toThrow(/area/)
    expect(() => writeBitmap(dir, area, base64('x'))).toThrow(/area/)
    expect(() => writeVector(dir, area, {})).toThrow(/area/)
    expect(() => writeTerrain(dir, area, base64('x'))).toThrow(/area/)
    expect(() => writeHeights(dir, area, base64('x'))).toThrow(/area/)
  }
})

test('blocks are saved one to a file, in place of the ones before', () => {
  const blocks = (n: number) => ({ index: { smooth: 1, columns: n }, blocks: Array.from({ length: n }, (_, x) => ({ x, z: 0 })) })
  writeBlocks(dir, 'bukit', blocks(2))
  writeBlocks(dir, 'bukit', blocks(1))
  expect(readdirSync(join(dir, 'bukit', 'blocks')).sort()).toEqual(['0_0.json', 'index.json'])
  expect(readArea(dir, 'bukit').blocks).toEqual({ smooth: 1, columns: 1 })
  expect(() => writeBlocks(dir, 'bukit', { index: {}, blocks: [{ x: '../..' as unknown as number, z: 0 }] })).toThrow('no place')
})
