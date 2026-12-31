import { newGame } from '../../game/state'
import type { GameState } from '../../game/types'
import { VILLAGERS } from './villagers'

const names = Object.keys(VILLAGERS)
const [mango, coins] = [{ item: 'mangga' as const, quantity: 1 }, { item: 'uang' as const, quantity: 5 }]

test.each(names)('%s shows no options without an offer of their own, not even in a bargaining', (who) => {
  const { showOptions } = VILLAGERS[who]!
  expect(showOptions(newGame())).toEqual([])
  expect(showOptions({ ...newGame(), haggles: { [who]: { item: 'batik', requested: 1, asking: 160, best: 100, patience: 3, cooling: 0 } } })).toEqual([])
  expect(showOptions({ ...newGame(), offer: { who: names.find((n) => n !== who)!, gives: coins } })).toEqual([])
})

test.each([
  ['give', { gives: coins }, 'Beri 5 kepeng'],
  ['take', { gets: mango }, 'Terima mangga 1 buah'],
  ['exchange', { gives: coins, gets: mango }, 'Beli mangga 1 buah 5 kepeng'],
] as const)('to %s is confirmed or called off, and each option tells its consequences', (kind, things, text) => {
  const state: GameState = { ...newGame(), offer: { who: 'ajeng', ...things } }
  const [yes, no, ...more] = VILLAGERS.ajeng!.showOptions(state)
  expect(more).toEqual([])
  expect([yes.text, yes.consequence]).toEqual([text, { kind, ...things }])
  expect([no.text, no.consequence]).toEqual(['Tidak jadi', { kind: 'nothing' }])
  expect(no.choose(state)).toEqual(newGame())
  const { bagus } = yes.choose(state).bags
  expect(bagus.uang).toBe('gives' in things ? 495 : 500)
  expect(bagus.mangga).toBe('gets' in things ? 1 : undefined)
})

test.each([
  [{ gives: { item: 'uang', quantity: 120 }, gets: { item: 'batik', quantity: 1 } }, 'Beli batik 1 helai 120 kepeng'],
  [{ gives: { item: 'pisang', quantity: 2 }, gets: { item: 'uang', quantity: 4 } }, 'Jual pisang 2 buah 4 kepeng'],
  [{ gives: { item: 'beras', quantity: 2 }, gets: { item: 'tongkol', quantity: 1 } }, 'Tukar beras 2 kg dengan ikan tongkol 1 ekor'],
] as const)('%j reads "%s"', (things, text) => {
  expect(VILLAGERS.ajeng!.showOptions({ ...newGame(), offer: { who: 'ajeng', ...things } })[0].text).toBe(text)
})
