import { expect, test } from 'vitest'
import { explorableOf } from './bounds'

test('the village can be walked inside its bounds, in from the padding around it', () => {
  expect(explorableOf('desa', { width: 360, height: 320 })).toEqual({ x: 30, z: 30, w: 120, d: 100 })
})

test('an area without known bounds, or a map of another size, has no box', () => {
  expect(explorableOf('nowhere', { width: 360, height: 320 })).toBeNull()
  expect(explorableOf('desa', { width: 100, height: 100 })).toBeNull()
})
