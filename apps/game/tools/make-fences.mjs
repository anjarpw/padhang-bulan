// Builds the fences, public/models/fences.glb: for each kind a piece 1 and 2 units long, and the end that closes a
// path. A piece runs along x around its middle and stands on y = 0, with its post at the near end only, so that
// pieces in a row share them. Run: npm run make:fences
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { createServer } from 'vite'
import { foliage, LEAF, SPRIG } from './foliage.mjs'
import { noise, png, writeGlb } from './glb.mjs'

// fences are made of the same pieces as the houses, which are the game's own code
const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
const pieces = await server.ssrLoadModule('/src/render/house-construction/pieces.ts')
const textures = await server.ssrLoadModule('/src/render/house-construction/textures.ts')
await server.close()
const { board, round, start, vary } = pieces
const wood = png(textures.wood.size, textures.wood.paint)

const mat = (name, color, options) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.9, metalness: 0, vertexColors: true, ...options })
const BAMBOO = mat('bamboo', 0xd8c06a, { roughness: 0.6 })
/** How far posts reach into the ground, so that none hangs over a dip between the ends of a piece. */
const DEEP = 0.2

const SPLIT = mat('splitwood', 0xc06a32)

/** A rail split from a log: five sides, swelling a little along its length, but true at its ends. */
function rail(long, y) {
  const g = new THREE.CylinderGeometry(0.055, 0.055, long, 5, long * 2).rotateZ(Math.PI / 2)
  const position = g.getAttribute('position')
  // the same nudge for every corner of one ring, so that the sides stay joined
  const nudges = new Map()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    if (Math.abs(x) > long / 2 - 0.01) continue
    const ring = Math.round(x * 100)
    if (!nudges.has(ring)) nudges.set(ring, [0.95 + pieces.random() * 0.2, (pieces.random() - 0.5) * 0.02])
    const [swell, sag] = nudges.get(ring)
    position.setXYZ(i, x, position.getY(i) * swell + sag, position.getZ(i) * swell)
  }
  g.computeVertexNormals()
  round(SPLIT, g.toNonIndexed(), [0, y, 0], vary(0.04))
}

/** Split rails: square posts 0.2 thick with three rough rails run through them. */
function woodFence(long) {
  board(SPLIT, [0.15, 0.98 + DEEP, 0.2], [-long / 2, (0.98 - DEEP) / 2, 0], { tint: vary(0.08) * 0.9, scale: 1 })
  if (long) for (const y of [0.24, 0.53, 0.82]) rail(long, y)
}

// shades of the bamboo's own colour, for the cord and the post, so that a piece is all one material
const CORD = [0.1, 0.09, 0.09]
// the hedge's posts: its own leaves' colour, much darker
const POST_GREEN = [0.3, 0.3, 0.3]
const POST = [0.42, 0.34, 0.3]

/** A culm from the ground up, with the rings where it grew in lengths. */
function culm(x, z, high, radius) {
  const tint = vary(0.05)
  round(BAMBOO, new THREE.CylinderGeometry(radius * 0.92, radius, high + DEEP, 6), [x, (high - DEEP) / 2, z], tint)
  round(BAMBOO, new THREE.CylinderGeometry(radius * 1.18, radius * 1.18, 0.022, 6, 1, true), [x, 0.3 + pieces.random() * 0.4, z], tint * 0.6)
}

const RAILS = [0.2, 0.48, 0.76]

/** Thin culms standing apart, on either side of three rails they are tied to, and a stout post: 0.21 thick. */
function bambooFence(long) {
  for (let i = 0; i < Math.max(1, long); i++) {
    const x = i - long / 2
    round(BAMBOO, new THREE.CylinderGeometry(0.065, 0.075, 1.1 + DEEP, 8), [x, (1.1 - DEEP) / 2, 0], POST)
    round(BAMBOO, new THREE.CylinderGeometry(0.082, 0.082, 0.07, 8), [x, 0.82, 0], CORD)
  }
  if (!long) return
  for (const y of RAILS) round(BAMBOO, new THREE.CylinderGeometry(0.035, 0.035, long, 6, 1, true).rotateZ(Math.PI / 2), [0, y, 0], vary(0.1) * 0.95)
  const count = long * 3
  for (let i = 0; i < count; i++) {
    const x = -long / 2 + ((i + 0.5) * long) / count
    const z = i % 2 ? -0.07 : 0.07
    culm(x, z, 0.9 + pieces.random() * 0.1, 0.045)
    // the cord goes round the culm and the rail behind it
    for (const y of RAILS) round(BAMBOO, new THREE.BoxGeometry(0.085, 0.045, 0.1), [x, y, z / 2], CORD)
  }
}

