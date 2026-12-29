import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import App from './App'

vi.mock('./World', () => ({ default: () => null }))

test('shows the title, the time and all three villagers', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Padhang Bulan' })).toBeInTheDocument()
  expect(screen.getByText('Hari 1, 06:00')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
    'Pak Darto♥♥♡♡♡', 'Desi♥♡♡♡♡', 'Ratna♥♡♡♡♡',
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
