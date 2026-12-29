// Builds a .glb for every house in src/world/plans.json. Run: npm run make:plans
//
// A plan has three layers, all counted in tiles, with z = 0 at the back:
//   foundation [width, depth], and `floor`: stones, wood or tiles; floorProps.textureType is white, gray, checker,
//              terracotta or motif tiles
//   rooms      [x1, z1, x2, z2] per room, both ends included, with `walls`: woodwall, brickwall or stonewall
//   roofs      { type, area: [x1, z1, x2, z2], pitch, props } where `pitch` (default 1) makes it steeper or flatter,
//              and props.textureType is terracotta, mossy, dark, glazed-red, old or
//              patched; props['y-shift'] raises (or lowers) a
//              roof and props['y-scale'] stretches its height, so that neighbours fit. Walls and columns reach up to it
//   items      { item, at: [x, z], facing } add-ons such as doors and chairs, see house-items.mjs. `at` is a
//              point measured in tiles from the back left corner, so [0.5, 0.5] is the middle of the first tile.
//              facing is N, NE, E, SE, S, SW, W or NW. A plan with a double-door gets no automatic doors.
// Roof types: pyramid, joglo, prism-n/e/s/w (ridged, gable end facing that way),
// prism-center (joins the prisms that touch it: L, T or +), side-n/e/s/w (one slope, low on that side).
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { writeGlb } from './glb.mjs'
import { addItem } from './house-items.mjs'
import {
  board, BRICK, brick, clay, column, DARK, EAVE, finial, FLOOR, FLOOR_TILES, FLOOR_WOOD, parts,
  ridge, roofing, shutters, start, STONE, stone, tiles, TILES, TOP_OF_WALL, trim, useRoof, vary, WALL_STONE, WOOD, wood,
} from './house-parts.mjs'

const EAVE_Y = TOP_OF_WALL // every roof meets its area's edge at this height, so neighbours join up
const OVER = 0.35
const SIDES = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }
// the walls that are one face of masonry between the timbers; a wooden wall is made of planks instead
const MASONRY = { woodwall: null, brickwall: BRICK, stonewall: WALL_STONE }
const FLOORS = ['stones', 'wood', 'tiles']
const v = (x, y, z) => new THREE.Vector3(x, y, z)

const inside = ([x1, z1, x2, z2], x, z) => x >= x1 && x <= x2 && z >= z1 && z <= z2

function check(name, { foundation: [w, d], floor, floorProps, walls, rooms, roofs }) {
  if (!FLOORS.includes(floor)) throw new Error(`${name}: no floor called ${floor}`)
  if (floor === 'tiles' && !(floorProps?.textureType in TILES)) throw new Error(`${name}: no tiles called ${floorProps?.textureType}`)
  if (!(walls in MASONRY)) throw new Error(`${name}: no walls called ${walls}`)
  for (const [label, areas] of [['rooms', rooms], ['roofs', roofs.map((r) => r.area)]]) {
    for (const [i, a] of areas.entries()) {
      const [x1, z1, x2, z2] = a
      if (x1 < 0 || z1 < 0 || x2 >= w || z2 >= d || x1 > x2 || z1 > z2) throw new Error(`${name}: ${label} [${a}] is not on the foundation`)
      for (const b of areas.slice(i + 1)) {
        if (x1 <= b[2] && b[0] <= x2 && z1 <= b[3] && b[1] <= z2) throw new Error(`${name}: ${label} [${a}] and [${b}] overlap`)
      }
    }
  }
}

/** A surface of tiles through the four corners, whichever way round they are given. */
function slope(a, b, c, d = c) {
  const normal = b.clone().sub(a).add(c).sub(d).cross(d.clone().add(c).sub(a).sub(b))
  if (normal.y > 0) tiles(a, b, c, d)
  else tiles(b, a, d, c)
}

/** A flat wooden shape seen from both sides, such as the triangle under a gable. */
function panel(points) {
  const corners = []
  for (let i = 1; i + 1 < points.length; i++) corners.push(points[0], points[i], points[i + 1], points[0], points[i + 1], points[i])
  const g = new THREE.BufferGeometry().setFromPoints(corners)
  g.setAttribute('uv', new THREE.Float32BufferAttribute(corners.flatMap((p) => [(p.x + p.z) * 0.55, p.y * 0.55]), 2))
  parts.add(WOOD, g, 0.8)
}

