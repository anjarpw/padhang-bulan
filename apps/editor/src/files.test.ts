// @vitest-environment node
import { traceContours } from '@padhang/terrain/contours'
import { flatHeights } from '@padhang/terrain/heights'
import { frameOf } from '@padhang/terrain/size'
import { gridOf, readSvg } from '@padhang/terrain/svgMap'
import { expect, test, vi } from 'vitest'
import { resizeArea, type Area } from './files'

test('another size keeps the guide lines where they are', async () => {
  const frame = frameOf({ N: 2, M: 2 })
  const heights = flatHeights({ width: gridOf(frame).width - 1, height: gridOf(frame).height - 1 })
  const guides = [{ id: 'fence-1', d: 'M1 2C3 2 4 3 4 5' }]
  const area = { frame, own: [], heights, map: { frame, zones: new Map(), explorable: [], contours: traceContours(heights), guides } } as unknown as Area
  let sent = ''
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    sent = JSON.parse(String(init.body)).svg
    return new Response('{}')
  })
  await resizeArea('desa', area, { N: 3, M: 2 })
  expect(readSvg(sent).map.guides).toEqual(guides)
})
