/** Things on the ground, only there to look at: scrub and stones on slopes, grass, pebbles, and rocks. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { contains, type Rect } from './grid'
import { inPuddle, puddlesIn, SOAKED } from './puddles'
import { randomAt } from './random'
import type { Excludable, Ground } from './ground'
import type { Face } from './polygonGround'
import { LEVEL_HEIGHT, smoothstep } from './terrain'
import { faceColor, KINDS, soilShare } from './zones'

export type Kind = 'scrub' | 'brush' | 'stone' | 'tuft' | 'pebble' | 'cobble' | 'boulder' | 'leaf' | 'reed' | 'fern' | 'bloom' | 'pine' | 'bamboo'
/** `shade` is from 0 to 1, between the colours of its kind. A tuft has the `color` of the ground it grows on. */
export type Item = { kind: Kind; x: number; y: number; z: number; size: number; turn: number; shade: number; color?: string; tilt?: [number, number] /* what it lies on rises to the east and to the south */; across?: number /* tiles a stone of a road is wide, `size` being how long */; relief?: number /* from 0 to 1, how far it stands out */ }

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

// places tried in each tile, across and down, so that they are spread evenly
const COVER = { tuft: [4, 3], cobble: [3, 2] } as const // cobble last, so the others stay put
/** The smallest of each, and how much bigger the biggest is. A cobble is from a quarter to half a tile across. */
const SIZES = { tuft: [0.8, 0.45], cobble: [1.6, 1.5] } as const

const bearing = new WeakMap<Face, { kind: keyof typeof COVER | 'pebble' | null; color: string }>() // asked for again and again

/** What grows or lies on a triangle, if anything: pebbles on gravel, cobbles on rock, grass wherever it is green. */
function bears(face: Face) {
  let found = bearing.get(face)
  if (!found) {
    const color = face.color ?? faceColor(face.kind, 0) // the grass itself stays green on a slope
    const { r, g, b } = new THREE.Color(color)
    const under = KINDS[face.kind]
    const kind = under === 'water' ? null : under === 'gravel' ? 'pebble' : under === 'rock' ? 'cobble' : g > r && g > b ? 'tuft' : null
    bearing.set(face, (found = { kind, color }))
  }
  return found
}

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

