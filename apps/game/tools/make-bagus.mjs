// Builds public/models/bagus.glb. Run it again after a change: npm run make:bagus
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { around, blink, face, hand, lock, shapeOf, together } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, save, turn } from './figure.mjs'
import { MAN } from './guides.mjs'

const COLORS = {
  skin: 0xd9a074, crease: 0xa9704a, blush: 0xdc9470, hair: 0x1f1919, brow: 0x261b18, iris: 0x4a2a1a, glow: 0x9a5f35, white: 0xffffff, ink: 0x1d1512, lip: 0x7a2f2a, tongue: 0xe08078,
  shirt: 0xe9e7e1, seam: 0xcfcabf, trousers: 0x7a7350, pocket: 0x6b6445, sandal: 0x6d4630,
}
const put = putter(materialsOf(COLORS))

// The body, facing +z (south in the game), standing on y = 0. Total height is about 1.2.
const HIP = 0.55
const DEEP = 0.72
const root = new THREE.Object3D()
root.name = 'Bagus'
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.106, 0.08, 0.072), 'trousers')

// a plain white T-shirt, loose at the hem
const torso = joint('Torso', hips, 0, 0.03, 0)
const body = [[0.116, -0.062], [0.124, -0.056], [0.121, 0.02], [0.12, 0.1], [0.126, 0.17], [0.127, 0.225], [0.096, 0.266], [0.045, 0.29], [0, 0.293]].map(([x, y]) => new THREE.Vector2(x, y))
put(torso, new THREE.LatheGeometry(new THREE.SplineCurve(body).getPoints(36).map((p) => p.setX(Math.max(0, p.x))), 32).scale(1, 1, DEEP), 'shirt')
put(torso, new THREE.TorusGeometry(0.1235, 0.002, 6, 36).rotateX(Math.PI / 2).scale(1, 1, DEEP), 'seam', 0, -0.036, 0)
put(torso, new THREE.TorusGeometry(0.047, 0.008, 8, 24).rotateX(Math.PI / 2 + 0.16).scale(1, 1, 0.95), 'seam', 0, 0.284, 0.002)

const head = joint('Head', torso, 0, 0.32, 0)
const shape = shapeOf({ guide: MAN })
const { front } = shape
face(put, head, shape, { brow: 5 })
// short, neat hair, parted on his right and swept across to the left
put(head, shape.cap(0.02, around([[0, 0.93], [0.6, 0.98], [0.95, 1.16], [1.2, 1.5], [1.45, 1.78], [1.8, 1.6], [2.25, 1.9], [Math.PI, 2.1]]), (a) => 0.0014 * Math.sin(a * 13)), 'hair')
const sweep = [
  [[[-0.078, 0.236], [-0.035, 0.249], [0.025, 0.25], [0.084, 0.212]], 0.02],
  [[[-0.078, 0.248], [-0.03, 0.267], [0.035, 0.265], [0.096, 0.208]], 0.023],
  [[[-0.07, 0.261], [-0.018, 0.281], [0.045, 0.274], [0.099, 0.224]], 0.024],
  [[[-0.056, 0.273], [-0.004, 0.29], [0.052, 0.28], [0.097, 0.24]], 0.024],
]
put(head, together(sweep.map(([line, wide]) => lock(line.map(([x, y], n) => front(x, y, [0.012, 0.021, 0.021, 0.014][n])), wide, { flat: 0.5, root: 0.5, tip: 0.8 }))), 'hair')

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.112, 0.212, 0)
  put(arm, limb(0.095, 0.042, 0.044), 'shirt')
  put(arm, limb(0.125, 0.033, 0.029), 'skin')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.135, 0)
  put(forearm, limb(0.115, 0.029, 0.021), 'skin')
  put(forearm, hand(1.2), 'skin', 0, -0.118, 0)
  // cargo pants: wide legs, with a pocket on the outside of each
  const leg = joint(`Leg${name}`, hips, side * 0.057, -0.02, 0)
  put(leg, limb(0.24, 0.063, 0.057), 'trousers')
  put(leg, new RoundedBoxGeometry(0.03, 0.095, 0.075, 3, 0.01), 'pocket', side * 0.05, -0.165, 0.004)
  put(leg, new RoundedBoxGeometry(0.036, 0.028, 0.081, 3, 0.008), 'trousers', side * 0.051, -0.122, 0.004)
  put(leg, ball(0.004, 0.006, 0.006), 'sandal', side * 0.07, -0.127, 0.004)
  const shin = joint(`Shin${name}`, leg, 0, -0.24, 0)
  put(shin, limb(0.165, 0.057, 0.055), 'trousers')
  put(shin, new THREE.TorusGeometry(0.05, 0.011, 8, 22).rotateX(Math.PI / 2), 'pocket', 0, -0.2, 0)
  put(shin, limb(0.22, 0.034, 0.028), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.24, 0)
  put(foot, ball(0.04, 0.03, 0.075), 'skin', 0, -0.012, 0.028)
  put(foot, ball(0.046, 0.018, 0.085), 'sandal', 0, -0.032, 0.028)
  limbs[name] = { arm, forearm, leg, shin, foot }
}

/** Two steps. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.018 * Math.cos(2 * p) - 0.012), // highest when the legs pass each other
    turn(hips, seconds, (p) => [0, -0.14 * Math.sin(p), 0.035 * Math.cos(p)]),
    turn(torso, seconds, (p) => [0.09, 0.26 * Math.sin(p), -0.03 * Math.cos(p)]),
    turn(head, seconds, (p) => [-0.06, -0.12 * Math.sin(p), 0]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    const side = name === 'L' ? 1 : -1
    tracks.push(
      turn(leg, seconds, (p) => [-0.55 * Math.sin(p + shift) - 0.08, 0, 0]),
      turn(shin, seconds, (p) => [0.12 + 0.95 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]), // bends while swinging forward
      turn(foot, seconds, (p) => [-0.25 * Math.sin(p + shift) + 0.1, 0, 0]),
      turn(arm, seconds, (p) => [0.6 * Math.sin(p + shift), 0, side * 0.12]),
      turn(forearm, seconds, (p) => [-0.45 + 0.25 * Math.sin(p + shift), 0, 0]),
    )
  }
  return new THREE.AnimationClip('Walk', seconds, tracks)
}

/** Breathing, a slow look around, and a blink. */
function idle(seconds) {
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, () => [0, 0, 0]),
    turn(torso, seconds, (p) => [0.02 * Math.sin(2 * p), 0, 0]),
    turn(head, seconds, (p) => [0.03 * Math.sin(2 * p + 1), 0.22 * Math.sin(p), 0]),
    blink(2.6, seconds),
  ]
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    tracks.push(
      turn(arm, seconds, (p) => [0.03 * Math.sin(2 * p), 0, side * (0.1 + 0.02 * Math.sin(2 * p))]),
      turn(forearm, seconds, () => [-0.18, 0, 0]),
      ...[leg, shin, foot].map((n) => turn(n, seconds, () => [0, 0, 0])),
    )
  }
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

await save('bagus', root, [idle(4), walk(0.8)])
