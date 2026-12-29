import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import World from './World'

const setMode = vi.fn()
const setSettings = vi.fn()
const setVertices = vi.fn()
vi.mock('../render/WorldView', () => ({
  WorldView: class {
    setMode = setMode
    setSettings = setSettings
    setVertices = setVertices
    setCenter() {}
    tileAt() { return null }
    dispose() {}
  },
}))

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null) // the test browser can't draw
})

test('F2 and the button switch between game and debug', async () => {
  const user = userEvent.setup()
  render(<World />)
  expect(screen.queryByRole('region', { name: 'Debug' })).not.toBeInTheDocument()
  await user.keyboard('{F2}')
  expect(screen.getByRole('region', { name: 'Debug' })).toBeInTheDocument()
  expect(setMode).toHaveBeenLastCalledWith('debug')
  await user.click(screen.getByRole('button', { name: /Mode game/ }))
  expect(screen.queryByRole('region', { name: 'Debug' })).not.toBeInTheDocument()
  expect(setMode).toHaveBeenLastCalledWith('game')
})

test('typing a direction moves the camera, and it survives a reload', async () => {
  const user = userEvent.setup()
  const { unmount } = render(<World />)
  await user.keyboard('{F2}')
  for (const [axis, value] of [['x', '10'], ['y', '-30'], ['z', '-10']]) {
    const box = screen.getByRole('spinbutton', { name: `Direction ${axis}` })
    await user.clear(box)
    await user.type(box, value)
  }
  expect(setSettings).toHaveBeenLastCalledWith(expect.objectContaining({ tilt: 64.8, turn: 45 }))
  unmount()
  render(<World />)
  expect(setSettings).toHaveBeenLastCalledWith(expect.objectContaining({ tilt: 64.8, turn: 45 }))
})

test('values that make no sense are ignored', async () => {
  const user = userEvent.setup()
  render(<World />)
  await user.keyboard('{F2}')
  const y = screen.getByRole('spinbutton', { name: 'Direction y' })
  await user.clear(y)
  await user.type(y, '5')
  expect(y).toBeInvalid()
  await user.tab()
  expect(y).toHaveValue(-40)
})

test('a button in debug mode shows and hides the terrain vertices', async () => {
  const user = userEvent.setup()
  render(<World />)
  await user.keyboard('{F2}')
  const button = screen.getByRole('button', { name: 'Terrain vertices' })
  expect(button).toHaveAttribute('aria-pressed', 'false')
  await user.click(button)
  expect(button).toHaveAttribute('aria-pressed', 'true')
  expect(setVertices).toHaveBeenLastCalledWith(true)
  await user.click(button)
  expect(button).toHaveAttribute('aria-pressed', 'false')
  expect(setVertices).toHaveBeenLastCalledWith(false)
})

test('an overhead map is shown', () => {
  render(<World />)
  expect(screen.getByRole('img', { name: 'Peta' })).toBeInTheDocument()
})