/** Walls go on the tile edges around each room. Touching rooms share them. */
function walls({ foundation: [w, d], walls: style, rooms, roofs, items = [] }, at) {
  const masonry = MASONRY[style]
  // a wall reaches up to the higher of the roofs over its two tiles: below a roof that isn't shifted it is the usual height
  const topOf = (e) => {
    const shifts = [e.a, e.b].flatMap((t) => roofs.filter((r) => inside(r.area, ...t)).map(shiftOf))
    return TOP_OF_WALL + (shifts.length ? Math.max(...shifts) : 0)
  }
  // the stretches of wall a double door stands in front of: 2 tiles, along the way it does not face
  const listed = items.filter((i) => i.item === 'double-door').map(({ at: [x, z], facing }) => {
    if (!'NESW'.includes(facing) || facing.length !== 1) throw new Error(`A door faces N, E, S or W, not ${facing}`)
    return facing === 'N' || facing === 'S' ? { axis: 'x', line: z, mid: x } : { axis: 'z', line: x, mid: z }
  })
  const behindDoor = ({ x, z, axis }) => {
    const [start, line] = axis === 'x' ? [x, z] : [z, x]
    const door = listed.find((o) => o.axis === axis && o.line === line && start < o.mid + 1 && start + 1 > o.mid - 1)
    return door && { whole: start >= door.mid - 1 && start + 1 <= door.mid + 1, inside: (p) => Math.abs(p - door.mid) < 1 }
  }
  const roomAt = (x, z) => rooms.findIndex((r) => inside(r, x, z))
  const edges = new Map() // "x,z,axis" -> the two tiles it separates
  for (const [x1, z1, x2, z2] of rooms) {
    for (let x = x1; x <= x2; x++) for (const z of [z1, z2 + 1]) edges.set(`${x},${z},x`, { x, z, axis: 'x', a: [x, z - 1], b: [x, z] })
    for (let z = z1; z <= z2; z++) for (const x of [x1, x2 + 1]) edges.set(`${x},${z},z`, { x, z, axis: 'z', a: [x - 1, z], b: [x, z] })
  }
  const onFloor = ([x, z]) => x >= 0 && z >= 0 && x < w && z < d
  const open = (t) => onFloor(t) && roomAt(...t) < 0

  // one door per room: onto open floor if it can, preferably facing the front
  const doors = new Set()
  rooms.forEach((_, i) => {
    if (listed.length) return
    const mine = [...edges].filter(([, e]) => (roomAt(...e.a) === i) !== (roomAt(...e.b) === i))
    const score = ([, e]) => {
      const other = roomAt(...e.a) === i ? e.b : e.a
      const front = e.axis === 'x' && roomAt(...e.a) === i
      return (open(other) ? 100 : roomAt(...other) >= 0 ? 50 : 0) + (front ? 10 : 0)
    }
    const best = Math.max(...mine.map(score))
    const choices = mine.filter((m) => score(m) === best)
    doors.add(choices[Math.floor((choices.length - 1) / 2)][0])
  })

  // the ways the walls run into each point: a post stands where they turn or end
  const ways = new Map()
  for (const e of edges.values()) {
    for (const t of [0, 1]) {
      const p = e.axis === 'x' ? `${e.x + t},${e.z}` : `${e.x},${e.z + t}`
      ways.set(p, [...(ways.get(p) ?? []), e.axis])
    }
  }
  const posts = new Map() // by their point, the height of the highest wall there
  for (const [key, e] of edges) {
    const along = e.axis === 'x' ? [1, 0] : [0, 1]
    const turnY = e.axis === 'x' ? 0 : -Math.PI / 2
    const point = (t, y) => at(e.x + along[0] * t, y, e.z + along[1] * t)
    const covered = behindDoor(e)
    for (const t of [0, 1]) {
      // no post in the middle of a double door
      if (covered?.inside((e.axis === 'x' ? e.x : e.z) + t)) continue
      const p = `${e.x + along[0] * t},${e.z + along[1] * t}`
      posts.set(p, Math.max(posts.get(p) ?? 0, topOf(e)))
    }
    const top = topOf(e)
    const high = top - FLOOR
    if (doors.has(key)) {
      board(DARK, [0.72, 1.7, 0.05], point(0.5, FLOOR + 0.85), { turnY, tint: 0.55 })
      board(WOOD, [0.62, 1.62, 0.09], point(0.5, FLOOR + 0.82), { turnY, tint: 1.15 })
      for (const t of [0.09, 0.91]) board(DARK, [0.14, high - 0.02, 0.13], point(t, FLOOR + (high - 0.02) / 2), { turnY })
      // a wall trimmed by a lowered roof has no room above the door
      if (high > 1.77) board(WOOD, [0.7, high - 1.75, 0.07], point(0.5, FLOOR + 1.7 + (high - 1.75) / 2), { turnY })
    } else if (masonry) {
      const laid = { turnY, tint: 1, scale: style === 'brickwall' ? 1 : 0.7, grain: 0, offset: false }
      board(masonry, [1, high - 0.02, 0.1], point(0.5, FLOOR + (high - 0.02) / 2), laid)
    } else {
      for (let i = 0; i < 4; i++) board(WOOD, [0.232, high - 0.03, 0.07], point((i + 0.5) / 4, FLOOR + (high - 0.03) / 2), { turnY })
      board(DARK, [1, high - 0.02, 0.03], point(0.5, FLOOR + (high - 0.02) / 2), { turnY, tint: 0.45 })
    }
    for (const [y, h] of [[FLOOR + 0.09, 0.18], [top - 0.09, 0.16]]) {
      if (y < 1 && (doors.has(key) || covered?.whole)) continue
      board(DARK, [1, h, 0.15], point(0.5, y), { turnY })
    }
    // a window on every other outside stretch, and fewer in masonry, so that it shows
    const outward = [e.a, e.b].find((t) => roomAt(...t) < 0)
    if (outward && !doors.has(key) && !covered && (e.x + e.z) % (masonry ? 3 : 2) === 1) {
      const sign = outward === e.b ? 1 : -1
      const [x, , z] = point(0.5, 0)
      shutters(x, z, e.axis === 'x' ? [0, sign] : [sign, 0], -0.05, 0.62)
    }
  }
  for (const [p, top] of posts) {
    // a timber wall has a post at every tile; masonry stands by itself between its corners
    const met = ways.get(p)
    if (masonry && met.length === 2 && met[0] === met[1]) continue
    const [x, z] = p.split(',').map(Number)
    board(DARK, [0.2, top - FLOOR, 0.2], at(x, (top + FLOOR) / 2, z))
  }
}

