// Builds the animals of the pastures, public/models/<animal>.glb. They face +z (south in the game) and stand on y = 0.
// Each joint is one mesh with its colours in the corners, so that a herd stays cheap to draw. Run: npm run make:animals
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { joint, limb, move, save, turn } from './figure.mjs'

const HIDE = new THREE.MeshStandardMaterial({ name: 'hide', color: 0xffffff, roughness: 0.9, metalness: 0, vertexColors: true })
const ball = (x, y = x, z = x) => new THREE.SphereGeometry(1, 14, 10).scale(x, y, z)
const cone = (r, h) => new THREE.ConeGeometry(r, h, 8)

/** Puts shapes on a joint as one mesh. Each is [shape, colour, x, y, z, lean about x, y and z]. */
function dress(to, shapes) {
  const mesh = new THREE.Mesh(mergeGeometries(shapes.map(([shape, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => {
    const g = shape.clone().applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z))
    g.deleteAttribute('uv')
    const c = new THREE.Color(color)
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.getAttribute('position').count }, () => [c.r, c.g, c.b]).flat(), 3))
    return g
  })), HIDE)
  mesh.name = `${to.name}_hide`
  to.add(mesh)
}
const both = (shapes) => [1, -1].flatMap((s) => shapes(s))

const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x) }
/** From 0, head up, to 1, down at the grass, where it spends most of the time. */
const down = (p) => smooth(0.5 + 1.6 * (Math.cos(p) + 0.45))

/** Two diagonal pairs of legs, a nodding head and a swinging tail. */
function fourLegged(name, { root, body, head, tail, legs, graze, swing }) {
  const walk = 1
  const rest = 7
  const pairs = [[legs.FL, 0], [legs.BR, 0.4], [legs.FR, Math.PI], [legs.BL, Math.PI + 0.4]]
  return save(name, root, [
    new THREE.AnimationClip('Walk', walk, [
      ...pairs.map(([leg, shift]) => turn(leg, walk, (p) => [swing * Math.sin(p + shift), 0, 0])),
      move(body, walk, (p) => 0.012 * Math.cos(2 * p)),
      turn(body, walk, (p) => [0, 0, 0.02 * Math.sin(p)]),
      turn(head, walk, (p) => [0.08 + 0.05 * Math.sin(2 * p), 0, 0]),
      turn(tail, walk, (p) => [0, 0, 0.25 * Math.sin(p)]),
    ]),
    new THREE.AnimationClip('Idle', rest, [
      ...pairs.map(([leg]) => turn(leg, rest, () => [0, 0, 0])),
      move(body, rest, () => 0),
      turn(body, rest, () => [0, 0, 0]),
      turn(head, rest, (p) => [graze * down(p) + 0.05 * down(p) * Math.sin(5 * p), 0.2 * (1 - down(p)) * Math.sin(2 * p), 0]),
      turn(tail, rest, (p) => [0, 0, 0.4 * Math.sin(3 * p)]),
    ]),
  ])
}

/** The joints of a four-legged animal. The legs hang from `high`, at `wide` from the middle and `front` and `back` along. */
function frame(name, { high, wide, front, back, neck, rump }) {
  const root = new THREE.Object3D()
  root.name = name
  const body = joint('Body', root, 0, high, 0)
  const legs = {}
  for (const [key, side, z] of [['FL', 1, front], ['FR', -1, front], ['BL', 1, back], ['BR', -1, back]]) legs[key] = joint(`Leg${key}`, root, side * wide, high, z)
  return { root, body, legs, head: joint('Head', body, 0, neck[0] - high, neck[1]), tail: joint('Tail', body, 0, rump[0] - high, rump[1]) }
}

const DARK = 0x1d1714

