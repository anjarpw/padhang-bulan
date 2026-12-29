/** Things on the ground, only there to look at: scrub and stones on slopes, grass, pebbles, and rocks. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { contains, type Rect } from './grid'
import { randomFrom } from './random'
import type { Ground } from './ground'
import type { Face } from './polygonGround'
import { LEVEL_HEIGHT, smoothstep } from './terrain'
import { faceColor, KINDS } from './zones'

export type Kind = 'scrub' | 'brush' | 'stone' | 'tuft' | 'pebble' | 'cobble' | 'boulder'
/** `shade` is from 0 to 1, between the colours of its kind. A tuft has the `color` of the ground it grows on. */
export type Item = { kind: Kind; x: number; y: number; z: number; size: number; turn: number; shade: number; color?: string }

const TRIES = 3 // places tried in each tile
const MOST = 0.7 // of them are used on a steep slope

/** The same tile always gives the same numbers, whichever piece of ground it is built with. */
function randomAt(x: number, z: number): () => number {
  const random = randomFrom(((((x * 73856093) ^ (z * 19349663)) >>> 0) % 2147483646) + 1)
  random()
  random()
  return random
}

const indexed = new WeakMap<Face[], Map<string, Face[]>>() // each map's triangles are sorted once

/** The triangles that may cover each tile. */
function byTile(faces: Face[]) {
  let tiles = indexed.get(faces)
  if (tiles) return tiles
  indexed.set(faces, (tiles = new Map()))
  for (const face of faces) {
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

// places tried in each tile, across and down, so that they are spread evenly
const COVER = { pebble: [5, 5], tuft: [4, 3], cobble: [3, 2] } as const // cobble last, so the others stay put
/** The smallest of each, and how much bigger the biggest is. A cobble is from a quarter to half a tile across. */
const SIZES = { pebble: [0.6, 0.9], tuft: [0.8, 0.45], cobble: [1.6, 1.5] } as const

const bearing = new WeakMap<Face, { kind: keyof typeof COVER | null; color: string }>() // asked for again and again

/** What grows or lies on a triangle, if anything: pebbles on gravel, cobbles on rock, grass wherever it is green. */
function bears(face: Face) {
  let found = bearing.get(face)
  if (!found) {
    const color = face.color ?? faceColor(face.kind, face.steepness)
    const { r, g, b } = new THREE.Color(color)
    const under = KINDS[face.kind]
    const kind = under === 'water' ? null : under === 'gravel' ? 'pebble' : under === 'rock' ? 'cobble' : g > r && g > b ? 'tuft' : null
    bearing.set(face, (found = { kind, color }))
  }
  return found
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
      for (const kind of Object.keys(COVER) as (keyof typeof COVER)[]) {
        const [across, down] = COVER[kind]
        for (let n = 0; n < across * down; n++) {
          const [x, z] = [tx + ((n % across) + random()) / across, tz + (Math.floor(n / across) + random()) / down]
          const [size, turn, shade] = [random(), random(), random()]
          const face = near.find((f) => holds(f, x, z))
          if (!face || bears(face).kind !== kind) continue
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

export function scatterDetail(ground: Ground, area: Rect): Item[] {
  const { faces, water, sand, bare, clean } = ground.spec
  const covered = [...(faces ? cover(ground, faces, area) : []), ...boulders(ground, area)]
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

const SHAPES: Record<Kind, THREE.BufferGeometry> = {
  tuft: tuft(),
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
const COLOURS: Record<'scrub' | 'brush' | 'stone' | 'boulder', [THREE.Color, THREE.Color]> = {
  boulder: [new THREE.Color(0x5f5a53), new THREE.Color(0x928c82)],
  scrub: [new THREE.Color(0x2f5a22), new THREE.Color(0x688f36)],
  brush: [new THREE.Color(0x4f3a22), new THREE.Color(0x977640)],
  stone: [new THREE.Color(0x6c665e), new THREE.Color(0xaca69c)],
}
const MATERIAL = new THREE.MeshLambertMaterial({ flatShading: true })
const SPRITES = new THREE.MeshLambertMaterial({ vertexColors: true })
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
    const flat = kind === 'tuft' || kind === 'pebble' || kind === 'cobble'
    const mesh = new THREE.InstancedMesh(SHAPES[kind], flat ? SPRITES : MATERIAL, these.length)
    these.forEach((item, n) => {
      spot.position.set(item.x, item.y, item.z)
      spot.rotation.y = item.turn
      spot.scale.setScalar(item.size)
      spot.updateMatrix()
      mesh.setMatrixAt(n, spot.matrix)
      mesh.setColorAt(n, paint(item, color))
    })
    mesh.receiveShadow = true
    mesh.castShadow = !flat // too many and too small to be worth it
    mesh.raycast = () => {} // a click has to hit the ground under it
    mesh.computeBoundingSphere()
    return [mesh]
  })
}
