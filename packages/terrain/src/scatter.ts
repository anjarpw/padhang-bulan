/** Things on the ground, only there to look at: scrub and stones on slopes, what each zone grows (see zoning.ts), and stepping stones. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { contains, type Rect } from './grid'
import { inPuddle, puddlesIn, SOAKED } from './puddles'
import { randomAt } from './random'
import type { Excludable, Ground } from './ground'
import type { Face } from './polygonGround'
import { LEVEL_HEIGHT, smoothstep } from './terrain'
import { faceColor, KINDS, soilShare } from './zones'
import { lookOf, type Growth, type Strewn, type Thicket } from './zoning'

export type Kind = 'scrub' | 'brush' | 'stone' | 'pebble' | 'cobble' | 'boulder' | 'leaf' | 'reed' | 'fern' | 'bloom' | 'pine' | 'bamboo' | 'tallgrass' | 'alang' | 'bush' | 'shrub' | 'step' | 'lawn' | 'clod' | 'frond' | 'broadleaf'
/** `shade` is from 0 to 1, between the colours of its kind. Grass has the `color` of the ground it grows on, and a bush that is `near` it is coloured after it. */
export type Item = { kind: Kind; x: number; y: number; z: number; size: number; turn: number; shade: number; color?: string; tilt?: [number, number] /* what it lies on rises to the east and to the south */; across?: number /* tiles a stone of a road is wide, `size` being how long */; relief?: number /* from 0 to 1, how far it stands out */; near?: boolean; tall?: number /* times as high as it is made */ }

const TRIES = 3 // places tried in each tile
const MOST = 0.7 // of them are used on a steep slope

const indexed = new WeakMap<Face[], Map<string, Face[]>>() // each map's triangles are sorted once

/** The triangles that may cover each tile. */
function byTile(faces: Face[]) {
  let tiles = indexed.get(faces)
  if (tiles) return tiles
  indexed.set(faces, (tiles = new Map()))
  for (const face of faces) {
    if (face.wall) continue
    const [xs, zs] = [0, 1].map((k) => face.points.map((p) => p[k]))
    for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++) {
      for (let z = Math.floor(Math.min(...zs)); z < Math.max(...zs); z++) {
        const found = tiles.get(`${x},${z}`)
        if (found) found.push(face)
        else tiles.set(`${x},${z}`, [face])
      }
    }
  }
  return tiles
}

function holds({ points }: Face, x: number, z: number): boolean {
  const sides = points.map(([ax, az], i) => {
    const [bx, bz] = points[(i + 1) % 3]
    return (bx - ax) * (z - az) - (bz - az) * (x - ax)
  })
  return sides.every((s) => s >= 0) || sides.every((s) => s <= 0)
}

/** The triangle a place is on. */
export const faceAt = (faces: Face[], x: number, z: number) => byTile(faces).get(`${Math.floor(x)},${Math.floor(z)}`)?.find((f) => holds(f, x, z))

type Bearing = { names: string[]; grows: Growth[]; color: string }
const bearing = new WeakMap<Face, Bearing>() // asked for again and again

/**
 * What grows or lies on a triangle: what the look of each zone over it says. Nothing does under water, whatever
 * else is drawn there.
 */
function bears(face: Face): Bearing {
  let found = bearing.get(face)
  if (!found) {
    const color = face.color ?? faceColor(face.kind, 0) // the grass itself stays green on a slope
    const drawn = face.zones ?? (face.kind < KINDS.length ? [KINDS[face.kind]] : [])
    const names = KINDS[face.kind] === 'water' ? [] : [...new Set<string>(drawn)]
    bearing.set(face, (found = { names, grows: names.flatMap((name) => lookOf(name).grows ?? []), color }))
  }
  return found
}

const paved = (face: Face) => bears(face).grows.some((g) => g.item === 'paving')
/** A number for a word, so that what each zone grows has places of its own. */
const seedOf = (name: string) => [...name].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7)

/** The middle of a circle, and places over it, as shares of its radius. */
const AROUND = [[0, 0], ...[1, 0.5].flatMap((far) => Array.from({ length: 8 }, (_, i) => [far * Math.cos((i * Math.PI) / 4), far * Math.sin((i * Math.PI) / 4)]))]

const CLEAR = 0.25 // tiles kept bare around a floor, so that no blade comes through its edge
type Floor = NonNullable<Ground['spec']['built']>[number]

/** Whether a place is on a floor, or nearer to it than `clear`. */
export function on(floor: Floor, x: number, z: number, clear = CLEAR): boolean {
  let inside = false
  for (let i = 0; i < floor.length; i++) {
    const [[ax, az], [bx, bz]] = [floor[i], floor[(i + 1) % floor.length]]
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) inside = !inside
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1)))
    if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < clear) return true
  }
  return inside
}

/** The floors that reach into a rectangle. */
function floorsIn({ spec }: Ground, area: Rect): Floor[] {
  return (spec.built ?? []).filter((floor) => {
    const [xs, zs] = [0, 1].map((k) => floor.map((p) => p[k]))
    return Math.max(...xs) > area.x - CLEAR && Math.min(...xs) < area.x + area.w + CLEAR && Math.max(...zs) > area.z - CLEAR && Math.min(...zs) < area.z + area.d + CLEAR
  })
}

/** Whether road comes within `reach` of a place. */
const nearRoad = ({ road }: Ground['spec'], x: number, z: number, reach: number) =>
  !!road && AROUND.some(([dx, dz]) => road(x + dx * reach, z + dz * reach))

const PAST = 1.25 // tiles that the leaves lie past a crown, which hides what is right under it
const underCrown = (t: Rect, x: number, z: number) => Math.hypot(x - t.x - t.w / 2, z - t.z - t.d / 2) < t.w / 2 + PAST
const THINNED = 0.3 // of the grass is left under a tree
const LEAVES_PER_TILE = 3 // of a crown's width squared

/** Fallen leaves under each tree, and well past its crown too. */
function leaves(ground: Ground, area: Rect): Item[] {
  const items: Item[] = []
  for (const tree of ground.spec.trees ?? []) {
    const reach = tree.w / 2 + PAST
    const [cx, cz] = [tree.x + tree.w / 2, tree.z + tree.d / 2]
    if (cx + reach < area.x || cx - reach > area.x + area.w || cz + reach < area.z || cz - reach > area.z + area.d) continue
    const floors = floorsIn(ground, { x: cx - reach, z: cz - reach, w: 2 * reach, d: 2 * reach })
    const random = randomAt(tree.x + 5003, tree.z - 2011) // by the tree, so that any piece of ground finds the same leaves
    for (let n = 0; n < LEAVES_PER_TILE * tree.w * tree.w; n++) {
      const [far, round, size, turn, shade] = [reach * Math.sqrt(random()), random() * Math.PI * 2, 0.25 + 0.15 * random(), random() * Math.PI * 2, random()]
      const [x, z] = [cx + far * Math.cos(round), cz + far * Math.sin(round)]
      if (!contains(area, { x: Math.floor(x), z: Math.floor(z) }) || (ground.spec.water?.(x, z) ?? -1) > 0 || nearRoad(ground.spec, x, z, 0.2) || floors.some((f) => on(f, x, z))) continue
      items.push({ kind: 'leaf', x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size, turn, shade })
    }
  }
  return items
}