{ // a white cow with black patches
  const [WHITE, BLACK, PINK, HORN] = [0xf0ebe0, 0x2b2624, 0xe0a393, 0xd9c9a3]
  const f = frame('Cow', { high: 0.52, wide: 0.17, front: 0.42, back: -0.45, neck: [0.86, 0.6], rump: [0.95, -0.7] })
  dress(f.body, [
    [ball(0.3, 0.31, 0.68), WHITE, 0, 0.2, 0],
    [ball(0.27, 0.27, 0.3), WHITE, 0, 0.27, 0.42],
    [ball(0.27, 0.25, 0.28), WHITE, 0, 0.27, -0.42],
    [ball(0.2, 0.2, 0.26), BLACK, 0.13, 0.3, 0.12, 0, 0, 0.3],
    [ball(0.2, 0.19, 0.2), BLACK, -0.12, 0.29, -0.25, 0, 0, -0.3],
    [ball(0.17, 0.17, 0.18), BLACK, -0.12, 0.34, 0.4],
    [ball(0.15, 0.17, 0.17), BLACK, 0.15, 0.29, -0.5],
    [ball(0.13, 0.09, 0.14), PINK, 0, -0.08, -0.3],
  ])
  dress(f.head, [
    [ball(0.13, 0.15, 0.25), WHITE, 0, 0.05, 0.05, -0.5],
    [ball(0.135, 0.14, 0.17), BLACK, 0, 0.18, 0.23],
    [ball(0.1, 0.1, 0.17), WHITE, 0, 0.14, 0.33, 0.35],
    [ball(0.095, 0.075, 0.07), PINK, 0, 0.09, 0.46],
    ...both((s) => [
      [ball(0.11, 0.028, 0.055), BLACK, s * 0.19, 0.22, 0.18, 0, 0, s * -0.25],
      [cone(0.028, 0.14), HORN, s * 0.09, 0.35, 0.19, 0, 0, s * -0.5],
      [ball(0.02, 0.026, 0.02), DARK, s * 0.115, 0.21, 0.33],
      [ball(0.012), DARK, s * 0.04, 0.11, 0.52],
    ]),
  ])
  dress(f.tail, [[limb(0.48, 0.03, 0.018), WHITE, 0, 0, 0, 0.12], [ball(0.04, 0.08, 0.04), BLACK, 0, -0.5, -0.06]])
  for (const leg of Object.values(f.legs)) dress(leg, [[limb(0.42, 0.1, 0.05), WHITE], [new THREE.CylinderGeometry(0.052, 0.062, 0.09, 10), BLACK, 0, -0.475, 0]])
  await fourLegged('cow', { ...f, graze: 1.05, swing: 0.35 })
}

{ // a brown horse with a dark mane
  const [COAT, MANE, SOCK, NOSE] = [0x9a5a30, 0x2e1d15, 0xe8ddca, 0x5b3422]
  const f = frame('Horse', { high: 0.68, wide: 0.14, front: 0.4, back: -0.42, neck: [1.0, 0.46], rump: [1.08, -0.6] })
  dress(f.body, [
    [ball(0.23, 0.24, 0.6), COAT, 0, 0.18, 0],
    [ball(0.22, 0.26, 0.26), COAT, 0, 0.22, 0.36],
    [ball(0.23, 0.26, 0.28), COAT, 0, 0.22, -0.36],
  ])
  dress(f.head, [
    [ball(0.12, 0.38, 0.16), COAT, 0, 0.2, 0.12, 0.6],
    [ball(0.1, 0.12, 0.15), COAT, 0, 0.5, 0.34],
    [ball(0.075, 0.08, 0.2), COAT, 0, 0.43, 0.47, 0.5],
    [ball(0.07, 0.065, 0.075), NOSE, 0, 0.35, 0.6],
    [ball(0.026, 0.09, 0.16), SOCK, 0, 0.5, 0.45, 0.5],
    ...[0, 1, 2, 3, 4].map((i) => [ball(0.045, 0.11, 0.09), MANE, 0, 0.1 + i * 0.115, -0.05 + i * 0.07, 0.6]),
    [ball(0.05, 0.05, 0.1), MANE, 0, 0.62, 0.36, 0.5],
    ...both((s) => [
      [cone(0.035, 0.13), COAT, s * 0.06, 0.65, 0.28, 0, 0, s * -0.15],
      [ball(0.018, 0.024, 0.02), DARK, s * 0.088, 0.52, 0.4],
      [ball(0.012), DARK, s * 0.04, 0.37, 0.65],
    ]),
  ])
  dress(f.tail, [[ball(0.055, 0.32, 0.075), MANE, 0, -0.25, -0.08, 0.22]])
  for (const [key, leg] of Object.entries(f.legs)) {
    dress(leg, [[limb(0.56, 0.1, 0.042), COAT], [limb(0.12, 0.046, 0.045), key.startsWith('B') ? SOCK : COAT, 0, -0.46, 0], [new THREE.CylinderGeometry(0.046, 0.062, 0.09, 10), DARK, 0, -0.635, 0]])
  }
  await fourLegged('horse', { ...f, graze: 1.45, swing: 0.42 })
}

