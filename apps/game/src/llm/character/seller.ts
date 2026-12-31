/** The seller in a villager: when they come out, the tool and guardrail they bargain with, and what they may say. */
import { generateTool, type Persona, type Tool, type ToolCall } from '@anjarpw/agentic-persona'
import { z } from 'zod'
import { bid, haggleOf, judge, type Haggle, type Judgement, type Terms } from '../../game/haggle'
import { amountsIn, ITEMS, listed, mentions, told, type Item } from '../../game/items'
import type { GameState } from '../../game/types'
import { manyIn, SWAPS } from './defaultTools'

/** How far the bargaining is, for what they say about it. */
export type Stage = 'opening' | 'asking' | 'countered' | 'insulted' | 'stubborn' | 'last' | 'too_many'

export type Seller = {
  terms: Terms
  /** Plays them while they bargain. The rules say when, not the model. */
  persona: Persona<GameState>
  /** Names the price when the model does not, or names a wrong one. */
  quotes: Record<Stage, (price: string, left: string) => string>
  /** When they have had enough of it, and when he asks again too soon. */
  enough: string
  notYet: string
}

const BUYS = /\b(?:beli|jual|jualan|bayar|harga\w*|tawar|nawar|menawar|nego|diskon|mahal|kemahalan|murah|kurangi|kurangin|ambil|cari|butuh|minat|pesan|pengen|pengin|pingin|ingin)\b|\bberapa(?!\s+(?:lama|hari|minggu|bulan|tahun|kali|orang|umur))|\b(?:mau|lihat|liat)\b.{0,15}\b(?:batik|kain|satu|dua|tiga|\d+)/i
/** "Oke, aku ambil": he takes it at the price they named. */
const TAKES = /^\W*(?:ya|iya|oke|ok|okay|deal|setuju|sepakat|jadi|boleh)\b|\b(?:beli|ambil|bayar)\b/i
const HOLDS_BACK = /\?|\b(?:berapa|harga\w*|tapi|mahal|kemahalan|kurang|kurangi|kurangin|nanti|dulu|pikir|belum|nggak|enggak|gak|tidak|jangan|mau beli|pengen|pengin|pingin|ingin|kalau)\b/i
const EACH = /\b(?:per|satunya|selembarnya|sehelainya|sebuahnya|masing-masing|tiap|setiap)\b/i
const DIGITS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
const DIGIT = `(?:${DIGITS.slice(1).join('|')})`
const HUNDREDS = `(?:seratus|${DIGIT} ratus)`
const TENS = `(?:sepuluh|sebelas|${DIGIT} belas|${DIGIT} puluh(?: ${DIGIT})?)`
const SPOKEN = new RegExp(`\\b(?:${HUNDREDS}(?: (?:${TENS}|${DIGIT}))?|${TENS})\\b`, 'gi')

/** "Seratus tiga puluh" as 130. A small model gets this wrong, and then he would pay what he never offered. */
export const inDigits = (text: string) =>
  text.replace(/\s+/g, ' ').replace(SPOKEN, (words) => {
    let [sum, last] = [0, 0]
    for (const word of words.toLowerCase().split(' ')) {
      if (word === 'seratus') sum += 100
      else if (word === 'sepuluh') sum += 10
      else if (word === 'sebelas') sum += 11
      else if (word === 'ratus') [sum, last] = [sum + last * 100, 0]
      else if (word === 'puluh') [sum, last] = [sum + last * 10, 0]
      else if (word === 'belas') [sum, last] = [sum + last + 10, 0]
      else last = DIGITS.indexOf(word)
    }
    return String(sum + last)
  })

const others = (text: string, item: Item) => ITEMS.some((other) => other !== item && other !== 'uang' && mentions(text, other))
export const open = (state: GameState, who: string): Haggle | undefined => state.haggles[who]

/** Whether he talks about buying what they sell, so that the seller answers and not the friend. */
export function bargains(text: string, topic: Item | undefined, state: GameState, who: string, { item }: Terms): boolean {
  if (SWAPS.test(text) || (others(text, item) && !mentions(text, item))) return false
  if (mentions(text, item)) return BUYS.test(text) || amountsIn(text).length > 0
  if (topic !== item) return false
  if (BUYS.test(text) || amountsIn(text).length > 0) return true
  return !!open(state, who) && (TAKES.test(text) || /\b(?:helai|lembar|buah)\b/i.test(text))
}

/** What he bids, when his words are clear: an amount for all of them, or that he takes it at the price they named. */
export function bidIn(text: string, state: GameState, who: string, terms: Terms): { total: number; quantity: number } | undefined {
  const haggle = open(state, who)
  const quantity = manyIn(text) ?? haggle?.requested ?? 1
  const amount = amountsIn(text).at(-1)
  if (amount !== undefined) return { total: EACH.test(text) ? amount * quantity : amount, quantity }
  if (haggle && TAKES.test(text) && !HOLDS_BACK.test(text)) return { total: haggleOf(state, who, terms).asking * quantity, quantity }
}

export const WEIGH = 'weigh_offer'
const offerArg = z.object({
  total: z.coerce.number().int().min(0).describe('what Bagus offers in kepeng, for all of them together'),
  quantity: z.coerce.number().int().min(1).describe('how many he wants'),
})

