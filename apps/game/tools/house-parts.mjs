// The textures, materials and pieces that every house is built from.
import * as THREE from 'three'
import { noise, Parts, png, randomFrom } from './glb.mjs'

export const FLOOR = 0.25
export const EAVES = 2.12
export const TOP_OF_WALL = 2.2
export let random = randomFrom(17)
export const vary = (amount = 0.16) => 1 - amount + random() * amount * 2

// ---- textures: grayscale-ish, tinted by each material's color
const grain = noise(3, 6, 64)
const fibre = noise(4, 12, 128)
const stain = noise(5, 4, 4)
export const wood = png(256, (u, v) => {
  const wave = 0.03 * Math.sin(u * Math.PI * 2) + 0.02 * Math.sin(u * Math.PI * 4 + 1)
  const line = grain(u, v + wave)
  const l = 0.56 + 0.32 * line + 0.16 * fibre(u, v + wave) + 0.12 * (stain(u, v) - 0.5) - (line < 0.24 ? 0.16 : 0)
  return [l * 1.04, l, l * 0.94]
})
const cells = Array.from({ length: 36 }, (_, i) => [((i % 6) + 0.2 + random() * 0.6) / 6, (Math.floor(i / 6) + 0.2 + random() * 0.6) / 6, 0.72 + random() * 0.3])
const grit = noise(8, 48, 48)
const moss = noise(9, 5, 5)
export const stone = png(256, (u, v) => {
  const near = cells.map(([x, y, tone]) => {
    const dx = Math.abs(u - x)
    const dy = Math.abs(v - y)
    return [Math.hypot(Math.min(dx, 1 - dx), Math.min(dy, 1 - dy)), tone]
  }).sort((a, b) => a[0] - b[0])
  const joint = Math.min(1, (near[1][0] - near[0][0]) / 0.022)
  const l = (0.42 + 0.58 * joint) * near[0][1] * (0.86 + 0.24 * grit(u, v))
  const green = Math.max(0, moss(u, v) - 0.55) * (1.3 - joint * 0.6)
  return [l * (1 - green * 0.45), l * (1 + green * 0.05), l * (0.92 - green * 0.55)]
})
const speck = noise(12, 64, 64)
const patch = noise(13, 6, 6)
export const clay = png(128, (u, v) => {
  const l = 0.68 + 0.26 * speck(u, v) + 0.22 * (patch(u, v) - 0.5)
  return [l, l * 0.97, l * 0.93]
})

const mat = (name, color, roughness = 0.92) => new THREE.MeshStandardMaterial({ name, color, roughness, metalness: 0, vertexColors: true })
export const WOOD = mat('wood', 0xc99463)
export const DARK = mat('darkwood', 0x9c6e4c)
export const EAVE = mat('roofwood', 0x9c6e4c) // everything named roof turns see-through when Bagus is under it
export const STONE = mat('stone', 0xb3aa98)
export const ROOF = mat('roof', 0xa9604a)
export const RATTAN = mat('rattan', 0xc99a5b)
export const POT = mat('pot', 0x9a5a3e)
export const LEAF = mat('leaf', 0x4f8a45)

export let parts

/** A box whose texture keeps its real size, with the grain along its longest side. */
export function board(material, [w, h, d], [x, y, z], { tint = vary(), turnY = 0, turnX = 0, turnZ = 0, scale = 0.55 } = {}) {
  const g = new THREE.BoxGeometry(w, h, d)
  const size = [w, h, d]
  const long = size.indexOf(Math.max(...size))
  const [position, normal, uv] = ['position', 'normal', 'uv'].map((n) => g.getAttribute(n))
  const [ou, ov] = [random(), random()]
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const n = [normal.getX(i), normal.getY(i), normal.getZ(i)].map(Math.abs)
    const flat = [0, 1, 2].filter((a) => n[a] < 0.5)
    const along = flat.includes(long) ? long : flat[0]
    const across = flat.find((a) => a !== along)
    uv.setXY(i, p[along] * scale + ou, p[across] * scale + ov)
  }
  parts.add(material, g.rotateX(turnX).rotateY(turnY).rotateZ(turnZ).translate(x, y, z), tint)
}
export const round = (material, geometry, [x, y, z], tint = vary(0.1)) => parts.add(material, geometry.translate(x, y, z), tint)

/** Starts a new house. Give a seed to restart the random numbers. */
export function start(seed) {
  if (seed) random = randomFrom(seed)
  parts = new Parts()
  return parts
}

