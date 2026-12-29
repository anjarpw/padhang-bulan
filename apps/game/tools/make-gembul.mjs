// Builds public/models/gembul.glb, a chubby man in a batik shirt. Run it again after a change: npm run make:gembul
import * as THREE from 'three'
import { hand } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, turn } from './figure.mjs'
import { png, writeGlb } from './glb.mjs'
import { paintedHead } from './painted-head.mjs'

const COLORS = { skin: 0xdc9f74, batik: 0xffffff, trim: 0x4a2818, trousers: 0x34384a, belt: 0x2a1c14, sandal: 0x5a3a26, button: 0xf0dcae, gold: 0xe0b040, dial: 0xfff6e0 }
const materials = materialsOf(COLORS)
const put = putter(materials)

/** Kawung batik: four petals round a dot, in cream on brown. */
const kawung = () => {
  const [brown, cream, dark] = [[0.47, 0.25, 0.14], [0.93, 0.8, 0.58], [0.3, 0.15, 0.09]]
  return png(256, (u, v) => {
    const near = (x, y, turned) => {
      const [dx, dy] = [((u - x + 1.5) % 1) - 0.5, ((v - y + 1.5) % 1) - 0.5]
      const [a, b] = turned ? [(dx + dy) * 0.7071, (dy - dx) * 0.7071] : [(dx - dy) * 0.7071, (dx + dy) * 0.7071]
      return Math.hypot(a / 0.29, b / 0.15)
    }
    const petal = Math.min(near(0.25, 0.25, true), near(0.75, 0.75, true), near(0.25, 0.75, false), near(0.75, 0.25, false))
    const dot = Math.min(...[[0, 0], [0.5, 0.5]].map(([x, y]) => Math.hypot(((u - x + 1.5) % 1) - 0.5, ((v - y + 1.5) % 1) - 0.5)))
    if (petal < 0.28) return dark
    if (petal < 1) return cream
    return dot < 0.045 ? cream : brown
  })
}

// The body, facing +z (south in the game), standing on y = 0. Short in the leg, and widest at the belly.
const HIP = 0.4
const root = new THREE.Object3D()
root.name = 'Gembul'
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.172, 0.1, 0.15), 'trousers', 0, -0.03, 0.004)