const ROW = 0.31 // tiles from one row of a road's stones to the next, on average
const SPAN = 1.3 // tiles of a row that are shared out among its stones at a time
const FILLS = [0.92, 0.88] // of its share a stone takes, along the row and across it
const LEVEL_ENOUGH = 0.7 // rise over run: no slab is laid on steeper ground

/** The way a road runs at a tile, as its slabs are turned: square with the tiles, or an eighth of a turn from it. */
function laid({ road }: Ground['spec'], x: number, z: number): number {
  if (!road) return 0
  const far = (turn: number) => [1, 2, 3].reduce((sum, d) => sum + [d, -d].filter((way) => road(x + way * Math.cos(turn), z + way * Math.sin(turn))).length, 0)
  const [square, slanting] = [[0, 2], [1, 3]].map((ways) => Math.max(...ways.map((n) => far((n * Math.PI) / 4))))
  return slanting > square ? Math.PI / 4 : 0
}

/**
 * The places of a road's stones in one tile. Rows run along the way it goes, two by two of uneven width, and each
 * stretch of a row is shared out unevenly among a few stones, so that they are of many sizes and shapes and yet none
 * lies on another.
 */
function* slabs(ground: Ground['spec'], tx: number, tz: number) {
  const way = laid(ground, tx + 0.5, tz + 0.5)
  const [c, s] = [Math.cos(way), Math.sin(way)]
  const corners = [[tx, tz], [tx + 1, tz], [tx, tz + 1], [tx + 1, tz + 1]]
  const [us, vs] = [corners.map(([x, z]) => x * c + z * s), corners.map(([x, z]) => z * c - x * s)]
  for (let pair = Math.floor(Math.min(...vs) / (2 * ROW)); pair <= Math.max(...vs) / (2 * ROW); pair++) {
    const own = randomAt(1511, pair - 733) // by the rows' own place, so that any piece of ground finds the same
    own()
    const first = 2 * ROW * (0.38 + 0.24 * own())
    for (const [row, from, wide] of [[2 * pair, 2 * ROW * pair, first], [2 * pair + 1, 2 * ROW * pair + first, 2 * ROW - first]]) {
      const on = (((row * 0.618) % 1) + 1) % 1 // so that the joints of one row don't meet those of the next
      for (let span = Math.floor(Math.min(...us) / SPAN - on); span <= Math.max(...us) / SPAN - on; span++) {
        const random = randomAt(span + 1511, row - 733)
        random()
        const shares = Array.from({ length: 3 + Math.floor(random() * 2) }, () => 0.8 + random())
        const all = shares.reduce((sum, share) => sum + share, 0)
        let u = (span + on) * SPAN
        for (const share of shares) {
          const long = (SPAN * share) / all
          const v = from + wide / 2
          const [x, z] = [(u + long / 2) * c - v * s, (u + long / 2) * s + v * c]
          u += long
          // either way about, so that their dents are not all on one side
          const [about, off, shade, relief] = [random(), random(), random(), random()]
          if (Math.floor(x) !== tx || Math.floor(z) !== tz) continue
          yield { x, z, size: long * FILLS[0], across: wide * FILLS[1], turn: -way + (about < 0.5 ? 0 : Math.PI) + 0.08 * (off - 0.5), shade, relief }
        }
      }
    }
  }
}

const DRIFT = 4 // tiles across a drift of a garden, which is thick or thinner, and of alang-alang or not

/** The drift a place of a garden is in: they lie round middles set unevenly, so that their edges are irregular. */
function drift(x: number, z: number, share: number) {
  const [cx, cz] = [Math.floor(x / DRIFT), Math.floor(z / DRIFT)]
  let found = { far: Infinity, alang: false, thick: 1 }
  for (let i = cx - 1; i <= cx + 1; i++) {
    for (let j = cz - 1; j <= cz + 1; j++) {
      const random = randomAt(i + 3313, j - 829)
      random()
      const far = Math.hypot(x - (i + random()) * DRIFT, z - (j + random()) * DRIFT)
      if (far < found.far) found = { far, alang: random() < share, thick: 0.7 + 0.3 * random() }
    }
  }
  return found
}

/** The places of one tile of a garden: clumps of tall grass or of alang-alang, and here and there a tall bush. */
function* thicket({ places: [across, down], alang: share, plumes, bushes }: Thicket, tx: number, tz: number, seed: number) {
  const random = randomAt(tx + 1117 + seed, tz + 2237) // numbers of its own, so that what else grows stays put
  random()
  for (let n = 0; n < across * down; n++) {
    const [x, z, chance, pick, size, turn, shade] = [tx + ((n % across) + random()) / across, tz + (Math.floor(n / across) + random()) / down, random(), random(), random(), random(), random()]
    const { alang, thick } = drift(x, z, share)
    const kind: Kind = alang && pick < 0.75 ? 'alang' : 'tallgrass'
    const thinned = kind === 'alang' && pick >= 0.75 * plumes // its place stays bare
    if (chance < thick && !thinned) yield { kind, x, z, size: 0.7 + 0.85 * size, turn, shade, reach: 0.4 }
  }
  const [x, z, chance, pick, size, turn, shade, high] = [tx + random(), tz + random(), random(), random(), random(), random(), random(), random()]
  const kind: Kind = pick < 0.55 ? 'bush' : 'shrub'
  if (chance < bushes) yield { kind, x, z, size: 0.9 + 0.6 * size, turn, shade, relief: 0.6 + 0.3 * high, reach: 0.5 }
}

/** How far from a road each single thing stays, as it would reach over it. */
const REACH: Record<Strewn['item'], number> = { lawn: 0, clod: 0, cobble: 0, bush: 0.5, frond: 1.4, broadleaf: 1.4 }

/** The places of one tile for the single things of one zone. */
function* strewn({ item, places: [across, down], share, size: [least, more], squared, tall }: Strewn, tx: number, tz: number, seed: number) {
  const random = randomAt(tx + 7919 + seed, tz - 6151 - seed)
  random()
  for (let n = 0; n < across * down; n++) {
    const [x, z, chance, size, turn, shade, pick, high] = [tx + ((n % across) + random()) / across, tz + (Math.floor(n / across) + random()) / down, random(), random(), random(), random(), random(), random()]
    if (chance >= share) continue
    const kind: Kind = item !== 'bush' ? item : pick < 0.55 ? 'bush' : 'shrub'
    const bushy = item === 'bush' ? { relief: 0.25 + 0.2 * high, near: true } : {}
    yield { kind, x, z, size: least + more * (squared ? size * size : size), turn, shade, ...bushy, ...(tall && { tall: tall[0] + tall[1] * high * high }) }
  }
}

