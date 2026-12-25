// Builds public/models/bagus.glb. Run it again after a change: npm run make:bagus
import { writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

// The exporter expects a browser. This is the only part of it that it needs.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b
      this.onloadend?.()
    })
  }
}

const COLORS = { skin: 0xc68a5e, hair: 0x241a16, shirt: 0xd9583f, trim: 0xf2d9a6, trousers: 0x38466b, sandal: 0x6d4630, eye: 0x1d1512, cheek: 0xd98a66 }
const materials = Object.fromEntries(
  Object.entries(COLORS).map(([name, color]) => [name, new THREE.MeshStandardMaterial({ name, color, roughness: 0.9, metalness: 0 })]),
)
const ball = (x, y = x, z = x) => new THREE.SphereGeometry(1, 20, 14).scale(x, y, z)
/** A rounded limb that hangs down from its joint, thinner at the end. */
const limb = (length, top, bottom) => {
  const points = []
  for (let i = 0; i <= 6; i++) points.push(new THREE.Vector2(Math.cos(((i / 6 - 1) * Math.PI) / 2) * bottom, -length + Math.sin(((i / 6 - 1) * Math.PI) / 2) * bottom))
  for (let i = 0; i <= 6; i++) points.push(new THREE.Vector2(Math.cos(((i / 6) * Math.PI) / 2) * top, Math.sin(((i / 6) * Math.PI) / 2) * top))
  points[0].x = points.at(-1).x = 0
  return new THREE.LatheGeometry(points, 16)
}
const joint = (name, parent, x, y, z) => {
  const o = new THREE.Object3D()
  o.name = name
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
const put = (parent, geometry, material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geometry, materials[material])
  m.name = `${parent.name}_${material}_${parent.children.length}`
  m.position.set(x, y, z)
  parent.add(m)
  return m
}

// The body, facing +z (south in the game), standing on y = 0. Total height is about 1.2.
const HIP = 0.46
const root = new THREE.Object3D()
root.name = 'Bagus'
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.135, 0.1, 0.11), 'trousers')

const torso = joint('Torso', hips, 0, 0.03, 0)
const body = [[0, 0], [0.13, 0], [0.142, 0.05], [0.14, 0.14], [0.15, 0.23], [0.135, 0.3], [0.08, 0.335], [0, 0.345]].map(([x, y]) => new THREE.Vector2(x, y))
put(torso, new THREE.LatheGeometry(new THREE.SplineCurve(body).getPoints(24).map((p) => p.setX(Math.max(0, p.x))), 24).scale(1, 1, 0.78), 'shirt')
put(torso, new THREE.TorusGeometry(0.066, 0.018, 8, 20).rotateX(Math.PI / 2).scale(1, 1, 0.9), 'trim', 0, 0.335, 0)

const head = joint('Head', torso, 0, 0.36, 0)
put(head, limb(0.05, 0.05, 0.05), 'skin', 0, 0.02, 0)
put(head, ball(0.165, 0.175, 0.16), 'skin', 0, 0.175, 0)
put(head, new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.182, 0.186, 0.178).rotateX(-0.42), 'hair', 0, 0.185, -0.008)
put(head, ball(0.018, 0.022, 0.03), 'skin', 0, 0.16, 0.16)
for (const side of [-1, 1]) {
  put(head, ball(0.03, 0.042, 0.025), 'skin', side * 0.163, 0.17, 0)
  put(head, ball(0.026, 0.017, 0.01), 'cheek', side * 0.088, 0.135, 0.132)
}
const eyes = joint('Eyes', head, 0, 0.185, 0.145)
for (const side of [-1, 1]) put(eyes, ball(0.018, 0.026, 0.012), 'eye', side * 0.06, 0, 0)

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.148, 0.275, 0)
  put(arm, limb(0.115, 0.06, 0.055), 'shirt')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.13, 0)
  put(forearm, limb(0.12, 0.041, 0.034), 'skin')
  put(forearm, ball(0.042, 0.05, 0.036), 'skin', 0, -0.15, 0.004)
  const leg = joint(`Leg${name}`, hips, side * 0.07, -0.02, 0)
  put(leg, limb(0.17, 0.076, 0.062), 'trousers')
  const shin = joint(`Shin${name}`, leg, 0, -0.19, 0)
  put(shin, limb(0.13, 0.062, 0.055), 'trousers')
  put(shin, limb(0.17, 0.04, 0.034), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.2, 0)
  put(foot, ball(0.052, 0.034, 0.085), 'skin', 0, -0.012, 0.03)
  put(foot, ball(0.058, 0.02, 0.095), 'sandal', 0, -0.03, 0.03)
  limbs[name] = { arm, forearm, leg, shin, foot }
}

// Animation: every joint follows a formula, sampled so that the last pose equals the first.
const SAMPLES = 24
const turn = (node, seconds, pose) => {
  const times = []
  const values = []
  for (let i = 0; i <= SAMPLES; i++) {
    times.push((i / SAMPLES) * seconds)
    values.push(...new THREE.Quaternion().setFromEuler(new THREE.Euler(...pose((i / SAMPLES) * Math.PI * 2))).toArray())
  }
  return new THREE.QuaternionKeyframeTrack(`${node.name}.quaternion`, times, values)
}
const move = (node, seconds, y) => {
  const times = Array.from({ length: SAMPLES + 1 }, (_, i) => (i / SAMPLES) * seconds)
  const values = times.flatMap((t) => [node.position.x, node.position.y + y((t / seconds) * Math.PI * 2), node.position.z])
  return new THREE.VectorKeyframeTrack(`${node.name}.position`, times, values)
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
      turn(leg, seconds, (p) => [-0.62 * Math.sin(p + shift) - 0.08, 0, 0]),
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
    new THREE.VectorKeyframeTrack('Eyes.scale', [0, 2.6, 2.68, 2.76, seconds], [1, 1, 1, 1, 1, 1, 1, 0.1, 1, 1, 1, 1, 1, 1, 1]),
  ]
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    tracks.push(
      turn(arm, seconds, (p) => [0.03 * Math.sin(2 * p), 0, side * (0.13 + 0.02 * Math.sin(2 * p))]),
      turn(forearm, seconds, () => [-0.18, 0, 0]),
      ...[leg, shin, foot].map((n) => turn(n, seconds, () => [0, 0, 0])),
    )
  }
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

const glb = await new GLTFExporter().parseAsync(root, { binary: true, animations: [idle(4), walk(0.8)] })
writeFileSync(new URL('../public/models/bagus.glb', import.meta.url), Buffer.from(glb))
console.log(`public/models/bagus.glb: ${Math.round(glb.byteLength / 1024)} KB`)
