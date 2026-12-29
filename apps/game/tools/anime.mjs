// Heads as in an anime. The face is painted onto the head, at the places that the guide gives.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ball, joint, limb } from './figure.mjs'
import { GIRL } from './guides.mjs'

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

/** A smooth line through [v, value] pairs, given from high to low. */
const through = (pairs) => {
  const slope = pairs.map(([v, value], n) => {
    const [[v0, a], [v1, b]] = [pairs[Math.max(0, n - 1)], pairs[Math.min(pairs.length - 1, n + 1)]]
    return n && n < pairs.length - 1 ? (b - a) / (v1 - v0) : (n ? (value - a) / (v - v0) : (b - value) / (v1 - v))
  })
  return (v) => {
    const n = Math.max(1, pairs.findIndex(([to]) => to <= v))
    const [[v0, a], [v1, b]] = [pairs[n - 1], pairs[n]]
    const [t, l] = [(v - v0) / (v1 - v0), v1 - v0]
    return a * (1 + 2 * t) * (1 - t) ** 2 + slope[n - 1] * l * t * (1 - t) ** 2 + b * t * t * (3 - 2 * t) + slope[n] * l * t * t * (t - 1)
  }
}
const FLAT = 2.3 // the face from above: 2 is round, and more is flatter

/** A head on its joint, by one of the guides: half its height is `h`, and `y` is the height of its middle. */
export function shapeOf({ guide = GIRL, h = 0.14, y: middle = 0.155 } = {}) {
  const half = (guide.chin - guide.top) / 2
  const px = h / half // a pixel of the guide
  const vOf = (y) => (guide.top + half - y) / half // from 1 at the crown to -1 at the chin
  /** Widths as a share of a circle's at each height, so that they close roundly at the crown and the chin. */
  const share = (rows) => {
    const line = rows.map(([y, value]) => [vOf(y), (value * px) / Math.sqrt(1 - vOf(y) ** 2)])
    return through([[1, line[0][1]], ...line, [-1, line.at(-1)[1] * 0.96]])
  }
  const wide = share(guide.front)
  const deep = share(guide.side.map(([y, face, back]) => [y, (back - face) / 2]))
  const centre = through([[1, 0], ...guide.side.map(([y, face, back]) => [vOf(y), (guide.axis - (face + back) / 2) * px]), [-1, (guide.axis - guide.tip) * px]])
  const bend = (n) => Math.sign(n) * Math.abs(n) ** (2 / FLAT)
  /** The point at an angle down from the crown, and one around from the front. */
  const at = (down, round) => {
    const [v, ring] = [Math.cos(down), Math.sin(down)]
    return [ring * wide(v) * bend(Math.sin(round)), middle + v * h, centre(v) + ring * deep(v) * bend(Math.cos(round))]
  }
  /** The point of the face at a place seen from the front, `off` before it. */
  const front = (x, y, off = 0) => {
    const v = THREE.MathUtils.clamp((y - middle) / h, -0.995, 0.995)
    const ring = Math.sqrt(1 - v * v)
    const near = Math.max(0.02, 1 - Math.min(1, Math.abs(x) / (ring * wide(v))) ** FLAT) ** (1 / FLAT)
    return [x, y, centre(v) + ring * deep(v) * near + off]
  }
  const skull = () => surface(56, 56, (a, r) => at(r * Math.PI, (a - 0.5) * Math.PI * 2))
  /** A small ridge that rises from between the eyes to its tip. */
  const nose = () => surface(12, 20, (a, r) => {
    const { from, tip, to, out, half: across } = guide.nose
    const y = from + (to - from) * r
    const high = y < tip ? ((y - from) / (tip - from)) ** 1.7 : 1 - ((y - tip) / (to - tip)) ** 1.4
    const side = a * 2 - 1
    const wing = across * (0.45 + 0.55 * Math.min(1, (y - from) / (tip - from)))
    return front(side * wing * px, middle + vOf(y) * h, (out * high * (1 - Math.abs(side) ** 1.3) - 0.4) * px)
  })
  /** A spot painted on the face. `radius` changes its outline by angle, and `taper` makes its lower half narrower. */
  const spot = (x, y, rx, ry, off, radius = () => 1, taper = 0) => surface(28, 5, (a, r) => {
    const angle = a * Math.PI * 2
    const narrow = 1 - taper * Math.max(0, -Math.sin(angle)) * r
    return front(x + rx * r * radius(angle) * narrow * Math.cos(angle), y + ry * r * radius(angle) * Math.sin(angle), off)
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
    const p = at(down, round)
    return [p[0] + x * out, p[1] + v * out, p[2] + z * out]
  })
  return { front, skull, nose, spot, stroke, cap, middle, h, wide, px, guide }
}

