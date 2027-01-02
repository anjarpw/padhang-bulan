// @vitest-environment node
import { exclusionsOf } from './build'

const deck = { length: 6, width: 2, transform: [[1, 0, 0, 100], [0, 1, 0, 0], [0, 0, 1, 50], [0, 0, 0, 1]] }

test('a deck excludes what it lists from the box of its length and width', () => {
  expect(exclusionsOf([deck])).toEqual([])
  const [found] = exclusionsOf([{ ...deck, excludes: 'grass,rock, puddle' }])
  expect(found.what).toEqual(['grass', 'rock', 'puddle'])
  expect(found.floor).toEqual([[97, 49], [103, 49], [103, 51], [97, 51]])
})

test('the box turns with the deck', () => {
  const across = [[0, 0, -1, 100], [0, 1, 0, 0], [1, 0, 0, 50], [0, 0, 0, 1]]
  const [{ floor }] = exclusionsOf([{ ...deck, transform: across, excludes: 'tree' }])
  const round = (k: 0 | 1) => floor.map((p) => Math.round(p[k]))
  expect([Math.min(...round(0)), Math.max(...round(0))]).toEqual([99, 101])
  expect([Math.min(...round(1)), Math.max(...round(1))]).toEqual([47, 53])
})

test('a word that names nothing is told, so that a slip does not go unseen', () => {
  expect(() => exclusionsOf([{ ...deck, excludes: 'gras' }])).toThrow('"gras" cannot be excluded')
})
