// Builds public/models/ajeng.glb. Run it again after a change: npm run make:ajeng
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { around, blink, face, hand, lock, shapeOf, together } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, save, turn } from './figure.mjs'

const COLORS = {
  skin: 0xe0aa80, blush: 0xe99c80, hair: 0x4f3022, brow: 0x3a231a, iris: 0x4a2818, glow: 0xa8683c, white: 0xffffff, ink: 0x1d1512, lip: 0x7a2f2a, tongue: 0xe08078,
  kebaya: 0xe59aa8, lace: 0xf7cdd2, trim: 0xf8ead0, jarik: 0x5e3a26, motif: 0xd9ab68, sandal: 0x7a4a30, gold: 0xe0b040, jasmine: 0xfffaf0,
}
const put = putter(materialsOf(COLORS))

/** The radius at a height, along a smooth outline given as [radius, height] from the bottom up. */
const outline = (points) => {
  const line = new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(60)
  return {
    lathe: () => new THREE.LatheGeometry(line.filter((_, i) => i % 2 === 0).map((p) => p.clone().setX(Math.max(0, p.x))), 28),
    at: (y) => {
      const n = Math.max(1, line.findIndex((p) => p.y >= y))
      const [a, b] = [line[n - 1], line[n]]
      return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1)
    },
  }
}

// The body, facing +z (south in the game), standing on y = 0. A little shorter than Bagus.
const HIP = 0.51
const FLAT = 0.78 // how deep she is for her width
const root = new THREE.Object3D()
root.name = 'Ajeng'
const hips = joint('Hips', root, 0, HIP, 0)

// the jarik: a batik cloth wrapped down to the ankles, with its pleats at the front
const skirt = joint('Skirt', hips, 0, 0, 0)
const cloth = outline([[0.097, -0.435], [0.102, -0.33], [0.112, -0.2], [0.113, -0.09], [0.1, 0], [0.08, 0.05]])
put(skirt, cloth.lathe().scale(1, 1, FLAT), 'jarik')
const petals = []
for (let row = 0; row < 6; row++) {
  const y = -0.4 + row * 0.056
  for (let n = 0; n < 12; n++) {
    const angle = ((n + (row % 2) / 2) / 12) * Math.PI * 2
    if (Math.abs(Math.sin(angle / 2)) < 0.2) continue // the pleats are here
    for (const lean of [-1, 1]) {
      const petal = new THREE.SphereGeometry(1, 6, 4).scale(0.006, 0.017, 0.003).rotateZ(lean * 0.75)
      petals.push(petal.translate(lean * 0.009, y, cloth.at(y) + 0.001).rotateY(angle).scale(1, 1, FLAT))
    }
  }
}
put(skirt, mergeGeometries(petals), 'motif')
for (const x of [-0.022, 0, 0.022]) {
  const fold = [-0.43, -0.32, -0.2, -0.12].map((y) => new THREE.Vector3(x, y, Math.sqrt(cloth.at(y) ** 2 - x * x) * FLAT))
  put(skirt, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fold), 12, 0.007, 6), x ? 'jarik' : 'motif')
}

