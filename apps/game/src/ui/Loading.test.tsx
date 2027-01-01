import { render, screen } from '@testing-library/react'
import { readFile } from 'node:fs/promises'
import { STAGES, type Progress, type Stage } from '../world/loading'
import { loadMaps } from '../world/regions'
import Loading from './Loading'

test('the loading screen says what is being done just now, with a bar for each step', () => {
  render(<Loading stage="village" detail="Desa: menanam pohon" share={0.4} />)
  expect(screen.getByRole('status')).toHaveTextContent('Menata desa…')
  expect(screen.getAllByRole('listitem')).toHaveLength(STAGES.length)
  const now = screen.getByText('Desa: menanam pohon').closest('li')
  expect(now).toHaveAttribute('aria-current', 'step')
  expect(now).toHaveTextContent('40%')
  expect(screen.getByRole('progressbar', { name: 'Persiapan' })).toHaveValue(2.4)
  expect(STAGES.map((s) => screen.getByRole('progressbar', { name: s.title }).getAttribute('value'))).toEqual(['1', '1', '0.4', '0', '0', '0'])
})

test('loading the maps tells of every step in order, what it is doing and how far it is', async () => {
  const told: Progress[] = []
  await loadMaps(async (path) => new Uint8Array(await readFile(`public/${path}`)), (progress) => void told.push(progress))
  const stages: Stage[] = told.map((p) => p.stage).filter((stage, n, all) => stage !== all[n - 1])
  expect(stages).toEqual(['maps', 'ground', 'village', 'paths'])
  told.forEach((p, n) => {
    expect(p.detail).toBeTruthy()
    expect(p.share! >= 0 && p.share! <= 1).toBe(true)
    if (p.stage === told[n - 1]?.stage) expect(p.share).toBeGreaterThanOrEqual(told[n - 1].share!)
  })
  for (const stage of stages) expect(told.filter((p) => p.stage === stage).length).toBeGreaterThan(2)
}, 180_000)
