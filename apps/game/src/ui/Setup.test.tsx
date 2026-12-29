import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { ModelError, type ModelErrorKind, type VillagerModel } from '../llm/model'
import Setup from './Setup'

const fake = (over: Partial<VillagerModel> = {}): VillagerModel => ({
  listModels: async () => ['llama3:8b', 'qwen3.5:2b'],
  complete: async () => 'Halo, Gus.',
  ...over,
})

function open(model: VillagerModel, initial: Parameters<typeof Setup>[0]['initial'] = null) {
  const [onReady, onClose, create] = [vi.fn(), vi.fn(), vi.fn(() => model)]
  render(<Setup initial={initial} create={create} onReady={onReady} onClose={onClose} />)
  return { user: userEvent.setup(), onReady, onClose, create }
}

const find = () => screen.getByRole('button', { name: 'Cari model' })
const trial = () => screen.getByRole('button', { name: 'Tes & simpan' })

test('lists the installed models, the usual one chosen', async () => {
  const { user, create } = open(fake())
  expect(trial()).toBeDisabled()
  await user.click(find())
  expect(create).toHaveBeenCalledWith(expect.objectContaining({ address: 'http://localhost:11434' }))
  expect(screen.getByRole('combobox', { name: 'Model' })).toHaveValue('qwen3.5:2b')
  expect(screen.getAllByRole('option')).toHaveLength(2)
})

test('saves only after the model has answered', async () => {
  const { user, onReady } = open(fake())
  await user.click(find())
  expect(onReady).not.toHaveBeenCalled()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Model' }), 'llama3:8b')
  await user.click(trial())
  expect(onReady).toHaveBeenCalledWith({ provider: 'ollama', address: 'http://localhost:11434', model: 'llama3:8b' })
  expect(screen.getByRole('status')).toHaveTextContent('Halo, Gus.')
})

test('an empty answer is not saved', async () => {
  const { user, onReady } = open(fake({ complete: async () => '  ' }))
  await user.click(find())
  await user.click(trial())
  expect(onReady).not.toHaveBeenCalled()
  expect(screen.getByRole('status')).toHaveTextContent('Jawaban model tidak bisa dibaca')
})

test.each<[ModelErrorKind, string]>([
  ['unreachable', 'Ollama tidak ditemukan di alamat ini'],
  ['forbidden', `Tambahkan ${window.location.origin} ke OLLAMA_ORIGINS`],
  ['model_missing', 'ollama pull qwen3.5:2b'],
  ['timeout', 'Model terlalu lama menjawab'],
  ['bad_response', 'Jawaban model tidak bisa dibaca'],
])('says what to do when the model is %s', async (kind, words) => {
  const { user, onReady } = open(fake({ complete: async () => { throw new ModelError(kind) } }))
  await user.click(find())
  await user.click(trial())
  expect(screen.getByRole('status')).toHaveTextContent(words)
  expect(onReady).not.toHaveBeenCalled()
})

test('starts with the address and model used last', () => {
  open(fake(), { provider: 'ollama', address: 'http://10.0.0.2:11434', model: 'gemma:2b' })
  expect(screen.getByRole('textbox', { name: 'Alamat Ollama' })).toHaveValue('http://10.0.0.2:11434')
  expect(screen.getByRole('combobox', { name: 'Model' })).toHaveValue('gemma:2b')
})

test('a server with no models says how to get one', async () => {
  const { user } = open(fake({ listModels: async () => [] }))
  await user.click(find())
  expect(screen.getByRole('status')).toHaveTextContent('ollama pull qwen3.5:2b')
})

test('Escape and the button close it', async () => {
  const { user, onClose } = open(fake())
  await user.click(screen.getByRole('button', { name: 'Tutup' }))
  screen.getByRole('textbox', { name: 'Alamat Ollama' }).focus()
  await user.keyboard('{Escape}')
  expect(onClose).toHaveBeenCalledTimes(2)
})