// the kebaya: a plain long-sleeved blouse that falls over the hips, edged down the front
const torso = joint('Torso', hips, 0, 0.03, 0)
const blouse = outline([[0.13, -0.13], [0.122, -0.07], [0.098, 0.03], [0.103, 0.1], [0.11, 0.17], [0.104, 0.215], [0.072, 0.25], [0.034, 0.27], [0, 0.272]])
put(torso, blouse.lathe().scale(1, 1, FLAT), 'kebaya')
put(torso, new THREE.TorusGeometry(blouse.at(-0.125), 0.008, 6, 32).rotateX(Math.PI / 2).scale(1, 1, FLAT), 'trim', 0, -0.125, 0)
const onBlouse = (x, y) => new THREE.Vector3(x, y, Math.sqrt(Math.max(0, blouse.at(y) ** 2 - x * x)) * FLAT + 0.002)
const NECK = [[0.036, 0.262], [0.036, 0.245], [0.026, 0.218], [0.003, 0.192]]
const neck = (side) => NECK.map(([x, y]) => onBlouse(side * x, y))
const down = [0.192, 0.11, 0.04, -0.03, -0.125].map((y) => onBlouse(0, y))
for (const line of [neck(1), neck(-1), down]) put(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 20, 0.0065, 6), 'trim')
// the skin above the neckline
const collar = new THREE.SplineCurve(NECK.map((p) => new THREE.Vector2(...p)))
const open = new THREE.PlaneGeometry(1, 1, 8, 12)
for (let i = 0; i < open.attributes.position.count; i++) {
  const edge = collar.getPoint(0.5 - open.attributes.position.getY(i))
  open.attributes.position.setXYZ(i, ...onBlouse(edge.x * 2 * open.attributes.position.getX(i), edge.y).toArray())
}
open.computeVertexNormals()
put(torso, open, 'skin')
for (const y of [0.155, 0.09, 0.025]) put(torso, ball(0.01, 0.01, 0.006), 'gold', 0, y, onBlouse(0, y).z + 0.006)
// flowers of lace along the hem
const flowers = []
for (let n = 0; n < 15; n++) for (let leaf = 0; leaf < 5; leaf++) {
  const a = (leaf / 5) * Math.PI * 2
  const y = n % 2 ? -0.095 : -0.07
  flowers.push(new THREE.SphereGeometry(1, 8, 5).scale(0.006, 0.006, 0.002).translate(0.0085 * Math.cos(a), y + 0.0085 * Math.sin(a), blouse.at(y) + 0.001).rotateY(((n + 0.5) / 15) * Math.PI * 2).scale(1, 1, FLAT))
}
put(torso, mergeGeometries(flowers), 'lace')

const head = joint('Head', torso, 0, 0.295, 0)
const shape = shapeOf({ w: 0.119, h: 0.135, chin: 0.52 })
face(put, head, shape, { eye: [0.031, 0.038], apart: 0.052, lashes: true, brow: 0.0055, smile: 0.017, ears: 0.85 })
// long wavy hair, parted to one side, over her shoulders and down her back
const { front } = shape
put(head, shape.cap(0.024, around([[0, 0.8], [0.6, 0.9], [1.1, 1.45], [1.7, 1.75], [2.2, 2.2], [Math.PI, 2.35]]), (a) => 0.0018 * Math.sin(a * 13)), 'hair')
const fringe = [
  [[[0.03, 0.283], [-0.004, 0.268], [-0.036, 0.232], [-0.06, 0.192]], 0.021],
  [[[0.03, 0.286], [-0.022, 0.272], [-0.066, 0.232], [-0.094, 0.18]], 0.024],
  [[[0.026, 0.288], [-0.04, 0.274], [-0.088, 0.225], [-0.107, 0.15]], 0.024],
  [[[0.032, 0.283], [0.05, 0.262], [0.07, 0.23], [0.086, 0.192]], 0.018],
  [[[0.034, 0.286], [0.066, 0.265], [0.096, 0.215], [0.108, 0.15]], 0.022],
]
put(head, together(fringe.map(([line, wide]) => lock(line.map(([x, y]) => front(x, y, 0.017)), wide, { flat: 0.42, root: 0.4 }))), 'hair')
const falls = []
for (const s of [-1, 1]) {
  falls.push(lock([[s * 0.092, 0.25, 0.062], [s * 0.128, 0.17, 0.05], [s * 0.128, 0.09, 0.055], [s * 0.107, 0.015, 0.075], [s * 0.121, -0.055, 0.088], [s * 0.093, -0.12, 0.1], [s * 0.104, -0.175, 0.098]], 0.03, { flat: 0.5, seen: 40 }))
  falls.push(lock([[s * 0.1, 0.25, 0.02], [s * 0.139, 0.16, 0.012], [s * 0.138, 0.07, 0.02], [s * 0.128, -0.0, 0.05], [s * 0.146, -0.06, 0.066], [s * 0.126, -0.125, 0.074]], 0.034, { flat: 0.55, seen: 40 }))
}
for (let n = -4; n <= 4; n++) {
  const a = Math.PI + n * 0.31
  const sway = 0.08 * (n % 2 ? 1 : -1)
  const line = [[0.24, 0.105, 0], [0.16, 0.135, 0], [0.06, 0.13, 0], [-0.03, 0.118, sway], [-0.12, 0.13, -sway], [-0.21 - 0.03 * Math.cos(n), 0.115, sway]]
  falls.push(lock(line.map(([y, far, by]) => [Math.sin(a + by) * far, y, Math.cos(a + by) * far]), 0.036, { flat: 0.6, seen: 40 }))
}
put(head, together(falls), 'hair')
// three jasmine flowers over one ear
for (const [x, y, z] of [[0.126, 0.215, 0.066], [0.138, 0.19, 0.056], [0.139, 0.222, 0.042]]) {
  for (let leaf = 0; leaf < 5; leaf++) {
    const a = (leaf / 5) * Math.PI * 2
    put(head, new THREE.SphereGeometry(1, 10, 7).scale(0.004, 0.0075, 0.0075), 'jasmine', x, y + 0.0085 * Math.sin(a), z + 0.0085 * Math.cos(a))
  }
  put(head, ball(0.005), 'gold', x + 0.003, y, z)
}

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.098, 0.205, 0)
  put(arm, limb(0.11, 0.038, 0.031), 'kebaya')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.12, 0)
  put(forearm, limb(0.085, 0.031, 0.033), 'kebaya')
  put(forearm, new THREE.TorusGeometry(0.031, 0.005, 6, 20).rotateX(Math.PI / 2), 'trim', 0, -0.098, 0)
  put(forearm, limb(0.105, 0.022, 0.018), 'skin')
  put(forearm, hand(1.05), 'skin', 0, -0.11, 0)
  const leg = joint(`Leg${name}`, hips, side * 0.045, -0.02, 0)
  const shin = joint(`Shin${name}`, leg, 0, -0.22, 0)
  put(shin, limb(0.2, 0.03, 0.024), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.22, 0)
  put(foot, ball(0.034, 0.027, 0.066), 'skin', 0, -0.012, 0.024)
  put(foot, ball(0.039, 0.017, 0.075), 'sandal', 0, -0.032, 0.024)
  limbs[name] = { arm, forearm, leg, shin, foot }
}

