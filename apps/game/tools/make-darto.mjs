// Builds public/models/darto.glb. Run it again after a change: npm run make:darto
// Pak Darto is an old fisherman, built like Bagus. His head is tools/heads/darto.glb. He wears a shirt of lurik, a red
// sash and trousers rolled up to the knees, with his straw hat on his back and a fishing rod in his hand.
import * as THREE from 'three'
import { hand } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, turn } from './figure.mjs'
import { png, writeGlb } from './glb.mjs'
import { paintedHead, throat, tuckNeck } from './painted-head.mjs'

const COLORS = {
  skin: 0xecb288, neck: 0xecb288, lid: 0xecb288, lash: 0x2a1a14, lurik: 0xffffff, seam: 0x22303c, button: 0xe6d3a8, sash: 0xa23a2c, trousers: 0x4a3f36, sandal: 0x5a3c28,
  straw: 0xffffff, rim: 0xa67f3e, cord: 0x6b4a2c, bamboo: 0xb99a4e, line: 0xe9e4d8, float: 0xc8402c,
}
const materials = materialsOf(COLORS)
for (const name of ['lurik', 'straw']) materials[name].side = THREE.DoubleSide
const put = putter(materials)

/** Lurik: indigo cloth with pale stripes, a wide one between two thin ones. */
const lurik = () => png(128, (u) => {
  const at = (u * 3) % 1
  if (Math.abs(at - 0.5) < 0.05) return [0.72, 0.74, 0.7]
  if (Math.abs(Math.abs(at - 0.5) - 0.13) < 0.022) return [0.56, 0.62, 0.64]
  return at < 0.16 || at > 0.84 ? [0.17, 0.25, 0.33] : [0.23, 0.33, 0.42]
})
/** Woven straw: rings that are crossed by spokes. */
const straw = () => png(256, (u, v) => {
  const ring = (v * 9) % 1
  const spoke = Math.sin(u * Math.PI * 2 * 30 + (Math.floor(v * 9) % 2) * Math.PI)
  if (ring < 0.1) return [0.6, 0.44, 0.2]
  return spoke > 0 ? [0.87, 0.72, 0.43] : [0.79, 0.62, 0.34]
})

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
put(torso, grid(40, 20, (u, v) => body(v, (u - 0.5) * Math.PI * 2), (u, v) => [u * 8, v], true), 'lurik')
put(torso, tube(sweep(48, (u) => body(0, u * Math.PI * 2, 0.001)), 0.006, 60), 'seam')
for (const a of [-0.05, 0.05]) put(torso, tube([0.262, 0.2, 0.13, 0.06, 0, -0.05, -0.08].map((y) => body(tOf(y), a, 0.001)), 0.0028), 'seam')
for (const y of [0.215, 0.155, 0.095, 0.035]) put(torso, ball(0.009, 0.009, 0.005), 'button', 0, y, body(tOf(y), 0).z + 0.003)
// a low standing collar, open in front
const band = [[0.083, 0.255], [0.093, 0.26], [0.093, 0.296], [0.09, 0.302], [0.084, 0.297], [0.082, 0.255]].map((p) => new THREE.Vector2(...p))
put(torso, new THREE.LatheGeometry(band, 36, 0.2, Math.PI * 2 - 0.4), 'seam')
// the sash, with a knot and two ends at his left
put(torso, grid(40, 4, (u, v) => body(tOf(-0.05 + v * 0.05), (u - 0.5) * Math.PI * 2, 0.004 + 0.007 * Math.sin(v * Math.PI)), undefined, true), 'sash')
const tie = body(tOf(-0.025), 0.62, 0.016)
put(torso, ball(0.021, 0.019, 0.015), 'sash', ...tie)
for (const [dx, long] of [[-0.012, 0.085], [0.016, 0.068]]) {
  put(torso, grid(3, 8, (u, v) => [tie.x + dx * (1 - v) * 1.4 + (u - 0.5) * (0.016 + 0.018 * (1 - v)), tie.y - (1 - v) * long, tie.z + 0.008 + 0.006 * Math.sin(v * 5) - 0.004 * Math.abs(u - 0.5)]), 'sash').material = Object.assign(materials.sash, { side: THREE.DoubleSide })
}
// a pocket on his chest
put(torso, tube([[0.3, 0.17], [0.3, 0.11], [0.34, 0.1], [0.66, 0.1], [0.7, 0.11], [0.7, 0.17], [0.5, 0.17], [0.3, 0.17]].map(([a, y]) => body(tOf(y), a, 0.002)), 0.0026, 60), 'seam')