/** Joins [angle, value] pairs, given from the front to the back, into a smooth line that is the same on both sides. */
export const around = (pairs) => (angle) => {
  const a = Math.abs(angle)
  const n = Math.max(1, pairs.findIndex(([to]) => to >= a))
  const [[a0, v0], [a1, v1]] = [pairs[n - 1], pairs[n]]
  return v0 + (v1 - v0) * THREE.MathUtils.smoothstep(a, a0, a1)
}

/** A lock of hair through points, flat against what is around `centre`, that ends in a tip, sharper with a higher `tip`. */
export function lock(points, width, { flat = 0.4, centre = [0, 0.13, 0], root = 0.55, seen = 24, tip = 0.5 } = {}) {
  const line = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const middle = new THREE.Vector3(...centre)
  return surface(10, seen, (a, t) => {
    const [p, along] = [line.getPoint(t), line.getTangent(t)]
    const from = middle.clone().setY(Math.min(p.y, middle.y)) // below the middle of the head it hangs around a line
    const side = p.clone().sub(from).cross(along).normalize()
    const out = along.clone().cross(side).normalize()
    const wide = width * Math.min(root + (1 - root) * Math.min(1, t * 4), Math.max(0, 1 - t ** 3) ** tip)
    const angle = -a * Math.PI * 2
    return p.addScaledVector(side, Math.cos(angle) * wide).addScaledVector(out, Math.sin(angle) * wide * flat).toArray()
  })
}
export const together = (shapes) => mergeGeometries(shapes)

/**
 * Adds the face to a head: materials skin, crease, blush, white, iris, glow, ink, brow, lip and tongue. Gives the joint of the eyes.
 * The joints `Smile` and `Talk` are the closed and the open mouth, and a talk in the game shows one of them.
 */
