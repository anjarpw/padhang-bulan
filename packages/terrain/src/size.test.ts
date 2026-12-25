import { frameOf, shifted, sizeFrom } from './size'

test('a map of N by M has 10N by 10M tiles to walk in, and 10 of padding on every side', () => {
  expect(frameOf({ N: 9, M: 12 })).toEqual({ w: 90, d: 120, margin: 10 })
})

test('a size is two whole numbers of at least 1', () => {
  expect(sizeFrom({ N: 9, M: 12 })).toEqual({ N: 9, M: 12 })
  for (const bad of [null, {}, { N: 0, M: 9 }, { N: 1.5, M: 9 }, { N: '9', M: 9 }, { N: 9 }]) expect(() => sizeFrom(bad)).toThrow(/size/)
})

test('cells move by the shift, and those from past the old grid are the nearest old ones, or a fill', () => {
  const old = Uint8Array.of(1, 2, 3, 4, 5, 6) // 3 wide, 2 high
  expect([...shifted(old, 3, { width: 2, height: 2 }, 1, null)]).toEqual([5, 6, 5, 6])
  expect([...shifted(old, 3, { width: 3, height: 2 }, -1, 0)]).toEqual([0, 0, 0, 0, 1, 2])
})

test('cells of several numbers move whole, and heights stay heights', () => {
  const rgb = Uint8Array.of(1, 2, 3, 4, 5, 6) // 2 pixels wide
  expect([...shifted(rgb, 2, { width: 1, height: 1 }, 0, null, 3)]).toEqual([1, 2, 3])
  expect(shifted(Float32Array.of(0.5), 1, { width: 2, height: 1 }, 0, null)).toEqual(Float32Array.of(0.5, 0.5))
})