/** What the zones of one piece of ground grow on it, and the slabs on its roads. */
function cover(ground: Ground, faces: Face[], area: Rect): Item[] {
  const tiles = byTile(faces)
  const items: Item[] = []
  const height = (x: number, z: number) => ground.heightAt(x, z) * LEVEL_HEIGHT
  for (let tx = area.x; tx < area.x + area.w; tx++) {
    for (let tz = area.z; tz < area.z + area.d; tz++) {
      const near = tiles.get(`${tx},${tz}`)
      if (!near) continue
      const tile = { x: tx, z: tz, w: 1, d: 1 }
      const floors = floorsIn(ground, tile)
      const puddles = puddlesIn(ground, tile).filter((p) => p.soak >= SOAKED)
      const trees = (ground.spec.trees ?? []).filter((t) => t.x - PAST < tx + 1 && t.x + t.w + PAST > tx && t.z - PAST < tz + 1 && t.z + t.d + PAST > tz)
      for (const slab of near.some(paved) ? slabs(ground.spec, tx, tz) : []) {
        const face = near.find((f) => holds(f, slab.x, slab.z))
        if (!face || !paved(face) || floors.some((f) => on(f, slab.x, slab.z)) || puddles.some((p) => inPuddle(p, slab.x, slab.z))) continue
        const slope = (dx: number, dz: number) => (height(slab.x + dx, slab.z + dz) - height(slab.x - dx, slab.z - dz)) / (2 * (dx + dz))
        const tilt: [number, number] = [slope(0.15, 0), slope(0, 0.15)]
        if (Math.hypot(...tilt) > LEVEL_ENOUGH) continue
        items.push({ kind: 'pebble', y: height(slab.x, slab.z), tilt, color: bears(face).color, ...slab })
      }
      for (const name of new Set(near.flatMap((f) => bears(f).names))) {
        /** The face a thing of this zone may grow on, at a place. */
        const under = (x: number, z: number) => {
          const face = near.find((f) => holds(f, x, z))
          return face && bears(face).names.includes(name) && !floors.some((f) => on(f, x, z)) ? face : null
        }
        const crowned = (x: number, z: number, turn: number) => turn > THINNED && trees.some((t) => underCrown(t, x, z))
        ;(lookOf(name).grows ?? []).forEach((growth, k) => {
          const seed = seedOf(name) + 101 * k
          if (growth.item === 'thicket') {
            for (const { x, z, turn, shade, reach, ...plant } of thicket(growth, tx, tz, seed)) {
              const face = under(x, z)
              if (!face || (shade * 97) % 1 < soilShare(face.steepness) || crowned(x, z, turn) || nearRoad(ground.spec, x, z, reach)) continue
              items.push({ x, y: height(x, z), z, turn: turn * Math.PI * 2, shade, color: bears(face).color, ...plant })
            }
          } else if (growth.item !== 'paving') {
            for (const { x, z, turn, shade, ...thing } of strewn(growth, tx, tz, seed)) {
              const face = under(x, z)
              if (!face || (REACH[growth.item] && nearRoad(ground.spec, x, z, REACH[growth.item]))) continue
              if (growth.item !== 'cobble' && (shade * 97) % 1 < soilShare(face.steepness)) continue // where the soil shows instead
              if ((growth.item === 'lawn' || growth.item === 'bush') && crowned(x, z, turn)) continue
              items.push({ x, y: height(x, z), z, turn: turn * Math.PI * 2, shade, color: bears(face).color, ...thing })
            }
          }
        })
      }
    }
  }
  return items
}

const STRIDE = 1 / 6 // tiles of path for each of its little stones

/** The stones of the paths that lie in a piece of ground: many flat little ones, strewn over each path where they fell. */
function stones(ground: Ground, area: Rect): Item[] {
  const items: Item[] = []
  const height = (x: number, z: number) => ground.heightAt(x, z) * LEVEL_HEIGHT
  ground.spec.trails?.forEach(({ points, width }, trail) => {
    let [gone, n] = [STRIDE / 2, 0] // how far along the next part of the path the next stone lies
    for (let i = 1; i < points.length; i++) {
      const [[ax, az], [bx, bz]] = [points[i - 1], points[i]]
      const [long, way] = [Math.hypot(bx - ax, bz - az), Math.atan2(bz - az, bx - ax)]
      for (; gone < long; gone += STRIDE, n++) {
        const random = randomAt(n + 7717, trail - 4241) // by its place in the path
        random()
        const [aside, ahead, size, across, turn, shade, relief] = [random(), random(), random(), random(), random(), random(), random()]
        const [off, on] = [(width - 0.35) * (aside - 0.5), gone + 0.3 * (ahead - 0.5)]
        const x = ax + ((bx - ax) * on) / long - Math.sin(way) * off
        const z = az + ((bz - az) * on) / long + Math.cos(way) * off
        if (!contains(area, { x: Math.floor(x), z: Math.floor(z) })) continue
        const slope = (dx: number, dz: number) => (height(x + dx, z + dz) - height(x - dx, z - dz)) / (2 * (dx + dz))
        items.push({
          kind: 'step', x, y: height(x, z), z, tilt: [slope(0.15, 0), slope(0, 0.15)], shade, relief: 0.05 * relief,
          size: 0.29 + 0.18 * size, across: 0.22 + 0.15 * across, turn: turn * Math.PI * 2,
        })
      }
      gone -= long
    }
  })
  return items
}

const BOULDERS = 0.04 // the chance of a huge rock in a tile

/** Huge rocks where nobody can walk: none of one reaches onto ground that can be walked on, or into what stands. */
function boulders(ground: Ground, area: Rect): Item[] {
  const { walkable, bounds, water, objects = [] } = ground.spec
  if (!walkable) return []
  const closed = (x: number, z: number) => !contains(bounds, { x: Math.floor(x), z: Math.floor(z) }) || !walkable(x, z)
  const items: Item[] = []
  for (let tx = area.x; tx < area.x + area.w; tx++) {
    for (let tz = area.z; tz < area.z + area.d; tz++) {
      const random = randomAt(tx - 3571, tz + 9127)
      if (random() >= BOULDERS) continue
      const [x, z, size, turn, shade] = [tx + random(), tz + random(), 1 + 2 * random(), random() * Math.PI * 2, random()]
      const r = size / 2
      if ((water?.(x, z) ?? -Infinity) > -r) continue
      if (!AROUND.every(([dx, dz]) => closed(x + dx * r, z + dz * r)) || nearRoad(ground.spec, x, z, r)) continue
      if (objects.some((o) => x + r > o.x && x - r < o.x + o.w && z + r > o.z && z - r < o.z + o.d)) continue
      items.push({ kind: 'boulder', x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size, turn, shade })
    }
  }
  return items
}

/** What grows over raised ground, and how often each is a patch's own. */
const PLANTS = [['reed', 0.3], ['fern', 0.3], ['bloom', 0.2], ['scrub', 0.2]] as const
const PATCH = 5 // tiles across a patch, which is thick or thin, and mostly one kind
const pickPlant = (pick: number) => {
  let past = 0
  return (PLANTS.find(([, share]) => pick < (past += share)) ?? PLANTS[0])[0]
}

