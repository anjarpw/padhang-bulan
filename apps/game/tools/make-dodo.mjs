// Builds public/models/dodo.glb. Run it again after a change: npm run make:dodo
// Dodo is made after Bagus: the same body, face and animations, with his hair uncovered (tools/heads/dodo.glb) and in a
// T-shirt, shorts and sandals.
import * as THREE from 'three'
import { hand } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, turn } from './figure.mjs'
import { writeGlb } from './glb.mjs'
import { paintedHead, throat, tuckNeck } from './painted-head.mjs'

const COLORS = {
  skin: 0xecb790, shirt: 0xe9ae3c, trim: 0xf6f0e2, band: 0xb8452f, seam: 0xc98f28, shorts: 0x3c5573, hem: 0x2f445e, sandal: 0x5a3c28,
}
const materials = materialsOf(COLORS)
materials.shirt.side = THREE.DoubleSide
const put = putter(materials)

/** A surface from a grid of points. `cloth(u, v, p)` gives the place on the pattern. */
const grid = (columns, rows, at, cloth = (u, v) => [u, v], round = false) => {
  const g = new THREE.PlaneGeometry(1, 1, columns, rows)
  const { position, uv } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const [u, v] = [uv.getX(i), uv.getY(i)]
    const p = at(u, v)
    position.setXYZ(i, p.x, p.y, p.z)
    uv.setXY(i, ...cloth(u, v, p))
  }
  g.computeVertexNormals()
  if (round) for (let r = 0; r <= rows; r++) { // smooth over the seam, where the first and the last column meet
    const ends = [r * (columns + 1), r * (columns + 1) + columns]
    const sum = ends.reduce((s, i) => s.add(new THREE.Vector3().fromBufferAttribute(g.attributes.normal, i)), new THREE.Vector3()).normalize()
    for (const i of ends) g.attributes.normal.setXYZ(i, sum.x, sum.y, sum.z)
  }
  return g
}
const tube = (points, radius, seen = 30) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), seen, radius, 6)
const ring = (radius, thick) => new THREE.TorusGeometry(radius, thick, 6, 24).rotateX(Math.PI / 2)
const sweep = (n, at) => Array.from({ length: n + 1 }, (_, i) => at(i / n))
// The body, facing +z (south in the game), standing on y = 0. Half of his height is the head.
const HIP = 0.333
const root = new THREE.Object3D()
root.name = 'Dodo'
root.scale.setScalar(0.94) // as large as Bagus
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.13, 0.08, 0.115), 'shorts', 0, -0.02, 0.004)
const torso = joint('Torso', hips, 0, 0.017, 0)
// [height, half width, reach to the front, reach to the back]
const BODY = [[-0.105, 0.15, 0.138, 0.124], [-0.05, 0.149, 0.142, 0.122], [0.01, 0.147, 0.148, 0.12], [0.08, 0.142, 0.142, 0.117], [0.15, 0.135, 0.126, 0.11], [0.21, 0.124, 0.107, 0.1], [0.252, 0.104, 0.09, 0.09], [0.28, 0.082, 0.078, 0.082]]
const lines = [1, 2, 3].map((k) => new THREE.SplineCurve(BODY.map((row) => new THREE.Vector2(row[k], row[0]))))
/** The body's surface at t (0 the hem, 1 the neck) and an angle from the front, `off` outside it. */
const body = (t, angle, off = 0) => {
  const [wide, front, back] = lines.map((l) => l.getPoint(t))
  const bend = (n) => Math.sign(n) * Math.abs(n) ** 0.92
  const c = Math.cos(angle)
  return new THREE.Vector3(bend(Math.sin(angle)) * (wide.x + off), wide.y, bend(c) * ((c > 0 ? front.x : back.x) + off))
}
const tOf = (y) => { let [a, b] = [0, 1]; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (lines[0].getPoint(m).y < y) a = m; else b = m } return a }
// a T-shirt with a white neckline, and a red band across it
put(torso, grid(40, 20, (u, v) => body(v, (u - 0.5) * Math.PI * 2), undefined, true), 'shirt')
put(torso, tube(sweep(48, (u) => body(0, u * Math.PI * 2, 0.001)), 0.0055, 60), 'seam')
const stripe = (low, high, material, off) => put(torso, grid(40, 3, (u, v) => body(tOf(low + v * (high - low)), (u - 0.5) * Math.PI * 2, off), undefined, true), material)
stripe(0.085, 0.135, 'trim', 0.0022)
stripe(0.095, 0.125, 'band', 0.0036)
put(torso, new THREE.TorusGeometry(0.083, 0.0095, 8, 36).rotateX(Math.PI / 2).scale(1, 1.25, 0.99), 'trim', 0, 0.279, 0)