// his straw hat hangs on his back from a cord, so that his face can be seen from above
const hat = joint('Hat', torso, 0, 0.1, -0.125)
hat.rotation.x = -0.1
put(hat, grid(40, 6, (u, v) => { const [r, a] = [0.185 * (1 - v) + 0.0005, u * Math.PI * 2]; return [Math.sin(a) * r, Math.cos(a) * r, -0.012 - 0.085 * v ** 0.9] }, (u, v) => [u, v], true), 'straw')
put(hat, new THREE.TorusGeometry(0.185, 0.0065, 6, 40), 'rim', 0, 0, -0.012)
put(torso, tube(sweep(40, (t) => { const a = (t - 0.5) * 5; return body(tOf(0.222 - 0.022 * Math.cos(a) + 0.018 * Math.sin(a) ** 2), a, 0.004) }), 0.004, 60), 'cord')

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
  const sleeve = limb(0.112, 0.053, 0.052)
  for (let i = 0; i < sleeve.attributes.uv.count; i++) sleeve.attributes.uv.setX(i, sleeve.attributes.uv.getX(i) * 3)
  put(arm, sleeve, 'lurik')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.118, 0)
  put(arm, ring(0.05, 0.006), 'seam', 0, -0.126, 0)
  put(forearm, limb(0.108, 0.036, 0.029), 'skin')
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

// the fishing rod, in his right hand, with the line wound round its top and a red float
const rod = joint('Rod', limbs.R.forearm, 0, -0.158, 0.01)
put(rod, new THREE.CylinderGeometry(0.005, 0.0125, 1.34, 8).translate(0, 0.29, 0), 'bamboo')
for (const y of [-0.3, -0.02, 0.24, 0.5, 0.74]) put(rod, ring(0.0118 - y * 0.0045, 0.0035), 'rim', 0, y, 0)
put(rod, tube([[0, 0.95, 0], [0.012, 0.8, 0.012], [0.02, 0.55, 0.02], [0.012, 0.3, 0.014]].map((p) => new THREE.Vector3(...p)), 0.0016, 24), 'line')
put(rod, ball(0.012, 0.02, 0.012), 'float', 0.014, 0.3, 0.016)

const STOOP = 0.05
/** The arm with the rod: out to the side, so that the rod stands clear of his head. */
const HOLD = { arm: [-0.25, 0, -0.5], forearm: [-0.75, 0, 0] }
const upright = (lean, out) => {
  const turned = new THREE.Quaternion().setFromEuler(new THREE.Euler(STOOP, 0, 0))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...HOLD.arm)))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...HOLD.forearm)))
  const e = new THREE.Euler().setFromQuaternion(turned.invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, out))))
  return [e.x, e.y, e.z]
}

/** Two slow steps, with the rod upright beside him. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.011 * Math.cos(2 * p) - 0.008),
    turn(hips, seconds, (p) => [0, -0.1 * Math.sin(p), 0.045 * Math.cos(p)]),
    turn(torso, seconds, (p) => [STOOP + 0.03, 0.14 * Math.sin(p), -0.04 * Math.cos(p)]),
    turn(head, seconds, (p) => [-0.06, -0.05 * Math.sin(p), 0]),
    turn(limbs.R.arm, seconds, (p) => [HOLD.arm[0] + 0.05 * Math.sin(2 * p), 0, HOLD.arm[2]]),
    turn(limbs.R.forearm, seconds, () => HOLD.forearm),
    turn(rod, seconds, () => upright(0.12, 0.13)),
    turn(limbs.L.arm, seconds, (p) => [0.45 * Math.sin(p), 0, 0.36]),
    turn(limbs.L.forearm, seconds, (p) => [-0.4 + 0.2 * Math.sin(p), 0, -0.1]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { leg, shin, foot } = limbs[name]
    tracks.push(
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

/** Standing with the rod on the ground, breathing, looking around and blinking. */
function idle(seconds) {
  const still = [0, 0, 0]
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, () => still),
    turn(torso, seconds, (p) => [STOOP + 0.012 * Math.sin(2 * p), 0, 0]),
    turn(head, seconds, (p) => [-0.04 + 0.02 * Math.sin(2 * p + 1), 0.16 * Math.sin(p), 0]),
    blink(3.1, seconds),
    turn(limbs.R.arm, seconds, () => HOLD.arm),
    turn(limbs.R.forearm, seconds, () => HOLD.forearm),
    turn(rod, seconds, () => upright(0.04, 0.12)),
    turn(limbs.L.arm, seconds, (p) => [0.03 * Math.sin(2 * p), 0, 0.36 + 0.015 * Math.sin(2 * p)]),
    turn(limbs.L.forearm, seconds, () => [-0.25, 0, -0.14]),
  ]
  for (const { leg, shin, foot } of [limbs.L, limbs.R]) tracks.push(...[leg, shin, foot].map((n) => turn(n, seconds, () => still)))
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

const size = await writeGlb(new URL('../public/models/darto.glb', import.meta.url), root, { animations: [idle(5.2), walk(1)], textures: { ...pictures, lurik: lurik(), straw: straw() } })
console.log(`public/models/darto.glb: ${Math.round(size / 1024)} KB`)