/** Tall grass, ferns, flowers, bushes, pines and bamboo on raised ground that nobody walks on, fewer where steep. */
function plants(ground: Ground, area: Rect): Item[] {
  const { walkable, kerb, water, overgrown } = ground.spec
  if (!overgrown || !walkable || !kerb) return []
  const items: Item[] = []
  for (let tx = area.x; tx < area.x + area.w; tx++) {
    for (let tz = area.z; tz < area.z + area.d; tz++) {
      const patch = randomAt(Math.floor(tx / PATCH) + 911, Math.floor(tz / PATCH) - 347)
      const [thick, own] = [0.4 + 0.9 * patch(), pickPlant(patch())]
      const random = randomAt(tx + 4409, tz - 1733)
      for (let n = 0; n < TRIES; n++) {
        const [x, z, chance, other, pick, size, turn, shade] = [tx + random(), tz + random(), random(), random(), random(), random(), random(), random()]
        if (walkable(x, z) || kerb(x, z) < 0.2 || (water?.(x, z) ?? -1) > -0.3 || nearRoad(ground.spec, x, z, 0.5)) continue
        const across = ground.heightAt(x + 0.5, z) - ground.heightAt(x - 0.5, z)
        const down = ground.heightAt(x, z + 0.5) - ground.heightAt(x, z - 0.5)
        const steepness = Math.hypot(across, down) * LEVEL_HEIGHT // rise over run
        if (chance >= thick * (0.8 - 0.5 * smoothstep(0.7, 1.4, steepness))) continue
        const kind: Kind = other < 0.65 ? own : pickPlant(pick)
        const scale = kind === 'scrub' ? 1.1 + 1.3 * size : 0.75 + 0.75 * size
        items.push({ kind, x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size: scale, turn: turn * Math.PI * 2, shade })
      }
      // and here and there a pine, or a clump of a bamboo grove: not at the foot, nor on a steep face
      const [x, z, chance, size, turn, shade] = [tx + random(), tz + random(), random(), random(), random(), random()]
      if (walkable(x, z) || kerb(x, z) < 1 || (water?.(x, z) ?? -1) > -0.3 || nearRoad(ground.spec, x, z, 1)) continue
      if (Math.hypot(ground.heightAt(x + 0.5, z) - ground.heightAt(x - 0.5, z), ground.heightAt(x, z + 0.5) - ground.heightAt(x, z - 0.5)) * LEVEL_HEIGHT > 0.6) continue
      const grove = randomAt(Math.floor(tx / (2 * PATCH)) - 613, Math.floor(tz / (2 * PATCH)) + 271)() < 0.25
      if (chance >= (grove ? 0.12 : 0.025)) continue
      items.push({ kind: grove ? 'bamboo' : 'pine', x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size: 0.75 + 0.6 * size, turn: turn * Math.PI * 2, shade })
    }
  }
  return items
}

const EXCLUDED_AS: Record<Kind, Excludable> = {
  lawn: 'grass', reed: 'grass', bloom: 'grass', frond: 'bush', broadleaf: 'bush',
  scrub: 'bush', brush: 'bush', fern: 'bush',
  stone: 'rock', cobble: 'rock', boulder: 'rock',
  pebble: 'gravel',
  pine: 'tree', bamboo: 'tree', leaf: 'tree',
  tallgrass: 'grass', alang: 'grass', bush: 'bush', shrub: 'bush', step: 'gravel', clod: 'grass',
}

/** What is on the ground of one piece, without what is excluded from where it lies. */
export function scatterDetail(ground: Ground, area: Rect): Item[] {
  const items = lying(ground, area)
  const { excluded } = ground.spec
  if (!excluded?.length) return items
  return items.filter(({ kind, x, z, size }) => {
    const reach = kind === 'boulder' ? size / 2 : CLEAR // a big rock keeps all of itself out
    return !excluded.some(({ floor, what }) => what.includes(EXCLUDED_AS[kind]) && on(floor, x, z, reach))
  })
}

function lying(ground: Ground, area: Rect): Item[] {
  const { faces, water, sand, bare, clean } = ground.spec
  const covered = [...(faces ? cover(ground, faces, area) : []), ...(ground.spec.boulders === false ? [] : boulders(ground, area)), ...plants(ground, area), ...leaves(ground, area), ...stones(ground, area)]
  if (clean) return covered
  const items: Item[] = []
  for (let tx = area.x; tx < area.x + area.w; tx++) {
    for (let tz = area.z; tz < area.z + area.d; tz++) {
      const random = randomAt(tx, tz)
      for (let n = 0; n < TRIES; n++) {
        const [x, z, chance, pick, size, turn, shade] = [tx + random(), tz + random(), random(), random(), random(), random(), random()]
        const across = ground.heightAt(x + 0.5, z) - ground.heightAt(x - 0.5, z)
        const down = ground.heightAt(x, z + 0.5) - ground.heightAt(x, z - 0.5)
        const steepness = Math.hypot(across, down) * LEVEL_HEIGHT // rise over run
        if (chance >= MOST * smoothstep(0.08, 0.5, steepness)) continue
        if ((water?.(x, z) ?? -1) > -0.3 || nearRoad(ground.spec, x, z, 0.2)) continue
        const stones = 0.1 + 0.8 * smoothstep(0.4, 1.1, steepness)
        const brush = (1 - stones) * 0.6 * smoothstep(0.15, 0.6, steepness)
        const kind: Kind = bare || pick < stones ? 'stone' : pick < stones + brush ? 'brush' : 'scrub'
        if (kind !== 'stone' && (sand?.(x, z) ?? 0) > 0.5) continue
        items.push({ kind, x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size: 0.6 + 0.9 * size, turn: turn * Math.PI * 2, shade })
      }
    }
  }
  return [...covered, ...items]
}

/**
 * A flat shape, drawn facing the camera: a few triangles where a solid takes dozens. `corners` are across, up and
 * how light, and the triangles go round them anticlockwise.
 */