/** Columns along the outer edge of roofed open floor: at every corner, and every second tile between. */
function columns({ rooms, roofs }, at) {
  const roofed = (x, z) => roofs.some((r) => inside(r.area, x, z))
  const room = (x, z) => rooms.some((r) => inside(r, x, z))
  const xs = roofs.flatMap((r) => [r.area[0], r.area[2] + 1])
  const zs = roofs.flatMap((r) => [r.area[1], r.area[3] + 1])
  for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
    for (let z = Math.min(...zs); z <= Math.max(...zs); z++) {
      const around = [[x - 1, z - 1], [x, z - 1], [x - 1, z], [x, z]]
      const n = around.filter((t) => roofed(...t)).length
      if (n === 0 || n === 4 || around.some((t) => room(...t))) continue
      if (n === 2 && (x + z) % 2 === 1) continue
      // pulled in a little, so it stands under the roof
      const lean = [0, 1].map((axis) => Math.sign(around.filter((t) => roofed(...t)).reduce((s, t) => s + t[axis] + 0.5 - [x, z][axis], 0)))
      const [px, , pz] = at(x + lean[0] * 0.15, 0, z + lean[1] * 0.15)
      const over = roofs.filter((r) => around.some((t) => inside(r.area, ...t)))
      column(px, pz, EAVE_Y + Math.min(...over.map(shiftOf)))
    }
  }
}

