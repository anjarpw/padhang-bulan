/**
 * What is read off a map as the editor drew it, so that it follows the drawing: where the bridges go, and where
 * one can safely be put down.
 */
import { contains, type Rect, type Tile } from '@padhang/terrain/grid'
import type { Region } from './map'

/** A bridge: its middle, its turn in degrees clockwise on the map from running west to east, and its length. */
export type Crossing = { x: number; z: number; degrees: number; length: number }

const LONGEST = 30 // tiles a bridge may span
const RUN = 5 // tiles of road that must lead to it, in line, from each side
const DRY = 4 // tiles of the gap that may be dry
const NEAR = 3 // tiles; crossings whose middles are this close are over the same cut

/** East, south, south east and south west: the ways a bridge is looked for, from one end. */
const WAYS: [number, number][] = [[1, 0], [0, 1], [1, 1], [-1, 1]]

type Test = (x: number, z: number) => boolean
type Found = Crossing & { gap: number }

/**
 * Where water cuts a road that goes on beyond it, one bridge for each cut. Road is ground one can walk on that
 * isn't water, so a road that only wades through a river is cut too. `open` and `wet` are asked about the middle
 * of a tile.
 */
export function crossings(area: Rect, open: Test, wet: Test): Crossing[] {
  const road = (t: Tile) => contains(area, t) && open(t.x + 0.5, t.z + 0.5) && !wet(t.x + 0.5, t.z + 0.5)
  /** Whether so much road lies in line from a tile. */
  const runs = (t: Tile, dx: number, dz: number) => {
    const step = Math.hypot(dx, dz)
    for (let k = 1; k * step < RUN; k++) if (!road({ x: t.x + k * dx, z: t.z + k * dz })) return false
    return true
  }
  const found: Found[] = []
  for (let z = area.z; z < area.z + area.d; z++) {
    for (let x = area.x; x < area.x + area.w; x++) {
      const from = { x, z }
      if (!road(from)) continue
      for (const [dx, dz] of WAYS) {
        const step = Math.hypot(dx, dz)
        let [water, dry, k] = [0, 0, 1]
        let to = { x: x + dx, z: z + dz }
        while (contains(area, to) && !road(to) && k * step <= LONGEST) {
          if (wet(to.x + 0.5, to.z + 0.5)) water++
          else dry++
          k++
          to = { x: x + k * dx, z: z + k * dz }
        }
        if (!water || dry * step > DRY || !road(to) || !runs(from, -dx, -dz) || !runs(to, dx, dz)) continue
        // from the far edge of one end's tile to the far edge of the other's, so it rests on the road
        found.push({ x: (x + to.x) / 2 + 0.5, z: (z + to.z) / 2 + 0.5, degrees: (Math.atan2(dz, dx) * 180) / Math.PI, length: k * step + 1, gap: k * step })
      }
    }
  }
  return cuts(found).map(best)
}

/** Sorts the crossings into those over the same cut. */
function cuts(found: Found[]): Found[][] {
  const cell = (x: number, z: number) => `${Math.floor(x)},${Math.floor(z)}`
  const cells = new Map<string, Found[]>()
  for (const f of found) cells.set(cell(f.x, f.z), [...(cells.get(cell(f.x, f.z)) ?? []), f])
  const seen = new Set<string>()
  const groups: Found[][] = []
  for (const [key, first] of cells) {
    if (seen.has(key)) continue
    seen.add(key)
    const group: Found[] = []
    const queue = [first]
    for (const here of queue) {
      group.push(...here)
      for (let i = -NEAR; i <= NEAR; i++) {
        for (let j = -NEAR; j <= NEAR; j++) {
          const next = cell(here[0].x + i, here[0].z + j)
          const there = cells.get(next)
          if (!there || seen.has(next)) continue
          seen.add(next)
          queue.push(there)
        }
      }
    }
    groups.push(group)
  }
  return groups
}

/** The shortest way over a cut, and of those that are about as short, the one along its middle. */
function best(group: Found[]): Crossing {
  const shortest = Math.min(...group.map((f) => f.gap))
  const short = group.filter((f) => f.gap <= shortest + 1.5)
  const middle = (k: 'x' | 'z') => short.reduce((sum, f) => sum + f[k], 0) / short.length
  const [mx, mz] = [middle('x'), middle('z')]
  const off = (f: Found) => Math.hypot(f.x - mx, f.z - mz)
  const { gap: _, ...crossing } = short.reduce((a, b) => (off(b) < off(a) - 1e-9 || (off(b) < off(a) + 1e-9 && b.gap < a.gap) ? b : a))
  return crossing
}

/** The tiles of the largest piece of ground that one can walk about on. */
function mainGround(region: Region): Tile[] {
  const { bounds: b } = region.spec
  const seen = new Set<string>()
  let most: Tile[] = []
  for (let z = b.z; z < b.z + b.d; z++) {
    for (let x = b.x; x < b.x + b.w; x++) {
      if (seen.has(`${x},${z}`) || region.standingLevel({ x, z }) === null) continue
      seen.add(`${x},${z}`)
      const piece = [{ x, z }]
      for (const t of piece) {
        for (const n of [{ x: t.x + 1, z: t.z }, { x: t.x - 1, z: t.z }, { x: t.x, z: t.z + 1 }, { x: t.x, z: t.z - 1 }]) {
          if (seen.has(`${n.x},${n.z}`) || !region.canStep(t, n)) continue
          seen.add(`${n.x},${n.z}`)
          piece.push(n)
        }
      }
      if (piece.length > most.length) most = piece
    }
  }
  return most
}

/**
 * Says where to put someone down who is wanted at a tile: there, if it is on the main ground and not a way out,
 * and else the nearest tile of it that has room around it.
 */
export function settler(region: Region): (wanted: Tile) => Tile {
  const ground = mainGround(region).filter((t) => !region.exitAt(t))
  const open = new Set(ground.map((t) => `${t.x},${t.z}`))
  const roomy = ground.filter((t) => [-1, 0, 1].every((i) => [-1, 0, 1].every((j) => open.has(`${t.x + i},${t.z + j}`))))
  return (wanted) => {
    if (ground.length === 0 || open.has(`${wanted.x},${wanted.z}`)) return wanted
    const far = (t: Tile) => Math.hypot(t.x - wanted.x, t.z - wanted.z)
    return (roomy.length ? roomy : ground).reduce((a, b) => (far(b) < far(a) ? b : a))
  }
}
