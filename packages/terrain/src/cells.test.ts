import { expect, test } from 'vitest'
import { cellAt, cellsAlong, columnName, linesAlong } from './cells'
import { gridLayer } from './svgMap'

test('columns are named as a spreadsheet names them', () => {
  expect([0, 1, 25, 26, 27, 28, 51, 52, 701, 702].map(columnName)).toEqual(['A', 'B', 'Z', 'AA', 'AB', 'AC', 'AZ', 'BA', 'ZZ', 'AAA'])
})

test('a side is cut into cells of 10 tiles from its edge, the last one as long as what is left', () => {
  expect(linesAlong(25)).toEqual([0, 10, 20])
  expect(cellsAlong(25)).toEqual([{ index: 0, middle: 5 }, { index: 1, middle: 15 }, { index: 2, middle: 22.5 }])
  expect(cellsAlong(20)).toHaveLength(2)
})

test('the grid of a map starts in the north-west corner of all of it, margin included', () => {
  const layer = gridLayer({ w: 240, d: 170, margin: 20 })
  expect(layer).toContain('<g id="grid"')
  expect(layer).toContain('x="-15" y="-16">A</text>')
  expect(layer).toContain('x="255" y="-16">AB</text>')
  expect(layer).toContain('x="-18" y="-14">1</text>')
  expect(layer).toContain('>21</text>')
  expect(layer).not.toContain('>22</text>')
})

test('a place is named by the cell it is in, measured from the north-west corner of the map', () => {
  expect(cellAt(0, 0)).toBe('A1')
  expect(cellAt(9.99, 10)).toBe('A2')
  expect(cellAt(265.5, 5)).toBe('AA1')
})
