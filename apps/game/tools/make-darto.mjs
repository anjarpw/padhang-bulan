// Builds public/models/darto.glb. Run it again after a change: npm run make:darto
// Pak Darto is an old fisherman, built like Bagus. His head is tools/heads/darto.glb. He wears the light blue polo
// shirt of the Kopdes, with a red and white flag, and trousers rolled up to the knees.
import * as THREE from 'three'
import { hand } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, turn } from './figure.mjs'
import { writeGlb } from './glb.mjs'
import { paintedHead, throat, tuckNeck } from './painted-head.mjs'

const COLORS = {
  skin: 0xecb288, neck: 0xecb288, lid: 0xecb288, lash: 0x2a1a14, polo: 0x7aa5e2, seam: 0x5f8acb, inside: 0x22488f, button: 0xf2f4f8, red: 0xd0202c, white: 0xf7f5f0, trousers: 0x4a3f36, sandal: 0x5a3c28,
}
const materials = materialsOf(COLORS)
for (const name of ['polo', 'red', 'white']) materials[name].side = THREE.DoubleSide
const put = putter(materials)

/** A surface from a grid of points. `cloth(u, v)` gives the place on the pattern. */
const grid = (columns, rows, at, cloth = (u, v) => [u, v], round = false) => {
  const g = new THREE.PlaneGeometry(1, 1, columns, rows)
  const { position, uv } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const [u, v] = [uv.getX(i), uv.getY(i)]
    position.setXYZ(i, ...at(u, v))
    uv.setXY(i, ...cloth(u, v))
  }
  g.computeVertexNormals()
  if (round) for (let r = 0; r <= rows; r++) { // smooth over the seam, where the first and the last column meet
    const ends = [r * (columns + 1), r * (columns + 1) + columns]
    const sum = ends.reduce((s, i) => s.add(new THREE.Vector3().fromBufferAttribute(g.attributes.normal, i)), new THREE.Vector3()).normalize()
    for (const i of ends) g.attributes.normal.setXYZ(i, ...sum)
  }
  return g
}
const tube = (points, radius, seen = 30) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), seen, radius, 6)
const ring = (radius, thick) => new THREE.TorusGeometry(radius, thick, 6, 24).rotateX(Math.PI / 2)
const sweep = (n, at) => Array.from({ length: n + 1 }, (_, i) => at(i / n))

// The body, facing +z (south in the game), standing on y = 0. Half of his height is the head.
const HIP = 0.333
const root = new THREE.Object3D()
root.name = 'Darto'
root.scale.setScalar(0.94) // as tall as Bagus
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.136, 0.085, 0.122), 'trousers', 0, -0.02, 0.004)

const torso = joint('Torso', hips, 0, 0.017, 0)
// [height, half width, reach to the front, reach to the back]. He has a bit of a belly
const BODY = [[-0.085, 0.158, 0.158, 0.13], [-0.04, 0.158, 0.168, 0.13], [0.02, 0.156, 0.174, 0.126], [0.08, 0.15, 0.164, 0.122], [0.15, 0.142, 0.14, 0.115], [0.21, 0.13, 0.115, 0.104], [0.252, 0.108, 0.094, 0.092], [0.28, 0.084, 0.08, 0.084]]
const lines = [1, 2, 3].map((k) => new THREE.SplineCurve(BODY.map((row) => new THREE.Vector2(row[k], row[0]))))
/** The body's surface at t (0 the hem, 1 the neck) and an angle from the front, `off` outside it. */
const body = (t, angle, off = 0) => {
  const [wide, front, back] = lines.map((l) => l.getPoint(t))
  const bend = (n) => Math.sign(n) * Math.abs(n) ** 0.92
  const c = Math.cos(angle)
  return new THREE.Vector3(bend(Math.sin(angle)) * (wide.x + off), wide.y, bend(c) * ((c > 0 ? front.x : back.x) + off))
}
const tOf = (y) => { let [a, b] = [0, 1]; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (lines[0].getPoint(m).y < y) a = m; else b = m } return a }
put(torso, grid(40, 20, (u, v) => body(v, (u - 0.5) * Math.PI * 2), undefined, true), 'polo')
put(torso, tube(sweep(48, (u) => body(0, u * Math.PI * 2, 0.001)), 0.006, 60), 'seam')
/** A patch of cloth on the shirt, between two angles and two heights. */
const patch = (a1, a2, low, high, material, off = 0.003) => put(torso, grid(10, 4, (u, v) => body(tOf(low + (high - low) * v), a1 + (a2 - a1) * u, off)), material)
/** An edge sewn along places on the shirt, each [angle, height]. */
const sewn = (places, thick, off = 0.002) => put(torso, tube(places.map(([a, y]) => body(tOf(y), a, off)), thick, 30), 'seam')
// the placket, with three buttons
patch(-0.1, 0.1, 0.13, 0.262, 'polo', 0.004)
sewn([[-0.1, 0.262], [-0.1, 0.2], [-0.1, 0.13], [0, 0.127], [0.1, 0.13], [0.1, 0.2], [0.1, 0.262]], 0.0024, 0.004)
for (const y of [0.225, 0.187, 0.15]) put(torso, ball(0.0068, 0.0068, 0.004), 'button', 0, y, body(tOf(y), 0).z + 0.007)
// the collar: a band round the neck, and the cloth folded down over it to a point on each side of the opening
const band = [[0.083, 0.255], [0.09, 0.262], [0.09, 0.298], [0.085, 0.303], [0.081, 0.296], [0.081, 0.255]].map((p) => new THREE.Vector2(...p))
put(torso, new THREE.LatheGeometry(band, 36, 0.2, Math.PI * 2 - 0.4), 'inside')
const fold = (u, v) => {
  const a = 0.13 + u * (Math.PI * 2 - 0.26)
  const near = Math.min(a, Math.PI * 2 - a) // from the front
  const low = 0.236 - 0.032 * Math.max(0, 1 - near / 0.75) ** 1.3
  const y = 0.305 + (low - 0.305) * v
  const off = 0.007 + 0.006 * v
  const on = y < 0.27 ? body(tOf(y), a, off) : null
  const r = 0.09 + off * 0.5
  const up = new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
  return on ? up.lerp(on, THREE.MathUtils.smoothstep(v, 0.35, 0.85)) : up
}
put(torso, grid(56, 8, fold), 'polo')
put(torso, tube(sweep(56, (u) => fold(u, 1)), 0.003, 90), 'seam')
for (const u of [0, 1]) put(torso, tube(sweep(8, (v) => fold(u, v)), 0.003, 16), 'seam')
// the flag on his chest, over his heart
patch(0.34, 0.72, 0.155, 0.179, 'red')
patch(0.34, 0.72, 0.131, 0.155, 'white')
// and a larger one on his back
patch(Math.PI - 0.5, Math.PI + 0.5, 0.155, 0.195, 'red')
patch(Math.PI - 0.5, Math.PI + 0.5, 0.115, 0.155, 'white')

