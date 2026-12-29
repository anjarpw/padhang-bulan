// Builds public/models/darto.glb. Run it again after a change: npm run make:darto
import * as THREE from 'three'
import { ball, joint, limb, materialsOf, move, putter, save, turn } from './figure.mjs'

const COLORS = {
  skin: 0xa9714a, hair: 0xd9d6cf, shirt: 0x7d8f8a, stripe: 0x4c5f63, trousers: 0x4a4238, sash: 0x8c3b32,
  sandal: 0x5a3c28, eye: 0x1d1512, straw: 0xd8b56a, rim: 0xa67f3e, bamboo: 0xb99a4e,
}
const put = putter(materialsOf(COLORS))

// The body, facing +z (south in the game), standing on y = 0. An old fisherman, a little bent, as tall as Bagus.
const HIP = 0.46
const DEPTH = 0.8
const root = new THREE.Object3D()
root.name = 'Darto'
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.13, 0.1, 0.108), 'trousers')

const torso = joint('Torso', hips, 0, 0.03, 0)
const side = new THREE.SplineCurve([[0.142, -0.05], [0.142, 0.03], [0.143, 0.12], [0.142, 0.22], [0.125, 0.29], [0.075, 0.33], [0, 0.342]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(28)
put(torso, new THREE.LatheGeometry(side.map((p) => p.clone().setX(Math.max(0, p.x))), 28).scale(1, 1, DEPTH), 'shirt')
for (let n = 0; n < 14; n++) { // the stripes of a lurik shirt
  const angle = ((n + 0.5) / 14) * Math.PI * 2
  const line = side.filter((p, i) => i % 3 === 0 && p.y < 0.31).map((p) => new THREE.Vector3(Math.sin(angle) * p.x, p.y, Math.cos(angle) * p.x * DEPTH))
  put(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 10, 0.005, 5), 'stripe')
}
put(torso, new THREE.TorusGeometry(0.136, 0.02, 8, 28).rotateX(Math.PI / 2).scale(1, 1.3, DEPTH), 'sash', 0, -0.045, 0)

// his straw hat hangs on his back, so that his face can be seen from above
const hat = joint('Hat', torso, 0, 0.17, -0.135)
put(hat, new THREE.ConeGeometry(0.175, 0.085, 28).rotateX(-Math.PI / 2), 'straw', 0, 0, -0.035)
for (const [r, z] of [[0.172, 0.006], [0.115, -0.024], [0.06, -0.05]]) put(hat, new THREE.TorusGeometry(r, 0.005, 6, 28), 'rim', 0, 0, z)

const head = joint('Head', torso, 0, 0.355, 0.012)
put(head, limb(0.05, 0.046, 0.05), 'skin', 0, 0.02, 0)
put(head, ball(0.158, 0.172, 0.155), 'skin', 0, 0.175, 0)
put(head, new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.172, 0.172, 0.166).rotateX(-0.95), 'hair', 0, 0.18, -0.012) // thin at the front
put(head, ball(0.023, 0.026, 0.034), 'skin', 0, 0.155, 0.155)
for (const s of [-1, 1]) {
  put(head, ball(0.03, 0.044, 0.025), 'skin', s * 0.157, 0.168, 0)
  put(head, ball(0.036, 0.011, 0.014).rotateZ(s * -0.22), 'hair', s * 0.06, 0.232, 0.139) // eyebrows
  put(head, ball(0.036, 0.014, 0.016).rotateZ(s * -0.3), 'hair', s * 0.028, 0.114, 0.146) // moustache
}
put(head, ball(0.032, 0.036, 0.022), 'hair', 0, 0.03, 0.118) // a short beard
const eyes = joint('Eyes', head, 0, 0.187, 0.142)
for (const s of [-1, 1]) put(eyes, ball(0.017, 0.02, 0.012), 'eye', s * 0.058, 0, 0)

