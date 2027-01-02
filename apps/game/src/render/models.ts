import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { deckProfile } from '../world/layout'
import type { PlacedObject } from '../world/map'
import { buildMiddle } from './pasture'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'

const BOX = new THREE.BoxGeometry(1, 1, 1)
const BALL = new THREE.SphereGeometry(1, 16, 12)
const POST = new THREE.CylinderGeometry(0.4, 0.55, 1, 10)
const BODY = new THREE.CapsuleGeometry(0.5, 0.6, 6, 14)
const CRYSTAL = new THREE.ConeGeometry(0.5, 1, 6)
const STONE = new THREE.IcosahedronGeometry(1, 2)
const materials = new Map<string, THREE.MeshLambertMaterial>()

function material(color: number, glow = 0) {
  const key = `${color}/${glow}`
  let m = materials.get(key)
  if (!m) materials.set(key, (m = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow })))
  return m
}

type Vec = [number, number, number]
function part(parent: THREE.Object3D, shape: THREE.BufferGeometry, color: number, size: Vec, at: Vec, glow = 0) {
  const m = new THREE.Mesh(shape, material(color, glow))
  m.scale.set(...size)
  m.position.set(...at)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}

/** Joins colored shapes into one, so a whole forest stays cheap to draw. Heights are for a plant 1 tall. */
function plant(parts: [THREE.BufferGeometry, number, Vec, Vec, number?][]): THREE.BufferGeometry {
  return mergeGeometries(parts.map(([shape, color, size, at, lean = 0]) => {
    const g = shape.clone().scale(...size).rotateX(lean).translate(...at)
    const c = new THREE.Color(color)
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.getAttribute('position').count }, () => [c.r, c.g, c.b]).flat(), 3))
    return g
  }))
}
const PLANTS = new THREE.MeshLambertMaterial({ vertexColors: true })
// trunks start below ground, so they never float on a slope
const TREE = plant([
  [POST, 0x6e4a30, [0.26, 0.7, 0.26], [0, 0.15, 0]],
  [BALL, 0x3f7d4a, [0.58, 0.27, 0.58], [0, 0.6, 0]],
  [BALL, 0x4b8c50, [0.4, 0.2, 0.4], [0.2, 0.78, 0.12]],
  [BALL, 0x376f43, [0.36, 0.17, 0.36], [-0.28, 0.68, -0.1]],
])
const PALM = plant([
  [POST, 0x9a7a52, [0.2, 1.1, 0.2], [0, 0.4, 0]],
  [BALL, 0x7a5230, [0.17, 0.05, 0.17], [0.1, 0.9, 0.08]],
  ...Array.from({ length: 7 }, (_, i): [THREE.BufferGeometry, number, Vec, Vec] => {
    const a = (i / 7) * Math.PI * 2
    return [new THREE.SphereGeometry(1, 10, 6).scale(0.62, 0.028, 0.17).rotateZ(-0.28).translate(0.55, 0, 0).rotateY(a), i % 2 ? 0x5aa052 : 0x4a8f49, [1, 1, 1], [0, 0.97, 0]]
  }),
])

