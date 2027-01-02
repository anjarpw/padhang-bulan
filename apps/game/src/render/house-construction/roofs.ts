/** The roofs: how their tiles look, the tiles and ridges themselves, and the shapes they are laid in. */
import * as THREE from 'three'
import { shiftOf, type At, type HousePlan } from './plan'
import { board, EAVE, mat, parts, PLASTER, random, ROOF, ROOF_TRIM, round, TOP_OF_WALL, vary, WOOD } from './pieces'

type Roof = HousePlan['roofs'][number]
type Point = THREE.Vector3
type Side = 'n' | 'e' | 's' | 'w'
/** How one run of overlapping tiles is laid. */
type Course = { lift: number; rest: number; thick: number; shift: number; colors: Palette; spots?: Palette; long?: number }

const EAVE_Y = TOP_OF_WALL // every roof meets its area's edge at this height, so neighbours join up
const OVER = 0.35
const SIDES: Record<Side, [number, number]> = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }
const ALL = Object.keys(SIDES) as Side[]
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

// The looks a roof can have, by its `textureType`. Each tile takes one of the `tiles` colours, as often as its
// share, then a shade of it up to `spread` lighter or darker. What lies below is in the `trim`, the ridges are in
// the `cap`. A roof with `pans` shows flat tiles of those colours in the channels, between narrower barrels; one with
// `spots` has lichen and moss on some tiles; an `even` one is newly laid, with its joints in line; one of `sheet` is of
// ribbed metal sheets from the eave to the ridge, edged in white
type Palette = [number[], number][]
const palette = (colors: [string, number][]): Palette => colors.map(([color, share]) => [new THREE.Color(color).toArray(), share])
type Extras = { cap?: string; pans?: [string, number][]; spots?: [string, number][]; cover?: number; even?: boolean; sheet?: boolean }
const roofLook = (material: THREE.Material, tiles: [string, number][], trim: string, spread: number, { cap = trim, pans, spots, cover = 0.82, even = false, sheet = false }: Extras = {}) => ({
  material,
  tiles: palette(tiles),
  trim: new THREE.Color(trim).toArray(),
  cap: new THREE.Color(cap).toArray(),
  pans: pans && palette(pans),
  spots: spots && palette(spots),
  spread,
  cover,
  even,
  sheet,
})
const TERRACOTTA: [string, number][] = [['#c4562a', 0.25], ['#a63a1f', 0.25], ['#8b4428', 0.2], ['#552a1c', 0.14], ['#e8cf98', 0.1], ['#dd7c30', 0.06]]
export const ROOFINGS: Record<string, ReturnType<typeof roofLook>> = {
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
  metal: roofLook(mat('roof-metal', 0xffffff, 0.5), [['#8f2335', 0.7], ['#852031', 0.3]], '#7a1d2d', 0.01, { even: true, sheet: true }),
}
let roofing = ROOFINGS.terracotta

/** The look of the roofs built from now on. */
function useRoof(textureType = 'terracotta') {
  if (!ROOFINGS[textureType]) throw new Error(`No roof texture called ${textureType}`)
  roofing = ROOFINGS[textureType]
}
/** The roof's trim colour, as light or dark as `shade`. */
const trim = (shade: number) => roofing.trim.map((c) => c * shade)

/** One tile's colour: `pick`, from 0 to 1, says which of the `colors`. */
function tileColor(pick: number, colors = roofing.tiles) {
  let upTo = 0
  const found = colors.find(([, share]) => pick < (upTo += share)) ?? colors[0]
  const shade = vary(roofing.spread)
  return found[0].map((c) => c * shade)
}

// barrel tiles: long and rounded, in channels that run straight down the slope
const TILE = { wide: 0.29, long: 0.56, rise: 0.09 }
// a ribbed metal sheet: flat, with a ridge down its middle
const RIB = 0.25
const RIBBED = [[0, 0], [0.3, 0], [0.42, 0.75], [0.58, 0.75], [0.7, 0], [1, 0]]
const PROFILE = [[0, 0], [0.2, 0.75], [0.5, 1], [0.8, 0.75], [1, 0]] // across a tile: [how far, how high]

