// The textures, materials and pieces that every house is built from.
import * as THREE from 'three'
import { noise, Parts, png, randomFrom } from './glb.mjs'

export const FLOOR = 0.25
export const TOP_OF_WALL = 2.2
export let random = randomFrom(17)
export const vary = (amount = 0.08) => 1 - amount + random() * amount * 2

// ---- textures, drawn like a cartoon: flat colour in simple shapes, as the trees are, and no grain
// grayscale-ish, tinted by each material's color
const bend = noise(4, 5, 3)
// a few long lines of grain that wander, each [where across, how thick, which way it bends]
const GRAIN = [[0.08, 0.016, 1], [0.27, 0.01, -1], [0.45, 0.018, 1], [0.66, 0.009, -1], [0.84, 0.014, 1]]
export const wood = png(256, (u, v) => {
  const away = (at) => Math.abs(((((v - at) % 1) + 1.5) % 1) - 0.5)
  const wave = 0.035 * (bend(u, 0.3) - 0.5) * 2
  const line = GRAIN.some(([at, thick, way]) => away(at + wave * way) < thick)
  const band = away(0.56 + wave) < 0.09 || away(0.17 - wave) < 0.06 // broad, paler streaks
  const l = line ? 0.66 : band ? 0.92 : 0.83
  return [l * 1.04, l, l * 0.94]
})
const cells = Array.from({ length: 25 }, (_, i) => [((i % 5) + 0.2 + random() * 0.6) / 5, (Math.floor(i / 5) + 0.2 + random() * 0.6) / 5, [0.76, 0.86, 0.96][Math.floor(random() * 3)]])
export const stone = png(256, (u, v) => {
  const near = cells.map(([x, y, tone]) => {
    const dx = Math.abs(u - x)
    const dy = Math.abs(v - y)
    return [Math.hypot(Math.min(dx, 1 - dx), Math.min(dy, 1 - dy)), tone]
  }).sort((a, b) => a[0] - b[0])
  const l = near[1][0] - near[0][0] < 0.018 ? 0.48 : near[0][1]
  return [l, l, l * 0.93]
})
export const clay = png(16, () => [0.95, 0.92, 0.88])

// bricks a quarter of a tile long, eight courses to a unit
export const brick = png(256, (u, v) => {
  const row = Math.floor(v * 8)
  const along = u * 4 + (row % 2) * 0.5
  const joint = along % 1 < 0.07 || (v * 8) % 1 < 0.14
  const tone = [0.86, 0.94, 1.02][(row * 7 + (Math.floor(along) % 4) * 5) % 3]
  return joint ? [0.8, 0.74, 0.66] : [0.7 * tone, 0.32 * tone, 0.22 * tone]
})
/**
 * Floor tiles half a unit square, with grout between them. `paint(x, y, odd, u, v)` colours a tile: x and y run from
 * -0.5 to 0.5 across it, and `odd` is every other one, as on a chess board.
 */
const tiling = (grout, paint) => png(256, (u, v) => {
  const [x, y] = [(u * 2) % 1, (v * 2) % 1]
  const odd = (Math.floor(u * 2) + Math.floor(v * 2)) % 2 === 1
  return x < 0.035 || y < 0.035 ? grout : paint(x - 0.5, y - 0.5, odd)
})
/** The kinds of floor tile, by their `textureType`. */
export const TILES = {
  white: tiling([0.6, 0.6, 0.58], (x, y, odd) => (odd ? [0.97, 0.97, 0.95] : [0.91, 0.91, 0.89])),
  // with a paler corner, where the light catches the glaze
  gray: tiling([0.3, 0.31, 0.33], (x, y, odd) => {
    const l = (odd ? 0.6 : 0.53) + (x + y < -0.55 ? 0.1 : 0)
    return [l * 0.97, l, l * 1.04]
  }),
  checker: tiling([0.45, 0.45, 0.45], (x, y, odd) => (odd ? [0.1, 0.1, 0.11] : [0.95, 0.94, 0.9])),
  terracotta: tiling([0.78, 0.72, 0.62], (x, y, odd) => (odd ? [0.74, 0.38, 0.23] : [0.66, 0.32, 0.2])),
  // a diamond in the middle of each, in the two colours the other way round
  motif: tiling([0.45, 0.42, 0.38], (x, y, odd) => (odd === Math.abs(x) + Math.abs(y) < 0.2 ? [0.88, 0.82, 0.66] : [0.22, 0.45, 0.42])),
}