/** Deck of planks, with beams and railings that follow its curve. */
/** Built west to east around its middle; the object's transform turns it. */
function buildDeck(g: THREE.Group, o: PlacedObject) {
  const { length, width, rise, bare } = o.deck!
  const deck = (x: number) => (deckProfile(o.deck!, x / length + 0.5) - o.level) * LEVEL_HEIGHT
  const curve = (z: number, lift: number) =>
    new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => new THREE.Vector3((i / 40 - 0.5) * length, deck((i / 40 - 0.5) * length) + lift, z)))
  const steps = Math.ceil(length * 4)
  for (let i = 0; i < steps; i++) {
    const x = ((i + 0.5) / steps - 0.5) * length
    part(g, BOX, i % 2 ? 0xb98352 : 0xad7848, [length / steps + 0.04, 0.12, width - 0.1], [x, deck(x) - 0.08, 0])
  }
  for (const side of [-1, 1]) {
    const z = side * (width / 2 - 0.04)
    const beam = [-0.16, 0.13, 0x7d5231], handrail = [0.62, 0.05, 0x8d5f39]
    for (const [lift, radius, color] of bare ? [beam] : [beam, handrail]) {
      part(g, new THREE.TubeGeometry(curve(z, lift), 60, radius, 8), color, [1, 1, 1], [0, 0, 0]).userData.own = true
    }
    const posts = Math.round(length)
    for (let i = 0; i <= posts; i++) {
      const x = (i / posts - 0.5) * (length - 0.1)
      if (!bare) part(g, POST, 0x7d5231, [0.1, 0.8, 0.1], [x, deck(x) + 0.26, z])
      if (rise === undefined && i % 3 === 0) part(g, POST, 0x6a4529, [0.2, 1.4, 0.2], [x, -0.7, z]) // pier legs
    }
  }
}

/** Uses the .glb model when there is one, or a simple shape. The origin is the center of the footprint, on the ground. `height` is the ground's, in levels. */
export function buildObject(o: PlacedObject, model?: THREE.Object3D, height?: (x: number, z: number) => number): THREE.Group {
  const g = new THREE.Group()
  if (model) g.add(model.clone())
  else if (o.rim) g.add(...buildMiddle(o, height && ((x, z) => (height(o.at!.x + x, o.at!.z + z) - o.level) * LEVEL_HEIGHT)))
  else buildSimple(g, o)
  if (o.plinth) g.add(buildPlinth(o.plinth, model))
  if (o.transform) turn(g, o.transform)
  g.position.set(o.at?.x ?? o.x + o.w / 2, o.level * LEVEL_HEIGHT, o.at?.z ?? o.z + o.d / 2)
  return g
}

/** How far the pots and the step of a house stand out in front of its floor. */
const APRON = 0.5
const PLAIN_STONE = new THREE.MeshStandardMaterial({ color: 0x8f887a, vertexColors: true })

/** The stone a raised house stands on, in the same stone as its floor. */
function buildPlinth({ w, d, depth }: NonNullable<PlacedObject['plinth']>, model?: THREE.Object3D): THREE.Mesh {
  let stone: THREE.Material = PLAIN_STONE
  model?.traverse((o) => {
    if (o instanceof THREE.Mesh && o.name.endsWith('_stone')) stone = o.material
  })
  // a little wider than the floor above, so that their sides don't flicker, and its top just under the ground line
  const size = [w + 0.24, depth, d + 0.24 + APRON]
  const g = new THREE.BoxGeometry(size[0], size[1], size[2]).translate(0, -depth / 2 - 0.005, APRON / 2)
  const [position, normal, uv] = ['position', 'normal', 'uv'].map((n) => g.getAttribute(n))
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const [u, v] = Math.abs(normal.getY(i)) > 0.5 ? [0, 2] : Math.abs(normal.getX(i)) > 0.5 ? [2, 1] : [0, 1]
    uv.setXY(i, p[u] * 0.42, p[v] * 0.42) // stones the size of the floor's
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(position.count * 3).fill(0.85), 3))
  const mesh = new THREE.Mesh(g, stone)
  mesh.name = 'plinth'
  mesh.userData.own = true
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

/** Applies the turning and shearing part of a transform. Where it stands is set separately. */
function turn(g: THREE.Group, [[a, b, c], [d, e, f], [h, i, j]]: number[][]) {
  const inner = new THREE.Group().add(...g.children)
  inner.matrixAutoUpdate = false
  inner.matrix.set(a, b, c, 0, d, e, f, 0, h, i, j, 0, 0, 0, 0, 1)
  g.add(inner)
}