// The village is seen from high above, so he holds his head up by this joint to show his face. The chat view sets it straight.
const LOOK_UP = 24 // degrees
const look = joint('Look', torso, 0, 0.31, 0)
look.rotation.x = (-LOOK_UP * Math.PI) / 180
const head = joint('Head', look, 0, 0, 0)
const { face, pictures } = paintedHead(head, 'darto', { scale: 1, chin: 0.036 })
tuckNeck(head.getObjectByName('Head_Neck'), { radius: 0.074, from: 0.09 })
put(torso, throat(0.085), 'neck', 0, 0.277, 0).name = 'Torso_seam_throat'

// A talk shows one of two mouths
const mouth = (name, part) => {
  const o = joint(name, head, 0, 0.0735, 0)
  const mesh = head.getObjectByName(`Head_Eyes${part}`)
  mesh.position.set(0, -0.0735, 0)
  o.add(mesh)
  return o
}
const HIDDEN = 0.01
mouth('Smile', 'Mouth')
mouth('Talk', 'Talk').scale.set(HIDDEN, HIDDEN, 1)

// His lids, which are out of sight until he blinks: skin over each eye, with a line of lashes along its lower edge
const lids = joint('Lids', head, 0, 0.256, 0.1)
root.updateMatrixWorld(true)
const ray = new THREE.Raycaster()
const skinAt = (x, y) => { // the front of his face, seen from the head's joint
  const toHead = (v) => head.localToWorld(v)
  const from = toHead(new THREE.Vector3(x, y, 1))
  ray.set(from, toHead(new THREE.Vector3(x, y, 0)).sub(from).normalize())
  return head.worldToLocal(ray.intersectObject(face, false)[0].point).z
}
for (const side of [-1, 1]) {
  const eye = { x: side * 0.0865, y: 0.256, wide: 0.061, up: 0.029, down: 0.03 }
  const depth = (x) => Math.max(...[-0.015, 0, 0.015].map((dy) => skinAt(x, eye.y + dy))) // smooth from top to bottom
  const spot = (u, v, off) => {
    const t = u * 2 - 1
    const open = Math.sqrt(Math.max(0, 1 - t * t))
    const x = eye.x + t * eye.wide
    const [low, high] = [eye.y - eye.down * open, eye.y + eye.up * open]
    return [x, low + (high - low) * v - lids.position.y, depth(x) + off + 0.006 * open * Math.sin(v * Math.PI) - lids.position.z]
  }
  put(lids, grid(16, 8, (u, v) => spot(u, v, 0.002)), 'lid').name = `Lids_Eyes_lid${side}`
  put(lids, tube(sweep(16, (t) => new THREE.Vector3(...spot(0.05 + t * 0.9, 0.22, 0.003))), 0.0036, 24), 'lash').name = `Lids_Eyes_lash${side}`
}
lids.scale.setScalar(HIDDEN)

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.13, 0.22, 0)
  put(arm, limb(0.118, 0.053, 0.046), 'polo')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.118, 0)
  put(forearm, limb(0.07, 0.046, 0.041), 'polo')
  put(forearm, new THREE.CylinderGeometry(0.0385, 0.036, 0.032, 20, 1), 'polo', 0, -0.098, 0) // the cuff
  put(forearm, ring(0.039, 0.003), 'seam', 0, -0.083, 0)
  put(forearm, limb(0.108, 0.03, 0.028), 'skin')
  if (side < 0) { // a flag round the outside of his right sleeve
    const strip = (low, high, material) => put(arm, grid(10, 2, (u, v) => {
      const a = -Math.PI / 2 + (u - 0.5) * 1.9
      const y = low + (high - low) * v
      const r = 0.053 + (0.046 - 0.053) * (-y / 0.118) + 0.0025
      return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
    }), material)
    strip(-0.07, -0.05, 'red')
    strip(-0.09, -0.07, 'white')
  }
  put(forearm, hand(1.35), 'skin', 0, -0.106, 0)
  const leg = joint(`Leg${name}`, hips, side * 0.07, -0.012, 0)
  put(leg, limb(0.14, 0.076, 0.064), 'trousers')
  const shin = joint(`Shin${name}`, leg, 0, -0.14, 0)
  put(shin, limb(0.02, 0.063, 0.06), 'trousers') // rolled up to the knees
  put(shin, ring(0.053, 0.012), 'trousers', 0, -0.045, 0)
  put(shin, limb(0.13, 0.042, 0.03), 'skin')
  const foot = joint(`Foot${name}`, shin, 0, -0.136, 0)
  put(foot, ball(0.042, 0.026, 0.07), 'skin', 0, -0.013, 0.026)
  put(foot, ball(0.048, 0.014, 0.081), 'sandal', 0, -0.031, 0.026)
  for (const s of [-1, 1]) put(foot, tube([[0, 0.013, 0.07], [s * 0.022, 0.016, 0.045], [s * 0.042, -0.022, 0.012]].map((p) => new THREE.Vector3(...p)), 0.006, 12), 'sandal')
  limbs[name] = { arm, forearm, leg, shin, foot }
}

