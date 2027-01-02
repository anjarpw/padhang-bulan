// Builds public/models/bagus.glb. Run it again after a change: npm run make:bagus
// His head is tools/heads/bagus.glb. He wears a blangkon, and a surjan of striped lurik open over a white shirt.
import * as THREE from 'three'
import { hand } from './anime.mjs'
import { ball, joint, limb, materialsOf, move, putter, turn } from './figure.mjs'
import { png, randomFrom, writeGlb } from './glb.mjs'
import { paintedHead, throat, tuckNeck } from './painted-head.mjs'

const COLORS = {
  skin: 0xecb790, lurik: 0xffffff, lining: 0x2e211c, seam: 0x2a1d18, shirt: 0xf4efe4, edge: 0xd8cfbd, batik: 0xffffff, parang: 0xffffff, piping: 0x17110f, rust: 0xa8381f,
  trousers: 0x2f2623, belt: 0x1b1513, gold: 0xe0b040, horn: 0x3a261c, sandal: 0x6a432a,
}
const materials = materialsOf(COLORS)
for (const name of ['lurik', 'parang', 'batik']) materials[name].side = THREE.DoubleSide
const put = putter(materials)

/** Lurik: dark brown cloth with thin pale stripes, in pairs. */
const lurik = () => png(128, (u) => {
  const at = (u * 4) % 1
  if (Math.abs(at - 0.3) < 0.055 || Math.abs(at - 0.55) < 0.03) return [0.56, 0.46, 0.39]
  return at > 0.75 ? [0.2, 0.135, 0.115] : [0.26, 0.18, 0.15]
})
/** Batik for the head: gold and rust leaves with a pale outline, on near black. */
const batik = () => {
  const random = randomFrom(11)
  const leaves = []
  for (let n = 0; n < 400 && leaves.length < 26; n++) {
    const leaf = { x: random(), y: random(), turn: random() * Math.PI * 2, long: 0.085 + random() * 0.05, gold: random() > 0.42 }
    const apart = (a, b) => Math.abs(((a - b + 1.5) % 1) - 0.5)
    if (leaves.every((o) => Math.hypot(apart(o.x, leaf.x), apart(o.y, leaf.y)) > 0.13)) leaves.push(leaf)
  }
  return png(512, (u, v) => {
    let colour = (Math.sin(u * Math.PI * 24) * Math.sin(v * Math.PI * 24) > 0.86) ? [0.72, 0.5, 0.24] : [0.1, 0.07, 0.06]
    for (const { x, y, turn: t, long, gold } of leaves) {
      const [dx, dy] = [((u - x + 1.5) % 1) - 0.5, ((v - y + 1.5) % 1) - 0.5]
      const [a, b] = [(dx * Math.cos(t) + dy * Math.sin(t)) / long, (dy * Math.cos(t) - dx * Math.sin(t)) / long]
      if (Math.abs(a) > 1) continue
      const edge = Math.abs(b) / (0.5 * (1 - a * a) ** 0.8 * (1 - 0.3 * a) + 0.001)
      if (edge > 1) continue
      const vein = Math.abs(b) < 0.035 || (edge < 0.75 && Math.abs(((a * 3.2 + Math.abs(b) * 2.4 + 4) % 1) - 0.5) < 0.09)
      colour = edge > 0.78 ? [0.93, 0.78, 0.5] : vein ? [0.17, 0.09, 0.06] : gold ? [0.8, 0.5, 0.17] : [0.62, 0.22, 0.11]
    }
    return colour
  })
}
/** Batik parang: slanted waves, in cream on brown. */
const parang = () => png(256, (u, v) => {
  const along = u + v
  const wave = (u - v) * 3 + 0.16 * Math.sin(along * Math.PI * 8)
  const at = ((wave % 1) + 1) % 1
  if (at < 0.1 || at > 0.9) return [0.18, 0.1, 0.07]
  if (Math.abs(at - 0.5) < 0.07) return Math.sin(along * Math.PI * 16) > 0 ? [0.94, 0.82, 0.6] : [0.4, 0.22, 0.12]
  return at < 0.5 ? [0.9, 0.75, 0.5] : [0.52, 0.29, 0.15]
})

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
/** A smooth line through [x, value] pairs. */
const through = (pairs) => (x) => {
  const n = Math.min(pairs.length - 1, Math.max(1, pairs.findIndex(([to]) => to >= x) < 0 ? pairs.length - 1 : pairs.findIndex(([to]) => to >= x)))
  const [[x0, a], [x1, b]] = [pairs[n - 1], pairs[n]]
  return a + (b - a) * THREE.MathUtils.smoothstep(x, x0, x1)
}

