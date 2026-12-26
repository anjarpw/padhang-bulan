import { dab, fill, groundAt, VOID, type Ground, type Paint } from './paint'
import { blankMask } from './pathMask'

const [grass, gravel, water] = [1, 3, 5]
const fresh = (): Ground => ({ mask: blankMask(20, 10), zones: blankMask(20, 10) })
/** The middle 10 columns. */
const box = { x: 5, z: 0, w: 10, d: 10 }
const paint = (over: Partial<Paint> = {}): Paint => ({ explorable: true, kind: gravel, box, only: new Set(), ...over })
/** A broad stroke along the whole middle row. */
const across = (ground: Ground, p: Paint) => dab(ground, [0, 5], [20, 5], 4, p)
/** A stroke along the middle row that just covers the box. */
const inside = (ground: Ground, p: Paint) => dab(ground, [7, 5], [13, 5], 4, p)
const at = (ground: Ground, x: number, y = 5) => {
  const { explorable, kind } = groundAt(ground, y * 20 + x, box)
  return `${explorable ? 'walk' : 'look'} ${kind}`
}

test('nothing painted is void', () => {
  expect(at(fresh(), 7)).toBe(`look ${VOID}`)
})

test('any ground drawn as explorable can be walked on', () => {
  const ground = fresh()
  across(ground, paint({ kind: water }))
  expect([at(ground, 5), at(ground, 14)]).toEqual(['walk 5', 'walk 5'])
})

test('explorable paint on the padding turns into unexplorable ground, and can be rubbed out there', () => {
  const ground = fresh()
  across(ground, paint({ kind: water }))
  expect([at(ground, 4), at(ground, 5), at(ground, 14), at(ground, 15)]).toEqual(['look 5', 'walk 5', 'walk 5', 'look 5'])
  across(ground, paint({ kind: null }))
  expect([at(ground, 4), at(ground, 5), at(ground, 15)]).toEqual([`look ${VOID}`, `look ${VOID}`, `look ${VOID}`])
})

test('unexplorable ground goes anywhere, and cuts across what could be walked on', () => {
  const ground = fresh()
  inside(ground, paint())
  dab(ground, [10, 0], [10, 10], 2, paint({ explorable: false, kind: water }))
  across(ground, paint({ explorable: false, kind: grass, only: new Set([VOID]) }))
  expect([at(ground, 2), at(ground, 7), at(ground, 10), at(ground, 17)]).toEqual(['look 1', 'walk 3', 'look 5', 'look 1'])
})

test('painting can be held to some ground, leaving the rest as it is', () => {
  const ground = fresh()
  inside(ground, paint({ kind: grass }))
  dab(ground, [10, 0], [10, 10], 2, paint({ kind: water }))
  across(ground, paint({ kind: gravel, only: new Set([water]) }))
  expect([at(ground, 7), at(ground, 10), at(ground, 10, 0), at(ground, 2)]).toEqual(['walk 1', 'walk 3', 'walk 5', `look ${VOID}`])
})

test('rubbing out inside the box touches only the layer being drawn', () => {
  const ground = fresh()
  inside(ground, paint())
  across(ground, paint({ explorable: false, kind: grass, only: new Set([VOID]) }))
  across(ground, paint({ explorable: false, kind: null }))
  expect([at(ground, 2), at(ground, 7)]).toEqual([`look ${VOID}`, 'walk 3'])
  dab(ground, [10, 0], [10, 10], 2, paint({ explorable: false, kind: water }))
  across(ground, paint({ kind: null }))
  expect([at(ground, 7), at(ground, 10)]).toEqual([`look ${VOID}`, 'look 5'])
})

test('the bucket fills the patch of the same ground, and explorable fills stay on their side of the box', () => {
  const ground = fresh()
  fill(ground, 8, 1, paint({ kind: grass }), true)
  expect([at(ground, 4), at(ground, 5), at(ground, 14), at(ground, 15)]).toEqual([`look ${VOID}`, 'walk 1', 'walk 1', `look ${VOID}`])
  fill(ground, 2, 2, paint({ kind: gravel }), true) // on the padding
  expect([at(ground, 2), at(ground, 8), at(ground, 17)]).toEqual(['look 3', 'walk 1', `look ${VOID}`])
  fill(ground, 2, 2, paint({ kind: null }), true)
  across(ground, paint({ kind: water }))
  across(ground, paint({ explorable: false, kind: null }))
  fill(ground, 2, 5, paint({ kind: null }), true)
  fill(ground, 17, 5, paint({ kind: null }), true)
  fill(ground, 8, 5, paint({ kind: gravel }), true)
  expect([at(ground, 8), at(ground, 8, 1)]).toEqual(['walk 3', 'walk 1'])
  fill(ground, 8, 5, paint({ kind: grass }), false) // every kind that can be walked on
  expect([at(ground, 8), at(ground, 8, 1), at(ground, 2)]).toEqual(['walk 1', 'walk 1', `look ${VOID}`])
  fill(ground, 2, 2, paint({ explorable: false, kind: water }), true)
  expect([at(ground, 2), at(ground, 19, 9), at(ground, 8)]).toEqual(['look 5', `look ${VOID}`, 'walk 1'])
})