{ // a pink pig, muddy underneath
  const [PINK, DEEP, MUD] = [0xeaa99a, 0xd98a7f, 0x6b4a33]
  const f = frame('Pig', { high: 0.24, wide: 0.12, front: 0.22, back: -0.24, neck: [0.36, 0.28], rump: [0.42, -0.4] })
  dress(f.body, [
    [ball(0.22, 0.21, 0.42), PINK, 0, 0.12, 0],
    [ball(0.205, 0.17, 0.38), MUD, 0, 0.065, -0.01],
    [ball(0.07, 0.06, 0.09), MUD, 0.15, 0.21, -0.12],
    [ball(0.06, 0.05, 0.08), MUD, -0.16, 0.19, 0.1],
  ])
  dress(f.head, [
    [ball(0.16, 0.155, 0.17), PINK, 0, 0.02, 0.06],
    [new THREE.CylinderGeometry(0.062, 0.075, 0.12, 14), PINK, 0, -0.02, 0.24, Math.PI / 2],
    [new THREE.CylinderGeometry(0.066, 0.066, 0.02, 14), DEEP, 0, -0.02, 0.305, Math.PI / 2],
    ...both((s) => [
      [ball(0.055, 0.02, 0.085), DEEP, s * 0.1, 0.15, 0.1, 0.7, 0, s * -0.4],
      [ball(0.016, 0.02, 0.016), DARK, s * 0.075, 0.065, 0.2],
      [ball(0.012, 0.018, 0.008), 0x8a4a45, s * 0.024, -0.02, 0.315],
    ]),
  ])
  dress(f.tail, [[new THREE.TorusGeometry(0.035, 0.012, 6, 14, 5), DEEP, 0, 0.02, -0.02, 0, Math.PI / 2]])
  for (const leg of Object.values(f.legs)) dress(leg, [[limb(0.17, 0.075, 0.045), PINK], [new THREE.CylinderGeometry(0.046, 0.052, 0.07, 10), MUD, 0, -0.205, 0]])
  await fourLegged('pig', { ...f, graze: 0.55, swing: 0.45 })
}

{ // a woolly lamb with a dark face
  const [WOOL, SHADE, FACE] = [0xf6f0e2, 0xe6dcc8, 0x4a3b34]
  const f = frame('Lamb', { high: 0.27, wide: 0.09, front: 0.15, back: -0.17, neck: [0.45, 0.2], rump: [0.44, -0.3] })
  const curls = Array.from({ length: 34 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 34
    const round = i * 2.39996
    const r = Math.sqrt(1 - y * y)
    return [ball(0.075), i % 3 ? WOOL : SHADE, 0.13 * r * Math.cos(round), 0.13 + 0.12 * y, 0.23 * r * Math.sin(round)]
  })
  dress(f.body, [[ball(0.16, 0.15, 0.26), WOOL, 0, 0.13, 0], ...curls])
  dress(f.head, [
    [ball(0.075, 0.09, 0.11), WOOL, 0, 0.02, 0.02, -0.5],
    [ball(0.075, 0.08, 0.115), FACE, 0, 0.09, 0.13, 0.4],
    [ball(0.07, 0.05, 0.065), WOOL, 0, 0.165, 0.08],
    ...both((s) => [
      [ball(0.07, 0.02, 0.035), FACE, s * 0.115, 0.12, 0.07, 0, 0, s * -0.35],
      [ball(0.016, 0.02, 0.012), 0xf4efe4, s * 0.052, 0.12, 0.195],
      [ball(0.01, 0.014, 0.01), DARK, s * 0.054, 0.12, 0.205],
    ]),
  ])
  dress(f.tail, [[ball(0.045, 0.07, 0.045), WOOL, 0, -0.04, -0.01, 0.3]])
  for (const leg of Object.values(f.legs)) dress(leg, [[limb(0.24, 0.045, 0.026), FACE]])
  await fourLegged('lamb', { ...f, graze: 1.15, swing: 0.5 })
}

/** A bird: a head that bobs or pecks, two legs and two wings. */
function bird(name, { root, body, head, legs, wings, peck, waddle }) {
  const walk = 1
  const rest = 4
  const sides = [[0, 1], [1, -1]]
  /** Two pecks, and then a look around. */
  const dip = (p) => smooth(Math.sin(4 * p) * 1.4) * (p < Math.PI ? 1 : 0)
  return save(name, root, [
    new THREE.AnimationClip('Walk', walk, [
      ...legs.map((leg, i) => turn(leg, walk, (p) => [0.6 * Math.sin(p + i * Math.PI), 0, 0])),
      ...sides.map(([i, s]) => turn(wings[i], walk, () => [0, 0, s * 0.05])),
      turn(body, walk, (p) => [0, 0, waddle * Math.sin(p)]),
      turn(head, walk, (p) => [0.14 * Math.sin(2 * p), 0, 0]),
    ]),
    new THREE.AnimationClip('Idle', rest, [
      ...legs.map((leg) => turn(leg, rest, () => [0, 0, 0])),
      ...sides.map(([i, s]) => turn(wings[i], rest, (p) => [0, 0, s * 0.5 * Math.max(0, Math.sin(p - 4)) ** 8])),
      turn(body, rest, (p) => [peck * 0.35 * dip(p), 0, 0]),
      turn(head, rest, (p) => [peck * 0.65 * dip(p), p > Math.PI ? 0.5 * Math.sin(2 * p) : 0, 0]),
    ]),
  ])
}