// The body, facing +z (south in the game), standing on y = 0. Half of his height is the head.
const HIP = 0.333
const root = new THREE.Object3D()
root.name = 'Bagus'
root.scale.setScalar(0.94) // to 1.2 tall, hat and all
const hips = joint('Hips', root, 0, HIP, 0)
put(hips, ball(0.13, 0.075, 0.115), 'trousers', 0, -0.02, 0.004)
// the batik cloth round his waist, under the coat
put(hips, grid(36, 6, (u, v) => {
  const a = (u - 0.5) * Math.PI * 2
  const wide = 1.06 - 0.06 * v
  return new THREE.Vector3(Math.sin(a) * 0.138 * wide, -0.105 + v * 0.13, Math.cos(a) * 0.126 * wide + 0.006)
}, (u, v) => [u * 7, v * 1.05], true), 'parang')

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
// the white shirt, with a standing collar and a row of buttons
put(torso, grid(36, 20, (u, v) => body(0.1 + 0.9 * v, (u - 0.5) * Math.PI * 2), undefined, true), 'shirt')
put(torso, tube([0.262, 0.2, 0.13, 0.06, 0, -0.03].map((y) => body(tOf(y), 0.1, 0.001)), 0.0022), 'edge')
for (const y of [0.215, 0.16, 0.105, 0.05]) put(torso, ball(0.006, 0.006, 0.0035), 'edge', 0, y, body(tOf(y), 0).z + 0.002)
const band = [[0.083, 0.255], [0.089, 0.26], [0.088, 0.305], [0.085, 0.311], [0.08, 0.306], [0.079, 0.255]].map((p) => new THREE.Vector2(...p))
put(torso, new THREE.LatheGeometry(band, 36, 0.09, Math.PI * 2 - 0.18), 'shirt')
// the belt and its buckle
put(torso, grid(36, 2, (u, v) => body(tOf(-0.062 + v * 0.034), (u - 0.5) * Math.PI * 2, 0.005), undefined, true), 'belt')
put(torso, ball(0.026, 0.02, 0.008), 'gold', 0, -0.045, body(tOf(-0.045), 0).z + 0.007)
put(torso, ball(0.013, 0.01, 0.006), 'rust', 0, -0.045, body(tOf(-0.045), 0).z + 0.013)

// the surjan: open at the front from the neck to the hem
const LOOSE = 0.015
const open = through([[0, 0.62], [0.35, 0.5], [0.7, 0.42], [1, 0.52]]) // how far each edge is from the middle, in radians
const coat = (t, u, off = LOOSE) => body(t, open(t) + u * (Math.PI * 2 - 2 * open(t)), off)
put(torso, grid(48, 20, (u, v) => coat(v, u), (u, v) => { const a = open(v) + u * (Math.PI * 2 - 2 * open(v)); return [(a / (Math.PI * 2)) * 10, v] }), 'lurik')
for (const side of [0, 1]) {
  put(torso, tube(sweep(24, (t) => coat(t, side)), 0.0058, 40), 'seam')
  // a turned-back front, from the neck to the chest
  put(torso, grid(5, 12, (u, v) => {
    const t = 0.52 + 0.48 * v
    const wide = 0.3 * Math.sin(Math.PI * Math.min(1, v * 0.62 + 0.02)) * u
    const a = open(t) + wide
    return body(t, side ? Math.PI * 2 - a : a, LOOSE + 0.005 + 0.004 * u)
  }, (u, v) => [u * 0.5, v]), 'lurik')
}
put(torso, tube(sweep(48, (u) => coat(0, u)), 0.0055, 60), 'seam')
put(torso, tube(sweep(40, (u) => coat(1, u, LOOSE - 0.002)), 0.0085, 50), 'seam')
for (const [y, a] of [[0.16, -0.53], [0.115, -0.55], [0.07, -0.56]]) { const p = body(tOf(y), a, LOOSE + 0.005); put(torso, ball(0.0085, 0.0085, 0.006), 'horn', p.x, p.y, p.z) }
// a pocket on each side
for (const s of [-1, 1]) put(torso, tube([0.62, 0.8, 1, 1.15].map((a) => body(tOf(-0.005), s * a, LOOSE + 0.001)), 0.0036, 16), 'seam')