function sprite(corners: [number, number, number][], triangles: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(corners.flatMap(([x, y]) => [x, y, 0]), 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(corners.flatMap(([, , light]) => [light, light, light]), 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(corners.flatMap(() => [0, 1, 0]), 3)) // lit as the ground under it is
  g.setIndex(triangles)
  return g
}

const TUFT = 1.65 // how wide a tuft of grass is drawn, and how high the other grasses are

/** A few thin blades that fan out, each coming to a point, darker at the foot than at the tip. */
function tuft(high: number): THREE.BufferGeometry {
  const tips = [[0.03, 0.26], [-0.13, 0.19], [0.13, 0.22]]
  const corners = tips.flatMap(([x, y]): [number, number, number][] => [[x * 0.25 - 0.018, 0, 0.82], [x * 0.25 + 0.018, 0, 0.82], [x, y, 1.25]])
  return rooted(sprite(corners, corners.map((_, i) => i))).scale(TUFT, high, 1)
}

/** Corners and triangles of a flat shape in the making. Each triangle is turned to face the camera. */
function cut() {
  const corners: Dab[] = []
  const triangles: number[] = []
  const triangle = (...three: Dab[]) => {
    const [[ax, ay], [bx, by], [cx, cy]] = three
    const turn = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    const n = corners.length
    corners.push(...three)
    triangles.push(n, ...(turn > 0 ? [n + 1, n + 2] : [n + 2, n + 1]))
  }
  return { corners, triangles, triangle }
}

/** How light a leaf of the jungle is, at a height: it comes up out of the dark. */
const risen = (y: number, high: number) => grey(0.25 + 1.25 * Math.max(0, Math.min(1, y / high)))

/** Great fronds of a fern that arch out of one root, with leaflets down both sides, darker the lower they are. */
function frond(): THREE.BufferGeometry {
  const { corners, triangles, triangle } = cut()
  // each frond by where its tip ends, and how high it arches
  for (const [ex, ey, arch] of [[-0.75, 0.28, 0.5], [0.72, 0.36, 0.46], [-0.3, 0.76, 0.3], [0.24, 0.9, 0.18]]) {
    const at = (t: number): [number, number] => [ex * t, ey * t + arch * 4 * t * (1 - t)]
    const STEPS = 4
    for (let i = 0; i < STEPS; i++) {
      const [[ax, ay], [bx, by]] = [at(i / STEPS), at((i + 1) / STEPS)]
      const long = Math.hypot(bx - ax, by - ay)
      const [ux, uy] = [(bx - ax) / long, (by - ay) / long]
      const wide = 0.19 * (1 - (0.7 * i) / STEPS)
      for (const side of [1, -1]) {
        const [tx, ty] = [ax + ux * long * 1.25 - uy * wide * side, Math.max(0.005, ay + uy * long * 1.25 + ux * wide * side)]
        triangle([ax, Math.max(0, ay), risen(ay, 0.9)], [bx, by, risen(by, 0.9)], [tx, ty, risen(ty, 0.9)])
      }
    }
  }
  return rooted(painted(corners, triangles))
}

/** Broad pointed leaves on long stalks, as of the plants under a rainforest, each with a pale rib down it. */
function broadleaf(): THREE.BufferGeometry {
  const { corners, triangles, triangle } = cut()
  // each leaf by where it leaves its stalk, the way it points, and how long and wide it is
  for (const [x, y, way, long, wide] of [[-0.16, 0.24, 2.75, 0.52, 0.2], [0.17, 0.3, 0.35, 0.54, 0.21], [-0.05, 0.48, 2.05, 0.44, 0.18], [0.07, 0.4, 1.05, 0.48, 0.19]]) {
    const [c, s] = [Math.cos(way), Math.sin(way)]
    const where = (u: number, v: number): [number, number] => [x + u * long * c - v * wide * s, Math.max(0.005, y + u * long * s + v * wide * c)]
    const place = (u: number, v: number, pale = 1): Dab => {
      const [px, py] = where(u, v)
      return [px, py, risen(py, 0.65).multiplyScalar(pale)]
    }
    const stalk = (dx: number): Dab => [dx, 0, risen(0, 1)]
    triangle(stalk(-0.018), stalk(0.018), place(0, 0))
    const rim = [[0, 0], [0.45, 1], [1, 0], [0.45, -1]]
    const rib = place(0.45, 0, 1.3)
    rim.forEach(([u, v], i) => {
      const [nu, nv] = rim[(i + 1) % rim.length]
      triangle(rib, place(u, v), place(nu, nv))
    })
  }
  return rooted(painted(corners, triangles))
}

/** Marks the feet of a flat plant, where it takes the colour of the ground it grows out of. */
function rooted(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = g.getAttribute('position')
  return g.setAttribute('root', new THREE.Float32BufferAttribute(Array.from({ length: at.count }, (_, i) => Number(at.getY(i) === 0)), 1))
}

/** A corner of a flat plant: across, up, and its colour. */
type Dab = [number, number, THREE.Color]

/** A flat shape of many colours, drawn facing the camera. */
function painted(corners: Dab[], triangles: number[]): THREE.BufferGeometry {
  const g = sprite(corners.map(([x, y]) => [x, y, 1]), triangles)
  return g.setAttribute('color', new THREE.Float32BufferAttribute(corners.flatMap(([, , c]) => [c.r, c.g, c.b]), 3))
}

/** Thin blades that arch out of one foot, each by its foot, its bend and its point, with the colours of those. */
function arching(blades: number[][], colours: (blade: number) => THREE.Color[], broad = 0.022) {
  const corners: Dab[] = []
  const triangles: number[] = []
  for (const [blade, [from, x, y, tx, ty]] of blades.entries()) {
    const [n, [foot, bend, tip]] = [corners.length, colours(blade)]
    corners.push([from - broad, 0, foot], [from + broad, 0, foot], [x + broad * 0.7, y, bend], [x - broad * 0.7, y, bend], [tx, ty, tip])
    triangles.push(n, n + 1, n + 2, n, n + 2, n + 3, n + 3, n + 2, n + 4)
  }
  return { corners, triangles }
}

const grey = (light: number) => new THREE.Color().setScalar(light)

/** A thick clump of tall grass: to the knee, a few broad blades bent over every way, dark at the foot. */
function tallgrass(): THREE.BufferGeometry {
  const { corners, triangles } = arching([
    [-0.08, -0.2, 0.3, -0.37, 0.34], [-0.04, -0.08, 0.38, -0.15, 0.53], [0, -0.01, 0.4, 0.01, 0.59],
    [0.04, 0.06, 0.34, 0.14, 0.5], [0.06, 0.13, 0.28, 0.28, 0.38], [0.08, 0.2, 0.18, 0.4, 0.22],
  ], () => [grey(0.4), grey(0.95), grey(1.55)], 0.034)
  return rooted(painted(corners, triangles)).scale(1.15, 1.1, 1)
}

/** Alang-alang: blades, with stalks among them that bear long white plumes. */
function alang(): THREE.BufferGeometry {
  const straw = new THREE.Color(0xb9bd78)
  // green, yellowish and brownish blades together
  const [green, yellow, brown] = [[0x183212, 0x5c9431, 0x9cc456], [0x2b3212, 0x9a9434, 0xcfc25a], [0x251f11, 0x7d6432, 0xae8c4c]].map((blade) => blade.map((c) => new THREE.Color(c)))
  const foot = green[0]
  const [heart, fluff] = [0xcdc6ba, 0xeeebe4].map((c) => new THREE.Color(c))
  const { corners, triangles } = arching([
    [-0.06, -0.1, 0.28, -0.25, 0.36], [0.06, 0.1, 0.26, 0.26, 0.33], [-0.03, -0.05, 0.34, -0.14, 0.5], [0.03, 0.05, 0.32, 0.15, 0.47],
  ], (blade) => [green, yellow, green, brown][blade], 0.032)
  // round a plume from its foot, anticlockwise: across it and along it
  const outline = [[0, 0], [0.042, 0.1], [0.03, 0.2], [0, 0.3], [-0.04, 0.2], [-0.034, 0.1]]
  for (const [x, y, lean] of [[-0.11, 0.46, 0.35], [0.01, 0.58, -0.05], [0.12, 0.45, -0.38]]) {
    let n = corners.length
    corners.push([x * 0.2 - 0.01, 0, foot], [x * 0.2 + 0.01, 0, foot], [x, y + 0.03, straw])
    triangles.push(n, n + 1, n + 2)
    n = corners.length
    const [c, s] = [Math.cos(lean), Math.sin(lean)]
    const place = ([u, v]: number[], color: THREE.Color): Dab => [x + u * c - v * s, y + u * s + v * c, color]
    corners.push(place([0, 0.12], heart), ...outline.map((p) => place(p, fluff)))
    outline.forEach((_, i) => triangles.push(n, n + 1 + i, n + 1 + ((i + 1) % outline.length)))
  }
  return rooted(painted(corners, triangles)).scale(1.1, 1.15, 1)
}

/** Long thin blades, taller than a tuft and paler at the tips. */
function reed(): THREE.BufferGeometry {
  const tips = [[0.01, 0.5], [-0.16, 0.38], [0.17, 0.42], [-0.08, 0.44], [0.09, 0.34], [-0.2, 0.26], [0.21, 0.29]]
  const corners = tips.flatMap(([x, y]): [number, number, number][] => [[x * 0.2 - 0.018, 0, 0.75], [x * 0.2 + 0.018, 0, 0.75], [x, y, 1.35]])
  return sprite(corners, corners.map((_, i) => i)).scale(TUFT, TUFT, 1)
}

/** Grass with small flowers over it. Their colour is the grass's, turned towards yellow. */
function bloom(): THREE.BufferGeometry {
  const blades = [[0.02, 0.17], [-0.1, 0.12], [0.11, 0.14]].flatMap(([x, y]) => [[x * 0.25 - 0.03, 0, 0], [x * 0.25 + 0.03, 0, 0], [x, y, 0]])
  const heads = [[-0.07, 0.19], [0.05, 0.24], [0.13, 0.16]].flatMap(([x, y]) => [[x - 0.035, y, 1], [x, y - 0.035, 1], [x + 0.035, y, 1], [x - 0.035, y, 1], [x + 0.035, y, 1], [x, y + 0.035, 1]])
  const corners = [...blades, ...heads]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(corners.flatMap(([x, y]) => [x, y, 0]), 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(corners.flatMap(([, , head]) => (head ? [7, 3.2, 4] : [1, 1, 1])), 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(corners.flatMap(() => [0, 1, 0]), 3))
  g.setIndex(corners.map((_, i) => i))
  return g.scale(TUFT, TUFT, 1)
}

/** Flat fronds that arch out of one root. */
function fern(): THREE.BufferGeometry {
  return mergeGeometries(Array.from({ length: 6 }, (_, i) =>
    new THREE.ConeGeometry(0.08, 0.4 - 0.08 * (i % 2), 4).translate(0, 0.2 - 0.04 * (i % 2), 0).scale(1, 1, 0.25).rotateZ(1.05 - 0.35 * (i % 2)).rotateY((i * Math.PI) / 3)))
}

/** Every corner of a shape in one tint, which the colour of the item is multiplied by. */
function tinted(geometry: THREE.BufferGeometry, r: number, g: number, b: number): THREE.BufferGeometry {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry
  const corners = plain.getAttribute('position').count
  return plain.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: corners }, () => [r, g, b]).flat(), 3))
}

