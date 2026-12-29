import { render, screen } from '@testing-library/react'
import { BAGUS, inBag, newBags, told } from '../game/items'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import App from './App'

vi.mock('./World', () => ({ default: () => null }))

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