function buildSimple(g: THREE.Group, o: PlacedObject) {
  const color = o.color ?? 0xffffff
  switch (o.kind) {
    case 'house':
      part(g, BOX, 0xe8d5ae, [o.w - 0.6, 2.2, o.d - 0.6], [0, 1.1, 0])
      for (const side of [-1, 1]) {
        const roof = part(g, BOX, 0xb4513c, [o.w * 0.62, 0.18, o.d], [side * o.w * 0.26, 2.75, 0])
        roof.rotation.z = -side * 0.42
      }
      part(g, BOX, 0x6b432b, [0.9, 1.6, 0.1], [-0.5, 0.8, o.d / 2 - 0.27])
      break
    case 'fence':
      part(g, BOX, 0x8d5f39, [1, 0.8, 0.2], [0, 0.4, 0])
      break
    case 'deck':
      buildDeck(g, o)
      break
    case 'tree':
    case 'palm': {
      const m = new THREE.Mesh(o.kind === 'tree' ? TREE : PALM, PLANTS)
      const wide = o.kind === 'tree' ? 0.75 + o.height * 0.1 : 1.5
      m.scale.set(wide * o.w, o.height, wide * o.d)
      m.rotation.y = o.x * 2.4 + o.z
      m.castShadow = m.receiveShadow = true
      g.add(m)
      break
    }
    case 'rock': {
      const m = part(g, STONE, 0x8f8577, [0.5, o.height * 0.75, 0.44], [0, o.height * 0.15, 0])
      m.rotation.y = o.x + o.z * 3
      break
    }
    case 'flower':
      for (const [x, z, h] of [[-0.22, -0.1, 0.34], [0.15, 0.2, 0.42], [0.2, -0.22, 0.3]]) {
        part(g, POST, 0x4c8a45, [0.05, h, 0.05], [x, h / 2, z])
        part(g, BALL, color, [0.11, 0.07, 0.11], [x, h, z])
        part(g, BALL, 0xf5d45a, [0.045, 0.05, 0.045], [x, h + 0.045, z])
      }
      break
    case 'cave':
      for (const [x, y, z, sx, sy, sz] of [[-1.7, 0.7, 0, 1.2, 1.9, 1.7], [1.7, 0.6, 0, 1.2, 1.7, 1.7], [0, 1.5, -0.4, 1.9, 1.6, 1.6], [0, 0.7, -1, 2.3, 1.9, 1.1]]) {
        part(g, STONE, 0x857a6d, [sx, sy, sz], [x, y, z])
      }
      part(g, BALL, 0x15121c, [0.85, 1.25, 0.5], [0, 0.35, 1.05]) // the dark opening
      break
    case 'crystal':
      for (const [x, z, h, lean] of [[0, 0, 1, 0], [0.24, 0.1, 0.65, -0.3], [-0.22, 0.12, 0.55, 0.32]]) {
        const c = part(g, CRYSTAL, color, [0.42, o.height * h, 0.42], [x, o.height * h * 0.45, z], 0.7)
        c.rotation.z = lean
      }
      break
    case 'wall':
      part(g, BOX, 0xe6d6b4, [o.w, o.height, o.d], [0, o.height / 2, 0])
      part(g, BOX, 0x7d5231, [o.w + 0.02, 0.14, o.d + 0.02], [0, o.height, 0])
      break
    case 'bed':
      part(g, BOX, 0x7d5231, [o.w - 0.1, 0.35, o.d - 0.1], [0, 0.18, 0])
      part(g, BOX, 0xf1ead8, [o.w - 0.25, 0.22, o.d - 0.25], [0, 0.45, 0])
      part(g, BOX, color, [o.w - 0.2, 0.24, o.d * 0.6], [0, 0.47, o.d * 0.15])
      part(g, BODY, 0xffffff, [0.5, 0.2, 0.42], [0, 0.62, -o.d / 2 + 0.55])
      break
    case 'table':
      part(g, BOX, 0x9a6a3f, [o.w - 0.1, 0.1, o.d - 0.1], [0, 0.75, 0])
      for (const x of [-1, 1]) for (const z of [-1, 1]) part(g, POST, 0x7d5231, [0.12, 0.75, 0.12], [x * (o.w / 2 - 0.2), 0.37, z * (o.d / 2 - 0.2)])
      part(g, BALL, 0xd9e6ea, [0.16, 0.12, 0.16], [0.3, 0.88, 0])
      break
    case 'stove':
      part(g, BOX, 0xb9b0a2, [o.w - 0.1, 0.9, o.d - 0.1], [0, 0.45, 0])
      part(g, POST, 0x3c3a40, [0.6, 0.3, 0.6], [-0.7, 1.05, 0])
      part(g, POST, 0x8a5a3a, [0.4, 0.4, 0.4], [0.6, 1.1, 0])
      break
    case 'rug':
      part(g, BOX, color, [o.w - 0.2, 0.03, o.d - 0.4], [0, 0.02, 0])
      part(g, BOX, 0xf0dfb8, [o.w - 0.7, 0.035, o.d - 0.9], [0, 0.022, 0])
      break
  }
}

