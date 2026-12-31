/**
 * The tools that every villager has, to hand things over. They only make an offer, when the rules in `src/game/items.ts`
 * allow it. Nothing changes hands before the player confirms it.
 */
import { generateTool, type Persona, type Tool } from '@anjarpw/agentic-persona'
import { z } from 'zod'
import { amountsIn, BAGUS, HandoverError, handOver, inBag, ITEMS, listed, mentions, swap, told, worthOf, type Item, type ItemArg, type Offer } from '../../game/items'
import { haggleOf, judge, type Terms } from '../../game/haggle'
import type { ChatMessage, GameState } from '../../game/types'

// small models write numbers as text, too
const itemArg = z.object({ item: z.enum(ITEMS), quantity: z.coerce.number().int().min(1).describe('how many, or how much kepeng for uang') })

export type Hands = {
  /** The name of the villager's persona. */
  who: string
  /** What they give away for nothing. Everything else has to be paid for or swapped. */
  gifts: Item[]
  /** What they sell for a profit. The seller in them does that, and here it can only be swapped. */
  terms?: Terms
  /** What Bagus just said, with what he agrees to. Nothing is taken from him that he did not speak of. */
  heard: string
  /** What they were speaking of, for when he only says "aku beli satu". */
  topic?: Item
  /** His last message alone. */
  text: string
}

const kepeng = (quantity: number) => told({ item: 'uang', quantity })

/** What a villager wants for one now: what they ask in the bargaining, or else what it is worth. */
export const priceOf = (item: Item, { who, terms }: Pick<Hands, 'who' | 'terms'>, state: GameState): number =>
  terms?.item === item ? haggleOf(state, who, terms).asking : worthOf({ item, quantity: 1 })

const offering = (state: GameState, offer: Offer) => ({
  state: { ...state, offer },
  output: 'Bagus is asked to confirm it.',
})


export function defaultTools({ who, gifts, terms, heard, text }: Hands): Tool<GameState>[] {
  const offered = ({ item }: ItemArg) => {
    if (!mentions(heard, item)) throw new HandoverError(`Bagus did not offer any ${item}.`)
  }
  return [
    generateTool('give', 'You hand something of yours to Bagus as a gift.', itemArg, async (out, state: GameState) => {
      if (!gifts.includes(out.item)) throw new HandoverError(`You don't give ${out.item} away for nothing.${terms?.item === out.item ? '' : ` One costs ${kepeng(worthOf({ item: out.item, quantity: 1 }))}.`}`)
      handOver(state, who, BAGUS, out) // throws when it can't be done
      return offering(state, { who, gets: out })
    }),
    generateTool('take', 'You accept something that Bagus hands to you as a gift.', itemArg, async (taken, state: GameState) => {
      offered(taken)
      handOver(state, BAGUS, who, taken)
      return offering(state, { who, gives: taken })
    }),
    generateTool('exchange', 'You swap with Bagus, or sell to him or buy from him.', z.object({
      itemInArg: itemArg.describe('what you get from Bagus'),
      itemOutArg: itemArg.describe('what Bagus gets from you'),
    }), async ({ itemInArg, itemOutArg }, state: GameState) => {
      offered(itemInArg)
      const { item, quantity } = itemOutArg
      const price = priceOf(item, { who, terms }, state)
      // the money is what Bagus named, or else the price. The model's own sum is not to be trusted.
      if (itemInArg.item === 'uang') itemInArg = { item: 'uang', quantity: amountsIn(text).at(-1) ?? price * quantity }
      if (terms?.item === item) {
        const { verdict } = judge(state, who, terms, { total: worthOf(itemInArg), quantity })
        const paid = itemInArg.item !== 'uang' || itemInArg.quantity >= price * quantity
        if (state.haggles[who]?.cooling) throw new HandoverError(`You don't want to sell any ${item} now.`)
        if (verdict === 'loss' || verdict === 'thin' || !paid) throw new HandoverError(`${told(itemInArg)} is too little for ${told(itemOutArg)}. Your price for one is ${kepeng(price)}.`)
      }
      swap(state, who, itemInArg, itemOutArg, terms?.item === item ? 0 : undefined)
      return offering(state, { who, gives: itemInArg, gets: itemOutArg })
    }),
  ] as Tool<GameState>[]
}