/** Three skirts of needles, each smaller than the one below, on a short brown trunk. */
function pine(): THREE.BufferGeometry {
  return mergeGeometries([
    tinted(new THREE.CylinderGeometry(0.09, 0.13, 0.7, 5).translate(0, 0.35, 0), 1.9, 0.9, 1),
    ...[[0.75, 1.1, 1, 0.9], [0.58, 0.95, 1.6, 1.05], [0.4, 0.85, 2.15, 1.2]].map(([r, h, y, light]) => tinted(new THREE.ConeGeometry(r, h, 7).translate(0, y, 0), light, light, light)),
  ])
}

/** A clump of thin canes, each with a tuft of leaves at its top. */
function bamboo(): THREE.BufferGeometry {
  return mergeGeometries([[0, 0, 2.6], [0.28, 0.1, 2.1], [-0.24, 0.18, 2.3], [0.06, -0.27, 1.8], [-0.2, -0.16, 1.5]].flatMap(([x, z, h]) => [
    tinted(new THREE.CylinderGeometry(0.03, 0.045, h, 5).translate(0, h / 2, 0).rotateZ(-x / 3).rotateX(z / 3).translate(x, 0, z), 1.7, 1.25, 0.8),
    tinted(new THREE.IcosahedronGeometry(0.27, 0).scale(1, 0.75, 1).translate(x + (x / 3) * h, h, z + (z / 3) * h), 1, 1, 1),
  ]))
}

/** Numbers of its own for the shape of a clump of soil. */
function clodChance() {
  const random = randomAt(13, 61)
  random()
  return random
}

/** A lump of eight uneven faces about one unit from its middle to its corners. */
function lump(random: () => number, g: THREE.BufferGeometry = new THREE.OctahedronGeometry(1, 0)): THREE.BufferGeometry {
  const at = g.getAttribute('position')
  const out = new Map<string, number[]>() // by the corner's place, so that the faces that meet there still do
  for (let i = 0; i < at.count; i++) {
    const p = [at.getX(i), at.getY(i), at.getZ(i)]
    const key = p.map(Math.round).join()
    if (!out.has(key)) out.set(key, p.map((v) => v * (0.7 + 0.6 * random()) + 0.5 * (random() - 0.5)))
    at.setXYZ(i, ...(out.get(key) as [number, number, number]))
  }
  g.computeVertexNormals()
  return g
}

/**
 * Lumps of leaves strewn unevenly over a dome, round a darker heart. `across` is from the middle to its side, and
 * `long` how much longer than wide a leaf is.
 */
function foliage(seed: number, leaves: number, across: number, high: number, long: number): THREE.BufferGeometry {
  const random = randomAt(seed, 61)
  random()
  const parts = [tinted(new THREE.OctahedronGeometry(1, 0).scale(across * 0.8, high * 0.55, across * 0.8).translate(0, high * 0.4, 0), 0.4, 0.4, 0.4)]
  for (let i = 0; i < leaves; i++) {
    const [round, up] = [i * 2.4 + random(), (i + random()) / leaves]
    const far = across * Math.sqrt(1 - 0.8 * up * up) * (0.65 + 0.45 * random())
    const size = 0.15 + 0.08 * random()
    const light = 0.35 + 1.25 * up // darker the lower it is
    const blade = lump(random, new THREE.TetrahedronGeometry(1, 0))
      .scale((size * long) / 1.6, size * 0.22, size / long / 1.6)
      .rotateX(1.4 * random() - 0.7)
      .rotateZ(1.4 * random() - 0.7)
      .rotateY(random() * Math.PI)
      .translate(Math.cos(round) * far, 0.04 + up * high, Math.sin(round) * far)
    parts.push(tinted(blade, light, light, light))
  }
  return mergeGeometries(parts)
}

const DEEP = 0.72 // how wide the stone below is made, for its length of 1

/**
 * A flat stone of a road, a tile long and not quite as wide: a rectangle with round corners and a dent in one of its
 * long sides, hollowed towards the middle. Its sides slope gently and have its own colour, so that it is embossed on
 * the road with no dark border.
 */
function slab(): THREE.BufferGeometry {
  const [long, wide, corner] = [0.5, DEEP / 2, 0.17]
  const outline = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([east, south], quarter) => {
    const round = [0, 1, 2].map((i) => {
      const a = ((quarter + i / 2) * Math.PI) / 2
      return [east * (long - corner) + corner * Math.cos(a), south * (wide - corner) + corner * Math.sin(a)]
    })
    // the middle of the long side that follows, which is further in on one than on the other
    return quarter % 2 ? round : [...round, [0, south * (wide - (quarter ? 0.015 : 0.06))]]
  })
  const rim = outline.map(([x, z]) => [x * 0.82, 0.062, z * 0.76])
  const foot = outline.map(([x, z]) => [x, 0, z])
  const top = rim.flatMap((p, i) => [[0, 0.045, 0], rim[(i + 1) % rim.length], p])
  const sides = foot.flatMap((p, i) => {
    const j = (i + 1) % foot.length
    return [p, rim[i], rim[j], p, rim[j], foot[j]]
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([...top, ...sides].flat(), 3))
  g.computeVertexNormals()
  // the top is lit level, hollow or not
  const normal = g.getAttribute('normal')
  top.forEach((_, i) => normal.setXYZ(i, 0, 1, 0))
  // a little darker in the hollow
  g.setAttribute('color', new THREE.Float32BufferAttribute([...top, ...sides].flatMap((p) => Array(3).fill(p[0] || p[2] ? 1 : 0.95)), 3))
  return g
}

