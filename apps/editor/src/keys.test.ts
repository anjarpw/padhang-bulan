import { expect, test } from 'vitest'
import { takesKeys, viewKey } from './keys'

const key = (key: string, over = {}) => viewKey({ key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...over })

test('the arrows and WASD move the view, further with Shift', () => {
  expect(key('ArrowLeft')).toEqual({ pan: [-1, 0] })
  expect(key('d')).toEqual({ pan: [1, 0] })
  expect(key('ArrowUp', { shiftKey: true })).toEqual({ pan: [0, -4] })
  expect(key('S', { shiftKey: true })).toEqual({ pan: [0, 4] })
})

test('Z and X zoom in and out, as do plus and minus, and 0 shows the whole map', () => {
  expect(key('z')).toEqual({ zoom: 1.25 })
  expect(key('X', { shiftKey: true })).toEqual({ zoom: 0.8 })
  expect(key('+', { shiftKey: true })).toEqual({ zoom: 1.25 })
  expect(key('=')).toEqual({ zoom: 1.25 })
  expect(key('-')).toEqual({ zoom: 0.8 })
  expect(key('0')).toEqual({ fit: true })
})

test("other keys, and the browser's own shortcuts, are left alone", () => {
  expect(key('b')).toBeNull()
  for (const held of ['ctrlKey', 'metaKey', 'altKey']) expect([key('-', { [held]: true }), key('z', { [held]: true })]).toEqual([null, null])
})

test('typing is left to what has the focus, and a slider keeps only its arrows', () => {
  const on = (tagName: string, type?: string) => ({ tagName, type }) as unknown as EventTarget
  for (const typed of [on('INPUT', 'text'), on('INPUT', 'number'), on('SELECT'), on('TEXTAREA')]) expect(takesKeys(typed, 'z')).toBe(true)
  for (const other of [on('BUTTON'), on('INPUT', 'checkbox'), on('BODY'), null]) expect(takesKeys(other, 'ArrowUp')).toBe(false)
  expect([takesKeys(on('INPUT', 'range'), 'ArrowUp'), takesKeys(on('INPUT', 'range'), 'z')]).toEqual([true, false])
})
