/** Pastures: a patch of open grass with animals, and what they roam around in its middle. */
import { randomAt } from '@padhang/terrain/random'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import type { Rect } from '@padhang/terrain/grid'
import type { MapObject } from './layout'

export type Animal = 'cow' | 'horse' | 'chicken' | 'duck' | 'pig' | 'lamb'
export type Around = 'soil' | 'hay' | 'pond' | 'mud' | 'grass'
/** `at` is its middle, and `radius` how far the open grass reaches from there, in tiles. */
export type Pasture = { animal: Animal; count: number; around: Around; at: [number, number]; radius: number }

type Point = [number, number]

/** How much of the pasture's radius its middle takes. */
const SHARE = { pond: 0.46, mud: 0.44, soil: 0.52 }
const WIDE = 7 // a pasture of this radius has room for three big haystacks
const ROUND = 4 // pieces that each corner of an outline is rounded in
/** How far soil lies over the ground, in units. */
export const SOIL = 0.04

const key = (x: number, z: number) => `${x},${z}`
const tilesOf = ({ x, z, w, d }: Rect): Point[] => Array.from({ length: w * d }, (_, i) => [x + (i % w), z + Math.floor(i / w)])

/**
 * A cluster of tiles about a place: blocks of 2 x 2 that together are roughly round, with a few single tiles that
 * stick out. It is the same each time for the same place.
 */
export function clusterAt([x, z]: Point, radius: number): Point[] {
  const random = randomAt(Math.floor(x) + 811, Math.floor(z) - 467)
  const stretch = 0.88 + 0.24 * random()
  const waves = [2, 3].map((k) => [k, 0.05 + 0.09 * random(), random() * Math.PI * 2])
  const found = new Map<string, Point>()
  const add = (tiles: Point[]) => tiles.forEach((t) => found.set(key(...t), t))
  const edge = Math.ceil(radius) + 1
  for (let i = Math.floor(x) - edge; i <= x + edge; i++) {
    for (let j = Math.floor(z) - edge; j <= z + edge; j++) {
      const [dx, dz] = [(i - x) * stretch, (j - z) / stretch]
      const angle = Math.atan2(dz, dx)
      const far = (radius - 0.6) * (1 + waves.reduce((sum, [k, by, from]) => sum + by * Math.sin(k * angle + from), 0))
      if (Math.hypot(dx, dz) <= far) add(tilesOf({ x: i - 1, z: j - 1, w: 2, d: 2 }))
    }
  }
  const beside = [...found.values()].flatMap(([i, j]): Point[] => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]])
    .filter(([i, j]) => !found.has(key(i, j)) && Math.hypot(i + 0.5 - x, j + 0.5 - z) < radius + 0.6)
  for (let n = 0; n < 3 && beside.length; n++) add([beside[Math.floor(random() * beside.length)]])
  // two tiles that only meet at a corner would pinch the outline there
  for (let more = true; more;) {
    more = false
    for (const [i, j] of [...found.values()]) for (const side of [-1, 1]) {
      if (!found.has(key(i + side, j + 1)) || found.has(key(i + side, j)) || found.has(key(i, j + 1))) continue
      add([[i, j + 1]])
      more = true
    }
  }
  return [...found.values()]
}

/** The edge of a cluster in turn, with every corner rounded by half a tile. */
export function outlineOf(tiles: Point[]): Point[] {
  const has = new Set(tiles.map((t) => key(...t)))
  const next = new Map<string, Point>() // from each corner on the edge to the one after it
  for (const [x, z] of tiles) {
    if (!has.has(key(x, z - 1))) next.set(key(x, z), [x + 1, z])
    if (!has.has(key(x + 1, z))) next.set(key(x + 1, z), [x + 1, z + 1])
    if (!has.has(key(x, z + 1))) next.set(key(x + 1, z + 1), [x, z + 1])
    if (!has.has(key(x - 1, z))) next.set(key(x, z + 1), [x, z])
  }
  const start = tiles.reduce((a, b) => (b[1] < a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a)) // on the outer edge for sure
  const corners: Point[] = [start]
  for (let at = next.get(key(...start))!; key(...at) !== key(...start); at = next.get(key(...at))!) corners.push(at)
  return corners.flatMap((b, i) => {
    const [a, c] = [corners.at(i - 1)!, corners[(i + 1) % corners.length]]
    return Array.from({ length: ROUND }, (_, n): Point => {
      const t = n / ROUND
      const [p, q, r] = [((1 - t) * (1 - t)) / 2, 0.5 + t * (1 - t), (t * t) / 2] // from the middle of one side to that of the next
      return [a[0] * p + b[0] * q + c[0] * r, a[1] * p + b[1] * q + c[1] * r]
    })
  })
}

/** Haystacks standing against each other: big ones on 2 x 2 tiles, and small ones on a single tile. */
function stacksAt([x, z]: Point, wide: boolean): Rect[] {
  const [i, j] = [Math.floor(x), Math.floor(z)]
  const stacks = wide ? [[-2, -2, 2], [0, -1, 2], [-1, 1, 2], [-2, 0, 1], [1, 1, 1], [0, -2, 1]] : [[-1, -1, 2], [1, 0, 1], [0, 1, 1]]
  return stacks.map(([a, b, size]) => ({ x: i + a, z: j + b, w: size, d: size }))
}

export function within(rim: Point[], x: number, z: number): boolean {
  let found = false
  rim.forEach(([ax, az], n) => {
    const [bx, bz] = rim[(n + 1) % rim.length]
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) found = !found
  })
  return found
}

/** What stands in the middle of a pasture: a pond, a mud pond, soil or haystacks. Plain grass has nothing. */
export function middlesOf({ around, at, radius }: Pasture, height: (x: number, z: number) => number): MapObject[] {
  if (around === 'grass') return []
  const stacks = around === 'hay' ? stacksAt(at, radius >= WIDE) : undefined
  const cluster = stacks ? stacks.flatMap(tilesOf) : clusterAt(at, radius * SHARE[around as keyof typeof SHARE])
  const rim = outlineOf(cluster)
  const tiles = cluster.map(([x, z]) => ({ x, z, w: 1, d: 1 }))
  const [left, top] = [Math.min(...cluster.map(([x]) => x)), Math.min(...cluster.map(([, z]) => z))]
  const [w, d] = [Math.max(...cluster.map(([x]) => x)) + 1 - left, Math.max(...cluster.map(([, z]) => z)) + 1 - top]
  // on the highest ground under it, so that none comes up through
  const level = Math.max(...[...rim, ...cluster.map(([x, z]): Point => [x + 0.5, z + 0.5])].map(([x, z]) => height(x, z)))
  const under = around === 'soil' ? { walkable: true, floor: SOIL / LEVEL_HEIGHT, floored: tiles } : { walkable: false, solid: tiles }
  return [{ id: `${around} ${at}`, kind: around, x: left, z: top, w, d, height: 1, at: { x: at[0], z: at[1] }, level, rim, ...(stacks && { stacks }), ...under }]
}