/** Covers a sloping four-sided panel with columns of clay tiles that overlap downhill, cut off at its sloping sides. */
function tiles(a: Point, b: Point, c: Point, d: Point) {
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
  const span = (u: number) => {
    const at = Math.min(right, Math.max(left, u))
    const found: number[] = []
    corners.forEach(([u1, w1], i) => {
      const [u2, w2] = corners[(i + 1) % 4]
      if (u1 === u2) return
      const t = (at - u1) / (u2 - u1)
      if (t >= -1e-6 && t <= 1 + 1e-6) found.push(w1 + (w2 - w1) * t)
    })
    return found.length ? [Math.min(...found), Math.max(...found)] : [0, 0]
  }
  const point = (u: number, w: number, height: number) => a.clone()
    .addScaledVector(along, Math.min(right, Math.max(left, u)))
    .addScaledVector(up, Math.min(span(u)[1], Math.max(span(u)[0], w)))
    .addScaledVector(out, height)

  /**
   * A column of overlapping pieces `wide` across from `u`, shaped by `profile`, each with its lower end lifted by
   * `lift` and its upper end by `rest`. Its joints are `shift` of a piece lower than the next column's.
   */
  const column = (u: number, wide: number, profile: number[][], { lift, rest, thick, shift, colors, spots, long = TILE.long }: Course) => {
    const [low, high] = span(u + wide / 2)
    for (let k = Math.floor((low + shift * long) / long); k * long - shift * long < high - 0.02; k++) {
      const from = k * long - shift * long
      const [w0, w1] = [Math.max(low, from), Math.min(high, from + long * 1.2)]
      if (w1 - w0 < 0.04) continue
      const raised = lift + (roofing.even ? 0 : random() * 0.012)
      const ends = [[w0, raised], [w1, rest]].flatMap(([w, height]) => profile.map(([t, bow]) => point(u + t * wide, w, height + bow * TILE.rise)))
      const n = profile.length
      const g = new THREE.BufferGeometry().setFromPoints([...ends, ...ends.slice(0, n), ...ends.slice(0, n).map((p) => p.clone().addScaledVector(out, -thick))])
      const [ou, ov] = [random(), random()]
      const uv = profile.map(([t]) => [t * 0.2 + ou, ov])
      g.setAttribute('uv', new THREE.Float32BufferAttribute([...uv, ...uv.map(([x, y]) => [x, y + 0.2]), ...uv, ...uv].flat(), 2))
      const faces: number[] = []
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

  if (roofing.sheet) {
    const ribs = Math.max(1, Math.round((right - left) / RIB))
    const wide = (right - left) / ribs
    for (let i = 0; i < ribs; i++) {
      const [low, high] = span(left + (i + 0.5) * wide)
      column(left + i * wide, wide, RIBBED, { lift: 0.02, rest: 0.02, thick: 0.03, shift: 0, colors: roofing.tiles, long: high - Math.min(0, low) + 0.1 })
    }
    return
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
function ridge(from: Point, to: Point, radius = 0.085) {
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
/** The sloping edge of a gable: ridge tiles, or a white board at the side of metal sheets. */
function verge(from: Point, to: Point) {
  if (!roofing.sheet) return ridge(from, to, 0.06)
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
  const m = from.clone().lerp(to, 0.5)
  round(ROOF_TRIM, new THREE.BoxGeometry(0.07, from.distanceTo(to) + 0.06, 0.24).applyQuaternion(turn), [m.x, m.y, m.z], 1)
}
/** A pointed clay ornament that leans outward. */
function finial(p: Point, lean: number, size = 1) {
  if (roofing.sheet) return
  const g = new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.13, 0.08], [0.07, 0.17], [0.1, 0.25], [0.04, 0.37], [0, 0.48]].map(([x, y]) => new THREE.Vector2(x * size, y * size)), 10)
  round(roofing.material, g.rotateZ(lean), [p.x, p.y + 0.06, p.z], trim(0.85))
}

/** A surface of tiles through the four corners, whichever way round they are given. */
function slope(a: Point, b: Point, c: Point, d = c) {
  const normal = b.clone().sub(a).add(c).sub(d).cross(d.clone().add(c).sub(a).sub(b))
  if (normal.y > 0) tiles(a, b, c, d)
  else tiles(b, a, d, c)
}

/** A flat wooden shape seen from both sides, such as the triangle under a gable. */
function panel(points: Point[]) {
  const corners: Point[] = []
  for (let i = 1; i + 1 < points.length; i++) corners.push(points[0], points[i], points[i + 1], points[0], points[i + 1], points[i])
  const g = new THREE.BufferGeometry().setFromPoints(corners)
  g.setAttribute('uv', new THREE.Float32BufferAttribute(corners.flatMap((p) => [(p.x + p.z) * 0.55, p.y * 0.55]), 2))
  parts.add(roofing.sheet ? PLASTER : WOOD, g, roofing.sheet ? 1 : 0.8)
}

function roof({ type, area, pitch = 1, props }: Roof, roofs: Roof[], at: At) {
  useRoof(props?.textureType)
  const [x1, z1, x2, z2] = area
  const [L, , B] = at(x1, 0, z1)
  const [R, , F] = at(x2 + 1, 0, z2 + 1)
  const [mx, mz] = [(L + R) / 2, (B + F) / 2]
  // the neighbouring roofs on one side of this area
  const beside = (side: Side) => {
    const [dx, dz] = SIDES[side]
    return roofs.filter((r) => {
      const [a, b, c, e] = r.area
      if (dx) return a <= (dx > 0 ? x2 + 1 : x1 - 1) && c >= (dx > 0 ? x2 + 1 : x1 - 1) && b <= z2 && e >= z1
      return b <= (dz > 0 ? z2 + 1 : z1 - 1) && e >= (dz > 0 ? z2 + 1 : z1 - 1) && a <= x2 && c >= x1
    })
  }
  const over = Object.fromEntries(ALL.map((s) => [s, beside(s).length ? 0 : OVER])) as Record<Side, number>
  /** The area's rectangle at height y, moved in by `inset`, or out by the overhang. */
  const ring = (inset: number, y: number, out = false) => {
    const o = out ? over : { n: 0, e: 0, s: 0, w: 0 }
    const [l, r, b, f] = [L - o.w + inset, R + o.e - inset, B - o.n + inset, F + o.s - inset]
    return [v(l, y, f), v(r, y, f), v(r, y, b), v(l, y, b)]
  }
  const eaveBoard = (a: Point, b: Point) => {
    const length = a.distanceTo(b)
    const m = a.clone().lerp(b, 0.5)
    board(roofing.sheet ? ROOF_TRIM : EAVE, [length, roofing.sheet ? 0.26 : 0.09, 0.05], [m.x, m.y - (roofing.sheet ? 0.12 : 0.05), m.z], { turnY: -Math.atan2(b.z - a.z, b.x - a.x), tint: 1 })
  }
  // wooden ceiling, so the underside isn't see-through
  board(roofing.sheet ? ROOF_TRIM : EAVE, [R - L, 0.03, F - B], [mx, EAVE_Y - (roofing.sheet ? 0.1 : 0.02), mz], { tint: roofing.sheet ? 0.9 : 0.6 })

  if (type === 'pyramid' || type === 'joglo') {
    const s = Math.min(R - L, F - B) / 2
    const steps = type === 'joglo' ? [[0.3, 0.16], [0.56, 0.36], [0.76, 0.68], [0.94, 1.05]] : [[1, 0.65]]
    const rings = [ring(0, EAVE_Y - 0.1, true), ...steps.map(([i, h]) => ring(i * s, EAVE_Y + (h > 0.36 ? 0.36 + (h - 0.36) * pitch : h) * s))]
    for (let r = 0; r + 1 < rings.length; r++) {
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4
        slope(rings[r][k], rings[r][n], rings[r + 1][n], rings[r + 1][k])
        ridge(rings[r][k], rings[r + 1][k], 0.07)
      }
    }
    const top = rings.at(-1)!
    // the steps stop just short of the middle, so close what is left open
    const gap = [top[1].x - top[0].x, top[0].z - top[3].z]
    if (Math.min(...gap) > 0.01) board(roofing.material, [gap[0] + 0.04, 0.05, gap[1] + 0.04], [mx, top[0].y, mz], { tint: trim(0.75) })
    const [a, b] = R - L >= F - B ? [top[0].clone().lerp(top[3], 0.5), top[1].clone().lerp(top[2], 0.5)] : [top[0].clone().lerp(top[1], 0.5), top[3].clone().lerp(top[2], 0.5)]
    if (a.distanceTo(b) > 0.2) ridge(a, b, 0.1)
    finial(a, 0.2, 0.8)
    if (a.distanceTo(b) > 0.2) finial(b, -0.2, 0.8)
    for (let k = 0; k < 4; k++) eaveBoard(rings[0][k], rings[0][(k + 1) % 4])
  } else if (type.startsWith('side-')) {
    const low = type.at(-1) as Side
    const [dx, dz] = SIDES[low]
    const height = (p: Point) => EAVE_Y + 0.35 * pitch * (dx > 0 ? R - p.x : dx < 0 ? p.x - L : dz > 0 ? F - p.z : p.z - B)
    const [a, b, c, d] = ring(0, 0, true).map((p) => p.setY(height(p)))
    const byside: Record<Side, [Point, Point]> = { s: [a, b], e: [b, c], n: [c, d], w: [d, a] }
    const opposite = ({ n: 's', s: 'n', e: 'w', w: 'e' } as const)[low]
    slope(...byside[low], ...byside[opposite])
    eaveBoard(...byside[low])
    // wood under the three raised sides, where nothing else covers them
    const [ia, ib, ic, id] = ring(0, EAVE_Y)
    const flat: Record<Side, [Point, Point]> = { s: [ia, ib], e: [ib, ic], n: [ic, id], w: [id, ia] }
    for (const side of ALL) {
      // the high side also shows above a lower neighbour
      const bare = over[side] || (side === opposite && !beside(side).some((r) => r.type.startsWith('side')))
      if (side === low || !bare) continue
      const [p, q] = flat[side]
      panel([p, q, q.clone().setY(height(q)), p.clone().setY(height(p))])
      ridge(...byside[side], 0.06)
    }
  } else {
    // prisms: each side of the area either has an arm running out to it, or closes with a slope
    const facing = type.slice('prism-'.length)
    const centre = facing === 'center'
    const arms: Side[] = centre
      ? ALL.filter((s) => beside(s).some((r) => r.type.startsWith('prism')))
      : facing === 'n' || facing === 's' ? ['n', 's'] : ['e', 'w']
    const half = centre ? Math.min(R - L, F - B) / 2 : (arms[0] === 'n' ? R - L : F - B) / 2
    const [peak, edge] = [EAVE_Y + 0.6 * half, EAVE_Y - 0.6 * OVER]
    const O = v(mx, peak, mz)
    // corners and middle of each side, at the roof's edge
    const [l, r, b, f] = [L - over.w, R + over.e, B - over.n, F + over.s]
    const corner = (x: number, z: number, acrossX: boolean) => v(x, (acrossX ? x === L - OVER || x === R + OVER : z === B - OVER || z === F + OVER) ? edge : EAVE_Y, z)
    const sides = {
      n: { ends: [[l, b], [r, b]], mid: [mx, b], acrossX: true },
      s: { ends: [[l, f], [r, f]], mid: [mx, f], acrossX: true },
      w: { ends: [[l, b], [l, f]], mid: [l, mz], acrossX: false },
      e: { ends: [[r, b], [r, f]], mid: [r, mz], acrossX: false },
    }
    for (const [side, { ends, mid, acrossX }] of Object.entries(sides) as [Side, (typeof sides)['n']][]) {
      if (arms.includes(side)) {
        const m = v(mid[0], peak, mid[1])
        ridge(O, m, 0.1)
        // the gable end, unless another roof carries on from here
        if (!over[side]) continue
        const [dx, dz] = SIDES[side]
        const [wx, wz] = [dx ? (dx > 0 ? R : L) : mx, dz ? (dz > 0 ? F : B) : mz]
        const across = dx ? [v(wx, EAVE_Y, B), v(wx, EAVE_Y, F)] : [v(L, EAVE_Y, wz), v(R, EAVE_Y, wz)]
        panel([...across, v(wx, peak - 0.03, wz)])
        finial(m, dx ? -dx * 0.25 : 0, 0.7)
        for (const [x, z] of ends) verge(corner(x, z, acrossX), m)
      } else {
        const [a, c] = ends.map(([x, z]) => v(x, over[side] ? edge : EAVE_Y, z))
        eaveBoard(a, c)
      }
    }
    // Each quarter of the area. An arm gives it a rectangle of tiles falling away from the arm's ridge. Where two
    // arms meet, their rectangles cross and form the valley. A quarter with no arm is a hipped outer corner.
    for (const [p, q, x, z] of [['n', 'w', l, b], ['n', 'e', r, b], ['s', 'e', r, f], ['s', 'w', l, f]] as [Side, Side, number, number][]) {
      const tip = corner(x, z, true)
      if (arms.includes(q)) {
        const y = over[p] ? edge : EAVE_Y // the ridge runs east-west
        slope(v(mx, y, z), v(x, y, z), v(x, peak, mz), O)
      }
      if (arms.includes(p)) {
        const y = over[q] ? edge : EAVE_Y // the ridge runs north-south
        slope(v(x, y, mz), v(x, y, z), v(mx, peak, z), O)
      }
      if (!arms.includes(p) && !arms.includes(q)) {
        slope(v(mx, tip.y, z), tip, O)
        slope(v(x, tip.y, mz), tip, O)
      }
      if (arms.includes(p) === arms.includes(q)) ridge(tip, O, 0.07)
    }
  }
}

/** A roof, built at the usual eave and then stretched and shifted as its props say. */
export function fitted(r: Roof, roofs: Roof[], at: At) {
  const first = parts.count()
  roof(r, roofs, at)
  parts.stretch(first, EAVE_Y, r.props?.['y-scale'] ?? 1, shiftOf(r))
}
