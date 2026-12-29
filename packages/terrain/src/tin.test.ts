import { expect, test } from 'vitest'
import { traceContours } from './contours'
import type { Heights } from './heights'
import { areaOf, box, capsule, subtract, union } from './shapes'
import { meshFromPaths } from './tin'

const flat: Heights = { width: 61, height: 61, units: new Float32Array(61 * 61).fill(7) }
const frame = { w: 30, d: 30, margin: 0 }

test('the outlines are sides of the triangles, so each zone keeps its exact shape', () => {
  const road = capsule([3, 5], [27, 24], 2)
  const mesh = meshFromPaths({ frame, zones: new Map([[2, road]]), explorable: road }, traceContours(flat), flat)
  let covered = 0
  let walkable = 0
  mesh.triangles.forEach((t, n) => {
    const [a, b, c] = t.map((v) => mesh.vertices[v])
    const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
    if (mesh.zones[n] === 2) covered += area
    if (mesh.walkable[n]) walkable += area
  })
  expect(Math.abs(covered - areaOf(road))).toBeLessThan(areaOf(road) * 0.02)
  expect(walkable).toBeCloseTo(covered, 6)
})

test('zones keep their ground on hills and across paths that cross and touch', () => {
  const hilly: Heights = {
    ...flat,
    units: Float32Array.from(flat.units, (_, n) => {
      const [x, z] = [(n % 61) / 2, Math.floor(n / 61) / 2]
      return 7 + 3 * Math.sin(x / 3) * Math.sin(z / 3)
    }),
  }
  const water = box({ x: 0, z: 9, w: 30, d: 5 })
  const road = union(box({ x: 9, z: 0, w: 3, d: 9 }), box({ x: 0, z: 19, w: 30, d: 3 }))
  const land = subtract(box({ x: 0, z: 0, w: 30, d: 30 }), union(water, road))
  const zones = new Map([[5, water], [3, road], [1, land]])
  const mesh = meshFromPaths({ frame, zones, explorable: road }, traceContours(hilly), hilly)
  for (const [kind, region] of zones) {
    let area = 0
    mesh.triangles.forEach((t, n) => {
      if (mesh.zones[n] !== kind) return
      const [a, b, c] = t.map((v) => mesh.vertices[v])
      area += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
    })
    expect(Math.abs(area - areaOf(region))).toBeLessThan(areaOf(region) * 0.02)
  }
})