// The village is seen from high above, so he holds his head up to show his face. The chat view sets this joint straight.
const LOOK_UP = 24 // degrees
const look = joint('Look', torso, 0, 0.31, 0)
look.rotation.x = (-LOOK_UP * Math.PI) / 180
const head = joint('Head', look, 0, 0, 0)
const { pictures } = paintedHead(head, 'bagus', { scale: 1, chin: 0.036 })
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

// The blangkon. Everything here is seen from the head's joint, which is 0.66 over the ground.
const AXIS = 0.66
const SIZE = [[0.82, 0.25, 0.27, 0.25], [0.94, 0.264, 0.302, 0.262], [1.0, 0.262, 0.304, 0.258], [1.06, 0.254, 0.294, 0.25], [1.12, 0.238, 0.268, 0.236], [1.18, 0.206, 0.226, 0.204], [1.225, 0.16, 0.172, 0.156], [1.255, 0.1, 0.106, 0.096], [1.268, 0, 0, 0]]
const sizes = [1, 2, 3].map((k) => new THREE.SplineCurve(SIZE.map((row) => new THREE.Vector2(row[k], row[0]))))
const sizeAt = (y) => { let [a, b] = [0, 1]; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (sizes[0].getPoint(m).y < y) a = m; else b = m } return sizes.map((s) => Math.max(0, s.getPoint(a).x)) }
const onHat = (y, angle, off = 0) => {
  const [wide, front, back] = sizeAt(y)
  const c = Math.cos(angle)
  return new THREE.Vector3(Math.sin(angle) * (wide + off), y - AXIS, c * ((c > 0 ? front : back) + off))
}
const rad = (degrees) => (degrees * Math.PI) / 180
/** How low the cloth comes, at an angle from the front: highest in the middle of the forehead, and low behind. */
const brim = (() => { const line = through([[0, 1.05], [28, 1.018], [55, 0.985], [80, 0.962], [105, 0.94], [135, 0.875], [180, 0.825]]); return (a) => line(Math.abs((a * 180) / Math.PI)) })()
/** The pattern seen from above, so that it doesn't crowd together at the crown. */
const fromTop = (p) => {
  const q = new THREE.Vector3(p.x, p.y - 0.34, p.z)
  const down = Math.acos(THREE.MathUtils.clamp(q.y / q.length(), -1, 1))
  const round = Math.atan2(q.x, q.z)
  return [0.5 + (Math.sin(round) * down) / 0.95, 0.5 + (Math.cos(round) * down) / 0.95]
}
put(head, grid(56, 22, (u, v) => {
  const a = (u - 0.5) * Math.PI * 2
  const low = brim(a)
  return onHat(low + (1.268 - low) * Math.sin((v * Math.PI) / 2) ** 0.9, a, 0.0025 * Math.cos(a * 16) * Math.sin(v * Math.PI))
}, (u, v, p) => fromTop(p), true), 'batik')
put(head, tube(sweep(72, (t) => onHat(brim((t - 0.5) * Math.PI * 2), (t - 0.5) * Math.PI * 2, 0.001)), 0.0055, 110), 'piping')
// two folds cross over the forehead, the one from his left on top
for (const [s, off] of [[-1, 0.005], [1, 0.009]]) {
  const lift = (t) => off * Math.min(1, t * 5, (1 - t) * 3 + 0.3) // close to the head at both ends
  const from = (t) => s * rad(128 - 158 * t) // from behind the ear, over the middle, to the other side
  const low = (t) => { const a = from(t) * s; return a > 0 ? brim(a) + 0.002 : brim(0) + 0.002 - a * 0.15 }
  const high = (t) => low(t) + 0.085 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 1.1)) ** 0.5 * (t > 0.86 ? Math.max(0.05, (1 - t) / 0.14) : 1)
  const fold = grid(44, 3, (u, v) => onHat(low(u) + (high(u) - low(u)) * v, from(u), lift(u)), (u, v) => [u * 2.6 + s * 0.2, v * 0.28 + 0.3])
  if (s > 0) for (let i = 0, { array } = fold.index; i < array.length; i += 3) [array[i], array[i + 1]] = [array[i + 1], array[i]]
  fold.computeVertexNormals()
  put(head, fold, 'batik')
  for (const edge of [low, high]) put(head, tube(sweep(44, (t) => onHat(edge(t), from(t), lift(t))), 0.0034, 70), 'piping')
}
// the knot behind, a touch of red over each ear, and the end of the cloth that hangs by his right ear
const knot = ball(0.062, 0.05, 0.04)
for (let i = 0; i < knot.attributes.uv.count; i++) knot.attributes.uv.setXY(i, knot.attributes.uv.getX(i), knot.attributes.uv.getY(i) * 0.5)
put(head, knot, 'batik', 0, 0.235, -0.268)
put(head, ring(0.03, 0.006).rotateX(Math.PI / 2), 'piping', 0, 0.235, -0.256)
for (const s of [-1, 1]) { const p = onHat(0.972, s * rad(84), 0.012); put(head, ball(0.009, 0.017, 0.016), 'rust', p.x, p.y, p.z) }
const tail = new THREE.CatmullRomCurve3([[-0.258, 0.305, -0.04], [-0.298, 0.245, -0.045], [-0.322, 0.14, -0.02], [-0.305, 0.03, 0.04], [-0.27, -0.07, 0.09]].map((p) => new THREE.Vector3(...p)))
const across = new THREE.Vector3(-0.72, 0, -0.69).normalize()
const ribbon = (t, side) => {
  const wide = 0.033 * Math.min(1, 0.45 + t * 3) * Math.min(1, (1 - t) * 3.2 + 0.03)
  return tail.getPoint(t).addScaledVector(across, side * wide).add(new THREE.Vector3(-0.006 * (1 - side * side), 0, 0))
}
put(head, grid(4, 26, (u, v) => ribbon(1 - v, u * 2 - 1), (u, v) => [u * 0.5, v * 2.2]), 'parang')
for (const s of [-1, 1]) put(head, tube(sweep(26, (t) => ribbon(t, s)), 0.003, 40), 'piping')