/** A five-cornered stone cut in flat faces round its top: light on those that look up, dark underneath. */
function pebble(): THREE.BufferGeometry {
  const rim = [[-0.05, 0], [0.05, 0], [0.08, 0.05], [0.01, 0.105], [-0.08, 0.05]]
  const light = [0.62, 0.82, 1.05, 1.3, 0.92] // of the face on each side, from the foot round
  const corners = rim.flatMap((a, i): [number, number, number][] => [[-0.012, 0.055], a, rim[(i + 1) % rim.length]].map(([x, y]) => [x, y, light[i]]))
  return sprite(corners, corners.map((_, i) => i))
}

/** A part of a shape, moved and turned into place. */
function part(geometry: THREE.BufferGeometry, x: number, y: number, z: number, leanX = 0, leanZ = 0): THREE.BufferGeometry {
  return geometry.rotateX(leanX).rotateZ(leanZ).translate(x, y, z)
}

const clump = (r: number) => new THREE.IcosahedronGeometry(r, 0)
/** A twig that stands on the ground and leans outwards. */
const twig = (height: number) => new THREE.ConeGeometry(0.025, height, 4).translate(0, height / 2, 0).toNonIndexed()

/** A jagged rock one tile across, in twenty flat faces, a little sunk into the ground. */
function boulder(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.5, 0)
  const at = g.getAttribute('position')
  const p = new THREE.Vector3()
  for (let i = 0; i < at.count; i++) {
    p.fromBufferAttribute(at, i)
    // by where the corner is, so that it moves the same way for every face that meets there
    p.multiplyScalar(0.62 + 0.38 * Math.abs(Math.sin(p.x * 12.9 + p.y * 7.8 + p.z * 3.7)))
    at.setXYZ(i, p.x, p.y * 0.8 + 0.22, p.z)
  }
  g.computeBoundingBox()
  const size = g.boundingBox!.getSize(new THREE.Vector3())
  return g.scale(1 / Math.max(size.x, size.z), 1, 1 / Math.max(size.x, size.z))
}

/**
 * A flat stepping stone about a tile long, uneven of outline: `n` corners, some further out than others. Its sides
 * slope a little down into the ground.
 */
function steppingStone(n: number): THREE.BufferGeometry {
  const random = randomAt(n * 37, 5)
  random()
  const rim = Array.from({ length: n }, (_, i) => {
    const angle = ((i + 0.35 * (random() - 0.5)) * 2 * Math.PI) / n
    const far = 0.5 * (i % 2 ? 0.72 + 0.1 * random() : 0.9 + 0.1 * random())
    return [far * Math.cos(angle), far * DEEP * Math.sin(angle)]
  })
  const corners = rim.flatMap(([x, z], i) => {
    const [nx, nz] = rim[(i + 1) % n]
    const [top, next, foot, after] = [[x * 0.86, 0.1, z * 0.86], [nx * 0.86, 0.1, nz * 0.86], [x, -0.04, z], [nx, -0.04, nz]]
    return [[0, 0.1, 0], next, top, top, next, after, top, after, foot]
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3))
  const stone = tinted(g, 1, 1, 1)
  stone.computeVertexNormals()
  return stone
}

/** Stones of each number of corners that a path is laid with. */
const STONES = [5, 6, 7, 8].map(steppingStone)

/** A leaf lying flat, one tile long, pointed at both ends. */
function leaf(): THREE.BufferGeometry {
  const rim = [[0.5, 0], [0.18, -0.27], [-0.24, -0.21], [-0.5, 0], [-0.2, 0.25], [0.2, 0.24]]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(rim.flatMap(([x, z]) => [x, 0, z]), 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(rim.flatMap(() => [0, 1, 0]), 3))
  g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5])
  return g
}

const SHAPES: Record<Kind, THREE.BufferGeometry> = {
  leaf: leaf(),
  lawn: tuft(TUFT * 0.45), // to the ankle
  frond: frond(),
  broadleaf: broadleaf(),
  clod: lump(clodChance()).scale(0.7, 0.35, 0.7).translate(0, 0.15, 0),
  reed: reed(),
  tallgrass: tallgrass(),
  alang: alang(),
  bush: foliage(5, 18, 0.32, 0.4, 1),
  shrub: foliage(29, 13, 0.28, 0.5, 1.5),
  fern: fern(),
  bloom: bloom(),
  pine: pine(),
  bamboo: bamboo(),
  pebble: slab(),
  cobble: pebble(),
  step: STONES[0],
  boulder: boulder(),
  scrub: mergeGeometries([part(clump(0.17), 0, 0.1, 0), part(clump(0.12), 0.15, 0.07, 0.06), part(clump(0.11), -0.1, 0.06, -0.11)]),
  brush: mergeGeometries([part(twig(0.42), 0, 0, 0), part(twig(0.34), 0.03, 0, 0, 0, -0.6), part(twig(0.36), -0.03, 0, 0, 0, 0.55), part(twig(0.3), 0, 0, 0.03, 0.65), part(twig(0.32), 0, 0, -0.03, -0.6)]),
  stone: clump(0.16).scale(1, 0.6, 0.85).translate(0, 0.04, 0),
}
/** What a road's stones lean to from the colour of its ground. */
const STONE_GREY = new THREE.Color(0x9a968e)
/** Greys of the rock they lie on. */
const COBBLES = [0x8b8780, 0x9d9a92, 0x76726b, 0xa9a398].map((c) => new THREE.Color(c))
const COLOURS: Record<'scrub' | 'brush' | 'stone' | 'boulder' | 'reed' | 'fern' | 'bloom' | 'pine' | 'bamboo' | 'bush' | 'shrub' | 'step' | 'frond' | 'broadleaf', [THREE.Color, THREE.Color]> = {
  step: [new THREE.Color(0x8f877a), new THREE.Color(0xbcb2a0)],
  bush: [new THREE.Color(0x275c20), new THREE.Color(0x548a30)],
  shrub: [new THREE.Color(0x3a7226), new THREE.Color(0x74a238)],
  pine: [new THREE.Color(0x1f4a30), new THREE.Color(0x3f6f3a)],
  bamboo: [new THREE.Color(0x5d8a2e), new THREE.Color(0x9fb645)],
  frond: [new THREE.Color(0x1d4a24), new THREE.Color(0x4f8f38)],
  broadleaf: [new THREE.Color(0x17452a), new THREE.Color(0x3f8a3e)],
  reed: [new THREE.Color(0x6f8a34), new THREE.Color(0xb3ad55)],
  fern: [new THREE.Color(0x24562a), new THREE.Color(0x4a8436)],
  bloom: [new THREE.Color(0x4c7a32), new THREE.Color(0x76984a)],
  boulder: [new THREE.Color(0x5f5a53), new THREE.Color(0x928c82)],
  scrub: [new THREE.Color(0x2f5a22), new THREE.Color(0x688f36)],
  brush: [new THREE.Color(0x4f3a22), new THREE.Color(0x977640)],
  stone: [new THREE.Color(0x6c665e), new THREE.Color(0xaca69c)],
}
/** Yellowing, orange, brown and gold. */
const LEAVES = [0xc9a227, 0xb5651d, 0x8a5a2b, 0xd4922f].map((c) => new THREE.Color(c))
const MATERIAL = new THREE.MeshLambertMaterial({ flatShading: true })
// drawn over the ground it lies on, which it would otherwise flicker into
const LITTER = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
// over the road, which a slab laid on a bend of it would otherwise flicker into
const SLABS = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
const SPRITES = new THREE.MeshLambertMaterial({ vertexColors: true })
const TINTED = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }) // trunks and leaves of one shape
// Each sprite's spot is placed as usual, and its shape is then laid out around that spot as the camera sees it. They
// lean, each by its own turn, so that neighbours don't look stamped. The small lift keeps the map view's clear of the ground.
SPRITES.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace(
    '#include <project_vertex>',
    `vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz + vec3(0.0, 0.02, 0.0), 1.0);
    float size = length(instanceMatrix[0].xyz);
    float high = length(instanceMatrix[1].xyz);
    float lean = 0.4 * instanceMatrix[0].x / size;
    mvPosition.xy += vec2(position.x * size + lean * position.y * high, position.y * high);
    gl_Position = projectionMatrix * mvPosition;`,
  )
}

