import type { AssistantMessage, LLModelWrapper } from '@anjarpw/agentic-persona'
import type { Judgement } from '../../game/haggle'
import { newGame } from '../../game/state'
import type { ChatMessage, GameState } from '../../game/types'
import { talk } from './conversation'
import { counter, inDigits, WEIGH } from './seller'
import { VILLAGERS } from './villagers'

const ajeng = VILLAGERS.ajeng!
const { terms, quotes, enough, notYet } = ajeng.seller!
/** Says `words`, and keeps what the model was told. */
function playing(words = 'Hehe.') {
  const seen: string[] = []
  const model: LLModelWrapper = {
    async invoke(messages): Promise<AssistantMessage> {
      seen.push('content' in messages[0] ? messages[0].content : '')
      return { role: 'assistant', id: '', persona: '', loop: 0, content: words, toolCalls: [] }
    },
  }
  return { model, seen }
}
/** Has Bagus say one line after the other. */
async function chat(lines: string[], model = playing().model, from: GameState = newGame()) {
  let state = from
  const said: ChatMessage[] = []
  for (const content of lines) {
    const turn = await talk(ajeng, model, state, said, content)
    state = turn.state
    said.push({ role: 'user', content }, { role: 'assistant', content: turn.reply })
  }
  return { state, reply: said.at(-1)!.content, replies: said.filter((m) => m.role === 'assistant').map((m) => m.content) }
}

test.each([
  ['Aku mau beli batik', true],
  ['Berapa harga batiknya?', true],
  ['Boleh lihat batiknya?', true],
  ['Batiknya 150 ya', true],
  ['Halo Ajeng, lagi apa?', false],
  ['Berapa lama bikin batik?', false],
  ['Kebayamu bagus', false],
  ['Aku mau beli mangga', false],
])('to "%s" the seller answers: %s', async (text, sells) => {
  const { model, seen } = playing()
  await chat([text], model)
  expect(seen.at(-1)!.includes('shrewd, playful seller')).toBe(sells)
})

test('she starts the bargaining: her opening price, and a question for his bid', async () => {
  const { state, reply } = await chat(['Aku mau beli batik'])
  expect(reply).toBe(quotes.opening('200 kepeng', '3 helai batik'))
  expect(state.offer).toBeNull()
  expect(state.haggles.ajeng).toMatchObject({ asking: 200, requested: 1 })
})

test('they meet halfway, and the handover waits for him to confirm it', async () => {
  const { state, replies } = await chat(['Aku mau beli batik', 'Kalau 100 gimana?', '120 deh', '140 ya'])
  expect(replies[1]).toContain('160 kepeng')
  expect(replies[2]).toContain('140 kepeng')
  expect(state.offer).toEqual({ who: 'ajeng', gives: { item: 'uang', quantity: 140 }, gets: { item: 'batik', quantity: 1 } })
  expect(state.bags).toEqual(newGame().bags)
})

test.each([
  [['Aku mau beli batik', 'Oke, aku ambil satu'], 200, 1],
  [['Aku mau beli batik', 'Beli dua, 400 ya'], 400, 2],
  [['Aku mau beli batik', '100 aja', '110 deh', 'Okay deh aku beli 1 helai 140 kepeng'], 140, 1],
  [['Aku mau beli batik', 'Dua lembar, 200 per lembar'], 400, 2],
])('%j is a sale for %d', async (lines, total, quantity) => {
  const { offer } = (await chat(lines)).state
  expect([offer?.gives?.quantity, offer?.gets?.quantity]).toEqual([total, quantity])
})

test.each(['Mahal banget', 'Nanti dulu deh', 'Kurangi dong', 'Kalau dua berapa?'])('"%s" is not a yes, nor a bid', async (text) => {
  const { state } = await chat(['Berapa harga batiknya?', text])
  expect(state.offer).toBeNull()
  expect(state.haggles.ajeng).toMatchObject({ asking: 200, patience: 3 })
})

