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
