/** Things on the ground, only there to look at: scrub and stones on slopes, grass, pebbles, and rocks. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { contains, type Rect } from './grid'
import { inPuddle, puddlesIn, SOAKED } from './puddles'
import { randomAt } from './random'
import type { Ground } from './ground'
import type { Face } from './polygonGround'
import { LEVEL_HEIGHT, smoothstep } from './terrain'
import { faceColor, KINDS, soilShare } from './zones'

export type Kind = 'scrub' | 'brush' | 'stone' | 'tuft' | 'pebble' | 'cobble' | 'boulder' | 'leaf' | 'reed' | 'fern' | 'bloom' | 'pine' | 'bamboo'
/** `shade` is from 0 to 1, between the colours of its kind. A tuft has the `color` of the ground it grows on. */
export type Item = { kind: Kind; x: number; y: number; z: number; size: number; turn: number; shade: number; color?: string }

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
const COVER = { pebble: [5, 5], tuft: [4, 3], cobble: [3, 2] } as const // cobble last, so the others stay put
/** The smallest of each, and how much bigger the biggest is. A cobble is from a quarter to half a tile across. */
const SIZES = { pebble: [0.6, 0.9], tuft: [0.8, 0.45], cobble: [1.6, 1.5] } as const

const bearing = new WeakMap<Face, { kind: keyof typeof COVER | null; color: string }>() // asked for again and again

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

const CLEAR = 0.25 // tiles kept bare around a floor, so that no blade comes through its edge
type Floor = NonNullable<Ground['spec']['built']>[number]

/** Whether a place is on a floor, or right against it. */
function on(floor: Floor, x: number, z: number): boolean {
  let inside = false
  for (let i = 0; i < floor.length; i++) {
    const [[ax, az], [bx, bz]] = [floor[i], floor[(i + 1) % floor.length]]
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) inside = !inside
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1)))
    if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < CLEAR) return true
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
      if (!contains(area, { x: Math.floor(x), z: Math.floor(z) }) || (ground.spec.water?.(x, z) ?? -1) > 0 || floors.some((f) => on(f, x, z))) continue
      items.push({ kind: 'leaf', x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size, turn, shade })
    }
  }
  return items
}

/** Grass and pebbles over the painted ground of one piece. */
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
      for (const kind of Object.keys(COVER) as (keyof typeof COVER)[]) {
        const [across, down] = COVER[kind]
        for (let n = 0; n < across * down; n++) {
          const [x, z] = [tx + ((n % across) + random()) / across, tz + (Math.floor(n / across) + random()) / down]
          const [size, turn, shade] = [random(), random(), random()]
          const face = near.find((f) => holds(f, x, z))
          if (!face || bears(face).kind !== kind || floors.some((f) => on(f, x, z))) continue
          if (kind === 'pebble' && puddles.some((p) => inPuddle(p, x, z))) continue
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
const AROUND = [[0, 0], ...[1, 0.5].flatMap((far) => Array.from({ length: 8 }, (_, i) => [far * Math.cos((i * Math.PI) / 4), far * Math.sin((i * Math.PI) / 4)]))]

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
      if (!AROUND.every(([dx, dz]) => closed(x + dx * r, z + dz * r))) continue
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
        if (walkable(x, z) || kerb(x, z) < 0.2 || (water?.(x, z) ?? -1) > -0.3) continue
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
      if (walkable(x, z) || kerb(x, z) < 1 || (water?.(x, z) ?? -1) > -0.3) continue
      if (Math.hypot(ground.heightAt(x + 0.5, z) - ground.heightAt(x - 0.5, z), ground.heightAt(x, z + 0.5) - ground.heightAt(x, z - 0.5)) * LEVEL_HEIGHT > 0.6) continue
      const grove = randomAt(Math.floor(tx / (2 * PATCH)) - 613, Math.floor(tz / (2 * PATCH)) + 271)() < 0.25
      if (chance >= (grove ? 0.12 : 0.025)) continue
      items.push({ kind: grove ? 'bamboo' : 'pine', x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size: 0.75 + 0.6 * size, turn: turn * Math.PI * 2, shade })
    }
  }
  return items
}

