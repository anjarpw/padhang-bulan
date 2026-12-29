import type { AssistantMessage, LLModelWrapper } from '@anjarpw/agentic-persona'
import { confirm, worthOf } from '../../game/items'
import { newGame } from '../../game/state'
import type { ChatMessage } from '../../game/types'
import { talk } from './conversation'
import { fitting } from './defaultTools'
import { VILLAGERS } from './villagers'

type Call = { name: string; args: unknown }

/** Calls the tool first and then says `words`. Keeps which tools and which description it was given. */
function playing(call: Call | null, words = 'Oke!') {
  const seen: { tools: string[]; system: string }[] = []
  const model: LLModelWrapper = {
    async invoke(messages, tools): Promise<AssistantMessage> {
      seen.push({ tools: tools.map((t) => t.name), system: 'content' in messages[0] ? messages[0].content : '' })
      const calls = tools.length && call ? [{ id: 'a', role: 'assistant' as const, ...call }] : []
      return { role: 'assistant', id: '', persona: '', loop: 0, content: calls.length ? '' : words, toolCalls: calls }
    },
  }
  return { model, seen }
}
// amounts of its own, so that what a new game starts with can change
const start = { ...newGame(), bags: { bagus: { uang: 50, beras: 2, pisang: 3, singkong: 4 }, ajeng: { uang: 80, batik: 3, mangga: 4, cabai: 20 } } }
const one = (item: string, quantity = 1) => ({ item, quantity })
const say = (call: Call | null, text: string, said: ChatMessage[] = []) => {
  const { model, seen } = playing(call)
  return talk(VILLAGERS.ajeng!, model, start, said, text).then(({ state, reply }) => {
    expect(state.bags).toEqual(start.bags) // whatever was called, it waits for the player
    return { bags: confirm(state).bags, reply, seen }
  })
}

test('every villager can give, take and exchange, and says no more than was agreed', async () => {
  const gave = await say({ name: 'give', args: one('mangga') }, 'Minta mangganya satu dong')
  expect(gave.bags).toMatchObject({ bagus: { mangga: 1 }, ajeng: { mangga: 3 } })
  expect([gave.seen.length, gave.reply]).toEqual([1, VILLAGERS.ajeng!.agreed])
  const took = await say({ name: 'take', args: one('beras') }, 'Ini beras sekilo buat kamu')
  expect(took.seen[0].tools).toEqual(['take'])
  expect(took.bags).toMatchObject({ bagus: { beras: 1 }, ajeng: { beras: 1 } })
  const swapped = await say({ name: 'exchange', args: { itemInArg: one('singkong'), itemOutArg: one('cabai', 3) } }, 'Tukar singkongku sama 3 cabai yuk')
  expect(swapped.bags).toMatchObject({ bagus: { singkong: 3, cabai: 3 }, ajeng: { singkong: 1, cabai: 17 } })
})

test.each([
  ['a gift of what they sell', { name: 'give', args: one('batik') }, 'Minta batiknya satu', 'You don\'t give batik away'],
  ['what Bagus did not offer', { name: 'take', args: one('beras') }, 'Aku punya pisang', 'did not offer any beras'],
  ['more than there is', { name: 'give', args: one('mangga', 9) }, 'Minta mangganya 9', 'only 4 buah mangga'],
])('%s does not change hands, and they are told why', async (_, call, text, why) => {
  const { bags, seen } = await say(call, text)
  expect(bags).toEqual(start.bags)
  expect(seen[1].system).toContain(why)
})

test('when Bagus asks for something, nothing can be taken from him', async () => {
  const { bags, seen } = await say({ name: 'take', args: one('singkong', 2) }, 'Minta singkongnya 2 ya')
  expect(seen[0].tools).toEqual(['give'])
  expect(bags).toEqual(start.bags)
})

test('"ya" agrees to what was said before it', async () => {
  const said: ChatMessage[] = [{ role: 'user', content: 'Mau pisangku?' }, { role: 'assistant', content: 'Mau! Buat aku?' }]
  expect((await say({ name: 'take', args: one('pisang') }, 'Iya', said)).bags.ajeng.pisang).toBe(1)
})

test.each([
  ['Tukar 1 pisang sama 1 mangga, mau?', ['exchange']],
  ['Aku beli mangganya satu', ['exchange']],
  ['Berapa kalau beli batiknya?', ['exchange', 'none']],
  ['Kasih aku batiknya dong', ['give']],
  ['Aku punya beras lho', ['give', 'take', 'exchange', 'none']],
])('"%s" leaves %j', (text, tools) => {
  expect(fitting(text)).toEqual(tools)
})

