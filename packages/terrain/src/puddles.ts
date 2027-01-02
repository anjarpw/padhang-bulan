/** Rain water left standing on the streets. */
import * as THREE from 'three'
import type { Rect } from './grid'
import type { Ground } from './ground'
import { randomAt } from './random'
import { faceAt } from './scatter'
import { LEVEL_HEIGHT } from './terrain'
import { KINDS } from './zones'

/**
 * `y` is the height of its middle in units, `rim` its outline and `edge` the heights along that: water is level, but
 * a damp patch follows the street. `soak` goes from 0, where the street is only
 * damp, to 1 for deep water that mirrors what is above it. From `SOAKED` on, there is water over the pebbles.
 */
export type Puddle = { x: number; y: number; z: number; rim: [number, number][]; edge: number[]; soak: number }
export const SOAKED = 0.5

const CELL = 5 // tiles: each square of so many has its own puddles
/** What is looked for in each square, in turn: the chance of it, and how wet it is. */
// mostly shallow: a deep one that mirrors is a rare find
const KINDS_OF_WET = [
  { chance: 0.2, soak: [0.75, 1], long: [0.55, 1.1] },
  { chance: 0.95, soak: [0.15, 0.45], long: [0.8, 1.6] },
  { chance: 0.35, soak: [0.5, 0.72], long: [0.3, 0.7] },
  { chance: 0.95, soak: [0.1, 0.4], long: [0.5, 1.1] },
  { chance: 0.8, soak: [0.2, 0.48], long: [0.5, 0.8] },
]
const TRIES = 30
const CORNERS = 28
const LEVEL = 0.06 // units that the ground may rise or fall under water
const SLANT = 0.25 // and under a damp patch
const OVER = 0.02 // units that the water stands over the street
const GRAVEL = KINDS.indexOf('gravel')

const found = new WeakMap<object, Map<string, Puddle[]>>() // asked for by the water and by the pebbles

function inCell(ground: Ground, i: number, j: number): Puddle[] {
  const { faces = [], built = [], excluded = [] } = ground.spec
  const dry = excluded.filter((e) => e.what.includes('puddle'))
  const list: Puddle[] = []
  KINDS_OF_WET.forEach(({ chance, soak, long: [least, most] }, kind) => {
    const random = randomAt(i * 31 + 4513 + kind * 977, j * 17 - 8231)
    if (random() > chance) return
    const wet = soak[0] + (soak[1] - soak[0]) * random()
    for (let n = 0; n < TRIES; n++) {
      const [long, thin, turn] = [least + (most - least) * random(), 0.45 + 0.35 * random(), random() * Math.PI]
      const [x, z] = [(i + random()) * CELL, (j + random()) * CELL]
      const waves = [2, 3, 5].map((k) => [k, (0.22 * random()) / Math.sqrt(k), random() * Math.PI * 2])
      const rim = Array.from({ length: CORNERS }, (_, c): [number, number] => {
        const angle = (c / CORNERS) * Math.PI * 2
        const far = long * (1 + waves.reduce((sum, [k, by, from]) => sum + by * Math.sin(k * angle + from), 0))
        const [u, v] = [far * Math.cos(angle), far * thin * Math.sin(angle)]
        return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]
      })
      // it keeps to its own square, so that a piece of ground needs to know of no other
      if (rim.some(([px, pz]) => px < i * CELL || px > (i + 1) * CELL || pz < j * CELL || pz > (j + 1) * CELL)) continue
      if (![[x, z], ...rim].every(([px, pz]) => faceAt(faces, px, pz)?.kind === GRAVEL)) continue
      const middle = ground.heightAt(x, z) * LEVEL_HEIGHT
      const heights = rim.map(([px, pz]) => ground.heightAt(px, pz) * LEVEL_HEIGHT)
      if (heights.some((h) => Math.abs(h - middle) > (wet < SOAKED ? SLANT : LEVEL))) continue
      if (built.some((floor) => rim.some(([px, pz]) => inside(floor, px, pz)))) continue
      // nor reach into an area that excludes them, however small that is
      if (dry.some(({ floor }) => rim.some(([px, pz]) => inside(floor, px, pz)) || floor.some(([px, pz]) => inside(rim, px, pz)))) continue
      const edge = heights.map((h) => (wet < SOAKED ? h : middle) + OVER)
      const puddle = { x, y: middle + OVER, z, rim, edge, soak: wet }
      if (list.some((o) => touch(o, puddle))) continue
      list.push(puddle)
      return
    }
  })
  return list
}

const touch = (a: Puddle, b: Puddle) =>
  [[a, b], [b, a]].some(([p, q]) => inPuddle(p, q.x, q.z) || q.rim.some(([x, z]) => inPuddle(p, x, z)))

/** The puddles of a piece of ground, whose sides are at whole squares. */
export function puddlesIn(ground: Ground, area: Rect): Puddle[] {
  if (!ground.spec.faces) return []
  let known = found.get(ground.spec)
  if (!known) found.set(ground.spec, (known = new Map()))
  const list: Puddle[] = []
  for (let i = Math.floor(area.x / CELL); i * CELL < area.x + area.w; i++) {
    for (let j = Math.floor(area.z / CELL); j * CELL < area.z + area.d; j++) {
      const key = `${i},${j}`
      let puddles = known.get(key)
      if (!puddles) known.set(key, (puddles = inCell(ground, i, j)))
      list.push(...puddles)
    }
  }
  return list
}

export const inPuddle = ({ rim }: Puddle, x: number, z: number) => inside(rim, x, z)

function inside(outline: readonly (readonly [number, number])[], x: number, z: number): boolean {
  let found = false
  outline.forEach(([ax, az], n) => {
    const [bx, bz] = outline[(n + 1) % outline.length]
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) found = !found
  })
  return found
}

/** Their water, or null without any. `depth` goes from 0 at the rim to 1 in the middle, and `soak` is each one's own. */
export function buildPuddles(puddles: Puddle[]): THREE.BufferGeometry | null {
  if (!puddles.length) return null
  const [positions, depths, soaks]: number[][] = [[], [], []]
  for (const { x, y, z, rim, edge, soak } of puddles) {
    rim.forEach(([ax, az], n) => {
      const [bx, bz] = rim[(n + 1) % rim.length]
      positions.push(x, y, z, bx, edge[(n + 1) % rim.length], bz, ax, edge[n], az)
      depths.push(1, 0, 0)
      soaks.push(soak, soak, soak)
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('depth', new THREE.Float32BufferAttribute(depths, 1))
  g.setAttribute('soak', new THREE.Float32BufferAttribute(soaks, 1))
  return g
}
