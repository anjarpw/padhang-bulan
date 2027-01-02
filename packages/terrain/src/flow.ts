/** Which way water streams: down the course of a river, and nowhere in a lake, a pond or the sea. */
import type { Rect } from './grid'
import type { Ground } from './ground'
import { KINDS } from './kinds'
import type { Point } from './shapes'

const RIVER = 2 // tiles from the shore: water no further from it than this anywhere around is a river
const LAKE = 3.5 // tiles: from this far on it lies still
const AROUND = 3 // tiles looked about for how wide the water is
const FALL = 0.5 // levels that water has to drop from end to end to run at all

const STEPS: [number, number, number][] = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]]
const found = new WeakMap<Ground, (x: number, z: number) => Point>()

/** Where the water is: around what is painted as water, or the ground's bounds without any painting. */
function reach({ spec }: Ground): Rect {
  const points = spec.faces?.filter((f) => KINDS[f.kind] === 'water').flatMap((f) => f.points)
  if (!points?.length) return spec.bounds
  let [west, east, north, south] = [Infinity, -Infinity, Infinity, -Infinity]
  for (const [x, z] of points) [west, east, north, south] = [Math.min(west, x), Math.max(east, x), Math.min(north, z), Math.max(south, z)]
  return { x: Math.floor(west), z: Math.floor(north), w: Math.ceil(east) - Math.floor(west), d: Math.ceil(south) - Math.floor(north) }
}

/**
 * The way the water of a ground streams at a place, as long as it is strong: 1 in a river, 0 where it lies still.
 * Each body of water runs away from its highest point, along its own bends.
 */
export function flowOf(ground: Ground): (x: number, z: number) => Point {
  let flow = found.get(ground)
  if (!flow) found.set(ground, (flow = survey(ground)))
  return flow
}

function survey(ground: Ground): (x: number, z: number) => Point {
  const { water } = ground.spec
  if (!water) return () => [0, 0]
  const area = reach(ground)
  const { w, d } = area
  // one place for each tile, in its middle
  const deep = Float64Array.from({ length: w * d }, (_, n) => water(area.x + (n % w) + 0.5, area.z + Math.floor(n / w) + 0.5))
  const wet = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < d && deep[j * w + i] > 0
  const level = (n: number) => ground.waterLevelAt(area.x + (n % w) + 0.5, area.z + Math.floor(n / w) + 0.5)
  const along = new Float64Array(w * d).fill(Infinity) // how far down the course, through the water
  const run = new Float64Array(2 * w * d)
  const seen = new Uint8Array(w * d)

  for (let start = 0; start < w * d; start++) {
    if (seen[start] || deep[start] <= 0) continue
    const body = [start]
    seen[start] = 1
    for (let k = 0; k < body.length; k++) {
      const [i, j] = [body[k] % w, Math.floor(body[k] / w)]
      for (const [a, b] of STEPS) {
        const n = (j + b) * w + i + a
        if (wet(i + a, j + b) && !seen[n]) {
          seen[n] = 1
          body.push(n)
        }
      }
    }
    const levels = body.map(level)
    const top = levels.reduce((best, l, k) => (l > levels[best] ? k : best), 0)
    if (levels[top] - levels.reduce((low, l) => Math.min(low, l), Infinity) < FALL) continue
    // distances from the upper end, all the way across it, spread until none gets shorter
    const next = body.filter((_, k) => levels[k] > levels[top] - 0.05)
    for (const n of next) along[n] = 0
    for (let k = 0; k < next.length; k++) {
      const n = next[k]
      const [i, j] = [n % w, Math.floor(n / w)]
      for (const [a, b, far] of STEPS) {
        const m = (j + b) * w + i + a
        if (wet(i + a, j + b) && along[n] + far < along[m] - 1e-9) {
          along[m] = along[n] + far
          next.push(m)
        }
      }
    }
    for (const n of body) {
      const [i, j] = [n % w, Math.floor(n / w)]
      let [x, z, widest] = [0, 0, 0]
      for (let b = -AROUND; b <= AROUND; b++) {
        for (let a = -AROUND; a <= AROUND; a++) {
          if (!wet(i + a, j + b)) continue
          const m = (j + b) * w + i + a
          widest = Math.max(widest, deep[m])
          if (!(a || b) || Math.max(Math.abs(a), Math.abs(b)) > 2) continue
          x += ((along[m] - along[n]) * a) / (a * a + b * b)
          z += ((along[m] - along[n]) * b) / (a * a + b * b)
        }
      }
      const long = Math.hypot(x, z)
      const strong = Math.max(0, Math.min(1, (LAKE - widest) / (LAKE - RIVER)))
      if (long && strong) run.set([(x / long) * strong, (z / long) * strong], 2 * n)
    }
  }

  return (x, z) => {
    const [u, v] = [x - area.x - 0.5, z - area.z - 0.5]
    const [i, j] = [Math.floor(u), Math.floor(v)]
    // between the wet places around; a place on the shore takes from those further off
    for (const span of [0, 1]) {
      let [fx, fz, total] = [0, 0, 0]
      for (let b = j - span; b <= j + 1 + span; b++) {
        for (let a = i - span; a <= i + 1 + span; a++) {
          if (!wet(a, b)) continue
          const share = span ? 1 / (0.1 + (a - u) ** 2 + (b - v) ** 2) : (1 - Math.abs(a - u)) * (1 - Math.abs(b - v))
          fx += share * run[2 * (b * w + a)]
          fz += share * run[2 * (b * w + a) + 1]
          total += share
        }
      }
      if (total > 1e-6) return [fx / total || 0, fz / total || 0]
    }
    return [0, 0]
  }
}