const buy = { name: 'exchange', args: { itemInArg: one('uang', 150), itemOutArg: one('batik') } }
const rich = { ...start, bags: { ...start.bags, bagus: { uang: 500 } } }
// in parts of what a batik is worth, so that its worth can change
const worth = worthOf({ item: 'batik', quantity: 1 })
const kepeng = (part: number) => `${Math.round(part * worth)} kepeng`
test.each([
  ['she asks 200% at first', ['Aku beli batiknya satu'], 2],
  ['120% is enough', [`Beli batiknya ${kepeng(1.2)} ya`], 1.2],
  ['less is not', [`Beli batiknya ${kepeng(1.1)} ya`], null],
  ['she comes halfway down after a low bid', [`${kepeng(0.5)} aja ya?`, 'Aku beli batiknya satu'], 1.6],
  ['and further, but never below 120%', [...Array(9).fill(`${kepeng(0.5)} aja ya?`), 'Aku beli batiknya satu'], 1.2],
  ['a bid that is enough stays the price', [`Kalau ${kepeng(1.5)} gimana?`, 'Aku beli batiknya satu'], 1.5],
  ['what he says of something else is no bid', ['Mangganya 5 kepeng ya?', 'Aku beli batiknya satu'], 2],
])('Ajeng haggles over her batik: %s', async (_, lines, part) => {
  const { model, seen } = playing(buy)
  const said: ChatMessage[] = lines.slice(0, -1).map((content) => ({ role: 'user', content }))
  const { state } = await talk(VILLAGERS.ajeng!, model, rich, said, lines.at(-1)!)
  expect(state.bags).toEqual(rich.bags)
  expect(state.offer?.gives?.quantity ?? null).toBe(part && part * worth)
  if (!part) expect(seen.at(-1)!.system).toContain(`You come down to ${kepeng(1.6)}`)
})

test('numbers may come as text, and the price is not the model\'s to make up', async () => {
  const call = { name: 'exchange', args: { itemInArg: { item: 'uang', quantity: '60' }, itemOutArg: { item: 'cabai', quantity: '10' } } }
  expect((await say(call, 'Aku beli cabainya 10')).bags.bagus).toMatchObject({ uang: 40, cabai: 10 })
})

test('"aku beli satu" is about what they were speaking of', async () => {
  const { model, seen } = playing(buy)
  const said: ChatMessage[] = [{ role: 'user', content: 'Berapa harga batiknya?' }, { role: 'assistant', content: '200 kepeng, Gus. Mangganya gratis.' }]
  expect((await talk(VILLAGERS.ajeng!, model, rich, said, 'Oke, aku beli satu')).state.offer).toMatchObject({ gets: one('batik') })
  expect(seen).toEqual([]) // there was nothing for the model to decide
})

test('Ajeng sends nobody elsewhere for batik', async () => {
  const words = 'Kalau ada yang mau beli batik, aku pasti bantu cari pembeli ya. Mau kita ke situ dulu?'
  expect((await talk(VILLAGERS.ajeng!, playing(null, words).model, start, [], 'Hehe, kamu lucu')).reply).toContain('di sini')
})

test.each([
  ['Batiknya 200 kepeng, Gus. Kamu bisa tanya lagi harga lain ya, biar lebih murah buat kamu.', 'Berapa harga batiknya?', 'Batiknya 200 kepeng, Gus.'],
  ['Harganya aku naikkan jadi 250 kepeng ya!', 'Berapa harga batiknya?', 'Selembarnya 200 kepeng, Gus.'],
  ['Waduh, 100 kepeng terlalu murah. 160 kepeng deh!', 'Batiknya 100 aja ya?', 'Waduh, 100 kepeng terlalu murah. 160 kepeng deh!'],
  ['Kemahalan apa? Ini asli, Gus.', 'Batiknya 100 aja ya?', 'Selembarnya 160 kepeng, Gus.'],
  ['Lagi membatik, Gus. Langsung tanya aja ya!', 'Lagi ngapain?', 'Lagi membatik, Gus.'],
])('of "%s" to "%s" she says "%s"', async (words, text, says) => {
  expect((await talk(VILLAGERS.ajeng!, playing(null, words).model, rich, [], text)).reply).toBe(says)
})

test.each([
  ['Kalau 150 gimana?', { uang: 150, batik: 1 }],
  ['Aku beli dua', { uang: 400, batik: 2 }],
  ['Beli 2 ya, 300 kepeng', { uang: 300, batik: 2 }],
  ['Kalau 100?', null],
])('after asking for the price of batik, "%s" offers %j', async (text, deal) => {
  const said: ChatMessage[] = [{ role: 'user', content: 'Batiknya berapa?' }, { role: 'assistant', content: '200 kepeng, Gus.' }]
  const { offer } = (await talk(VILLAGERS.ajeng!, playing(null).model, rich, said, text)).state
  expect(offer && { uang: offer.gives!.quantity, batik: offer.gets!.quantity }).toEqual(deal)
})

test('talking on drops an offer that was not confirmed', async () => {
  const offered = { ...start, offer: { who: 'ajeng', gets: one('mangga') } } as typeof start
  expect((await talk(VILLAGERS.ajeng!, playing(null).model, offered, [], 'Lagi ngapain?')).state.offer).toBeNull()
})

test('a greeting brings out no tools', async () => {
  expect((await say(null, 'Halo Ajeng!')).seen).toEqual([{ tools: [], system: expect.stringContaining('You have with you: 80 kepeng') }])
})
