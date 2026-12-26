import { expect, test } from 'vitest'
import { gridMarks } from './grid'

test('a line falls every 10 tiles, numbered from the corner of the box', () => {
  expect(gridMarks(50, 10)).toEqual([
    { at: 0, label: -10 }, { at: 10, label: 0 }, { at: 20, label: 10 }, { at: 30, label: 20 }, { at: 40, label: 30 }, { at: 50, label: 40 },
  ])
})

test('a margin that is no whole ten still counts from the box', () => {
  expect(gridMarks(30, 5).map((m) => [m.at, m.label])).toEqual([[5, 0], [15, 10], [25, 20]])
})
