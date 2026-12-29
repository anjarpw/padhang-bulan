import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

const source = { buffer: null, loop: false, connect: (next: unknown) => next, start: vi.fn() }
const context = {
  state: 'suspended',
  destination: {},
  resume: vi.fn(async () => { context.state = 'running' }),
  suspend: vi.fn(async () => { context.state = 'suspended' }),
  decodeAudioData: async () => ({}),
  createBufferSource: () => source,
  createGain: () => ({ gain: { value: 1 }, connect: (next: unknown) => next }),
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('AudioContext', class { constructor() { return context } })
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new Uint8Array(1))))
})

test('the music loops from the first key on, and the button turns it off and is remembered', async () => {
  const { default: MusicButton } = await import('./MusicButton')
  const user = userEvent.setup()
  const { unmount } = render(<MusicButton />)
  expect(fetch).not.toHaveBeenCalled()

  await user.keyboard('{ArrowUp}{ArrowUp}')
  await vi.waitFor(() => expect(source.start).toHaveBeenCalledTimes(1))
  expect(source.loop).toBe(true)
  expect(fetch).toHaveBeenCalledWith('/music/padhang-bulan.ogg')
  expect(context.state).toBe('running')

  await user.click(screen.getByRole('button', { name: 'Musik: nyala' }))
  expect(context.state).toBe('suspended')
  unmount()

  render(<MusicButton />)
  await user.keyboard('{ArrowUp}')
  expect(context.state).toBe('suspended')
  await user.click(screen.getByRole('button', { name: 'Musik: mati' }))
  await user.keyboard('{ArrowUp}')
  expect(context.state).toBe('running')
  expect(source.start).toHaveBeenCalledTimes(1) // it goes on, not over from the start
})