// as the sprites, and each blade takes the colour of the ground towards its foot
const ROOTED = new THREE.MeshLambertMaterial({ vertexColors: true })
ROOTED.onBeforeCompile = (shader, renderer) => {
  SPRITES.onBeforeCompile(shader, renderer)
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float root;\nattribute vec3 ground;')
    .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix(vColor.rgb, ground, root);')
}

const UPRIGHT = new THREE.Vector3(0, 1, 0)

/** What the grass of a yard or a garden leans to from the colour of its ground: greenish, or here and there yellowish. */
const LEANINGS = [new THREE.Color(0x86b84c), new THREE.Color(0xd0a838)]
const NEAR = 0.15 // how far it leans: it stays very near the colour it grows out of
/** What the grass of a forest is coloured: green for the most part, yellowish, and brownish. */
const TONES = [0x5c9433, 0xb5a842, 0x8e6c3a]

/** Which of those a place has: they come in patches with uneven edges, with a few of the others among them. */
function tone(x: number, z: number, shade: number): number {
  const random = randomAt(Math.floor((x + 1.3 * Math.sin(0.7 * z)) / 3) + 1999, Math.floor((z + 1.3 * Math.sin(0.9 * x)) / 3) - 577)
  random()
  const pick = (shade * 31) % 1 < 0.3 ? (shade * 53) % 1 : random()
  return pick < 0.62 ? 0 : pick < 0.83 ? 1 : 2
}

/** Puts the colour of an item into `color`. */
function paint({ kind, shade, color: ground, near, x, z }: Item, color: THREE.Color) {
  if (kind === 'pebble') return color.set(ground!).lerp(STONE_GREY, 0.2 * ((shade * 7) % 1)).multiplyScalar(0.93 + 0.14 * shade)
  if (kind === 'leaf') return color.copy(LEAVES[Math.floor(shade * LEAVES.length) % LEAVES.length])
  if (kind === 'cobble') return color.copy(COBBLES[Math.floor(shade * COBBLES.length) % COBBLES.length])
  if (kind === 'lawn') return color.set(ground!).lerp(LEANINGS[tone(x, z, shade) === 1 ? 1 : 0], NEAR).multiplyScalar(0.94 + 0.16 * shade)
  if (near) return color.set(ground!).multiplyScalar(0.8 + 0.35 * shade)
  if (kind === 'tallgrass') return color.setHex(TONES[tone(x, z, shade)]).multiplyScalar(0.85 + 0.3 * shade)
  if (kind === 'clod') return color.set(ground!).multiplyScalar(0.95 + 0.6 * shade)
  if (kind === 'alang') return color.setScalar(0.88 + 0.2 * shade) // its shape has its own colours, which this leaves
  return color.copy(COLOURS[kind][0]).lerp(COLOURS[kind][1], shade)
}

/** One mesh for each kind, however many there are of it. Call `dispose` on each when it goes. */
export function buildDetail(items: Item[]): THREE.InstancedMesh[] {
  const spot = new THREE.Object3D()
  const color = new THREE.Color()
  const [normal, turned] = [new THREE.Vector3(), new THREE.Quaternion()]
  return (Object.keys(SHAPES) as Kind[]).flatMap((kind) => {
    const all = items.filter((i) => i.kind === kind)
    if (all.length === 0) return []
    // stepping stones come in several shapes, each picked by the way the stone is turned
    const shapes = kind === 'step' ? STONES : [SHAPES[kind]]
    return shapes.flatMap((shape, which) => {
    const these = shapes.length > 1 ? all.filter((i) => Math.floor((i.turn / (2 * Math.PI)) * 997) % shapes.length === which) : all
    if (these.length === 0) return []
    const flat = ['lawn', 'reed', 'bloom', 'cobble', 'tallgrass', 'alang', 'frond', 'broadleaf'].includes(kind)
    const tintedShape = ['pine', 'bamboo', 'bush', 'shrub'].includes(kind)
    const grass = ['lawn', 'tallgrass', 'alang', 'frond', 'broadleaf'].includes(kind)
    const stone = kind === 'pebble' || kind === 'step'
    // each mesh of grass holds the colours of the ground under it, so its shape is its own
    const geometry = grass ? shape.clone().setAttribute('ground', new THREE.InstancedBufferAttribute(new Float32Array(these.flatMap((i) => new THREE.Color(i.color).toArray())), 3)) : shape
    const mesh = new THREE.InstancedMesh(geometry, grass ? ROOTED : flat ? SPRITES : stone ? SLABS : kind === 'leaf' ? LITTER : tintedShape ? TINTED : MATERIAL, these.length)
    if (grass) mesh.addEventListener('dispose', () => geometry.dispose())
    these.forEach((item, n) => {
      spot.position.set(item.x, item.y + (kind === 'leaf' ? 0.12 : 0), item.z) // caught on the grass, where they can be seen
      // turned about its own upright, and then laid along the ground
      const [east, south] = item.tilt ?? [0, 0]
      spot.quaternion.setFromUnitVectors(UPRIGHT, normal.set(-east, 1, -south).normalize()).multiply(turned.setFromAxisAngle(UPRIGHT, item.turn))
      spot.scale.set(item.size, item.size * (item.tall ?? 1) * (item.relief === undefined ? 1 : 0.2 + 1.2 * item.relief), item.across === undefined ? item.size : item.across / DEEP)
      // slabs that lie over one another, where roads meet, do not fight for the same height
      if (stone) spot.position.y += 0.006 * item.shade
      spot.updateMatrix()
      mesh.setMatrixAt(n, spot.matrix)
      mesh.setColorAt(n, paint(item, color))
    })
    mesh.receiveShadow = true
    mesh.castShadow = !flat && !stone && !['leaf', 'clod', 'bush', 'shrub'].includes(kind) // too many and too small to be worth it
    mesh.raycast = () => {} // a click has to hit the ground under it
    mesh.computeBoundingSphere()
    return [mesh]
    })
  })
}