const mat = (name, color, roughness = 0.92) => new THREE.MeshStandardMaterial({ name, color, roughness, metalness: 0, vertexColors: true })
export const WOOD = mat('wood', 0xc99463)
export const DARK = mat('darkwood', 0x9c6e4c)
export const EAVE = mat('roofwood', 0x9c6e4c) // everything named roof turns see-through when Bagus is under it
export const STONE = mat('stone', 0xb3aa98)
export const ROOF = mat('roof', 0xffffff)
export const BRICK = mat('wall-brick', 0xffffff)
export const WALL_STONE = mat('wall-stone', 0x8d93a0)
export const FLOOR_WOOD = mat('floor-wood', 0xdcab6c, 0.7)
export const FLOOR_TILES = Object.fromEntries(Object.keys(TILES).map((kind) => [kind, mat(`floor-tiles-${kind}`, 0xffffff, 0.45)]))

// The looks a roof can have, by its `textureType`. Each tile takes one of the `tiles` colours, as often as its
// share, then a shade of it up to `spread` lighter or darker. What lies below is in the `trim`, the ridges are in
// the `cap`. A roof with `pans` shows flat tiles of those colours in the channels, between narrower barrels; one with
// `spots` has lichen and moss on some tiles; an `even` one is newly laid, with its joints in line
const palette = (colors) => colors.map(([color, share]) => [new THREE.Color(color).toArray(), share])
const roofLook = (material, tiles, trim, spread, { cap = trim, pans, spots, cover = 0.82, even = false } = {}) => ({
  material,
  tiles: palette(tiles),
  trim: new THREE.Color(trim).toArray(),
  cap: new THREE.Color(cap).toArray(),
  pans: pans && palette(pans),
  spots: spots && palette(spots),
  spread,
  cover,
  even,
})
const TERRACOTTA = [['#c4562a', 0.25], ['#a63a1f', 0.25], ['#8b4428', 0.2], ['#552a1c', 0.14], ['#e8cf98', 0.1], ['#dd7c30', 0.06]]
const ROOFINGS = {
  terracotta: roofLook(ROOF, TERRACOTTA, '#8a3f28', 0.02, { cap: '#c9a675' }),
  // long weathered: grey tiles with orange lichen, and moss here and there
  mossy: roofLook(mat('roof-mossy', 0xffffff, 1), [['#655b54', 0.34], ['#80746a', 0.26], ['#4a423e', 0.24], ['#99897d', 0.16]], '#463c36', 0.03,
    { cap: '#75685c', spots: [['#c8782c', 0.6], ['#a1a55c', 0.4]] }),
  dark: roofLook(mat('roof-dark', 0xffffff), [['#5e3d35', 0.4], ['#472e29', 0.3], ['#2c1f1c', 0.18], ['#7a5044', 0.12]], '#4a302a', 0.02),
  'glazed-red': roofLook(mat('roof-glazed', 0xffffff, 0.2), [['#8e2d22', 0.7], ['#7a221a', 0.2], ['#9a382a', 0.1]], '#6e1f17', 0.01, { even: true }),
  old: roofLook(mat('roof-old', 0xffffff, 1), [['#77634e', 0.34], ['#94805f', 0.26], ['#564536', 0.22], ['#a89878', 0.1], ['#a8603a', 0.08]], '#5a3c2c', 0.03,
    { cap: '#86735a', pans: [['#cd6c3c', 0.5], ['#bb5a30', 0.3], ['#9c4a2a', 0.2]], cover: 0.6 }),
  // much repaired, with whatever tiles were to hand
  patched: roofLook(mat('roof-patched', 0xffffff), [['#c4562a', 0.18], ['#a63a1f', 0.14], ['#e8cf98', 0.1], ['#80746a', 0.18], ['#564536', 0.14], ['#94805f', 0.12], ['#8e2d22', 0.14]], '#5a3c2c', 0.02,
    { cap: '#a8906c' }),
}
export let roofing = ROOFINGS.terracotta

/** The look of the roofs built from now on. */
export function useRoof(textureType = 'terracotta') {
  if (!ROOFINGS[textureType]) throw new Error(`No roof texture called ${textureType}`)
  roofing = ROOFINGS[textureType]
}
/** The roof's trim colour, as light or dark as `shade`. */
export const trim = (shade) => roofing.trim.map((c) => c * shade)

