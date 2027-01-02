/**
 * What is read off a map as the editor drew it, so that it follows the drawing: where the bridges go, where one
 * can safely be put down, and where the ways out are.
 */
import { contains, type Rect, type Tile } from '@padhang/terrain/grid'
import type { Exit } from './layout'
import type { Region } from './map'

/** A bridge: its middle, its turn in degrees clockwise on the map from running west to east, and its length. */
export type Crossing = { x: number; z: number; degrees: number; length: number }

const LONGEST = 10 // tiles a bridge may span: enough for a river, so that none is built across a lake
const RUN = 5 // tiles of road that must lead to it, in line, from each side
const DRY = 4 // tiles of the gap that may be dry
const NEAR = 3 // tiles; crossings whose middles are this close are over the same cut
const ROOM = 3 // tiles further that are worth going for room around one
const REACH = 2 // tiles short of an edge that a road may stop, and still lead out
const WIDEST = 8 // tiles; a way out is as wide as its road, unless the ground there is wider than this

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
export function mainGround(region: Region): Tile[] {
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
 * and else the nearest tile of it, or one a little further that has room around it.
 */
export function settler(region: Region, main: Tile[] = mainGround(region)): (wanted: Tile) => Tile {
  const ground = main.filter((t) => !region.exitAt(t))
  const open = new Set(ground.map((t) => `${t.x},${t.z}`))
  const roomy = ground.filter((t) => [-1, 0, 1].every((i) => [-1, 0, 1].every((j) => open.has(`${t.x + i},${t.z + j}`))))
  return (wanted) => {
    if (ground.length === 0 || open.has(`${wanted.x},${wanted.z}`)) return wanted
    const far = (t: Tile) => Math.hypot(t.x - wanted.x, t.z - wanted.z)
    const nearest = (tiles: Tile[]) => tiles.reduce((a, b) => (far(b) < far(a) ? b : a))
    const [close, wide] = [nearest(ground), roomy.length ? nearest(roomy) : null]
    return wide && far(wide) <= far(close) + ROOM ? wide : close
  }
}

/** Unbroken stretches of the numbers from `from` on that pass, each as its first and the one after its last. */
function stretches(from: number, count: number, passes: (n: number) => boolean): [number, number][] {
  const found: [number, number][] = []
  for (let n = from; n < from + count; n++) {
    if (!passes(n)) continue
    const last = found.at(-1)
    if (last && last[1] === n) last[1] = n + 1
    else found.push([n, n + 1])
  }
  return found
}

/**
 * Where a way out on an edge of the area goes: where the ground reaches that edge, as near as can be to where it
 * was, with the tile just inside it to come in by. Null when the way out isn't on an edge, or no ground reaches it.
 * `ground` holds the tiles one can walk on, as `x,z`.
 */
export function wayOut(bounds: Rect, { area, facing }: Pick<Exit, 'area' | 'facing'>, ground: ReadonlySet<string>): { area: Rect; inside: Tile } | null {
  if (facing !== 'N' && facing !== 'E' && facing !== 'S' && facing !== 'W') return null
  const upright = facing === 'W' || facing === 'E' // the edge runs north to south
  const outer = { W: bounds.x, E: bounds.x + bounds.w - 1, N: bounds.z, S: bounds.z + bounds.d - 1 }[facing]
  const inward = facing === 'W' || facing === 'N' ? 1 : -1
  if (Math.abs((upright ? area.x : area.z) - outer) > REACH) return null
  const [from, count] = upright ? [bounds.z, bounds.d] : [bounds.x, bounds.w]
  const [start, own] = upright ? [area.z, area.d] : [area.x, area.w]
  const was = start + own / 2
  const tile = (depth: number, along: number): Tile =>
    upright ? { x: outer + depth * inward, z: along } : { x: along, z: outer + depth * inward }
  for (let depth = 0; depth <= REACH; depth++) {
    const open = stretches(from, count, (n) => {
      const t = tile(depth, n)
      return ground.has(`${t.x},${t.z}`)
    })
    if (open.length === 0) continue
    const off = ([a, b]: [number, number]) => Math.max(a - was, was - b, 0)
    const [a, b] = open.reduce((best, next) => (off(next) < off(best) ? next : best))
    const width = b - a <= WIDEST ? b - a : own
    const at = Math.min(b - width, Math.max(a, Math.round(was - width / 2)))
    const corner = tile(depth, at)
    return {
      area: { x: corner.x, z: corner.z, w: upright ? 1 : width, d: upright ? width : 1 },
      inside: tile(depth + 1, at + Math.floor((width - 1) / 2)),
    }
  }
  return null
}
