import Constrainautor from '@kninnug/constrainautor'
import Delaunator from 'delaunator'
import { expect, test } from 'vitest'
import { Marks, quicken } from './marks'
import { randomFrom } from './random'

test('the marks are gone through in order, with what is added ahead on the way and without what is taken out', () => {
  const marks = new Marks(10_000)
  for (const n of [9000, 3, 70, 4]) marks.add(n)
  const seen: number[] = []
  marks.forEach((n) => {
    seen.push(n)
    marks.delete(n)
    if (n === 3) {
      marks.delete(4)
      marks.add(5000) // ahead, in a stretch that was empty
      marks.add(1) // behind: left for the next time
    }
  })
  expect(seen).toEqual([3, 70, 5000, 9000])
  expect([marks.has(1), marks.has(3)]).toEqual([true, false])
})

test('the triangles come out as they would with the library alone', () => {
  const random = randomFrom(7)
  const points = Array.from({ length: 900 }, (_, n): [number, number] => [(n % 30) + random() * 0.6, Math.floor(n / 30) + random() * 0.6])
  // long sides across many triangles, which have to be flipped into place, none crossing another
  const edges = Array.from({ length: 29 }, (_, row): [number, number] => [row * 30 + 2, row * 30 + 27])
  const made = (quick: boolean) => {
    const delaunay = Delaunator.from(points)
    const constrained = new Constrainautor(delaunay)
    if (quick) quicken(constrained, delaunay)
    for (const [from, to] of edges) constrained.constrainOne(from, to)
    return [...delaunay.triangles]
  }
  expect(made(true)).toEqual(made(false))
  expect(made(true)).not.toEqual([...Delaunator.from(points).triangles])
})