// The village is seen from high above, so he holds his head up to show his face. The chat view sets this joint straight.
const LOOK_UP = 24 // degrees
const look = joint('Look', torso, 0, 0.31, 0)
look.rotation.x = (-LOOK_UP * Math.PI) / 180
const head = joint('Head', look, 0, 0, 0)
const { pictures } = paintedHead(head, 'dodo', { scale: 1, chin: 0.036 })
tuckNeck(head.getObjectByName('Head_Neck'), { radius: 0.072, from: 0.09 })
put(torso, throat(0.082), 'skin', 0, 0.285, 0).name = 'Torso_seam_throat'
// what moves in his face: the lids are out of sight until he blinks, and a talk shows one of two mouths
const part = (name) => head.getObjectByName(`Head_Eyes${name}`)
const inside = (name, mesh, y, z) => {
  const o = joint(name, head, 0, y, z)
  mesh.position.set(0, -y, -z)
  o.add(mesh)
  return o
}
const HIDDEN = 0.01
inside('Eyes', part('Lid'), 0.19, 0.1).scale.setScalar(HIDDEN)
inside('Smile', part('Mouth'), 0.016, 0)
inside('Talk', part('Talk'), 0.016, 0).scale.set(HIDDEN, HIDDEN, 1)

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.122, 0.222, 0)
  put(arm, limb(0.082, 0.051, 0.05), 'shirt')
  put(arm, ring(0.048, 0.0055), 'trim', 0, -0.096, 0)
  put(arm, limb(0.118, 0.036, 0.031), 'skin')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.118, 0)
  put(forearm, limb(0.108, 0.03, 0.026), 'skin')
  put(forearm, hand(1.3), 'skin', 0, -0.108, 0)
  const leg = joint(`Leg${name}`, hips, side * 0.066, -0.012, 0)
  put(leg, limb(0.14, 0.073, 0.063), 'shorts')
  const shin = joint(`Shin${name}`, leg, 0, -0.14, 0)
  put(shin, limb(0.012, 0.062, 0.058), 'shorts') // to just below the knees
  put(shin, ring(0.053, 0.0075), 'hem', 0, -0.036, 0)
  put(shin, limb(0.13, 0.04, 0.028), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.136, 0)
  put(foot, ball(0.04, 0.026, 0.069), 'skin', 0, -0.013, 0.026)
  put(foot, ball(0.046, 0.014, 0.08), 'sandal', 0, -0.031, 0.026)
  for (const s of [-1, 1]) put(foot, tube([[0, 0.013, 0.07], [s * 0.022, 0.016, 0.045], [s * 0.04, -0.022, 0.012]].map((p) => new THREE.Vector3(...p)), 0.0056, 12), 'sandal')
  limbs[name] = { arm, forearm, leg, shin, foot }
}

/** Two steps. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.012 * Math.cos(2 * p) - 0.008), // highest when the legs pass each other
    turn(hips, seconds, (p) => [0, -0.12 * Math.sin(p), 0.035 * Math.cos(p)]),
    turn(torso, seconds, (p) => [0.05, 0.2 * Math.sin(p), -0.03 * Math.cos(p)]),
    turn(head, seconds, (p) => [-0.04, -0.09 * Math.sin(p), 0]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    const side = name === 'L' ? 1 : -1
    tracks.push(
      turn(leg, seconds, (p) => [-0.5 * Math.sin(p + shift) - 0.06, 0, 0]),
      turn(shin, seconds, (p) => [0.1 + 0.8 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]), // bends while swinging forward
      turn(foot, seconds, (p) => [-0.2 * Math.sin(p + shift) + 0.06, 0, 0]),
      turn(arm, seconds, (p) => [0.5 * Math.sin(p + shift), 0, side * 0.34]),
      turn(forearm, seconds, (p) => [-0.4 + 0.2 * Math.sin(p + shift), 0, side * -0.1]),
    )
  }
  return new THREE.AnimationClip('Walk', seconds, tracks)
}

/** The lids come out for a moment. */
const blink = (at, seconds) => {
  const times = [0, at, at + 0.02, at + 0.13, at + 0.15, seconds]
  return new THREE.VectorKeyframeTrack('Eyes.scale', times, [HIDDEN, HIDDEN, 1, 1, HIDDEN, HIDDEN].flatMap((s) => [s, s, s]))
}

/** Breathing, a slow look around, and a blink. */
function idle(seconds) {
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, () => [0, 0, 0]),
    turn(torso, seconds, (p) => [0.016 * Math.sin(2 * p), 0, 0]),
    turn(head, seconds, (p) => [0.02 * Math.sin(2 * p + 1), 0.18 * Math.sin(p), 0]),
    blink(2.6, seconds),
  ]
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    tracks.push(
      turn(arm, seconds, (p) => [0.03 * Math.sin(2 * p), 0, side * (0.32 + 0.015 * Math.sin(2 * p))]),
      turn(forearm, seconds, () => [-0.22, 0, side * -0.12]),
      ...[leg, shin, foot].map((n) => turn(n, seconds, () => [0, 0, 0])),
    )
  }
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

const size = await writeGlb(new URL('../public/models/dodo.glb', import.meta.url), root, { animations: [idle(4.6), walk(0.7)], textures: pictures })
console.log(`public/models/dodo.glb: ${Math.round(size / 1024)} KB`)
