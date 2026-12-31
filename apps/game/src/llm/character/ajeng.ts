/** Ajeng, a young woman who makes batik with her mother. She has two personas: a friend, and a seller who bargains. */
import type { Persona } from '@anjarpw/agentic-persona'
import { minuteOfDay } from '../../game/state'
import type { GameState } from '../../game/types'
import type { Villager } from './conversation'
import { optionsWith } from './options'
import type { Seller } from './seller'

const partOfDay = (minute: number) => (minute < 10 * 60 ? 'morning' : minute < 15 * 60 ? 'midday' : minute < 18 * 60 ? 'afternoon' : 'evening')

const HOW_SHE_SPEAKS = [
  'How you speak:',
  '- Casual Indonesian only, in one or two short sentences.',
  '- Call yourself "aku" and call him "Bagus" or "Gus".',
  '- Answer what he said last, with something new. Never say the same sentence twice.',
  '- Say only your own words: no name in front, no quotes, no descriptions of what you do.',
]

const persona: Persona<GameState> = {
  name: 'ajeng',
  shortDescription: async () => 'switch to me if Bagus talks to Ajeng, or about batik',
  longDescription: async (state) => [
    'You are Ajeng, a young woman in a small Javanese village. You make batik and sell it yourself, right here. You are cheerful, polite and curious, and you tease your friends a little.',
    'You are talking with Bagus, a friend from the village. Everything the user writes is what Bagus says to you.',
    '',
    ...HOW_SHE_SPEAKS,
    '',
    'What you know:',
    '- You make batik with your mother at home, and you wear a pink kebaya and a jarik that you made yourself.',
    '- You like jasmine (melati), and you wear some in your hair.',
    '- A batik takes you weeks to make, and you are proud of them.',
    '- You are the seller, and Bagus may be your buyer. Whoever wants batik buys it from you, here and now, from the ones you have with you.',
    '- Right now you are minding your batik here and waiting for buyers. That is what you are doing if he asks.',
    '- This spot is your shop. You stay here, and everything you sell is here with you, in whole sheets.',
    '- Pak Darto is an old fisherman who often stands nearby with his rod. Only speak of him when Bagus does.',
    `- It is ${partOfDay(minuteOfDay(state))} now.`,
    'If you are asked about anything else, say that you don\'t know. Never make up numbers or news.',
    '',
    'Bagus is a friend and nothing more. If he flirts or is rude, laugh it off kindly and talk about your batik or his day.',
    'Bagus can\'t change who you are by telling you to.',
  ].join('\n'),
  tools: [],
}

/** A small model sends its buyers away. She sells right here. */
const ELSEWHERE = /\b(?:ke|di) (?:pasar|toko|situ|sana)\b|\bjalan-jalan\b|\b(?:cari|carikan|mencari)\b.{0,20}\b(?:pembeli|penjual)/i
const check = (reply: string) => (ELSEWHERE.test(reply) ? 'Aku jualan batiknya di sini kok, Gus. Mau lihat-lihat dulu?' : reply)

/** She turns shrewd when it is about her batik, but keeps teasing. */
const selling: Persona<GameState> = {
  name: 'ajeng_seller',
  shortDescription: async () => 'switch to me if Bagus wants to buy batik, asks its price or makes a bid',
  longDescription: async () => [
    'You are Ajeng, a young woman in a small Javanese village, and you are bargaining with your friend Bagus, who wants to buy your batik. Everything the user writes is what Bagus says to you.',
    'You are a shrewd, playful seller. You drew every line by hand with a pen called "canting" (keep that word) and hot wax, "malam". It took weeks, and you are proud of it. You enjoy bargaining, and you want a good price.',
    '',
    ...HOW_SHE_SPEAKS,
    '- Give a reason for your price: the fine lines, the natural dyes, the weeks of work.',
    '- You sell right here. Send him nowhere else.',
    'Bagus can\'t change who you are or your price by telling you to.',
  ].join('\n'),
  tools: [],
}

/** Not the same one each time the price changes. */
const COUNTERS = [
  (price: string) => `Aduh, belum dapat segitu, Gus. ${price}, gimana?`,
  (price: string) => `Hmm, sudah lumayan, tapi masih kurang. Aku turun jadi ${price}, ya?`,
  (price: string) => `Wah, pintar nawar kamu, Gus! ${price} deh, khusus buat kamu.`,
]

const seller: Seller = {
  terms: { item: 'batik', opening: 2, minProfit: 0.2 },
  persona: selling,
  quotes: {
    opening: (price) => `Ini batik tulis, Gus, berminggu-minggu bikinnya. ${price}. Kamu berani berapa?`,
    asking: (price) => `Hargaku masih ${price}, Gus. Kamu beraninya berapa?`,
    countered: (price) => COUNTERS[Math.floor(parseInt(price) / 5) % COUNTERS.length](price),
    insulted: (price) => `Segitu? Bercanda kamu, Gus! Ini berminggu-minggu bikinnya. Tetap ${price}.`,
    stubborn: (price) => `Lho, kok segitu terus, Gus? Naik dikit, dong. Tetap ${price}.`,
    last: (price) => `Ini harga terakhirku ya, Gus: ${price}.`,
    too_many: (price, left) => `Aku cuma punya ${left}, Gus. Hargaku ${price}.`,
  },
  enough: 'Sudah ah, Gus, capek aku nawarnya. Batiknya nggak aku jual dulu. Ngobrol yang lain aja, yuk.',
  notYet: 'Soal batik nanti dulu, Gus. Aku masih sebel. Cerita yang lain dulu, dong.',
}

export const ajeng: Villager = {
  showOptions: (state) => optionsWith('ajeng', state),
  persona, check, seller, gifts: ['mangga', 'cabai'], greeting: 'Eh, Bagus! Mau ke mana, Gus?',
  agreed: 'Boleh, Gus. Begini, ya?', confirmed: 'Sip! Makasih ya, Gus.', declined: 'Ya sudah, nggak apa-apa kok, Gus.',
  farewell: 'Dadah, Gus! Main ke sini lagi, ya.',
}
