import { act, render, screen } from '@testing-library/react'
import { BAGUS, inBag, newBags, told } from '../game/items'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import App from './App'

const world = vi.hoisted(() => ({ props: {} as { onTalk?: (who: object) => void; still?: boolean } }))
vi.mock('./World', () => ({ default: (props: object) => { world.props = props; return null } }))
vi.mock('../render/Duet', () => ({ Duet: class { constructor() { throw new Error('the test browser can\'t draw') } } }))

test('shows the title, the time, all three villagers and the inventory', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Padhang Bulan' })).toBeInTheDocument()
  expect(screen.getByText('Hari 1, 06:00')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
    'Pak Darto♥♥♡♡♡', 'Desi♥♡♡♡♡', 'Ratna♥♡♡♡♡',
    ...inBag(newBags()[BAGUS]).map(told),
  ])
})

test('the settings button opens and closes the model menu', async () => {
  const user = userEvent.setup()
  render(<App />)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Pengaturan' }))
  expect(screen.getByRole('dialog', { name: 'Model untuk warga' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Tutup' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('a talk opens when asked for, keeps Bagus still, and starts with a greeting again after /bye', async () => {
  const user = userEvent.setup()
  render(<App />)
  const ajeng = { model: 'ajeng', name: 'Ajeng', at: { x: 0, z: 0 }, facing: 'S' }
  for (let n = 0; n < 2; n++) {
    expect(world.props.still).toBe(false)
    expect(screen.queryByRole('textbox')).toBeNull()
    act(() => world.props.onTalk!(ajeng))
    expect(world.props.still).toBe(true)
    expect(screen.getByText('Eh, Bagus! Mau ke mana, Gus?')).toBeInTheDocument()
    await user.keyboard('/bye{Enter}')
  }
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(world.props.still).toBe(false)
})
