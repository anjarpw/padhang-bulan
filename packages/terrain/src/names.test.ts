import { expect, test } from 'vitest'
import { readSvg, writeSvg, type VectorMap } from './svgMap'

const map: VectorMap = {
  frame: { w: 60, d: 40, margin: 20 },
  zones: new Map(),
  explorable: [],
  contours: { base: 0, lines: [] },
}

test('the names of places are written where they are, and read back', () => {
  const names = [{ text: 'West Hill', at: [30, 25] as [number, number] }, { text: '1 & <2>', at: [50.5, 22] as [number, number] }]
  const text = writeSvg({ ...map, names })
  expect(text).toContain('<text x="10" y="5">West Hill</text>')
  expect(readSvg(text).map.names).toEqual(names)
  expect(writeSvg(readSvg(text).map)).toBe(text)
})

test('a map without names has none', () => {
  expect(writeSvg(map)).not.toContain('id="names"')
  expect(readSvg(writeSvg(map)).map.names).toBeUndefined()
})
