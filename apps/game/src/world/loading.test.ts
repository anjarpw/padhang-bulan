import { TASKS } from '@padhang/terrain/loadSvg'
import { groundProgress } from './loading'

test('the bar of the ground rises from one task to the next, and ends full', () => {
  const shares = TASKS.flatMap((task) => [0, 5, 10].map((done) => groundProgress(task, done, 10).share!))
  expect(shares[0]).toBe(0)
  expect(shares.at(-1)).toBeCloseTo(1)
  expect(shares).toEqual([...shares].sort((a, b) => a - b))
})

test('each task says what it is, with its count', () => {
  expect(new Set(TASKS.map((task) => groundProgress(task, 0, 10).detail)).size).toBe(TASKS.length)
  expect(groundProgress('raise', 12500, 90000).detail).toContain('12.500 dari 90.000 segitiga')
  expect(groundProgress('cut', 4, 4).detail).toContain('putaran 4 dari 4') // not a fifth
})