function perch(name, { high, wide, neck, wing }) {
  const root = new THREE.Object3D()
  root.name = name
  const body = joint('Body', root, 0, high, 0)
  return {
    root, body,
    head: joint('Head', body, 0, ...neck),
    legs: ['L', 'R'].map((n, i) => joint(`Leg${n}`, root, (i ? -1 : 1) * wide, high, 0)),
    wings: ['L', 'R'].map((n, i) => joint(`Wing${n}`, body, (i ? -1 : 1) * wing[0], wing[1], 0)),
  }
}

{ // a rust brown hen
  const [RUST, DEEP, GOLD, RED, BEAK] = [0xb5602c, 0x7d3a1c, 0xd8893c, 0xc9281f, 0xe8b23a]
  const f = perch('Chicken', { high: 0.15, wide: 0.045, neck: [0.14, 0.09], wing: [0.09, 0.12] })
  dress(f.body, [
    [ball(0.1, 0.105, 0.145), RUST, 0, 0.08, 0],
    [ball(0.085, 0.09, 0.08), GOLD, 0, 0.09, 0.07],
    ...[-0.5, 0, 0.5].map((a) => [ball(0.022, 0.1, 0.045), DEEP, a * 0.05, 0.19, -0.14, -0.6, 0, -a * 0.6]),
  ])
  dress(f.head, [
    [ball(0.05, 0.09, 0.05), GOLD, 0, 0.04, 0.02, 0.2],
    [ball(0.048, 0.05, 0.052), RUST, 0, 0.12, 0.04],
    [cone(0.02, 0.05), BEAK, 0, 0.115, 0.105, Math.PI / 2],
    ...[0, 1, 2].map((i) => [ball(0.011, 0.025, 0.017), RED, 0, 0.175 - 0.004 * i, 0.065 - i * 0.025]),
    [ball(0.012, 0.024, 0.012), RED, 0, 0.08, 0.09],
    ...both((s) => [[ball(0.008), DARK, s * 0.042, 0.13, 0.065]]),
  ])
  f.wings.forEach((w, i) => dress(w, [[ball(0.022, 0.065, 0.1), DEEP, 0, -0.03, -0.02, 0.2, 0, (i ? -1 : 1) * 0.12]]))
  for (const leg of f.legs) dress(leg, [[limb(0.13, 0.014, 0.009), BEAK], ...[-0.5, 0, 0.5].map((a) => [ball(0.008, 0.006, 0.03), BEAK, Math.sin(a) * 0.022, -0.143, Math.cos(a) * 0.022, 0, a])])
  await bird('chicken', { ...f, peck: 1.6, waddle: 0.05 })
}

{ // a white duck
  const [WHITE, SHADE, BILL] = [0xf7f4ea, 0xdfd9c9, 0xf0962a]
  const f = perch('Duck', { high: 0.1, wide: 0.05, neck: [0.12, 0.13], wing: [0.1, 0.11] })
  dress(f.body, [
    [ball(0.115, 0.09, 0.19), WHITE, 0, 0.065, 0],
    [ball(0.09, 0.085, 0.09), WHITE, 0, 0.08, 0.1],
    [ball(0.05, 0.03, 0.085), SHADE, 0, 0.11, -0.19, 0.6],
  ])
  dress(f.head, [
    [ball(0.042, 0.1, 0.045), WHITE, 0, 0.05, 0.01, 0.1],
    [ball(0.056, 0.055, 0.065), WHITE, 0, 0.15, 0.03],
    [ball(0.034, 0.013, 0.055), BILL, 0, 0.135, 0.11],
    ...both((s) => [[ball(0.009), DARK, s * 0.048, 0.165, 0.06]]),
  ])
  f.wings.forEach((w, i) => dress(w, [[ball(0.024, 0.055, 0.13), SHADE, 0, -0.025, -0.03, 0.12, 0, (i ? -1 : 1) * 0.15]]))
  for (const leg of f.legs) dress(leg, [[limb(0.08, 0.015, 0.012), BILL], [ball(0.035, 0.008, 0.045), BILL, 0, -0.092, 0.025]])
  await bird('duck', { ...f, peck: 1.1, waddle: 0.12 })
}