export function scatterDetail(ground: Ground, area: Rect): Item[] {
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
        if ((water?.(x, z) ?? -1) > -0.3) continue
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

/** A lumpy six-sided stone, light on top and dark underneath. */
function pebble(): THREE.BufferGeometry {
  return sprite(
    [[-0.045, 0, 0.66], [0.04, 0, 0.66], [0.08, 0.045, 0.9], [0.035, 0.1, 1.2], [-0.045, 0.09, 1.2], [-0.08, 0.04, 0.9]],
    [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5],
  )
}

/** A part of a shape, moved and turned into place. */
function part(geometry: THREE.BufferGeometry, x: number, y: number, z: number, leanX = 0, leanZ = 0): THREE.BufferGeometry {
  return geometry.rotateX(leanX).rotateZ(leanZ).translate(x, y, z)
}

const clump = (r: number) => new THREE.IcosahedronGeometry(r, 0)
/** A twig that stands on the ground and leans outwards. */
const twig = (height: number) => new THREE.ConeGeometry(0.025, height, 4).translate(0, height / 2, 0).toNonIndexed()

/** A lumpy rock one tile across, a little sunk into the ground. */
function boulder(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.5, 1)
  const at = g.getAttribute('position')
  const p = new THREE.Vector3()
  for (let i = 0; i < at.count; i++) {
    p.fromBufferAttribute(at, i)
    // by where the corner is, so that it moves the same way for every face that meets there
    p.multiplyScalar(0.72 + 0.28 * Math.abs(Math.sin(p.x * 12.9 + p.y * 7.8 + p.z * 3.7)))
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
  pebble: pebble(),
  cobble: pebble(),
  boulder: boulder(),
  scrub: mergeGeometries([part(clump(0.17), 0, 0.1, 0), part(clump(0.12), 0.15, 0.07, 0.06), part(clump(0.11), -0.1, 0.06, -0.11)]),
  brush: mergeGeometries([part(twig(0.42), 0, 0, 0), part(twig(0.34), 0.03, 0, 0, 0, -0.6), part(twig(0.36), -0.03, 0, 0, 0, 0.55), part(twig(0.3), 0, 0, 0.03, 0.65), part(twig(0.32), 0, 0, -0.03, -0.6)]),
  stone: clump(0.16).scale(1, 0.6, 0.85).translate(0, 0.04, 0),
}
/** Grey, warm grey, tan, brown and pale. */
const PEBBLES = [0x9d9c9a, 0xb4a998, 0xc2a57c, 0x8d6a4a, 0xd8ccb4].map((c) => new THREE.Color(c))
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

/** Puts the colour of an item into `color`. */
function paint({ kind, shade, color: ground }: Item, color: THREE.Color) {
  if (kind === 'pebble') return color.copy(PEBBLES[Math.floor(shade * PEBBLES.length) % PEBBLES.length])
  if (kind === 'leaf') return color.copy(LEAVES[Math.floor(shade * LEAVES.length) % LEAVES.length])
  if (kind === 'cobble') return color.copy(COBBLES[Math.floor(shade * COBBLES.length) % COBBLES.length])
  if (kind === 'tuft') return color.set(ground!).multiplyScalar(0.88 + 0.3 * shade)
  return color.copy(COLOURS[kind][0]).lerp(COLOURS[kind][1], shade)
}

/** One mesh for each kind, however many there are of it. Call `dispose` on each when it goes. */
export function buildDetail(items: Item[]): THREE.InstancedMesh[] {
  const spot = new THREE.Object3D()
  const color = new THREE.Color()
  return (Object.keys(SHAPES) as Kind[]).flatMap((kind) => {
    const these = items.filter((i) => i.kind === kind)
    if (these.length === 0) return []
    const flat = kind === 'tuft' || kind === 'reed' || kind === 'bloom' || kind === 'pebble' || kind === 'cobble'
    const mesh = new THREE.InstancedMesh(SHAPES[kind], flat ? SPRITES : kind === 'leaf' ? LITTER : kind === 'pine' || kind === 'bamboo' ? TINTED : MATERIAL, these.length)
    these.forEach((item, n) => {
      spot.position.set(item.x, item.y + (kind === 'leaf' ? 0.12 : 0), item.z) // caught on the grass, where they can be seen
      spot.rotation.y = item.turn
      spot.scale.setScalar(item.size)
      spot.updateMatrix()
      mesh.setMatrixAt(n, spot.matrix)
      mesh.setColorAt(n, paint(item, color))
    })
    mesh.receiveShadow = true
    mesh.castShadow = !flat && kind !== 'leaf' // too many and too small to be worth it
    mesh.raycast = () => {} // a click has to hit the ground under it
    mesh.computeBoundingSphere()
    return [mesh]
  })
}
