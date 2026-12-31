import type { AssistantMessage, LLModelWrapper } from '@anjarpw/agentic-persona'
import { newGame } from '../../game/state'
import type { GameState } from '../../game/types'
import { leaving } from './bye'
import { talk } from './conversation'
import { VILLAGERS } from './villagers'

test.each([
  ['/bye', 'yes'], ['/BYE ', 'yes'], ['Dadah!', 'yes'], ['Oke, dah Ajeng', 'yes'], ['Bye bye', 'yes'], ['Sampai jumpa lagi ya', 'yes'],
  ['Aku pulang dulu ya', 'yes'], ['Saya mau pamit, Pak', 'yes'], ['Udah dulu ya', 'yes'], ['Makasih Pak, sampai besok', 'yes'],
  ['Aku dipanggil Ibu, harus pergi sekarang', 'yes'], ['Permisi, aku ditunggu teman-teman', 'yes'],
  ['Besok aku harus pergi ke kota', 'maybe'], ['Permisi, mau tanya', 'maybe'], ['Aku harus kerja lagi nih', 'maybe'], ['Besok aku mau pergi mancing', 'maybe'], ['Ibu mau pergi ke pasar sekarang', 'no'],
  ['Makasih ya', 'no'], ['Kemarin aku pergi ke pasar', 'no'], ['Jembatannya harus dibangun', 'no'], ['Besok ada pasar malam', 'no'],
  ['Halo Ajeng', 'no'], ['Aku mau beli batik', 'no'], ['Nanti dulu deh', 'no'], ['Kamu pulang jam berapa?', 'no'], ['Sudah makan?', 'no'],
])('"%s" is goodbye: %s', (text, says) => {
  expect(leaving(text)).toBe(says)
})

function calling(reason = 'other') {
  const seen: string[][] = []
  const model: LLModelWrapper = {
    async invoke(_, tools): Promise<AssistantMessage> {
      seen.push(tools.map((t) => t.name))
      const toolCalls = tools.some((t) => t.name === 'bye') ? [{ id: 'a', role: 'assistant' as const, name: 'bye', args: { reason } }] : []
      return { role: 'assistant', id: '', persona: '', loop: 0, content: toolCalls.length ? '' : 'Hehe, iya.', toolCalls }
    },
  }
  return { model, seen }
}

const offered: GameState = { ...newGame(), offer: { who: 'ajeng', gets: { item: 'mangga', quantity: 1 } } }

test.each(Object.keys(VILLAGERS))('%s says goodbye, to clear words without the model, and lets an offer go', async (name) => {
  const villager = VILLAGERS[name]!
  const { model, seen } = calling()
  expect(await talk(villager, model, offered, [], 'Aku pulang dulu ya')).toEqual({ state: newGame(), reply: villager.farewell, ended: true })
  expect(seen).toEqual([])
})

test.each(Object.keys(VILLAGERS))('%s has the tool bye for the model, which judges what is not clear', async (name) => {
  const villager = VILLAGERS[name]!
  const { model, seen } = calling('goes_now')
  expect(await talk(villager, model, newGame(), [], 'Aku harus kerja lagi nih')).toMatchObject({ reply: villager.farewell, ended: true })
  expect(seen).toEqual([['bye']])
  const stays = await talk(villager, calling('plan_for_later').model, newGame(), [], 'Besok aku mau pergi mancing')
  expect(stays.ended).toBeUndefined()
  expect(stays.reply).toBe('Hehe, iya.')
})
