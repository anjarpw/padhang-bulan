import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { regionOf } from '../world/regions'
import MiniMap from './MiniMap'

afterEach(() => vi.restoreAllMocks())

test('a map with Bagus marked where he stands, in the middle', () => {
  const arc = vi.fn()
  const nothing = () => {}
  const g = { beginPath: nothing, moveTo: nothing, lineTo: nothing, closePath: nothing, fill: nothing, fillRect: nothing, drawImage: nothing, stroke: nothing, arc }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(g as never)
  render(<MiniMap region={regionOf('desa')} at={{ x: 50, z: 47 }} />)
  const map = screen.getByRole('img', { name: 'Peta' })
  expect(arc.mock.lastCall!.slice(0, 2)).toEqual([map.getAttribute('width'), map.getAttribute('height')].map((side) => Number(side) / 2))
})