/** Without a way to do nothing, a small model hands things over whatever is said. */
const none = generateTool('none', 'Nothing changes hands now.', z.object({}), async (_, state: GameState) => ({ state })) as Tool<GameState>

/** "Ya, boleh", which is about what was said just before it. */
export const AGREED = /^\W*(?:ya|iya|oke|ok|boleh|mau|deal|setuju|sepakat|jadi)\b/i
const TALK_OF_THINGS = /\b(?:tukar|barter|beli|jual|bayar|minta|kasih(?!an)|beri\b|berikan|bagi\b|ambil)|\bterima(?! kasih)/i
/** Whether anything could change hands after these words. Fish alone are not enough: the bridge is about them too. */
export const mayHandOver = (text: string) =>
  AGREED.test(text) || TALK_OF_THINGS.test(text.replace(/terima kasih/gi, '')) || ITEMS.some((item) => mentions(text.replace(/\bikan/gi, ''), item))

const ASKS = /\b(?:minta|bagi|(?:kasih|beri|berikan|buat) (?:aku|saya))\b/i
const OFFERS = /^\W*(?:ini|nih)\b.*\b(?:buat|untuk)\b/i
export const SWAPS = /\b(?:tukar|barter)/i
const PAYS = /\b(?:beli|bayar|jual)/i
const WONDERS = /\b(?:berapa|harga)|\?/i

/** What is spoken of in a text, besides money. */
export const goodsIn = (text: string) => ITEMS.find((item) => item !== 'uang' && mentions(text, item))

/** What they are speaking of. What he spoke of himself comes first: a villager likes to bring up other things, too. */
export const topicOf = (said: readonly ChatMessage[], text: string): Item | undefined =>
  [...said.filter((m) => m.role === 'user').map((m) => m.content), text].map(goodsIn).findLast(Boolean) ?? said.map((m) => goodsIn(m.content)).findLast(Boolean)

/** Which tools fit his words. Clear words leave one: given the choice, a small model only says that it hands something over. */
export function fitting(text: string, topic?: Item): string[] {
  const named = ITEMS.some((item) => mentions(text, item))
  if (SWAPS.test(text) && named) return ['exchange']
  if (PAYS.test(text)) return named && !WONDERS.test(text) && (topic ?? goodsIn(text)) ? ['exchange'] : ['exchange', 'none']
  if (ASKS.test(text)) return named ? ['give'] : ['give', 'none'] // what he asks for is not his to hand over
  if (OFFERS.test(text) && named) return ['take']
  return ['give', 'take', 'exchange', 'none']
}

/** The villager deciding what to hand over, before they speak. `report` is told why something can't be done. */
export function handsOf(hands: Hands, report: (why: string) => void): Persona<GameState> {
  const reporting = (tool: Tool<GameState>): Tool<GameState> => ({
    ...tool,
    run: async (args, state) => {
      try {
        return await tool.run(args, state)
      } catch (error) {
        if (error instanceof HandoverError) report(`Nothing changed hands, because: ${error.message} Tell Bagus so.`)
        throw error
      }
    },
  })
  const names = fitting(hands.text, hands.topic)
  return {
    name: `${hands.who}_hands`,
    shortDescription: async () => 'switch to me if something may change hands',
    longDescription: async (state) => [
      `You are the hands of ${hands.who}, a villager. Bagus is talking to you. Call exactly one tool for his last message:`,
      '- take: Bagus gives you something.',
      '- give: Bagus asks to have something of yours for nothing.',
      '- exchange: Bagus wants to swap, buy or sell. For buying, itemInArg is uang.',
      '- none: a greeting, a question about things or prices, or anything else.',
      '',
      ...(hands.topic && !goodsIn(hands.text) ? [`He speaks of ${hands.topic}.`] : []),
      `You have: ${listed(state.bags[hands.who]) || 'nothing'}.`,
      `Bagus has: ${listed(state.bags[BAGUS]) || 'nothing'}.`,
      `Prices for one: ${inBag(state.bags[hands.who]).filter(({ item }) => item !== 'uang').map(({ item }) => `${item} ${priceOf(item, hands, state)}`).join(', ')}.`,
      '',
      'Examples:',
      '"Ini 2 pisang buat kamu" -> take: 2 pisang',
      '"Minta mangganya satu dong" -> give: 1 mangga',
      '"Boleh minta jagungnya 2?" -> give: 2 jagung',
      '"Tukar 2 beras dengan 1 tongkol, mau?" -> exchange: in 2 beras, out 1 tongkol',
      '"Beli 2 jagung, 6 kepeng ya" -> exchange: in 6 uang, out 2 jagung',
      '"Aku beli pepayanya satu" -> exchange: in 10 uang, out 1 pepaya',
      '"Mau beli singkongku? 2 buah 6 kepeng" -> exchange: in 2 singkong, out 6 uang',
      '"Berapa harga batiknya?" -> none',
      '"Kamu punya apa aja?" -> none',
      '"Lagi ngapain?" -> none',
    ].join('\n'),
    tools: [...defaultTools(hands).map(reporting), none].filter(({ name }) => names.includes(name)),
  }
}