/** A loose leaf like those of the trees, lying on the hedge at `at` and lit like the face it grows from. */
function leaf(at, out) {
  const side = new THREE.Vector3(pieces.random() - 0.5, pieces.random() - 0.5, pieces.random() - 0.5).cross(out).normalize()
  const up = out.clone().cross(side).normalize().addScaledVector(out, 0.35).normalize()
  const long = 0.07 + pieces.random() * 0.04
  const [tip, tail] = [at.clone().addScaledVector(up, long), at.clone().addScaledVector(up, -long)]
  const [l, r] = [at.clone().addScaledVector(side, long * 0.55), at.clone().addScaledVector(side, -long * 0.55)]
  const g = new THREE.BufferGeometry().setFromPoints([tail, r, tip, tail, tip, l])
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: 6 }, () => out.toArray()).flat(), 3))
  const [ou, ov] = [pieces.random(), pieces.random()]
  g.setAttribute('uv', new THREE.Float32BufferAttribute([[0, 0], [0.1, 0], [0.1, 0.1], [0, 0], [0.1, 0.1], [0, 0.1]].flatMap(([x, y]) => [ou + x, ov + y]), 2))
  pieces.parts.add(SPRIG, g, tone(at.y) * (0.95 + pieces.random() * 0.2))
}

const HIGH = 0.95
/** Lighter towards the top, as a tree's crown is. */
const tone = (y) => 0.82 + 0.3 * THREE.MathUtils.clamp(y / HIGH, 0, 1)

/** The heart of a hedge: a clipped block, a little lumpy, its ends true so that pieces meet. */
function block(long, wide, thick) {
  const g = new THREE.BoxGeometry(wide, HIGH + DEEP, thick, Math.max(1, Math.round(wide * 6)), 6, 2).translate(0, (HIGH - DEEP) / 2, 0)
  const [position, normal, uv] = ['position', 'normal', 'uv'].map((n) => g.getAttribute(n))
  const lump = [0, 1].map((i) => noise(31 + i, 8, 8))
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)]
    const [u, v] = Math.abs(normal.getY(i)) > 0.5 ? [x, z] : Math.abs(normal.getX(i)) > 0.5 ? [z, y] : [x, y]
    uv.setXY(i, u * 0.5, v * 0.5)
    // moved by where it is, not by which face it is on, so that the faces stay joined
    const end = long && Math.abs(x) > wide / 2 - 0.01
    position.setXYZ(i, x, y + (end ? 0 : (lump[0](x * 1.3, z * 2) - 0.5) * 0.07), z + (lump[1](x * 1.3, y * 1.6) - 0.5) * 0.08 * Math.sign(z))
  }
  g.computeVertexNormals()
  pieces.parts.add(LEAF, g, 1)
  // shaded from foot to top, over the one colour every part is given
  const added = pieces.parts.shapes.get(LEAF).at(-1)
  const color = added.getAttribute('color')
  const rows = added.getAttribute('position')
  for (let i = 0; i < color.count; i++) color.setXYZ(i, ...[0, 0, 0].map(() => tone(rows.getY(i))))
}

/** A clipped hedge of the trees' leaves, flat on top, with dark posts that just show: 0.3 thick. */
function grassFence(long) {
  const wide = long || 0.1
  const thick = 0.22
  block(long, wide, thick)
  for (let i = 0; i < Math.max(1, long); i++) round(LEAF, new THREE.CylinderGeometry(0.035, 0.035, 1.06 + DEEP, 6), [i - long / 2, (1.06 - DEEP) / 2, 0], POST_GREEN)
  const spot = () => -wide / 2 + pieces.random() * wide
  for (let i = 0; i < wide * 12; i++) {
    for (const side of [-1, 1]) leaf(new THREE.Vector3(spot(), 0.08 + pieces.random() * (HIGH - 0.1), side * (thick / 2 + 0.01)), new THREE.Vector3(0, 0, side))
  }
  for (let i = 0; i < wide * 8; i++) leaf(new THREE.Vector3(spot(), HIGH + 0.01, (pieces.random() - 0.5) * thick), new THREE.Vector3(0, 1, 0))
}

const scene = new THREE.Object3D()
for (const [kind, make] of [['wood', woodFence], ['bamboo', bambooFence], ['grass', grassFence]]) {
  for (const long of [0, 1, 2]) {
    start(211 + long)
    make(long)
    scene.add(pieces.parts.build(`fence_${kind}_${long}`))
  }
}
await writeGlb(new URL('../public/models/fences.glb', import.meta.url), scene, { textures: { splitwood: wood, bamboo: wood, leaf: foliage, sprig: foliage } })
console.log('public/models/fences.glb')