/** One tile's colour: `pick`, from 0 to 1, says which of the `colors`. */
function tileColor(pick, colors = roofing.tiles) {
  let upTo = 0
  const found = colors.find(([, share]) => pick < (upTo += share)) ?? colors[0]
  const shade = vary(roofing.spread)
  return found[0].map((c) => c * shade)
}
export const RATTAN = mat('rattan', 0xc99a5b)
export const POT = mat('pot', 0x9a5a3e)
export const LEAF = mat('leaf', 0x4f8a45)

export let parts

/** A box whose texture keeps its real size, with the grain along its longest side. */
export function board(material, [w, h, d], [x, y, z], { tint = vary(), turnY = 0, turnX = 0, turnZ = 0, scale = 0.55, grain, offset = true } = {}) {
  const g = new THREE.BoxGeometry(w, h, d)
  const size = [w, h, d]
  // the axis the texture runs along: the longest side, unless one is given, as for courses of brick
  const long = grain ?? size.indexOf(Math.max(...size))
  const [position, normal, uv] = ['position', 'normal', 'uv'].map((n) => g.getAttribute(n))
  // without an offset, pieces laid side by side carry on each other's pattern
  const [ou, ov] = offset ? [random(), random()] : [0, 0]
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
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) board(WOOD, [wide / 2 - 0.08, 0.2, 0.035], at((side * wide) / 4, 0.95 + i * 0.255, 0.1), { turnY, tint: vary(0.04) * 1.1 })
  parts.move(first, 0, dy, 0)
}
export function column(x, z, up) {
  board(STONE, [0.32, 0.16, 0.32], [x, FLOOR + 0.08, z], { tint: 0.95 })
  board(STONE, [0.25, 0.1, 0.25], [x, FLOOR + 0.2, z], { tint: 1.05 })
  board(DARK, [0.15, up - FLOOR - 0.2, 0.15], [x, (up + FLOOR + 0.2) / 2, z], { tint: 1.15 })
  board(DARK, [0.2, 0.1, 0.2], [x, FLOOR + 0.42, z], { tint: 0.95 })
  board(DARK, [0.21, 0.08, 0.21], [x, up - 0.42, z], { tint: 0.95 })
}

// barrel tiles: long and rounded, in channels that run straight down the slope
const TILE = { wide: 0.29, long: 0.56, rise: 0.09 }
const PROFILE = [[0, 0], [0.2, 0.75], [0.5, 1], [0.8, 0.75], [1, 0]] // across a tile: [how far, how high]