const NUMBERS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh']
/** How many he speaks of, if he says so. */
export const manyIn = (text: string): number | undefined => {
  const digits = [...text.matchAll(/\d[\d.]*/g)].map(([n]) => Number(n.replaceAll('.', ''))).find((n) => n > 0 && !amountsIn(text).includes(n))
  const word = NUMBERS.findIndex((name, n) => n > 0 && new RegExp(`\\b${name}\\b(?!\\s+(?:ratus|puluh|belas))`, 'i').test(text))
  return digits ?? (word > 0 ? word : undefined)
}

/**
 * "Aku beli satu" or "Kalau 150 gimana?", about what the villager sells. That leaves the model nothing to decide, and a
 * small one gets it wrong. The money is for the exchange tool to work out.
 */
export function plainBid({ who, topic, text }: Hands, state: GameState): { itemInArg: ItemArg; itemOutArg: ItemArg } | undefined {
  const buys = amountsIn(text).length > 0 || (/\bbeli\b/i.test(text) && !WONDERS.test(text))
  if (!topic || !buys || goodsIn(text) || SWAPS.test(text) || !state.bags[who]?.[topic]) return
  return { itemInArg: { item: 'uang', quantity: 1 }, itemOutArg: { item: topic, quantity: manyIn(text) ?? 1 } }
}

/** What the villager is told about things before they speak. Prices only come up when `text` is about things. */
export const aboutThings = ({ who, gifts, terms, text }: Hands, state: GameState, happened: string) => {
  const goods = inBag(state.bags[who]).filter(({ item }) => item !== 'uang')
  const lines = ['', `You have with you: ${listed(state.bags[who]) || 'nothing'}.`, 'Money here is counted in kepeng, and nobody knows rupiah.']
  if (mayHandOver(text)) {
    lines.push(`You sell or swap these, for one: ${goods.filter(({ item }) => item !== terms?.item).map(({ item }) => `${item} ${told({ item: 'uang', quantity: worthOf({ item, quantity: 1 }) })}`).join(', ')}.`)
    if (terms && state.bags[who]?.[terms.item]) lines.push(`You sell ${terms.item} too. Name no price for it unless he wants to buy it.`)
    if (gifts.length) lines.push(`You gladly give a friend ${gifts.join(' or ')} for nothing.`)
    lines.push(`What just happened: ${happened || 'nothing changed hands.'}`)
    lines.push(happened ? 'React to exactly that, in one short sentence.' : 'Never say that something changed hands. Answer only what he said.')
  } else lines.push('Don\'t talk about selling or swapping unless he does.')
  return lines.join('\n')
}

const INVITES = /\b(?:tanya|tanya-tanya|tawar|nawar|menawar|nego|diskon|harga lain|lebih murah)\b/i

/** What a friend says, without sales talk that nobody asked for, and without a price for what is bargained over. */
export function friendsWords(reply: string, { terms }: Hands): string {
  const wrong = (said: string) => INVITES.test(said) || (terms !== undefined && mentions(said, terms.item) && amountsIn(said).length > 0)
  const left = (reply.match(/[^.!?]+(?:\.(?=\d)[^.!?]*)*[.!?]*["”]?\s*/g) ?? []).filter((said) => !wrong(said)).join('').trim()
  return left || reply
}