/** Grass over the painted ground of one piece, cobbles on its rock, and slabs on its roads. */
function cover(ground: Ground, faces: Face[], area: Rect): Item[] {
  const tiles = byTile(faces)
  const items: Item[] = []
  for (let tx = area.x; tx < area.x + area.w; tx++) {
    for (let tz = area.z; tz < area.z + area.d; tz++) {
      const near = tiles.get(`${tx},${tz}`)
      if (!near) continue
      const random = randomAt(tx + 7919, tz - 6151) // numbers of its own, apart from those of the slopes
      const tile = { x: tx, z: tz, w: 1, d: 1 }
      const floors = floorsIn(ground, tile)
      const puddles = puddlesIn(ground, tile).filter((p) => p.soak >= SOAKED)
      const trees = (ground.spec.trees ?? []).filter((t) => t.x - PAST < tx + 1 && t.x + t.w + PAST > tx && t.z - PAST < tz + 1 && t.z + t.d + PAST > tz)
      for (const slab of slabs(ground.spec, tx, tz)) {
        const face = near.find((f) => holds(f, slab.x, slab.z))
        if (!face || bears(face).kind !== 'pebble' || floors.some((f) => on(f, slab.x, slab.z)) || puddles.some((p) => inPuddle(p, slab.x, slab.z))) continue
        const height = (x: number, z: number) => ground.heightAt(x, z) * LEVEL_HEIGHT
        const slope = (dx: number, dz: number) => (height(slab.x + dx, slab.z + dz) - height(slab.x - dx, slab.z - dz)) / (2 * (dx + dz))
        const tilt: [number, number] = [slope(0.15, 0), slope(0, 0.15)]
        if (Math.hypot(...tilt) > LEVEL_ENOUGH) continue
        items.push({ kind: 'pebble', y: height(slab.x, slab.z), tilt, color: bears(face).color, ...slab })
      }
      for (const kind of Object.keys(COVER) as (keyof typeof COVER)[]) {
        const [across, down] = COVER[kind]
        for (let n = 0; n < across * down; n++) {
          const [x, z] = [tx + ((n % across) + random()) / across, tz + (Math.floor(n / across) + random()) / down]
          const [size, turn, shade] = [random(), random(), random()]
          const face = near.find((f) => holds(f, x, z))
          if (!face || bears(face).kind !== kind || floors.some((f) => on(f, x, z))) continue
          if (kind === 'tuft' && (shade * 97) % 1 < soilShare(face.steepness)) continue // where the soil shows instead
          if (kind === 'tuft' && turn > THINNED && trees.some((t) => underCrown(t, x, z))) continue
          const [least, more] = SIZES[kind]
          items.push({ kind, x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size: least + more * size, turn: turn * Math.PI * 2, shade, color: bears(face).color })
        }
      }
    }
  }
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
  tuft: 'grass', reed: 'grass', bloom: 'grass',
  scrub: 'bush', brush: 'bush', fern: 'bush',
  stone: 'rock', cobble: 'rock', boulder: 'rock',
  pebble: 'gravel',
  pine: 'tree', bamboo: 'tree', leaf: 'tree',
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
  const covered = [...(faces ? cover(ground, faces, area) : []), ...(ground.spec.boulders === false ? [] : boulders(ground, area)), ...plants(ground, area), ...leaves(ground, area)]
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

const TUFT = 1.65 // how big a tuft of grass is: to the knee

/** Five blades that fan out, each coming to a point, darker at the foot than at the tip. */
function tuft(): THREE.BufferGeometry {
  const tips = [[0.03, 0.26], [-0.13, 0.19], [0.13, 0.22], [-0.07, 0.21], [0.08, 0.18]]
  const corners = tips.flatMap(([x, y]): [number, number, number][] => [[x * 0.25 - 0.03, 0, 0.82], [x * 0.25 + 0.03, 0, 0.82], [x, y, 1.25]])
  return sprite(corners, corners.map((_, i) => i)).scale(TUFT, TUFT, 1)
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
  tuft: tuft(),
  reed: reed(),
  fern: fern(),
  bloom: bloom(),
  pine: pine(),
  bamboo: bamboo(),
  pebble: slab(),
  cobble: pebble(),
  boulder: boulder(),
  scrub: mergeGeometries([part(clump(0.17), 0, 0.1, 0), part(clump(0.12), 0.15, 0.07, 0.06), part(clump(0.11), -0.1, 0.06, -0.11)]),
  brush: mergeGeometries([part(twig(0.42), 0, 0, 0), part(twig(0.34), 0.03, 0, 0, 0, -0.6), part(twig(0.36), -0.03, 0, 0, 0, 0.55), part(twig(0.3), 0, 0, 0.03, 0.65), part(twig(0.32), 0, 0, -0.03, -0.6)]),
  stone: clump(0.16).scale(1, 0.6, 0.85).translate(0, 0.04, 0),
}
/** What a road's stones lean to from the colour of its ground. */
const STONE_GREY = new THREE.Color(0x9a968e)
/** Greys of the rock they lie on. */
const COBBLES = [0x8b8780, 0x9d9a92, 0x76726b, 0xa9a398].map((c) => new THREE.Color(c))
const COLOURS: Record<'scrub' | 'brush' | 'stone' | 'boulder' | 'reed' | 'fern' | 'bloom' | 'pine' | 'bamboo', [THREE.Color, THREE.Color]> = {
  pine: [new THREE.Color(0x1f4a30), new THREE.Color(0x3f6f3a)],
  bamboo: [new THREE.Color(0x5d8a2e), new THREE.Color(0x9fb645)],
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
    float lean = 0.4 * instanceMatrix[0].x / size;
    mvPosition.xy += vec2(position.x + lean * position.y, position.y) * size;
    gl_Position = projectionMatrix * mvPosition;`,
  )
}

const UPRIGHT = new THREE.Vector3(0, 1, 0)

/** Puts the colour of an item into `color`. */
function paint({ kind, shade, color: ground }: Item, color: THREE.Color) {
  if (kind === 'pebble') return color.set(ground!).lerp(STONE_GREY, 0.2 * ((shade * 7) % 1)).multiplyScalar(0.93 + 0.14 * shade)
  if (kind === 'leaf') return color.copy(LEAVES[Math.floor(shade * LEAVES.length) % LEAVES.length])
  if (kind === 'cobble') return color.copy(COBBLES[Math.floor(shade * COBBLES.length) % COBBLES.length])
  if (kind === 'tuft') return color.set(ground!).multiplyScalar(0.88 + 0.3 * shade)
  return color.copy(COLOURS[kind][0]).lerp(COLOURS[kind][1], shade)
}

/** One mesh for each kind, however many there are of it. Call `dispose` on each when it goes. */
export function buildDetail(items: Item[]): THREE.InstancedMesh[] {
  const spot = new THREE.Object3D()
  const color = new THREE.Color()
  const [normal, turned] = [new THREE.Vector3(), new THREE.Quaternion()]
  return (Object.keys(SHAPES) as Kind[]).flatMap((kind) => {
    const these = items.filter((i) => i.kind === kind)
    if (these.length === 0) return []
    const flat = kind === 'tuft' || kind === 'reed' || kind === 'bloom' || kind === 'cobble'
    const mesh = new THREE.InstancedMesh(SHAPES[kind], flat ? SPRITES : kind === 'pebble' ? SLABS : kind === 'leaf' ? LITTER : kind === 'pine' || kind === 'bamboo' ? TINTED : MATERIAL, these.length)
    these.forEach((item, n) => {
      spot.position.set(item.x, item.y + (kind === 'leaf' ? 0.12 : 0), item.z) // caught on the grass, where they can be seen
      // turned about its own upright, and then laid along the ground
      const [east, south] = item.tilt ?? [0, 0]
      spot.quaternion.setFromUnitVectors(UPRIGHT, normal.set(-east, 1, -south).normalize()).multiply(turned.setFromAxisAngle(UPRIGHT, item.turn))
      spot.scale.set(item.size, item.size * (item.relief === undefined ? 1 : 0.2 + 1.2 * item.relief), item.across === undefined ? item.size : item.across / DEEP)
      // slabs that lie over one another, where roads meet, do not fight for the same height
      if (kind === 'pebble') spot.position.y += 0.006 * item.shade
      spot.updateMatrix()
      mesh.setMatrixAt(n, spot.matrix)
      mesh.setColorAt(n, paint(item, color))
    })
    mesh.receiveShadow = true
    mesh.castShadow = !flat && kind !== 'leaf' && kind !== 'pebble' // too many and too small to be worth it
    mesh.raycast = () => {} // a click has to hit the ground under it
    mesh.computeBoundingSphere()
    return [mesh]
  })
}