const STOOP = 0.05
/** Two slow steps. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.011 * Math.cos(2 * p) - 0.008),
    turn(hips, seconds, (p) => [0, -0.1 * Math.sin(p), 0.045 * Math.cos(p)]),
    turn(torso, seconds, (p) => [STOOP + 0.03, 0.14 * Math.sin(p), -0.04 * Math.cos(p)]),
    turn(head, seconds, (p) => [-0.06, -0.05 * Math.sin(p), 0]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    const side = name === 'L' ? 1 : -1
    tracks.push(
      turn(arm, seconds, (p) => [0.45 * Math.sin(p + shift), 0, side * 0.36]),
      turn(forearm, seconds, (p) => [-0.4 + 0.2 * Math.sin(p + shift), 0, side * -0.1]),
      turn(leg, seconds, (p) => [-0.45 * Math.sin(p + shift) - 0.06, 0, 0]),
      turn(shin, seconds, (p) => [0.1 + 0.75 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]),
      turn(foot, seconds, (p) => [-0.2 * Math.sin(p + shift) + 0.06, 0, 0]),
    )
  }
  return new THREE.AnimationClip('Walk', seconds, tracks)
}

/** The lids come out for a moment. */
const blink = (at, seconds) => {
  const times = [0, at, at + 0.02, at + 0.13, at + 0.15, seconds]
  return new THREE.VectorKeyframeTrack('Lids.scale', times, [HIDDEN, HIDDEN, 1, 1, HIDDEN, HIDDEN].flatMap((n) => [n, n, n]))
}

/** Standing at ease, breathing, looking around and blinking. */
function idle(seconds) {
  const still = [0, 0, 0]
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, () => still),
    turn(torso, seconds, (p) => [STOOP + 0.012 * Math.sin(2 * p), 0, 0]),
    turn(head, seconds, (p) => [-0.04 + 0.02 * Math.sin(2 * p + 1), 0.16 * Math.sin(p), 0]),
    blink(3.1, seconds),
  ]
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    tracks.push(
      turn(arm, seconds, (p) => [0.03 * Math.sin(2 * p), 0, side * (0.36 + 0.015 * Math.sin(2 * p))]),
      turn(forearm, seconds, () => [-0.25, 0, side * -0.14]),
      ...[leg, shin, foot].map((n) => turn(n, seconds, () => still)),
    )
  }
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

const size = await writeGlb(new URL('../public/models/darto.glb', import.meta.url), root, { animations: [idle(5.2), walk(1)], textures: pictures })
console.log(`public/models/darto.glb: ${Math.round(size / 1024)} KB`)
