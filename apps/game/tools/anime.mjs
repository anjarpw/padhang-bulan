// Heads as in an anime: a pointed chin, and big eyes, brows and a mouth painted onto the face.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ball, joint, limb } from './figure.mjs'

const surface = (columns, rows, at) => {
  const [positions, index] = [[], []]
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= columns; c++) positions.push(...at(c / columns, r / rows))
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    const n = r * (columns + 1) + c
    index.push(n, n + columns + 1, n + 1, n + 1, n + columns + 1, n + columns + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

/** A head on its joint: `w`, `h` and `d` are half its size, `y` the height of its middle, `chin` how pointed it is. */
export function shapeOf({ w = 0.121, h = 0.14, d = 0.124, y: middle = 0.155, chin = 0.46 } = {}) {
  const wide = (v) => (v < 0 ? w * (1 - chin * (-v) ** 2.6) : w)
  const deep = (v) => (v < 0 ? d * (1 - 0.16 * v * v) : d)
  const at = (x, v, z) => [x * wide(v), middle + v * h, z * deep(v)]
  /** The point of the face at a place seen from the front, `off` before it. */
  const front = (x, y, off = 0) => {
    const v = THREE.MathUtils.clamp((y - middle) / h, -0.99, 0.99)
    return [x, y, deep(v) * Math.sqrt(Math.max(0.03, 1 - v * v - (x / wide(v)) ** 2)) + off]
  }
  const skull = () => {
    const g = new THREE.SphereGeometry(1, 32, 24)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(p.getX(i), p.getY(i), p.getZ(i)))
    g.computeVertexNormals()
    return g
  }
  /** A spot painted on the face. `radius` changes its outline by angle. */
  const spot = (x, y, rx, ry, off, radius = () => 1) => surface(28, 5, (a, r) => {
    const angle = a * Math.PI * 2
    return front(x + rx * r * radius(angle) * Math.cos(angle), y + ry * r * radius(angle) * Math.sin(angle), off)
  })
  /** A brush stroke along points on the face, `width(t)` wide. */
  const stroke = (points, width, off) => {
    const line = new THREE.SplineCurve(points.map((p) => new THREE.Vector2(...p)))
    return surface(2, 18, (c, t) => {
      const [p, along] = [line.getPoint(t), line.getTangent(t)]
      const side = (c - 0.5) * width(t)
      return front(p.x - along.y * side, p.y + along.x * side, off)
    })
  }
  /** Hair close to the head. `edge(a)` is how far down it goes, in radians from the top, at an angle from the front. */
  const cap = (grow, edge, ridge = () => 0) => surface(72, 18, (a, r) => {
    const [round, down] = [(a - 0.5) * Math.PI * 2, r * edge((a - 0.5) * Math.PI * 2)]
    const [x, v, z] = [Math.sin(down) * Math.sin(round), Math.cos(down), Math.sin(down) * Math.cos(round)]
    const out = grow * (1 - r ** 7) + ridge(round, r) * Math.sin(r * Math.PI) - 0.001
    const p = at(x, v, z)
    return [p[0] + x * out, p[1] + v * out, p[2] + z * out]
  })
  return { front, skull, spot, stroke, cap, middle, h, w }
}

/** Joins [angle, value] pairs, given from the front to the back, into a smooth line that is the same on both sides. */
export const around = (pairs) => (angle) => {
  const a = Math.abs(angle)
  const n = Math.max(1, pairs.findIndex(([to]) => to >= a))
  const [[a0, v0], [a1, v1]] = [pairs[n - 1], pairs[n]]
  return v0 + (v1 - v0) * THREE.MathUtils.smoothstep(a, a0, a1)
}

/** A lock of hair through points, flat against what is around `centre`, that ends in a tip. */
export function lock(points, width, { flat = 0.4, centre = [0, 0.13, 0], root = 0.55, seen = 24 } = {}) {
  const line = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const middle = new THREE.Vector3(...centre)
  return surface(10, seen, (a, t) => {
    const [p, along] = [line.getPoint(t), line.getTangent(t)]
    const from = middle.clone().setY(Math.min(p.y, middle.y)) // below the middle of the head it hangs around a line
    const side = p.clone().sub(from).cross(along).normalize()
    const out = along.clone().cross(side).normalize()
    const wide = width * Math.min(root + (1 - root) * Math.min(1, t * 4), Math.sqrt(Math.max(0, 1 - t ** 3)))
    const angle = -a * Math.PI * 2
    return p.addScaledVector(side, Math.cos(angle) * wide).addScaledVector(out, Math.sin(angle) * wide * flat).toArray()
  })
}
export const together = (shapes) => mergeGeometries(shapes)

/**
 * Adds the face to a head: materials skin, blush, white, iris, glow, ink, brow, lip and tongue. Gives the joint of the eyes.
 * The joints `Smile` and `Talk` are the closed and the open mouth, and a talk in the game shows one of them.
 */