/** Covers a sloping four-sided panel with columns of clay tiles that overlap downhill, cut off at its sloping sides. */
export function tiles(a, b, c, d) {
  const along = b.clone().sub(a).add(c).sub(d).normalize() // both edges, as one may be a point
  const up = d.clone().add(c).sub(a).sub(b)
  up.addScaledVector(along, -up.dot(along)).normalize()
  const out = along.clone().cross(up).normalize()
  if (out.y < 0) out.negate()
  // a closed layer below, so no light shows between the tiles
  const base = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d])
  base.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2))
  parts.add(roofing.material, base, trim(0.42))

  // the panel laid flat: u along the eave, w up the slope
  const corners = [a, b, c, d].map((p) => [p.clone().sub(a).dot(along), p.clone().sub(a).dot(up)])
  const [left, right] = [Math.min(...corners.map(([u]) => u)), Math.max(...corners.map(([u]) => u))]
  /** Where the panel starts and ends up the slope, at `u`. */
  const span = (u) => {
    const at = Math.min(right, Math.max(left, u))
    const found = []
    corners.forEach(([u1, w1], i) => {
      const [u2, w2] = corners[(i + 1) % 4]
      if (u1 === u2) return
      const t = (at - u1) / (u2 - u1)
      if (t >= -1e-6 && t <= 1 + 1e-6) found.push(w1 + (w2 - w1) * t)
    })
    return found.length ? [Math.min(...found), Math.max(...found)] : [0, 0]
  }
  const point = (u, w, height) => a.clone()
    .addScaledVector(along, Math.min(right, Math.max(left, u)))
    .addScaledVector(up, Math.min(span(u)[1], Math.max(span(u)[0], w)))
    .addScaledVector(out, height)

  /**
   * A column of overlapping pieces `wide` across from `u`, shaped by `profile`, each with its lower end lifted by
   * `lift` and its upper end by `rest`. Its joints are `shift` of a piece lower than the next column's.
   */
  const column = (u, wide, profile, { lift, rest, thick, shift, colors, spots }) => {
    const [low, high] = span(u + wide / 2)
    for (let k = Math.floor((low + shift * TILE.long) / TILE.long); k * TILE.long - shift * TILE.long < high - 0.02; k++) {
      const from = k * TILE.long - shift * TILE.long
      const [w0, w1] = [Math.max(low, from), Math.min(high, from + TILE.long * 1.2)]
      if (w1 - w0 < 0.04) continue
      const raised = lift + (roofing.even ? 0 : random() * 0.012)
      const ends = [[w0, raised], [w1, rest]].flatMap(([w, height]) => profile.map(([t, bow]) => point(u + t * wide, w, height + bow * TILE.rise)))
      const n = profile.length
      const g = new THREE.BufferGeometry().setFromPoints([...ends, ...ends.slice(0, n), ...ends.slice(0, n).map((p) => p.clone().addScaledVector(out, -thick))])
      const [ou, ov] = [random(), random()]
      const uv = profile.map(([t]) => [t * 0.2 + ou, ov])
      g.setAttribute('uv', new THREE.Float32BufferAttribute([...uv, ...uv.map(([x, y]) => [x, y + 0.2]), ...uv, ...uv].flat(), 2))
      const faces = []
      // the top, then the lip at the lower end
      for (let i = 0; i + 1 < n; i++) faces.push(i, i + 1, i + n + 1, i, i + n + 1, i + n, i + 3 * n, i + 3 * n + 1, i + 2 * n + 1, i + 3 * n, i + 2 * n + 1, i + 2 * n)
      g.setIndex(faces)
      parts.add(roofing.material, g, tileColor(random(), colors))
      if (!spots || random() > 0.3) continue
      // a patch of lichen or moss, lying on the crown of the tile
      const f = 0.1 + random() * 0.7
      const patch = point(u + wide * (0.35 + random() * 0.3), w0 + f * (w1 - w0), raised + (rest - raised) * f + TILE.rise + 0.004)
      const flat = new THREE.CircleGeometry(0.05 + random() * 0.025, 7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out))
      round(roofing.material, flat, [patch.x, patch.y, patch.z], tileColor(random(), spots))
    }
  }

  const count = Math.max(1, Math.round((right - left) / TILE.wide))
  const pitch = (right - left) / count
  const wide = pitch * roofing.cover
  for (let i = 0; i < count; i++) {
    const u = left + i * pitch + (pitch - wide) / 2
    column(u, wide, PROFILE, { lift: 0.035, rest: 0.004, thick: 0.045, shift: roofing.even ? 0 : random() * 0.5, colors: roofing.tiles, spots: roofing.spots })
    if (!roofing.pans) continue
    // the flat tiles in the channel to its right, or on both sides of the first one
    for (const gap of i ? [i + 1] : [0, 1]) {
      column(left + gap * pitch - (pitch - wide) / 2 - 0.01, pitch - wide + 0.02, [[0, 0], [1, 0]], { lift: 0.03, rest: 0.008, thick: 0.025, shift: random() * 0.5, colors: roofing.pans })
    }
  }
}
/** Rounded ridge tiles along an edge. */
export function ridge(from, to, radius = 0.085) {
  const length = from.distanceTo(to)
  const n = Math.max(1, Math.round(length / 0.5))
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
  for (let i = 0; i < n; i++) {
    const p = from.clone().lerp(to, (i + 0.5) / n)
    const g = new THREE.CylinderGeometry(radius * 0.92, radius * 1.2, length / n + 0.02, 8).applyQuaternion(turn)
    const shade = vary(0.04)
    round(roofing.material, g, [p.x, p.y + 0.07, p.z], roofing.cap.map((c) => c * shade))
  }
}
/** A pointed clay ornament that leans outward. */
export function finial(p, lean, size = 1) {
  const g = new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.13, 0.08], [0.07, 0.17], [0.1, 0.25], [0.04, 0.37], [0, 0.48]].map(([x, y]) => new THREE.Vector2(x * size, y * size)), 10)
  round(roofing.material, g.rotateZ(lean), [p.x, p.y + 0.06, p.z], trim(0.85))
}