export function face(put, head, shape, { eye = {}, brow = shape.guide.brow.thick, lashes = false, ears = 1, grin = false } = {}) {
  const { spot, stroke, middle, wide, px, guide: { neck, ear, mouth, brow: { line } } } = shape
  put(head, limb(0.115, neck.half * px, neck.half * 1.03 * px), 'skin', 0, 0.085, -neck.back * px) // under the skull, behind the jaw
  put(head, shape.skull(), 'skin')
  put(head, shape.nose(), 'skin')
  const { apart, wide: rx, high: ry, taper: TAPER, iris: part } = Object.fromEntries(Object.entries({ ...shape.guide.eye, ...eye }).map(([k, v]) => [k, ['taper', 'iris'].includes(k) ? v : v * px]))
  const ey = middle - ry + 0.002 // the lid is halfway down the head
  const eyes = joint('Eyes', head, 0, ey, 0)
  const paint = (geometry, material) => put(eyes, geometry, material, 0, -ey, 0)
  for (const s of [-1, 1]) {
    const x = s * apart
    const iris = x - s * rx * 0.07
    // from the lid down to the tip of the nose, leaning out at the top
    put(head, ball(...ear.half.map((n) => n * px * ears)).rotateX(-0.12).rotateZ(s * -0.3), 'skin', s * (wide(-0.25) * 0.97 + ear.out * px), middle - ear.down * px, -ear.back * px)
    put(head, spot(s * (apart + 0.006), ey - ry - 0.01, 0.015, 0.0065, 0.001), 'blush')
    paint(spot(x, ey, rx, ry, 0.001, undefined, TAPER), 'white')
    paint(spot(iris, ey - ry * 0.02, rx * part, ry * 0.97, 0.002), 'iris')
    paint(spot(iris, ey - ry * 0.42, rx * part * 0.75, ry * 0.45, 0.003), 'glow')
    paint(spot(iris, ey + ry * 0.02, rx * part * 0.46, ry * 0.44, 0.004), 'ink')
    paint(spot(iris - rx * 0.26, ey + ry * 0.4, rx * 0.24, ry * 0.25, 0.005), 'white')
    paint(spot(iris + rx * 0.28, ey - ry * 0.45, rx * 0.12, ry * 0.12, 0.005), 'white')
    const rim = (degrees, out = 1) => {
      const angle = (degrees * Math.PI) / 180
      return [x + s * rx * out * (1 - TAPER * Math.max(0, -Math.sin(angle))) * Math.cos(angle), ey + ry * out * Math.sin(angle)]
    }
    paint(stroke([176, 150, 120, 90, 60, 30, 2].map((a) => rim(a, 1.04)), (t) => 0.003 + (lashes ? 0.005 : 0.004) * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.75)), 0.006), 'ink')
    paint(stroke([-2, -22, -42].map((a) => rim(a, 1.02)), (t) => 0.0035 * (1 - t) + 0.0004, 0.006), 'ink') // the outer corner
    if (lashes) for (const a of [6, 26]) paint(stroke([rim(a, 1), rim(a - 4, 1.16), rim(a + 3, 1.32)], (t) => 0.0055 * (1 - t) + 0.0008, 0.006), 'ink')
    paint(stroke([246, 270, 294].map((a) => rim(a, 1.02)), (t) => 0.0025 * Math.sin(Math.PI * t) + 0.0003, 0.006), 'ink')
    paint(stroke([140, 115, 90, 65, 40].map((a) => rim(a, 1.27)), (t) => 0.0016 * Math.sin(Math.PI * t) + 0.0003, 0.002), 'crease') // of the lid
    put(head, stroke(line.map(([out, up]) => [s * out * px, middle + (up + 1) * px]), (t) => brow * px * Math.min(0.5 + t * 4, 1.15 - 0.9 * t), 0.004), 'brow')
  }
  const my = middle - mouth.down * px
  const [smile, curl] = [mouth.half * px, mouth.curl * px]
  const closed = joint('Smile', head, 0, my, 0)
  if (grin) { // a wide smile that shows the teeth, with its corners up
    const crescent = (w, top, deep, off) => surface(24, 4, (a, r) => {
      const x = a * 2 - 1
      return shape.front(x * w, my + top + 0.0065 * x * x - deep * r * (1 - x * x), off)
    })
    put(closed, crescent(0.0265, 0.0015, 0.0155, 0.002), 'lip', 0, -my, 0)
    put(closed, crescent(0.0225, -0.0005, 0.0105, 0.003), 'white', 0, -my, 0)
  } else
    put(closed, stroke([[-smile, my + curl], [-smile * 0.5, my - curl * 0.2], [0, my - curl * 0.6], [smile * 0.5, my - curl * 0.2], [smile, my + curl]], (t) => 0.0014 + 0.0022 * Math.sin(Math.PI * t), 0.002), 'lip', 0, -my, 0)
  const open = joint('Talk', head, 0, my, 0)
  open.scale.set(0.01, 0.01, 1) // too small to be seen, until a talk
  const upper = (angle) => (Math.sin(angle) > 0 ? 1 - 0.6 * Math.sin(angle) : 1)
  put(open, spot(0, my, 0.018, 0.016, 0.003, upper), 'lip', 0, -my, 0)
  put(open, spot(0, my - 0.0095, 0.0095, 0.005, 0.004), 'tongue', 0, -my, 0)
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
