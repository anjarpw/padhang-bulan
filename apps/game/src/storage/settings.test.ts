import { loadSettings, saveSettings } from './settings'

const settings = { provider: 'ollama', address: 'http://localhost:11434', model: 'qwen3.5:2b' } as const

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

test('settings load back as they were saved', () => {
  expect(loadSettings()).toBeNull()
  saveSettings(settings)
  expect(loadSettings()).toEqual(settings)
})

test.each(['{', 'null', '{"provider":"ollama","address":3,"model":"a"}', '{"provider":"x","address":"a","model":"b"}'])('%s loads as nothing', (saved) => {
  localStorage.setItem('padhang-bulan/model', saved)
  expect(loadSettings()).toBeNull()
})

test('blocked storage does not crash', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
  expect(() => saveSettings(settings)).not.toThrow()
  expect(loadSettings()).toBeNull()
})
