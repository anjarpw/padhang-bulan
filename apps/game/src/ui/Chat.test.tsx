import type { LLModelWrapper } from '@anjarpw/agentic-persona'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { newGame } from '../game/state'
import type { GameState } from '../game/types'
import { VILLAGERS } from '../llm/character/villagers'
import { ModelError } from '../llm/model'
import type { Person } from '../world/layout'
import Chat from './Chat'

vi.mock('../render/Duet', () => ({ Duet: class { constructor() { throw new Error('the test browser can\'t draw') } } }))

const ajeng: Person = { model: 'ajeng', name: 'Ajeng', at: { x: 0, z: 0 }, facing: 'S' }

/** Shows the chat with a model that answers when told to. */
function open(game = newGame()) {
  const invoke = vi.fn()
  const answers: { say: (text: string) => void; fail: (e: Error) => void }[] = []
  invoke.mockImplementation(() => new Promise((done, fail) => {
    answers.push({ say: (content) => done({ role: 'assistant', content, toolCalls: [], id: '', persona: '', loop: 0 }), fail })
  }))
  const onTurn = vi.fn()
  const { unmount } = render(
    <Chat person={ajeng} villager={VILLAGERS.ajeng!} game={game} said={[{ role: 'assistant', content: 'Halo!' }]} create={() => ({ invoke }) as LLModelWrapper} onTurn={onTurn} />,
  )
  return { invoke, answers, onTurn, unmount, user: userEvent.setup(), box: screen.getByRole('textbox', { name: 'Pesan untuk Ajeng' }) }
}

test('Enter goes to the box, sends once, and the answer is told', async () => {
  const { invoke, answers, onTurn, user, box } = open()
  expect(box).not.toHaveFocus() // so that the arrow keys still walk
  await user.keyboard('{Enter}')
  expect(box).toHaveFocus()
  await user.keyboard('Lagi ngapain?{Enter}{Enter}')
  expect(screen.getByText('Ajeng sedang berpikir…')).toBeInTheDocument()
  await vi.waitFor(() => expect(invoke).toHaveBeenCalledTimes(1))
  answers[0].say('Lagi membatik, Gus.')
  await vi.waitFor(() => expect(onTurn).toHaveBeenCalledWith(newGame(), [
    { role: 'assistant', content: 'Halo!' }, { role: 'user', content: 'Lagi ngapain?' }, { role: 'assistant', content: 'Lagi membatik, Gus.' },
  ]))
})

test('when the model fails, it says why and keeps the message', async () => {
  const { answers, onTurn, user, box } = open()
  await user.type(box, 'Halo{Enter}')
  await vi.waitFor(() => expect(answers).toHaveLength(1))
  answers[0].fail(new ModelError('unreachable'))
  expect(await screen.findByRole('alert')).toHaveTextContent('Ollama tidak ditemukan')
  expect(box).toHaveValue('Halo')
  expect(onTurn).not.toHaveBeenCalled()
})

test('walking away before the answer leaves everything as it was', async () => {
  const { answers, onTurn, user, box, unmount } = open()
  await user.type(box, 'Halo{Enter}')
  await vi.waitFor(() => expect(answers).toHaveLength(1))
  unmount()
  answers[0].say('Hai!')
  await new Promise((done) => setTimeout(done, 20))
  expect(onTurn).not.toHaveBeenCalled()
})

const offered: GameState = { ...newGame(), offer: { who: 'ajeng', gives: { item: 'uang', quantity: 200 }, gets: { item: 'batik', quantity: 1 } } }

test.each(['the button', 'words'])('a handover happens when the player agrees with %s', async (how) => {
  const { invoke, onTurn, user, box } = open(offered)
  expect(screen.getByText('Bagus akan memberi 200 kepeng dan menerima 1 lembar kain batik. Setuju?')).toBeInTheDocument()
  expect(onTurn).not.toHaveBeenCalled()
  if (how === 'words') await user.type(box, 'Iya!{Enter}')
  else await user.click(screen.getByRole('button', { name: 'Setuju' }))
  const [state] = onTurn.mock.calls[0]
  expect(state.bags.bagus).toMatchObject({ uang: newGame().bags.bagus.uang! - 200, batik: 1 })
  expect(state.offer).toBeNull()
  expect(invoke).not.toHaveBeenCalled()
})

test('nothing changes hands when the player calls it off', async () => {
  const { onTurn, user } = open(offered)
  await user.click(screen.getByRole('button', { name: 'Batal' }))
  expect(onTurn.mock.calls[0][0]).toEqual(newGame())
})

test('an offer of someone else is not shown', () => {
  open({ ...offered, offer: { who: 'darto', gets: { item: 'singkong', quantity: 1 } } })
  expect(screen.queryByRole('button', { name: 'Setuju' })).toBeNull()
})
