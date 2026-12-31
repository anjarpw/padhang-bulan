/** Bargaining over what a villager sells for a profit. These rules alone set the price and decide on a sale. */
import { worthOf, type Item } from './items'
import type { GameState } from './types'

/** How a villager sells something: the price for one at first, and the least profit on one, as parts of its worth. */
export type Terms = { item: Item; opening: number; minProfit: number }
/** What Bagus offers: `total` kepeng for all of them together. */
export type Bid = { total: number; quantity: number }

/** A bargaining that is going on. Prices are in kepeng, for one. */
export type Haggle = {
  item: Item
  /** How many he asked for. */
  requested: number
  asking: number
  /** His best bid so far, for one. */
  best: number
  patience: number
  /** Messages about something else before they sell again. 0 while they are bargaining. */
  cooling: number
}

/** `too_many`: more than there are, or not a number of things. `loss`: below baseline. `thin`: too small a profit. */
export type Verdict = 'too_many' | 'loss' | 'thin' | 'fair'
export type Judgement = Bid & { available: number; baseline: number; profit: number; verdict: Verdict }

const PATIENCE = 3
const COOLING = 3
const STEP = 5 // prices are round

export const baselineOf = ({ item }: Terms) => worthOf({ item, quantity: 1 })
export const openingOf = (terms: Terms) => Math.round(terms.opening * baselineOf(terms))
const leastOf = (terms: Terms) => Math.ceil((1 + terms.minProfit) * baselineOf(terms))

/** The bargaining with a villager, or a new one that starts at the opening price. */
export const haggleOf = (s: GameState, who: string, terms: Terms): Haggle =>
  s.haggles[who] ?? { item: terms.item, requested: 1, asking: openingOf(terms), best: 0, patience: PATIENCE, cooling: 0 }

const keep = (s: GameState, who: string, haggle: Haggle): GameState => ({ ...s, haggles: { ...s.haggles, [who]: haggle } })

/** The validator: the total profit of an offer, below 0 for a loss, and whether it can become a sale. Changes nothing. */
export function judge(s: GameState, who: string, terms: Terms, { total, quantity }: Bid): Judgement {
  const available = s.bags[who]?.[terms.item] ?? 0
  const baseline = baselineOf(terms) * quantity
  const profit = total - baseline
  const sound = Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= available && Number.isSafeInteger(total) && total >= 0
  const verdict = !sound ? 'too_many' : profit < 0 ? 'loss' : total < leastOf(terms) * quantity ? 'thin' : 'fair'
  return { total, quantity, available, baseline, profit, verdict }
}

/** He asks for some of it, without a bid. He can't ask for more than there are. */
export function request(s: GameState, who: string, terms: Terms, quantity?: number): GameState {
  const haggle = haggleOf(s, who, terms)
  const available = s.bags[who]?.[terms.item] ?? 0
  return keep(s, who, { ...haggle, requested: Math.max(1, Math.min(quantity ?? haggle.requested, available)) })
}

/**
 * He makes a bid. For a better one than before they come halfway down to it, or to the least they take. A bid at a loss,
 * or one no better than before, costs patience instead. One that reaches the price is a sale, which he still has to confirm.
 */
export function bid(s: GameState, who: string, terms: Terms, offer: Bid): { state: GameState; judgement: Judgement } {
  const judgement = judge(s, who, terms, offer)
  if (judgement.verdict === 'too_many') return { state: s, judgement }
  const haggle = { ...haggleOf(s, who, terms), requested: offer.quantity }
  const each = offer.total / offer.quantity
  const sale = (asking: number) => ({
    state: {
      ...keep(s, who, { ...haggle, asking, best: Math.max(each, haggle.best) }),
      // whoever offers more than they ask pays what they ask
      offer: { who, gives: { item: 'uang' as const, quantity: Math.min(offer.total, haggle.asking * offer.quantity) }, gets: { item: terms.item, quantity: offer.quantity } },
    },
    judgement,
  })
  if (judgement.verdict === 'fair' && each >= haggle.asking) return sale(haggle.asking)
  if (judgement.verdict === 'loss' || each <= haggle.best) {
    const patience = haggle.patience - 1
    return { state: keep(s, who, { ...haggle, patience, cooling: patience > 0 ? 0 : COOLING }), judgement }
  }
  const to = Math.max(each, leastOf(terms))
  const asking = Math.max(leastOf(terms), Math.floor((haggle.asking + to) / 2 / STEP) * STEP)
  if (judgement.verdict === 'fair' && each >= asking) return sale(asking)
  return { state: keep(s, who, { ...haggle, asking, best: each }), judgement }
}

/** He talks about something else, and they get over it. */
export function cool(s: GameState, who: string): GameState {
  const haggle = s.haggles[who]
  if (!haggle?.cooling) return s
  if (haggle.cooling > 1) return keep(s, who, { ...haggle, cooling: haggle.cooling - 1 })
  return ended(s, who)
}

/** The next time starts at the opening price again. */
export function ended(s: GameState, who: string): GameState {
  const { [who]: _, ...haggles } = s.haggles
  return { ...s, haggles }
}