const torso = joint('Torso', hips, 0, 0.02, 0)
// the shirt: [height, half width, reach to the front, reach to the back]
const SHIRT = [[-0.125, 0.196, 0.178, 0.158], [-0.09, 0.204, 0.2, 0.162], [-0.03, 0.214, 0.232, 0.164], [0.04, 0.218, 0.243, 0.164], [0.11, 0.21, 0.226, 0.162], [0.18, 0.194, 0.186, 0.156], [0.24, 0.178, 0.15, 0.15], [0.29, 0.152, 0.122, 0.138], [0.328, 0.116, 0.094, 0.122], [0.352, 0.084, 0.072, 0.106]]
const lines = [1, 2, 3].map((k) => new THREE.SplineCurve(SHIRT.map((row) => new THREE.Vector2(row[k], row[0]))))
/** The shirt's surface at t (0 the hem, 1 the collar) and an angle from the front. */
const shirt = (t, angle, off = 0) => {
  const [wide, front, back] = lines.map((l) => l.getPoint(t))
  const [s, c] = [Math.sin(angle), Math.cos(angle)]
  const bend = (n) => Math.sign(n) * Math.abs(n) ** 0.9
  return new THREE.Vector3(bend(s) * (wide.x + off), wide.y, bend(c) * ((c > 0 ? front.x : back.x) + off))
}
const grid = (columns, rows, at, repeat = [1, 1]) => {
  const g = new THREE.PlaneGeometry(1, 1, columns, rows)
  const [p, uv] = [g.attributes.position, g.attributes.uv]
  for (let i = 0; i < p.count; i++) {
    const [u, v] = [uv.getX(i), uv.getY(i)]
    p.setXYZ(i, ...at(u, v).toArray())
    uv.setXY(i, u * repeat[0], v * repeat[1])
  }
  g.computeVertexNormals()
  return g
}
/** Smooth over the seam at the back, where the first and the last column meet. */
const closed = (g, columns, rows) => {
  const n = g.attributes.normal
  for (let r = 0; r <= rows; r++) {
    const [a, b] = [r * (columns + 1), r * (columns + 1) + columns]
    const sum = new THREE.Vector3().fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize()
    for (const i of [a, b]) n.setXYZ(i, sum.x, sum.y, sum.z)
  }
  return g
}
const cloth = closed(grid(40, 24, (u, v) => shirt(v, (u - 0.5) * Math.PI * 2), [12, 1]), 40, 24)
const along = [0] // how far each row is from the hem, over the belly
for (let r = 1; r <= 24; r++) along.push(along[r - 1] + shirt(r / 24, 0.6).distanceTo(shirt((r - 1) / 24, 0.6)))
for (let i = 0; i < cloth.attributes.uv.count; i++) cloth.attributes.uv.setY(i, along[Math.round(cloth.attributes.uv.getY(i) * 24)] / 0.108)
put(torso, cloth, 'batik')
put(torso, new THREE.SphereGeometry(1, 28, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.195, 0.02, 0.166), 'trim', 0, -0.122, 0.008) // under the hem
const tube = (points, radius, seen = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), seen, radius, 6)
const heightAt = (y) => { let [a, b] = [0, 1]; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (lines[0].getPoint(m).y < y) a = m; else b = m } return a }
const onFront = (x, y, off = 0.002) => {
  const t = heightAt(y)
  let [a, b] = [0, Math.PI / 2]
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (shirt(t, m).x < Math.abs(x)) a = m; else b = m }
  const p = shirt(t, a, off)
  return p.setX(Math.sign(x) * p.x)
}
put(torso, tube(Array.from({ length: 41 }, (_, i) => shirt(0, (i / 40) * Math.PI * 2, 0.001)), 0.006, 60), 'trim')
// open at the neck, with a collar, then buttoned down over the belly
const V = [[0.07, 0.335], [0.052, 0.305], [0.028, 0.272], [0.001, 0.245]]
const collar = new THREE.SplineCurve(V.map((p) => new THREE.Vector2(...p)))
put(torso, grid(8, 10, (u, v) => { const e = collar.getPoint(1 - v); return onFront(e.x * (u * 2 - 1), e.y, 0.003) }), 'skin')
for (const s of [-1, 1]) {
  put(torso, grid(6, 10, (u, v) => {
    const e = collar.getPoint((1 - v) * 0.8)
    const wide = 0.04 * Math.min(1, (1 - v) * 3 + 0.5) * Math.min(1, v * 6)
    return onFront(s * (e.x + (s > 0 ? u : 1 - u) * wide), e.y, 0.009)
  }), 'trim')
  put(torso, tube(V.map(([x, y]) => onFront(s * x, y, 0.008)), 0.0045), 'trim')
}
put(torso, tube([0.245, 0.18, 0.11, 0.04, -0.03, -0.09, -0.122].map((y) => onFront(0.0001, y, 0.001)), 0.0045), 'trim')
for (const y of [0.205, 0.13, 0.05, -0.03]) put(torso, ball(0.009, 0.009, 0.005), 'button', 0.012, y, onFront(0.012, y).z + 0.004)
// a chest pocket with a pen
put(torso, tube([[0.062, 0.212], [0.062, 0.158], [0.092, 0.15], [0.122, 0.158], [0.122, 0.212], [0.062, 0.212]].map(([x, y]) => onFront(x, y, 0.002)), 0.003, 40), 'trim')
put(torso, new THREE.CapsuleGeometry(0.004, 0.026, 3, 8), 'gold', 0.108, 0.216, onFront(0.108, 0.216).z + 0.005)

const head = joint('Head', torso, 0, 0.335, 0)
const { face, pictures } = paintedHead(head, 'gembul', { scale: 1.42, chin: 0.018, back: 0.006, neck: 0.7, long: 1.3, lean: 0.035 })
put(torso, ball(0.086, 0.05, 0.088), 'skin', 0, 0.332, -0.016) // the neck, where it goes into the collar

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.166, 0.262, -0.005)
  const sleeve = limb(0.105, 0.06, 0.063)
  const uv = sleeve.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, sleeve.attributes.position.getY(i) / 0.105)
  put(arm, sleeve, 'batik')
  put(arm, new THREE.TorusGeometry(0.062, 0.0055, 6, 24).rotateX(Math.PI / 2), 'trim', 0, -0.118, 0)
  put(arm, limb(0.14, 0.05, 0.044), 'skin')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.15, 0)
  put(forearm, limb(0.115, 0.045, 0.03), 'skin')
  put(forearm, hand(1.22), 'skin', 0, -0.122, 0)
  if (side > 0) { // a wristwatch
    put(forearm, new THREE.TorusGeometry(0.031, 0.006, 6, 20).rotateX(Math.PI / 2), 'belt', 0, -0.108, 0)
    put(forearm, new THREE.CylinderGeometry(0.014, 0.014, 0.008, 16).rotateZ(Math.PI / 2), 'gold', 0.036, -0.108, 0)
    put(forearm, new THREE.CylinderGeometry(0.011, 0.011, 0.002, 16).rotateZ(Math.PI / 2), 'dial', 0.041, -0.108, 0)
  }
  const leg = joint(`Leg${name}`, hips, side * 0.082, -0.04, 0)
  put(leg, limb(0.15, 0.088, 0.072), 'trousers')
  const shin = joint(`Shin${name}`, leg, 0, -0.16, 0)
  put(shin, limb(0.115, 0.072, 0.056), 'trousers')
  put(shin, new THREE.TorusGeometry(0.054, 0.008, 6, 24).rotateX(Math.PI / 2), 'trousers', 0, -0.132, 0)
  const foot = joint(`Foot${name}`, shin, 0, -0.155, 0)
  put(foot, limb(0.02, 0.034, 0.034), 'skin', 0, 0.012, 0)
  put(foot, ball(0.043, 0.027, 0.076), 'skin', 0, -0.014, 0.03)
  put(foot, ball(0.05, 0.014, 0.087), 'sandal', 0, -0.031, 0.03)
  put(foot, new THREE.TorusGeometry(0.042, 0.008, 6, 20, Math.PI).scale(1, 0.75, 1.6), 'sandal', 0, -0.018, 0.045)
  limbs[name] = { arm, forearm, leg, shin, foot }
}