/**
 * Their tool, and the guardrail before it. Both take the total price and the quantity and work out the profit or loss
 * with `judge`. `report` is told what it came to. It is not for the model: the profit gives the lowest price away.
 */
export function counter(who: string, terms: Terms, report: (judgement: Judgement) => void) {
  const weigh = generateTool(WEIGH, `Weighs what Bagus offers for your ${terms.item}. Returns the total profit, or the loss below 0.`, offerArg, async (offer, state: GameState) => {
    const { state: after, judgement } = bid(state, who, terms, offer)
    report(judgement)
    return { state: after, output: judgement }
  }) as Tool<GameState>
  /** Lets through only what can be weighed: an offer of whole numbers, for no more than there are. */
  const guardrail = (toolCalls: readonly Readonly<ToolCall>[], state: GameState): ToolCall[] =>
    toolCalls.slice(0, 1).filter((call) => {
      if (call.name !== WEIGH) return true
      const offer = offerArg.safeParse(call.args)
      if (!offer.success) return false
      const judgement = judge(state, who, terms, offer.data)
      if (judgement.verdict !== 'too_many') return true
      report(judgement)
      return false
    })
  return { weigh, guardrail }
}

/** Where the bargaining stands after his message. */
export function stageOf(before: Haggle | undefined, after: Haggle, judgement: Judgement | undefined): Stage {
  if (judgement?.verdict === 'too_many') return 'too_many'
  if (after.patience === 1) return 'last'
  if (judgement?.verdict === 'loss') return 'insulted'
  if (judgement) return before && after.patience < before.patience ? 'stubborn' : 'countered'
  return before ? 'asking' : 'opening'
}

const priced = ({ asking, requested, item }: Haggle) =>
  requested > 1 ? `${told({ item: 'uang', quantity: asking * requested })} untuk ${told({ item, quantity: requested })}` : told({ item: 'uang', quantity: asking })

const DOING: Record<Stage, string> = {
  opening: 'He has just shown interest. Praise your batik with one small detail, name your price, and ask what he would pay.',
  asking: 'He has made no new bid. Answer him, name your price, and ask for his bid.',
  countered: 'He made a bid that is too low, and you came down a little. Name your new price as a counter-offer, and playfully press him to come closer.',
  insulted: 'His bid is an insult to weeks of work. You do not come down. Laugh at it, and name your price again.',
  stubborn: 'His bid is no better than the one before. You do not come down. Tease him about it, and name your price again.',
  last: 'You are nearly out of patience. Say that this is your last price.',
  too_many: 'He wants more than you have. Tell him how many you have.',
}

/** What the seller is told about the bargaining. Never the least they take, nor what it cost them: they would tell. */
export function aboutBargain(state: GameState, who: string, stage: Stage, text: string): string {
  const haggle = open(state, who)!
  return [
    '',
    `You have with you: ${listed({ [haggle.item]: state.bags[who]?.[haggle.item] })}.`,
    'Money here is counted in kepeng, and nobody knows rupiah.',
    `Your price now is ${priced(haggle)}. Name no other price of yours, and don't say that you could go lower.`,
    ...(amountsIn(text).length ? [`He just bid ${told({ item: 'uang', quantity: amountsIn(text).at(-1)! })}, and you do NOT accept it.`] : []),
    'Nothing is sold yet, so never say that you agree or that it is his.',
    `Now: ${DOING[stage]}`,
  ].join('\n')
}

const AGREES = /\b(?:deal|sepakat|setuju|jadi milik\w*|aku terima|boleh deh|aku kasih)\b/i
const LOWER = /\b(?:bisa|boleh|masih)\b.{0,15}\b(?:kurang|lebih murah|turun|nego)\b/i

/** Leaves out what the rules did not decide: another price, or a yes. When the price is missing, a prepared line names it. */
export function sellerSays(reply: string, seller: Seller, state: GameState, who: string, stage: Stage, text: string): string {
  const haggle = open(state, who)!
  const { asking, requested } = haggle
  const his = amountsIn(text)
  const total = asking * requested
  const wrong = (said: string) => {
    const named = amountsIn(said)
    if (named.some((n) => n !== asking && n !== total && !his.includes(n))) return true
    return AGREES.test(said) || LOWER.test(said) || (/^\W*(?:oke|ok|boleh|ya|iya)\b/i.test(said) && named.some((n) => his.includes(n)))
  }
  const fine = (reply.match(/[^.!?]+(?:\.(?=\d)[^.!?]*)*[.!?]*["”]?\s*/g) ?? []).filter((said) => !wrong(said))
  // she doesn't lecture: how she starts, and her price
  const left = (fine.length > 3 ? [fine[0], ...fine.slice(1).filter((said) => amountsIn(said).includes(total)).slice(0, 1)] : fine).join('').trim()
  if (stage === 'too_many' ? new RegExp(`\\b${state.bags[who]?.[haggle.item] ?? 0}\\b`).test(left) : amountsIn(left).includes(total)) return left
  return seller.quotes[stage](priced(haggle), told({ item: haggle.item, quantity: state.bags[who]?.[haggle.item] ?? 0 }))
}