test('the guardrail and the tool both work out the profit or loss of a total and a quantity', async () => {
  const seen: Judgement[] = []
  const { weigh, guardrail } = counter('ajeng', terms, (j) => seen.push(j))
  const call = (args: unknown) => ({ id: 'a', role: 'assistant' as const, name: WEIGH, args })
  const state = newGame()
  expect(guardrail([call({ total: 900, quantity: 4 })], state)).toEqual([])
  expect(seen).toMatchObject([{ profit: 500, available: 3, verdict: 'too_many' }])
  for (const odd of [{ total: 150 }, { total: -5, quantity: 1 }, { total: 150, quantity: 0 }, 'nope']) expect(guardrail([call(odd)], state)).toEqual([])
  expect(guardrail([call({ total: '80', quantity: 1 })], state)).toHaveLength(1)
  expect((await weigh.run({ total: 80, quantity: 1 }, state)).output).toMatchObject({ profit: -20, verdict: 'loss' })
  expect((await weigh.run({ total: 450, quantity: 3 }, state)).output).toMatchObject({ profit: 150, verdict: 'fair' })
})

test('he can\'t have more than there are', async () => {
  for (const lines of [['Aku mau beli batik 5 lembar'], ['Aku beli batik 5 lembar, 1000 kepeng']]) {
    const { state, reply } = await chat(lines)
    expect(state.offer).toBeNull()
    expect(reply).toContain('3 helai')
  }
})

test.each([
  ['Seratus tiga puluh gimana?', '130 gimana?'],
  ['Dua lembar tiga ratus lima belas ya', 'Dua lembar 315 ya'],
  ['seratus dua puluh lima', '125'],
  ['Seratus deh', '100 deh'],
  ['Sembilan puluh aja', '90 aja'],
  ['Aku mau satu', 'Aku mau satu'],
])('"%s" is "%s"', (text, digits) => {
  expect(inDigits(text)).toBe(digits)
})

test('a bid in words is taken at what it says', async () => {
  const { state } = await chat(['Aku mau beli batik', 'Seratus tiga puluh gimana?'])
  expect(state.haggles.ajeng).toMatchObject({ best: 130, asking: 165 })
  expect(state.offer).toBeNull()
})

test('a long speech is cut to how it starts and the price', async () => {
  const words = 'Wah, Gus. Ini halus. Ini lama. Ini mahal. Harganya 160 kepeng ya.'
  expect((await chat(['Aku mau beli batik', '110 ya'], playing(words).model)).reply).toBe('Wah, Gus. Harganya 160 kepeng ya.')
})

test('bad bids wear her out. She stops selling, and is over it after three other messages', async () => {
  const worn = await chat(['Aku mau beli batik', '50 aja', '50 aja', '50 aja'])
  expect(worn.replies[2]).toBe(quotes.last('200 kepeng', ''))
  expect(worn.reply).toBe(enough)
  expect((await chat(['Aku beli batiknya, 200 ya'], undefined, worn.state)).reply).toBe(notYet)
  const later = await chat(['Halo', 'Lagi ngapain?', 'Kebayamu bagus', 'Aku mau beli batik'], undefined, worn.state)
  expect(later.reply).toContain('200 kepeng')
})

test('the model is never told her lowest price, what a batik cost her, or the profit', async () => {
  const { model, seen } = playing()
  await chat(['Aku mau beli batik', '110 ya', '115 deh'], model)
  for (const told of seen) expect(told.replace(/He just bid.*/g, '')).not.toMatch(/\b(?:100|120|20)\b|profit|baseline/)
})

test.each([
  ['Oke, 110 kepeng deal ya!', 'a yes that the rules did not give'],
  ['Ya sudah, 90 kepeng aja buat kamu.', 'another price'],
  ['Garisnya halus lho, Gus.', 'no price at all'],
])('"%s" is replaced: %s', async (words) => {
  expect((await chat(['Aku mau beli batik', '110 ya'], playing(words).model)).reply).toContain('160 kepeng')
})

test('her own words stay when they name the right price', async () => {
  const words = 'Waduh, 110 kepeng? Tanganku sampai pegal, Gus. 160 kepeng, ya?'
  expect((await chat(['Aku mau beli batik', '110 ya'], playing(words).model)).reply).toBe(words)
})
