// Builds public/models/ajeng.glb. Run it again after a change: npm run make:ajeng
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ball, joint, limb, materialsOf, move, putter, save, turn } from './figure.mjs'

const COLORS = {
  skin: 0xcf9668, hair: 0x1f1614, kebaya: 0xd77f8c, trim: 0xf6e3c0, jarik: 0x5e3a26, motif: 0xd9ab68,
  sandal: 0x7a4a30, eye: 0x1d1512, cheek: 0xe08f78, gold: 0xe0b040, jasmine: 0xfffaf0,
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

// The body, facing +z (south in the game), standing on y = 0. About as tall as Bagus.
const HIP = 0.46
const FLAT = 0.86 // how deep she is for her width
const root = new THREE.Object3D()
root.name = 'Ajeng'
const hips = joint('Hips', root, 0, HIP, 0)

// the jarik: a batik cloth wrapped down to the ankles, with its pleats at the front
const skirt = joint('Skirt', hips, 0, 0, 0)
const cloth = outline([[0.128, -0.385], [0.131, -0.3], [0.135, -0.18], [0.13, -0.08], [0.115, 0], [0.09, 0.05]])
put(skirt, cloth.lathe().scale(1, 1, FLAT), 'jarik')
const petals = []
for (let row = 0; row < 5; row++) {
  const y = -0.35 + row * 0.062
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
  const fold = [-0.38, -0.28, -0.18, -0.12].map((y) => new THREE.Vector3(x, y, Math.sqrt(cloth.at(y) ** 2 - x * x) * FLAT))
  put(skirt, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fold), 12, 0.007, 6), x ? 'jarik' : 'motif')
}

// the kebaya: a plain long-sleeved blouse that falls over the hips, edged down the front
const torso = joint('Torso', hips, 0, 0.03, 0)
const blouse = outline([[0.158, -0.13], [0.15, -0.07], [0.132, 0.03], [0.13, 0.12], [0.136, 0.21], [0.122, 0.28], [0.072, 0.325], [0, 0.337]])
put(torso, blouse.lathe().scale(1, 1, FLAT), 'kebaya')
put(torso, new THREE.TorusGeometry(blouse.at(-0.125), 0.008, 6, 32).rotateX(Math.PI / 2).scale(1, 1, FLAT), 'trim', 0, -0.125, 0)
const onBlouse = (x, y) => new THREE.Vector3(x, y, Math.sqrt(Math.max(0, blouse.at(y) ** 2 - x * x)) * FLAT + 0.002)
const neck = (side) => [[0.052, 0.318], [0.045, 0.285], [0.026, 0.245], [0.004, 0.205]].map(([x, y]) => onBlouse(side * x, y))
const down = [0.205, 0.13, 0.05, -0.03, -0.125].map((y) => onBlouse(0, y))
for (const line of [neck(1), neck(-1), down]) put(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 20, 0.009, 6), 'trim')
for (const y of [0.17, 0.09, 0.01]) put(torso, ball(0.013, 0.013, 0.008), 'gold', 0, y, onBlouse(0, y).z + 0.008)

const head = joint('Head', torso, 0, 0.35, 0)
put(head, limb(0.05, 0.045, 0.047), 'skin', 0, 0.02, 0)
put(head, ball(0.16, 0.172, 0.155), 'skin', 0, 0.175, 0)
put(head, ball(0.016, 0.019, 0.026), 'skin', 0, 0.155, 0.153)
// combed back from a middle parting into a bun, with jasmine beside it
put(head, new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58).scale(0.177, 0.187, 0.176).rotateX(-0.55), 'hair', 0, 0.185, -0.01)
put(head, ball(0.09, 0.082, 0.07), 'hair', 0, 0.15, -0.205)
for (let n = 0; n < 7; n++) {
  const angle = -0.5 + n * 0.42
  put(head, ball(0.017, 0.017, 0.014), 'jasmine', 0.088 * Math.cos(angle), 0.15 + 0.08 * Math.sin(angle), -0.178)
}
for (const side of [-1, 1]) {
  put(head, ball(0.092, 0.036, 0.03).rotateZ(side * -0.6), 'hair', side * 0.078, 0.29, 0.094)
  put(head, ball(0.026, 0.038, 0.022), 'skin', side * 0.157, 0.165, 0)
  put(head, ball(0.012), 'gold', side * 0.168, 0.122, 0.006)
  put(head, ball(0.027, 0.017, 0.01), 'cheek', side * 0.086, 0.13, 0.127)
}
const eyes = joint('Eyes', head, 0, 0.182, 0.14)
for (const side of [-1, 1]) {
  put(eyes, ball(0.019, 0.028, 0.012), 'eye', side * 0.058, 0, 0)
  put(eyes, ball(0.012, 0.005, 0.006).rotateZ(side * -0.45), 'eye', side * 0.078, 0.008, -0.004) // lashes
}

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.134, 0.265, 0)
  put(arm, limb(0.115, 0.053, 0.044), 'kebaya')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.125, 0)
  put(forearm, limb(0.1, 0.044, 0.045), 'kebaya')
  put(forearm, new THREE.TorusGeometry(0.043, 0.007, 6, 18).rotateX(Math.PI / 2), 'trim', 0, -0.115, 0)
  put(forearm, ball(0.035, 0.045, 0.03), 'skin', 0, -0.16, 0.004)
  const leg = joint(`Leg${name}`, hips, side * 0.055, -0.02, 0)
  const shin = joint(`Shin${name}`, leg, 0, -0.19, 0)
  put(shin, limb(0.18, 0.036, 0.032), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.2, 0)
  put(foot, ball(0.044, 0.03, 0.076), 'skin', 0, -0.012, 0.028)
  put(foot, ball(0.05, 0.018, 0.086), 'sandal', 0, -0.032, 0.028)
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
      turn(leg, seconds, (p) => [-0.2 * Math.sin(p + shift) - 0.03, 0, 0]),
      turn(shin, seconds, (p) => [0.06 + 0.3 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]),
      turn(foot, seconds, (p) => [-0.15 * Math.sin(p + shift), 0, 0]),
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
    new THREE.VectorKeyframeTrack('Eyes.scale', [0, 1.7, 1.78, 1.86, seconds], [1, 1, 1, 1, 1, 1, 1, 0.1, 1, 1, 1, 1, 1, 1, 1]),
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
