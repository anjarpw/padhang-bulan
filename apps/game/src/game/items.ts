/** Who has what, and how it changes hands. A handover happens as a whole or not at all. */
import type { GameState } from './types'

/**
 * Everything that can be owned. `worth` is in kepeng for one, and `words` are how people speak of it.
 * Add a fish, a fruit or something from the fields here, and everyone knows it.
 */
const CATALOGUE = {
  uang: { unit: 'kepeng', name: '', worth: 1, words: 'uang|duit|kepeng|beli|bayar|jual' },
  beras: { unit: 'kg', name: 'beras', worth: 14, words: 'beras' },
  batik: { unit: 'helai', name: 'batik', worth: 100, words: 'batik|kain' },
  tongkol: { unit: 'ekor', name: 'ikan tongkol', worth: 15, words: 'tongkol|ikan' },
  kakap: { unit: 'ekor', name: 'ikan kakap', worth: 40, words: 'kakap|ikan' },
  kembung: { unit: 'ekor', name: 'ikan kembung', worth: 8, words: 'kembung|ikan' }, // mackerel
  pisang: { unit: 'buah', name: 'pisang', worth: 2, words: 'pisang' },
  mangga: { unit: 'buah', name: 'mangga', worth: 5, words: 'mangga' },
  pepaya: { unit: 'buah', name: 'pepaya', worth: 10, words: 'pepaya' },
  singkong: { unit: 'buah', name: 'singkong', worth: 3, words: 'singkong' },
  jagung: { unit: 'buah', name: 'jagung', worth: 3, words: 'jagung' },
  cabai: { unit: 'buah', name: 'cabai', worth: 1, words: 'cabai|cabe' },
  pancing: { unit: 'buah', name: 'pancing', worth: 75, words: 'pancing|joran' },
} as const
export type Item = keyof typeof CATALOGUE
export const ITEMS = Object.keys(CATALOGUE) as [Item, ...Item[]]

export type ItemArg = { item: Item; quantity: number }
export type Bag = Partial<Record<Item, number>>
/** Bagus and the villagers, by the names of their personas. */
export type Bags = Record<string, Bag>
export const BAGUS = 'bagus'

export const newBags = (): Bags => ({
  [BAGUS]: { uang: 500, beras: 2, pisang: 3, singkong: 4 },
  darto: { uang: 60, tongkol: 6, kakap: 2, kembung: 5, singkong: 3, pancing: 2 },
  ajeng: { uang: 80, batik: 3, mangga: 4, cabai: 20 },
  penjaga: { uang: 300, beras: 60, pisang: 12, singkong: 10, jagung: 15, cabai: 30 },
})

/** "50 kepeng", "2 kg beras" */
export const told = ({ item, quantity }: ItemArg) =>
  `${quantity.toLocaleString('id-ID')} ${CATALOGUE[item].unit} ${CATALOGUE[item].name}`.trim()
/** "batik 1 helai", "120 kepeng": the thing first, as on a bill. */
export const billed = ({ item, quantity }: ItemArg) =>
  `${CATALOGUE[item].name} ${quantity.toLocaleString('id-ID')} ${CATALOGUE[item].unit}`.trim()
export const inBag = (bag: Bag = {}): ItemArg[] => ITEMS.filter((item) => bag[item]).map((item) => ({ item, quantity: bag[item]! }))
export const listed = (bag?: Bag) => inBag(bag).map(told).join(', ')
export const worthOf = ({ item, quantity }: ItemArg) => CATALOGUE[item].worth * quantity

const COUNTED = `kg|kilo|helai|lembar|ekor|buah|biji|potong|${ITEMS.filter((item) => item !== 'uang').map((item) => CATALOGUE[item].words).join('|')}`
const AMOUNT = new RegExp(`(?<!\\d)(\\d{1,3}(?:\\.\\d{3})+|\\d+)(?!\\d)(\\s*kepeng)?(?!\\s*(?:${COUNTED}))`, 'gi')
const MANY = 20 // a number above it, without a word for what it counts, is money and not how many he wants

/** The amounts of money in a text: "15 kepeng", or "Kalau 150 gimana?". */
export const amountsIn = (text: string): number[] =>
  [...text.matchAll(AMOUNT)]
    .map(([, digits, kepeng]) => ({ amount: Number(digits.replaceAll('.', '')), kepeng }))
    .filter(({ amount, kepeng }) => kepeng || amount > MANY)
    .map(({ amount }) => amount)

export const mentions = (text: string, item: Item) =>
  new RegExp(`(?<![a-z])(?:${CATALOGUE[item].words})`, 'i').test(text) || (item === 'uang' && amountsIn(text).length > 0)

/** Why something did not change hands. */
export class HandoverError extends Error {}

/** Moves something from one to another. Throws when they don't have that much. */
export function handOver(s: GameState, from: string, to: string, what: ItemArg): GameState {
  const { item, quantity } = what
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new HandoverError('The quantity has to be a whole number from 1.')
  const has = s.bags[from]?.[item] ?? 0
  if (has < quantity) throw new HandoverError(`${from} does not have ${told(what)}, but ${has ? `only ${told({ item, quantity: has })}` : 'none at all'}.`)
  const { [item]: _, ...rest } = s.bags[from]
  const left: Bag = has > quantity ? { ...rest, [item]: has - quantity } : rest
  return { ...s, bags: { ...s.bags, [from]: left, [to]: { ...s.bags[to], [item]: (s.bags[to]?.[item] ?? 0) + quantity } } }
}

const FAIR = 0.8 // of what they hand out, a villager wants back at least

/** Swaps with a villager, who gets `itemIn` from Bagus for `itemOut`, unless it is a bad bargain: worth less than `least`. */
export function swap(s: GameState, villager: string, itemIn: ItemArg, itemOut: ItemArg, least = FAIR * worthOf(itemOut)): GameState {
  const after = handOver(handOver(s, BAGUS, villager, itemIn), villager, BAGUS, itemOut)
  if (worthOf(itemIn) < least) throw new HandoverError(`${told(itemIn)} is too little for ${told(itemOut)}.`)
  return after
}

/** A handover that waits for Bagus to confirm it: what he gives to a villager, what he gets, or both. */
export type Offer = { who: string; gives?: ItemArg; gets?: ItemArg }

/** Bagus confirms the offer, and only now things change hands. */
export function confirm(s: GameState): GameState {
  const { offer } = s
  if (!offer) return s
  const { [offer.who]: haggle, ...others } = s.haggles // sold, so the next one is a new bargain
  let now: GameState = { ...s, offer: null, haggles: haggle && haggle.item === offer.gets?.item ? others : s.haggles }
  if (offer.gives) now = handOver(now, BAGUS, offer.who, offer.gives)
  if (offer.gets) now = handOver(now, offer.who, BAGUS, offer.gets)
  return now
}
export const decline = (s: GameState): GameState => ({ ...s, offer: null })