/** Two short steps, as the cloth allows, with the hem swaying along. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.01 * Math.cos(2 * p) - 0.006),
    turn(hips, seconds, (p) => [0, -0.12 * Math.sin(p), 0.03 * Math.cos(p)]),
    turn(skirt, seconds, (p) => [0.035 * Math.sin(2 * p), -0.08 * Math.sin(p), 0.03 * Math.sin(p)]),
    turn(torso, seconds, (p) => [0.04, 0.2 * Math.sin(p), -0.03 * Math.cos(p)]),
    turn(head, seconds, (p) => [-0.02, -0.08 * Math.sin(p), 0]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    const side = name === 'L' ? 1 : -1
    tracks.push(
      turn(leg, seconds, (p) => [-0.1 * Math.sin(p + shift) - 0.02, 0, 0]),
      turn(shin, seconds, (p) => [0.03 + 0.16 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]),
      turn(foot, seconds, (p) => [-0.08 * Math.sin(p + shift), 0, 0]),
      turn(arm, seconds, (p) => [0.38 * Math.sin(p + shift), 0, side * 0.16]),
      turn(forearm, seconds, (p) => [-0.4 + 0.15 * Math.sin(p + shift), 0, 0]),
    )
  }
  return new THREE.AnimationClip('Walk', seconds, tracks)
}

/** Standing with her hands together, breathing, looking around and blinking. */
function idle(seconds) {
  const still = [0, 0, 0]
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, () => still),
    turn(skirt, seconds, () => still),
    turn(torso, seconds, (p) => [0.015 * Math.sin(2 * p), 0, 0]),
    turn(head, seconds, (p) => [0.03 * Math.sin(2 * p + 1), 0.18 * Math.sin(p), 0.05 * Math.sin(p + 0.8)]),
    blink(1.7, seconds),
  ]
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    tracks.push(
      turn(arm, seconds, (p) => [-0.42 + 0.02 * Math.sin(2 * p), 0, side * 0.12]),
      turn(forearm, seconds, () => [-0.75, 0, side * -0.95]),
      ...[leg, shin, foot].map((n) => turn(n, seconds, () => still)),
    )
  }
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

await save('ajeng', root, [idle(4.4), walk(0.8)])