const limbs = {}
for (const [name, side] of [['L', 1], ['R', -1]]) {
  const arm = joint(`Arm${name}`, torso, side * 0.122, 0.222, 0)
  const sleeve = (long, top, bottom) => {
    const g = limb(long, top, bottom)
    for (let i = 0; i < g.attributes.uv.count; i++) g.attributes.uv.setX(i, g.attributes.uv.getX(i) * 4)
    return g
  }
  put(arm, sleeve(0.118, 0.05, 0.045), 'lurik')
  const forearm = joint(`Forearm${name}`, arm, 0, -0.118, 0)
  put(forearm, sleeve(0.082, 0.045, 0.044), 'lurik')
  put(forearm, ring(0.0425, 0.006), 'seam', 0, -0.096, 0)
  put(forearm, limb(0.108, 0.03, 0.026), 'skin')
  put(forearm, hand(1.3), 'skin', 0, -0.108, 0)
  if (side < 0) put(forearm, ring(0.0092, 0.0026), 'gold', 0, -0.182, -0.0065) // a ring, on his right hand
  const leg = joint(`Leg${name}`, hips, side * 0.066, -0.012, 0)
  put(leg, limb(0.14, 0.072, 0.058), 'trousers')
  const shin = joint(`Shin${name}`, leg, 0, -0.14, 0)
  put(shin, limb(0.095, 0.058, 0.05), 'trousers')
  put(shin, ring(0.047, 0.007), 'trousers', 0, -0.112, 0)
  const foot = joint(`Foot${name}`, shin, 0, -0.136, 0)
  put(foot, limb(0.02, 0.03, 0.03), 'skin', 0, 0.012, 0)
  put(foot, ball(0.039, 0.025, 0.068), 'skin', 0, -0.014, 0.026)
  put(foot, ball(0.046, 0.014, 0.079), 'sandal', 0, -0.031, 0.026)
  put(foot, new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.044, 0.032, 0.04), 'sandal', 0, -0.024, 0.052) // a closed toe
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

const size = await writeGlb(new URL('../public/models/bagus.glb', import.meta.url), root, { animations: [idle(4), walk(0.7)], textures: { ...pictures, lurik: lurik(), batik: batik(), parang: parang() } })
console.log(`public/models/bagus.glb: ${Math.round(size / 1024)} KB`)