function roof({ type, area, pitch = 1, props }, roofs, at) {
  useRoof(props?.textureType)
  const [x1, z1, x2, z2] = area
  const [L, , B] = at(x1, 0, z1)
  const [R, , F] = at(x2 + 1, 0, z2 + 1)
  const [mx, mz] = [(L + R) / 2, (B + F) / 2]
  // the neighbouring roofs on one side of this area
  const beside = (side) => {
    const [dx, dz] = SIDES[side]
    return roofs.filter((r) => {
      const [a, b, c, e] = r.area
      if (dx) return a <= (dx > 0 ? x2 + 1 : x1 - 1) && c >= (dx > 0 ? x2 + 1 : x1 - 1) && b <= z2 && e >= z1
      return b <= (dz > 0 ? z2 + 1 : z1 - 1) && e >= (dz > 0 ? z2 + 1 : z1 - 1) && a <= x2 && c >= x1
    })
  }
  const over = Object.fromEntries(Object.keys(SIDES).map((s) => [s, beside(s).length ? 0 : OVER]))
  /** The area's rectangle at height y, moved in by `inset`, or out by the overhang. */
  const ring = (inset, y, out = false) => {
    const o = out ? over : { n: 0, e: 0, s: 0, w: 0 }
    const [l, r, b, f] = [L - o.w + inset, R + o.e - inset, B - o.n + inset, F + o.s - inset]
    return [v(l, y, f), v(r, y, f), v(r, y, b), v(l, y, b)]
  }
  const eaveBoard = (a, b) => {
    const length = a.distanceTo(b)
    const m = a.clone().lerp(b, 0.5)
    board(EAVE, [length, 0.09, 0.05], [m.x, m.y - 0.05, m.z], { turnY: -Math.atan2(b.z - a.z, b.x - a.x), tint: 1 })
  }
  // wooden ceiling, so the underside isn't see-through
  board(EAVE, [R - L, 0.03, F - B], [mx, EAVE_Y - 0.02, mz], { tint: 0.6 })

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
    const top = rings.at(-1)
    // the steps stop just short of the middle, so close what is left open
    const gap = [top[1].x - top[0].x, top[0].z - top[3].z]
    if (Math.min(...gap) > 0.01) board(roofing.material, [gap[0] + 0.04, 0.05, gap[1] + 0.04], [mx, top[0].y, mz], { tint: trim(0.75) })
    const [a, b] = R - L >= F - B ? [top[0].clone().lerp(top[3], 0.5), top[1].clone().lerp(top[2], 0.5)] : [top[0].clone().lerp(top[1], 0.5), top[3].clone().lerp(top[2], 0.5)]
    if (a.distanceTo(b) > 0.2) ridge(a, b, 0.1)
    finial(a, 0.2, 0.8)
    if (a.distanceTo(b) > 0.2) finial(b, -0.2, 0.8)
    for (let k = 0; k < 4; k++) eaveBoard(rings[0][k], rings[0][(k + 1) % 4])
  } else if (type.startsWith('side-')) {
    const low = type.at(-1)
    const [dx, dz] = SIDES[low]
    const height = (p) => EAVE_Y + 0.35 * pitch * (dx > 0 ? R - p.x : dx < 0 ? p.x - L : dz > 0 ? F - p.z : p.z - B)
    const [a, b, c, d] = ring(0, 0, true).map((p) => p.setY(height(p)))
    const byside = { s: [a, b], e: [b, c], n: [c, d], w: [d, a] }
    const opposite = { n: 's', s: 'n', e: 'w', w: 'e' }[low]
    slope(...byside[low], ...byside[opposite])
    eaveBoard(...byside[low])
    // wood under the three raised sides, where nothing else covers them
    const [ia, ib, ic, id] = ring(0, EAVE_Y)
    const flat = { s: [ia, ib], e: [ib, ic], n: [ic, id], w: [id, ia] }
    for (const side of Object.keys(SIDES)) {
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
    const arms = centre
      ? Object.keys(SIDES).filter((s) => beside(s).some((r) => r.type.startsWith('prism')))
      : facing === 'n' || facing === 's' ? ['n', 's'] : ['e', 'w']
    const half = centre ? Math.min(R - L, F - B) / 2 : (arms[0] === 'n' ? R - L : F - B) / 2
    const [peak, edge] = [EAVE_Y + 0.6 * half, EAVE_Y - 0.6 * OVER]
    const O = v(mx, peak, mz)
    // corners and middle of each side, at the roof's edge
    const [l, r, b, f] = [L - over.w, R + over.e, B - over.n, F + over.s]
    const corner = (x, z, acrossX) => v(x, (acrossX ? x === L - OVER || x === R + OVER : z === B - OVER || z === F + OVER) ? edge : EAVE_Y, z)
    const sides = {
      n: { ends: [[l, b], [r, b]], mid: [mx, b], acrossX: true },
      s: { ends: [[l, f], [r, f]], mid: [mx, f], acrossX: true },
      w: { ends: [[l, b], [l, f]], mid: [l, mz], acrossX: false },
      e: { ends: [[r, b], [r, f]], mid: [r, mz], acrossX: false },
    }
    for (const [side, { ends, mid, acrossX }] of Object.entries(sides)) {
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
        for (const [x, z] of ends) ridge(corner(x, z, acrossX), m, 0.06)
      } else {
        const [a, c] = ends.map(([x, z]) => v(x, over[side] ? edge : EAVE_Y, z))
        eaveBoard(a, c)
      }
    }
    // Each quarter of the area. An arm gives it a rectangle of tiles falling away from the arm's ridge. Where two
    // arms meet, their rectangles cross and form the valley. A quarter with no arm is a hipped outer corner.
    for (const [p, q, x, z] of [['n', 'w', l, b], ['n', 'e', r, b], ['s', 'e', r, f], ['s', 'w', l, f]]) {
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

/** The raised floor: stone all through, or a stone base with planks or tiles on top. */
function floor({ foundation: [w, d], floor: kind, floorProps }) {
  const top = kind === 'stones' ? 0 : 0.04
  board(STONE, [w + 0.2, FLOOR + 0.3 - top, d + 0.2], [0, (FLOOR - 0.3 - top) / 2, 0], { tint: 0.95, scale: 0.42 })
  if (kind === 'tiles') board(FLOOR_TILES[floorProps.textureType], [w + 0.12, top, d + 0.12], [0, FLOOR - top / 2, 0], { tint: 1, scale: 1, grain: 0, offset: false })
  if (kind === 'wood') {
    const planks = Math.round((d + 0.12) / 0.25)
    const wide = (d + 0.12) / planks
    for (let i = 0; i < planks; i++) board(FLOOR_WOOD, [w + 0.12, top, wide - 0.012], [0, FLOOR - top / 2, -(d + 0.12) / 2 + (i + 0.5) * wide], { tint: vary(0.14) })
  }
}

const shiftOf = (roof) => roof.props?.['y-shift'] ?? 0

/** A roof, built at the usual eave and then stretched and shifted as its props say. */
function fitted(r, roofs, at) {
  const first = parts.count()
  roof(r, roofs, at)
  parts.stretch(first, EAVE_Y, r.props?.['y-scale'] ?? 1, shiftOf(r))
}

function build(plan) {
  const [w, d] = plan.foundation
  const at = (x, y, z) => [x - w / 2, y, z - d / 2]
  start(101)
  floor(plan)
  walls(plan, at)
  columns(plan, at)
  for (const r of plan.roofs) fitted(r, plan.roofs, at)
  for (const i of plan.items) {
    const [x, , z] = at(i.at[0], 0, i.at[1])
    addItem(i, x, z)
  }
  return parts.build('Plan')
}

// the picture on each material that has one
const TEXTURES = {
  wood, darkwood: wood, roofwood: wood, stone, 'floor-wood': wood, 'wall-brick': brick,
  ...Object.fromEntries(Object.entries(TILES).map(([kind, image]) => [`floor-tiles-${kind}`, image])),
  'wall-stone': stone, roof: clay, 'roof-mossy': clay, 'roof-dark': clay, 'roof-glazed': clay, 'roof-old': clay, 'roof-patched': clay,
}

const plans = JSON.parse(readFileSync(new URL('../src/world/plans.json', import.meta.url), 'utf8'))
for (const [name, plan] of Object.entries(plans)) {
  check(name, plan)
  const house = build(plan)
  const used = new Set(house.children.map((mesh) => mesh.material.name))
  const size = await writeGlb(new URL(`../public/models/${name}.glb`, import.meta.url), house, {
    textures: Object.fromEntries(Object.entries(TEXTURES).filter(([material]) => used.has(material))),
  })
  console.log(`public/models/${name}.glb: ${plan.foundation.join('x')} tiles, ${Math.round(size / 1024)} KB`)
}