const ROOF_FADE = 0.16
const seeThrough = new Map<THREE.Material, THREE.Material>()

/** Turns the roof of a building see-through, or back. Roof parts have "roof" in their name. */
export function showRoof(building: THREE.Object3D, solid: boolean) {
  building.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.name.includes('roof')) return
    const full: THREE.Material = (o.userData.full ??= o.material)
    let faded = seeThrough.get(full)
    if (!faded) {
      faded = full.clone()
      Object.assign(faded, { transparent: true, opacity: ROOF_FADE, depthWrite: false })
      seeThrough.set(full, faded)
    }
    o.material = solid ? full : faded
    o.castShadow = solid // lets the sun in
  })
}

/** Frees the shapes that were made for one object only. */
export function disposeObject(g: THREE.Object3D) {
  g.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.own) o.geometry.dispose()
  })
}

/** Faces south until rotated. */
export function buildBagus(): THREE.Group {
  const g = new THREE.Group()
  for (const x of [-0.1, 0.1]) part(g, BODY, 0x3a4668, [0.17, 0.26, 0.17], [x, 0.2, 0])
  part(g, BODY, 0xd4553f, [0.42, 0.36, 0.32], [0, 0.6, 0])
  for (const x of [-0.25, 0.25]) part(g, BODY, 0xc98f63, [0.12, 0.26, 0.12], [x, 0.6, 0])
  part(g, BALL, 0xc98f63, [0.21, 0.22, 0.2], [0, 1.04, 0])
  part(g, BALL, 0x2a1d17, [0.225, 0.18, 0.215], [0, 1.12, -0.03])
  for (const x of [-0.08, 0.08]) part(g, BALL, 0x241a14, [0.025, 0.035, 0.02], [x, 1.03, 0.19])
  return g
}

const COVERED = new THREE.MeshBasicMaterial({ color: 0xffe08a, depthFunc: THREE.GreaterDepth, depthWrite: false })

/** Makes a character show as a flat shape wherever something in the world covers them. */
export function addSilhouette(of: THREE.Object3D) {
  const meshes: THREE.Mesh[] = []
  of.traverse((o) => {
    if (o instanceof THREE.Mesh) meshes.push(o)
  })
  for (const m of meshes) {
    const flat = m instanceof THREE.SkinnedMesh ? new THREE.SkinnedMesh(m.geometry, COVERED) : new THREE.Mesh(m.geometry, COVERED)
    if (flat instanceof THREE.SkinnedMesh && m instanceof THREE.SkinnedMesh) flat.bind(m.skeleton, m.bindMatrix)
    flat.renderOrder = 1 // after the world, before the character
    m.renderOrder = 2
    m.add(flat) // moves along with every animated part
  }
}