const limbs = {}
for (const [name, s] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, s * 0.146, 0.27, 0)
  put(arm, limb(0.11, 0.056, 0.053), 'shirt')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.13, 0)
  put(forearm, limb(0.12, 0.037, 0.031), 'skin')
  put(forearm, ball(0.04, 0.048, 0.036), 'skin', 0, -0.15, 0.004)
  const leg = joint(`Leg${name}`, hips, s * 0.068, -0.02, 0)
  put(leg, limb(0.17, 0.072, 0.062), 'trousers')
  const shin = joint(`Shin${name}`, leg, 0, -0.19, 0)
  put(shin, limb(0.05, 0.062, 0.06), 'trousers') // rolled up to the knees
  put(shin, new THREE.TorusGeometry(0.052, 0.012, 6, 18).rotateX(Math.PI / 2), 'trousers', 0, -0.075, 0)
  put(shin, limb(0.17, 0.037, 0.031), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.2, 0)
  put(foot, ball(0.05, 0.032, 0.083), 'skin', 0, -0.012, 0.03)
  put(foot, ball(0.057, 0.019, 0.093), 'sandal', 0, -0.031, 0.03)
  limbs[name] = { arm, forearm, leg, shin, foot }
}

// the fishing rod, in his right hand
const rod = joint('Rod', limbs.R.forearm, 0, -0.155, 0.01)
put(rod, new THREE.CylinderGeometry(0.005, 0.014, 1.55, 8).translate(0, 0.21, 0), 'bamboo')
for (const y of [-0.3, 0.05, 0.4, 0.7]) put(rod, new THREE.TorusGeometry(0.0125 - y * 0.004, 0.004, 5, 10).rotateX(Math.PI / 2), 'rim', 0, y, 0)

const STOOP = 0.13

/** Two slow steps, with the rod over his shoulder. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.012 * Math.cos(2 * p) - 0.012),
    turn(hips, seconds, (p) => [0, -0.1 * Math.sin(p), 0.045 * Math.cos(p)]),
    turn(torso, seconds, (p) => [STOOP + 0.05, 0.16 * Math.sin(p), -0.035 * Math.cos(p)]),
    turn(head, seconds, (p) => [-0.12, -0.08 * Math.sin(p), 0]),
    turn(limbs.R.arm, seconds, (p) => [-0.35 + 0.04 * Math.sin(2 * p), 0, -0.14]),
    turn(limbs.R.forearm, seconds, () => [-1.5, 0, 0]),
    turn(rod, seconds, () => [1.0, 0, 0.1]),
    turn(limbs.L.arm, seconds, (p) => [0.45 * Math.sin(p), 0, 0.12]),
    turn(limbs.L.forearm, seconds, (p) => [-0.35 + 0.2 * Math.sin(p), 0, 0]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { leg, shin, foot } = limbs[name]
    tracks.push(
      turn(leg, seconds, (p) => [-0.45 * Math.sin(p + shift) - 0.1, 0, 0]),
      turn(shin, seconds, (p) => [0.18 + 0.7 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]),
      turn(foot, seconds, (p) => [-0.2 * Math.sin(p + shift) + 0.06, 0, 0]),
    )
  }
  return new THREE.AnimationClip('Walk', seconds, tracks)
}

/** Leaning a little on the rod, breathing, looking around and blinking. */
function idle(seconds) {
  const still = [0, 0, 0]
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, () => still),
    turn(torso, seconds, (p) => [STOOP + 0.02 * Math.sin(2 * p), 0, 0]),
    turn(head, seconds, (p) => [-0.1 + 0.03 * Math.sin(2 * p + 1), 0.25 * Math.sin(p), 0]),
    new THREE.VectorKeyframeTrack('Eyes.scale', [0, 3.1, 3.2, 3.3, seconds], [1, 1, 1, 1, 1, 1, 1, 0.1, 1, 1, 1, 1, 1, 1, 1]),
    turn(limbs.R.arm, seconds, () => [-0.45, 0, -0.22]),
    turn(limbs.R.forearm, seconds, () => [-0.85, 0, 0]),
    turn(rod, seconds, (p) => [0.45 + 0.85 - STOOP - 0.02 * Math.sin(2 * p), 0, 0.2]), // upright, whatever the arm does
    turn(limbs.L.arm, seconds, (p) => [0.35 + 0.02 * Math.sin(2 * p), 0, 0.22]),
    turn(limbs.L.forearm, seconds, () => [-0.35, 0, -0.35]),
  ]
  for (const { leg, shin, foot } of [limbs.L, limbs.R]) tracks.push(...[leg, shin, foot].map((n) => turn(n, seconds, () => still)))
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

await save('darto', root, [idle(5.2), walk(1)])