export function face(put, head, shape, { eye = [0.027, 0.032], apart = 0.051, lashes = false, brow = 0.006, smile = 0.021, ears = 1 } = {}) {
  const { spot, stroke, front, middle, w } = shape
  put(head, limb(0.055, 0.031, 0.037), 'skin', 0, 0.025, -0.008)
  put(head, shape.skull(), 'skin')
  put(head, ball(0.006, 0.007, 0.008), 'skin', ...front(0, middle - 0.05))
  const [rx, ry] = eye
  const ey = middle - 0.014
  const eyes = joint('Eyes', head, 0, ey, 0)
  const paint = (geometry, material) => put(eyes, geometry, material, 0, -ey, 0)
  for (const s of [-1, 1]) {
    const x = s * apart
    put(head, ball(0.017 * ears, 0.03 * ears, 0.02), 'skin', s * (w + 0.002), middle - 0.022, -0.004)
    put(head, spot(s * (apart + 0.021), ey - ry - 0.014, 0.02, 0.0095, 0.001), 'blush')
    paint(spot(x, ey, rx, ry, 0.001), 'white')
    paint(spot(x - s * rx * 0.06, ey, rx * 0.8, ry * 0.95, 0.002), 'iris')
    paint(spot(x - s * rx * 0.06, ey - ry * 0.4, rx * 0.6, ry * 0.45, 0.003), 'glow')
    paint(spot(x - s * rx * 0.06, ey + ry * 0.02, rx * 0.36, ry * 0.42, 0.004), 'ink')
    paint(spot(x - rx * 0.3, ey + ry * 0.4, rx * 0.27, ry * 0.25, 0.005), 'white')
    paint(spot(x + rx * 0.28, ey - ry * 0.45, rx * 0.13, ry * 0.12, 0.005), 'white')
    const rim = (degrees, out = 1) => [x + s * rx * out * Math.cos((degrees * Math.PI) / 180), ey + ry * out * Math.sin((degrees * Math.PI) / 180)]
    paint(stroke([168, 135, 100, 65, 35, 8].map((a) => rim(a, 1.03)), (t) => 0.004 + (lashes ? 0.007 : 0.004) * t, 0.006), 'ink')
    if (lashes) for (const a of [12, 34]) paint(stroke([rim(a, 1), rim(a - 4, 1.18), rim(a + 3, 1.36)], (t) => 0.0055 * (1 - t) + 0.0008, 0.006), 'ink')
    paint(stroke([245, 275, 305].map((a) => rim(a, 1.02)), (t) => 0.0025 * Math.sin(Math.PI * t) + 0.0003, 0.006), 'ink')
    if (brow) put(head, stroke([[x - s * 0.024, ey + ry + 0.018], [x + s * 0.002, ey + ry + 0.026], [x + s * 0.029, ey + ry + 0.015]], (t) => brow * Math.min(0.35 + t * 5, 1.1 - 0.7 * t), 0.004), 'brow')
  }
  const my = middle - 0.088
  const closed = joint('Smile', head, 0, my, 0)
  put(closed, stroke([[-smile, my + 0.006], [-smile * 0.5, my - 0.002], [0, my - 0.0045], [smile * 0.5, my - 0.002], [smile, my + 0.006]], (t) => 0.0016 + 0.0026 * Math.sin(Math.PI * t), 0.002), 'lip', 0, -my, 0)
  const open = joint('Talk', head, 0, my, 0)
  open.scale.set(0.01, 0.01, 1) // too small to be seen, until a talk
  const upper = (angle) => (Math.sin(angle) > 0 ? 1 - 0.6 * Math.sin(angle) : 1)
  put(open, spot(0, my, 0.024, 0.021, 0.003, upper), 'lip', 0, -my, 0)
  put(open, spot(0, my - 0.012, 0.013, 0.007, 0.004), 'tongue', 0, -my, 0)
  return eyes
}

/** A blink at a moment. The eyes come forward a little, or the curve of the face would hide what is left of them. */
export const blink = (at, seconds) => {
  const times = [0, at, at + 0.08, at + 0.16, seconds]
  return new THREE.VectorKeyframeTrack('Eyes.scale', times, times.flatMap((_, n) => [1, n === 2 ? 0.1 : 1, n === 2 ? 1.05 : 1]))
}

/** A hand that hangs down, with the thumb to the front. */
export function hand(size = 1) {
  const parts = [ball(0.012, 0.027, 0.021).translate(0, -0.024, 0)]
  for (let n = 0; n < 4; n++) {
    const long = [0.026, 0.032, 0.03, 0.022][n]
    parts.push(new THREE.CapsuleGeometry(0.0062, long, 4, 8).rotateX((n - 1.5) * 0.08).translate(0, -0.046 - long / 2, 0.0155 - n * 0.0103))
  }
  parts.push(new THREE.CapsuleGeometry(0.0068, 0.022, 4, 8).rotateX(-0.6).translate(0, -0.032, 0.026))
  const g = mergeGeometries(parts)
  g.computeVertexNormals()
  return g.scale(size, size, size)
}
