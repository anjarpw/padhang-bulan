import { render, screen } from '@testing-library/react'
import { readFile } from 'node:fs/promises'
import { STAGES, type Stage } from '../world/loading'
import { loadMaps } from '../world/regions'
import Loading from './Loading'

test('the loading screen says what is being prepared, and how far it is', () => {
  render(<Loading stage="models" done={3} total={12} />)
  expect(screen.getByRole('status')).toHaveTextContent('Memuat bentuk 3D… 3 dari 12')
  expect(screen.getAllByRole('listitem')).toHaveLength(STAGES.length)
  expect(screen.getByText('Memuat bentuk 3D').closest('li')).toHaveAttribute('aria-current', 'step')
  expect(screen.getByRole('progressbar')).toHaveValue(STAGES.length - 1 + 0.25)
})

test('loading the maps tells of its stages in order', async () => {
  const told: Stage[] = []
  await loadMaps(async (path) => new Uint8Array(await readFile(`public/${path}`)), ({ stage }) => void told.push(stage))
  expect(told).toEqual(['ground', 'village', 'paths'])
}, 30_000)