/** A window with a frame and slats. `out` is the direction it looks: [x, z]. */
export function shutters(x, z, out, dy = 0, wide = 0.82) {
  const turnY = Math.atan2(out[0], out[1])
  const at = (side, y, depth) => [x + Math.cos(turnY) * side + out[0] * depth, y, z - Math.sin(turnY) * side + out[1] * depth]
  const first = parts.count()
  board(DARK, [wide + 0.16, 1.12, 0.05], at(0, 1.33, 0.06), { turnY, tint: 0.7 })
  for (const side of [-1, 0, 1]) board(DARK, [0.08, 1.2, 0.09], at((side * wide) / 2, 1.33, 0.09), { turnY, tint: 1.15 })
  for (const y of [0.75, 1.91]) board(DARK, [wide + 0.22, 0.09, 0.11], at(0, y, 0.09), { turnY, tint: 1.15 })
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) board(WOOD, [wide / 2 - 0.08, 0.075, 0.035], at((side * wide) / 4, 0.87 + i * 0.115, 0.1), { turnY, tint: vary(0.1) * 1.1 })
  parts.move(first, 0, dy, 0)
}
export function column(x, z, up) {
  board(STONE, [0.32, 0.16, 0.32], [x, FLOOR + 0.08, z], { tint: 0.95 })
  board(STONE, [0.25, 0.1, 0.25], [x, FLOOR + 0.2, z], { tint: 1.05 })
  board(DARK, [0.15, up - FLOOR - 0.2, 0.15], [x, (up + FLOOR + 0.2) / 2, z], { tint: 1.15 })
  board(DARK, [0.2, 0.1, 0.2], [x, FLOOR + 0.42, z], { tint: 0.95 })
  board(DARK, [0.21, 0.08, 0.21], [x, up - 0.42, z], { tint: 0.95 })
}

const TILE = { wide: 0.25, long: 0.27, rise: 0.05 }

/** Covers a sloping four-sided panel with rows of curved clay tiles that overlap downhill. */
export function tiles(a, b, c, d) {
  const mid = (p, q) => p.clone().lerp(q, 0.5)
  const down = mid(a, b).sub(mid(d, c))
  const right = b.clone().sub(a).add(c).sub(d).normalize() // both edges, as one may be a point
  const up = right.clone().cross(down).normalize()
  if (up.y < 0) up.negate()
  // a closed layer below, so no light shows between the tiles
  const base = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d])
  base.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2))
  parts.add(ROOF, base, 0.42)
  const rows = Math.max(1, Math.round(down.length() / TILE.long))
  for (let j = 0; j < rows; j++) {
    const [low, high] = [j / rows, Math.min(1, (j + 1.25) / rows)]
    const [l0, r0, l1, r1] = [a.clone().lerp(d, low), b.clone().lerp(c, low), a.clone().lerp(d, high), b.clone().lerp(c, high)]
    const n = Math.max(1, Math.round(l0.distanceTo(r0) / TILE.wide))
    for (let i = 0; i < n; i++) {
      const points = []
      const lift = 0.035 + random() * 0.012
      for (const [left, rightEnd, height] of [[l0, r0, lift], [l1, r1, 0.004]]) {
        for (const [t, bow] of [[0, 0], [0.28, 0.85], [0.72, 0.85], [1, 0]]) {
          points.push(left.clone().lerp(rightEnd, (i + t) / n).addScaledVector(up, height + bow * TILE.rise))
        }
      }
      const g = new THREE.BufferGeometry().setFromPoints([...points, ...points.slice(0, 4), ...points.slice(0, 4).map((p) => p.clone().addScaledVector(up, -0.045))])
      const [ou, ov] = [random(), random()]
      const uv = [0, 0.3, 0.7, 1].map((u) => [u * 0.2 + ou, ov])
      g.setAttribute('uv', new THREE.Float32BufferAttribute([...uv, ...uv.map(([u, v]) => [u, v + 0.2]), ...uv, ...uv].flat(), 2))
      const faces = []
      for (let k = 0; k < 3; k++) faces.push(k, k + 1, k + 5, k, k + 5, k + 4, k + 12, k + 13, k + 9, k + 12, k + 9, k + 8)
      g.setIndex(faces)
      // mostly red clay, some old dark tiles, and a little moss near the eaves
      const old = random()
      const tone = old < 0.12 ? 0.62 : vary(0.17)
      const mossy = old > 0.93 && down.y < 0 && a.y < EAVES + 0.1
      parts.add(ROOF, g, mossy ? [tone * 0.72, tone * 0.95, tone * 0.7] : [tone, tone * (0.92 + random() * 0.12), tone * 0.95])
    }
  }
}
/** Rounded ridge tiles along an edge. */
export function ridge(from, to, radius = 0.085) {
  const length = from.distanceTo(to)
  const n = Math.max(1, Math.round(length / 0.26))
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
  for (let i = 0; i < n; i++) {
    const p = from.clone().lerp(to, (i + 0.5) / n)
    const g = new THREE.CylinderGeometry(radius * 0.86, radius, length / n + 0.05, 8).applyQuaternion(turn)
    round(ROOF, g, [p.x, p.y + 0.05, p.z], vary(0.12) * 0.86)
  }
}
/** A pointed clay ornament that leans outward. */
export function finial(p, lean, size = 1) {
  const g = new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.13, 0.08], [0.07, 0.17], [0.1, 0.25], [0.04, 0.37], [0, 0.48]].map(([x, y]) => new THREE.Vector2(x * size, y * size)), 10)
  round(ROOF, g.rotateZ(lean), [p.x, p.y + 0.06, p.z], 0.8)
}
