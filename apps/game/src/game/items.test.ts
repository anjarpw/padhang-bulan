import { amountsIn, confirm, decline, handOver, listed, mentions, swap } from './items'
import { newGame } from './state'

// amounts of its own, so that what a new game starts with can change
const s = { ...newGame(), bags: { bagus: { uang: 50, pisang: 3 }, darto: { uang: 60, tongkol: 6, kakap: 2 } } }
const before = structuredClone(s)

test('a handover moves things, and leaves the state before it alone', () => {
  const after = handOver(s, 'bagus', 'darto', { item: 'pisang', quantity: 3 })
  expect(after.bags.bagus.pisang).toBeUndefined()
  expect(after.bags.darto.pisang).toBe(3)
  expect(s).toEqual(before)
})

test.each([4, 0, -1, 1.5])('%d of 3 pisang can\'t be handed over', (quantity) => {
  expect(() => handOver(s, 'bagus', 'darto', { item: 'pisang', quantity })).toThrow()
})

test('a swap happens as a whole, and not for a bad bargain', () => {
  const after = swap(s, 'darto', { item: 'uang', quantity: 15 }, { item: 'tongkol', quantity: 1 })
  expect([after.bags.bagus.uang, after.bags.bagus.tongkol, after.bags.darto.uang, after.bags.darto.tongkol]).toEqual([35, 1, 75, 5])
  expect(() => swap(s, 'darto', { item: 'pisang', quantity: 1 }, { item: 'kakap', quantity: 1 })).toThrow('too little')
  expect(() => swap(s, 'darto', { item: 'uang', quantity: 50 }, { item: 'batik', quantity: 1 })).toThrow('does not have')
})

test('an offer changes hands only when it is confirmed, once', () => {
  const offered = { ...s, offer: { who: 'darto', gives: { item: 'uang', quantity: 15 }, gets: { item: 'tongkol', quantity: 1 } } as const }
  const after = confirm(offered)
  expect(after.bags).toMatchObject({ bagus: { uang: 35, tongkol: 1 }, darto: { uang: 75, tongkol: 5 } })
  expect(confirm(after)).toEqual(after)
  expect(decline(offered)).toEqual(s)
})

test('amounts are found in words', () => {
  expect(amountsIn('15 kepeng buat 1 tongkol')).toEqual([15])
  expect(amountsIn('Kalau 150 gimana? Atau 1.200 kepeng buat 30 lembar batik')).toEqual([150, 1200])
  expect(amountsIn('Aku beli cabainya 10')).toEqual([])
})

test('things are told with their units', () => {
  expect(listed({ uang: 50, beras: 2, batik: 1, tongkol: 3, pisang: 4 })).toBe('50 kepeng, 2 kg beras, 1 lembar kain batik, 3 ekor ikan tongkol, 4 buah pisang')
  expect([mentions('Kalau 150 gimana?', 'uang'), mentions('mangganya dong', 'mangga'), mentions('Halo Pak', 'uang')]).toEqual([true, true, false])
})