/** He waddles: the weight goes from one leg to the other, and the belly follows. Negative x swings a hanging limb forward. */
function walk(seconds) {
  const tracks = [
    move(hips, seconds, (p) => 0.012 * Math.cos(2 * p) - 0.008),
    turn(hips, seconds, (p) => [0, -0.12 * Math.sin(p), 0.055 * Math.cos(p)]),
    turn(torso, seconds, (p) => [-0.03, 0.2 * Math.sin(p), -0.02 * Math.cos(p + 0.5)]),
    turn(head, seconds, (p) => [0.03, -0.09 * Math.sin(p), -0.03 * Math.cos(p)]),
  ]
  for (const [name, shift] of [['L', 0], ['R', Math.PI]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    const side = name === 'L' ? 1 : -1
    tracks.push(
      turn(leg, seconds, (p) => [-0.4 * Math.sin(p + shift) - 0.04, 0, side * 0.03]),
      turn(shin, seconds, (p) => [0.08 + 0.55 * Math.max(0, Math.cos(p + shift)) ** 1.4, 0, 0]),
      turn(foot, seconds, (p) => [-0.12 * Math.sin(p + shift), 0, 0]),
      turn(arm, seconds, (p) => [0.42 * Math.sin(p + shift), 0, side * 0.36]),
      turn(forearm, seconds, (p) => [-0.35 + 0.15 * Math.sin(p + shift), 0, side * -0.12]),
    )
  }
  return new THREE.AnimationClip('Walk', seconds, tracks)
}

/** A blink at a moment: the lids close and open again. */
const blink = (at, seconds) => new THREE.NumberKeyframeTrack(`${face.name}.morphTargetInfluences[Blink]`, [0, at, at + 0.08, at + 0.16, seconds], [0, 0, 1, 0, 0])

/** Standing at ease, breathing with the belly, looking around and blinking. */
function idle(seconds) {
  const still = [0, 0, 0]
  const tracks = [
    move(hips, seconds, () => 0),
    turn(hips, seconds, (p) => [0, 0, 0.012 * Math.sin(p)]),
    turn(torso, seconds, (p) => [-0.02 + 0.018 * Math.sin(2 * p), 0, -0.01 * Math.sin(p)]),
    turn(head, seconds, (p) => [0.03 + 0.025 * Math.sin(2 * p + 1), 0.16 * Math.sin(p), 0.035 * Math.sin(p + 0.8)]),
    blink(2.1, seconds),
  ]
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const { arm, forearm, leg, shin, foot } = limbs[name]
    tracks.push(
      turn(arm, seconds, (p) => [-0.05 + 0.02 * Math.sin(2 * p), 0, side * (0.36 + 0.015 * Math.sin(2 * p))]),
      turn(forearm, seconds, () => [-0.28, 0, side * -0.16]),
      ...[leg, shin, foot].map((n) => turn(n, seconds, () => still)),
    )
  }
  return new THREE.AnimationClip('Idle', seconds, tracks)
}

const size = await writeGlb(new URL('../public/models/gembul.glb', import.meta.url), root, { animations: [idle(4.8), walk(0.9)], textures: { ...pictures, batik: kawung() } })
console.log(`public/models/gembul.glb: ${Math.round(size / 1024)} KB`)
