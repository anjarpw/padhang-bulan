import { expect, test } from 'vitest'
import { traceContours } from './contours'
import type { Heights } from './heights'
import { polygonFromSvg, TASKS, type Task } from './loadSvg'
import { capsule } from './shapes'
import { writeSvg } from './svgMap'

const hilly: Heights = {
  width: 121,
  height: 121,
  units: Float32Array.from({ length: 121 * 121 }, (_, n) => 7 + 3 * Math.sin((n % 121) / 12) * Math.sin(Math.floor(n / 121) / 12)),
}
const road = capsule([5, 8], [54, 48], 3)
const svg = writeSvg({ frame: { w: 60, d: 60, margin: 0 }, zones: new Map([[2, road]]), explorable: road, contours: traceContours(hilly) })

test('it tells what it is doing, task by task in order, and how far each has come', () => {
  const told: { task: Task; done: number; total: number }[] = []
  polygonFromSvg(svg, (task, done, total) => void told.push({ task, done, total }))
  expect(told.map((t) => t.task).filter((task, n, all) => task !== all[n - 1])).toEqual([...TASKS])
  for (const { done, total } of told) expect(done >= 0 && done <= total).toBe(true)
  // each task counts up
  told.forEach((t, n) => {
    if (t.task === told[n - 1]?.task) expect(t.done).toBeGreaterThanOrEqual(told[n - 1].done)
  })
  // the long ones tell of more than their start
  for (const task of ['triangulate', 'zones', 'raise'] as const) expect(told.filter((t) => t.task === task).length).toBeGreaterThan(1)
})

test('the ground is the same whether anyone listens or not', () => {
  expect(polygonFromSvg(svg, () => {})).toEqual(polygonFromSvg(svg))
})

test('the guide lines come with the ground, in its tiles, each stroke of one on its own', () => {
  const guided = writeSvg({
    frame: { w: 60, d: 60, margin: 5 }, zones: new Map(), explorable: road, contours: traceContours(hilly),
    guides: [{ id: 'gate', d: 'M0 0L10 0M12 0L20 0' }, { id: 'ring', d: 'M0 0L2 0L2 2Z' }],
  })
  expect(polygonFromSvg(guided).guides).toEqual({
    gate: [[[5, 5], [15, 5]], [[17, 5], [25, 5]]],
    ring: [[[5, 5], [7, 5], [7, 7], [5, 5]]],
  })
})

test('a small curve in a guide line comes out smooth, so that what follows it sees no sharp turn', () => {
  const guided = writeSvg({
    frame: { w: 60, d: 60, margin: 0 }, zones: new Map(), explorable: road, contours: traceContours(hilly),
    guides: [{ id: 'corner', d: 'M0 0L5 0C5.41 0 5.75 0.34 5.75 0.75L5.75 6' }],
  })
  const [line] = polygonFromSvg(guided).guides!.corner
  const ways = line.slice(1).map(([x, z], i) => (Math.atan2(z - line[i][1], x - line[i][0]) * 180) / Math.PI)
  expect(Math.max(...ways.slice(1).map((way, i) => Math.abs(way - ways[i])))).toBeLessThan(20)
})
