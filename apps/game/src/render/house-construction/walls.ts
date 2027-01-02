/** The walls around the rooms, with their doors and windows, and the columns of the open floor. */
import * as THREE from 'three'
import { inside, shiftOf, type At, type HousePlan } from './plan'
import { board, BRICK, DARK, FLOOR, parts, PLASTER, RED, STONE, TOP_OF_WALL, vary, WALL_STONE, WOOD, type Xyz } from './pieces'

// the walls that are one face of masonry between the timbers; a wooden wall is made of planks instead
export const MASONRY: Record<string, THREE.Material | null> = { woodwall: null, brickwall: BRICK, stonewall: WALL_STONE, plasterwall: PLASTER, shopwall: PLASTER }
const EAVE_Y = TOP_OF_WALL

/** One tile's length of wall, and the two tiles it separates. */
type Edge = { x: number; z: number; axis: 'x' | 'z'; a: number[]; b: number[] }

/** A window with a frame and slats. `out` is the direction it looks: [x, z]. */
function shutters(x: number, z: number, out: number[], dy = 0, wide = 0.82) {
  const turnY = Math.atan2(out[0], out[1])
  const at = (side: number, y: number, depth: number): Xyz => [x + Math.cos(turnY) * side + out[0] * depth, y, z - Math.sin(turnY) * side + out[1] * depth]
  const first = parts.count()
  board(DARK, [wide + 0.16, 1.12, 0.05], at(0, 1.33, 0.06), { turnY, tint: 0.7 })
  for (const side of [-1, 0, 1]) board(DARK, [0.08, 1.2, 0.09], at((side * wide) / 2, 1.33, 0.09), { turnY, tint: 1.15 })
  for (const y of [0.75, 1.91]) board(DARK, [wide + 0.22, 0.09, 0.11], at(0, y, 0.09), { turnY, tint: 1.15 })
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) board(WOOD, [wide / 2 - 0.08, 0.2, 0.035], at((side * wide) / 4, 0.95 + i * 0.255, 0.1), { turnY, tint: vary(0.04) * 1.1 })
  parts.move(first, 0, dy, 0)
}
/** A plain white pillar with a red foot. */
function pillar(x: number, z: number, up: number) {
  board(PLASTER, [0.26, up - 0.1 - FLOOR, 0.26], [x, (up - 0.1 + FLOOR) / 2, z], { tint: 1 })
  board(RED, [0.3, 0.16, 0.3], [x, FLOOR + 0.08, z], { tint: 1 })
}
function column(x: number, z: number, up: number) {
  board(STONE, [0.32, 0.16, 0.32], [x, FLOOR + 0.08, z], { tint: 0.95 })
  board(STONE, [0.25, 0.1, 0.25], [x, FLOOR + 0.2, z], { tint: 1.05 })
  board(DARK, [0.15, up - FLOOR - 0.2, 0.15], [x, (up + FLOOR + 0.2) / 2, z], { tint: 1.15 })
  board(DARK, [0.2, 0.1, 0.2], [x, FLOOR + 0.42, z], { tint: 0.95 })
  board(DARK, [0.21, 0.08, 0.21], [x, up - 0.42, z], { tint: 0.95 })
}

/** Walls go on the tile edges around each room. Touching rooms share them. */
export function walls({ foundation: [w, d], walls: style, rooms, roofs, items = [] }: HousePlan, at: At) {
  const masonry = MASONRY[style]
  const shop = style === 'shopwall'
  // a wall reaches up to the higher of the roofs over its two tiles: below a roof that isn't shifted it is the usual height
  const topOf = (e: Edge) => {
    const shifts = [e.a, e.b].flatMap((t) => roofs.filter((r) => inside(r.area, t[0], t[1])).map(shiftOf))
    return TOP_OF_WALL + (shifts.length ? Math.max(...shifts) : 0)
  }
  // the stretches of wall a double door stands in front of: 2 tiles, along the way it does not face
  const listed = items.filter((i) => i.item === 'double-door').map(({ at: [x, z], facing }) => {
    if (!'NESW'.includes(facing) || facing.length !== 1) throw new Error(`A door faces N, E, S or W, not ${facing}`)
    return facing === 'N' || facing === 'S' ? { axis: 'x', line: z, mid: x } : { axis: 'z', line: x, mid: z }
  })
  const behindDoor = ({ x, z, axis }: Edge) => {
    const [start, line] = axis === 'x' ? [x, z] : [z, x]
    const door = listed.find((o) => o.axis === axis && o.line === line && start < o.mid + 1 && start + 1 > o.mid - 1)
    return door && { whole: start >= door.mid - 1 && start + 1 <= door.mid + 1, inside: (p: number) => Math.abs(p - door.mid) < 1 }
  }
  const roomAt = (x: number, z: number) => rooms.findIndex((r) => inside(r, x, z))
  const edges = new Map<string, Edge>() // "x,z,axis" -> the two tiles it separates
  for (const [x1, z1, x2, z2] of rooms) {
    for (let x = x1; x <= x2; x++) for (const z of [z1, z2 + 1]) edges.set(`${x},${z},x`, { x, z, axis: 'x', a: [x, z - 1], b: [x, z] })
    for (let z = z1; z <= z2; z++) for (const x of [x1, x2 + 1]) edges.set(`${x},${z},z`, { x, z, axis: 'z', a: [x - 1, z], b: [x, z] })
  }
  const onFloor = ([x, z]: number[]) => x >= 0 && z >= 0 && x < w && z < d
  const open = (t: number[]) => onFloor(t) && roomAt(t[0], t[1]) < 0

  // one door per room: onto open floor if it can, preferably facing the front
  const doors = new Set<string>()
  rooms.forEach((_, i) => {
    if (listed.length) return
    const mine = [...edges].filter(([, e]) => (roomAt(e.a[0], e.a[1]) === i) !== (roomAt(e.b[0], e.b[1]) === i))
    const score = ([, e]: [string, Edge]) => {
      const other = roomAt(e.a[0], e.a[1]) === i ? e.b : e.a
      const front = e.axis === 'x' && roomAt(e.a[0], e.a[1]) === i
      return (open(other) ? 100 : roomAt(other[0], other[1]) >= 0 ? 50 : 0) + (front ? 10 : 0)
    }
    const best = Math.max(...mine.map(score))
    const choices = mine.filter((m) => score(m) === best)
    doors.add(choices[Math.floor((choices.length - 1) / 2)][0])
  })

  // the ways the walls run into each point: a post stands where they turn or end
  const ways = new Map<string, Edge['axis'][]>()
  for (const e of edges.values()) {
    for (const t of [0, 1]) {
      const p = e.axis === 'x' ? `${e.x + t},${e.z}` : `${e.x},${e.z + t}`
      ways.set(p, [...(ways.get(p) ?? []), e.axis])
    }
  }
  const posts = new Map<string, number>() // by their point, the height of the highest wall there
  for (const [key, e] of edges) {
    const along = e.axis === 'x' ? [1, 0] : [0, 1]
    const turnY = e.axis === 'x' ? 0 : -Math.PI / 2
    const point = (t: number, y: number) => at(e.x + along[0] * t, y, e.z + along[1] * t)
    const covered = behindDoor(e)
    for (const t of [0, 1]) {
      // no post in the middle of a double door
      if (covered?.inside((e.axis === 'x' ? e.x : e.z) + t)) continue
      const p = `${e.x + along[0] * t},${e.z + along[1] * t}`
      posts.set(p, Math.max(posts.get(p) ?? 0, topOf(e)))
    }
    const top = topOf(e) - (shop ? 0.08 : 0) // a roof of sheets is thin: the wall ends just below it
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
      board(shop ? (y < 1 ? RED : PLASTER) : DARK, [1, h, 0.15], point(0.5, y), { turnY, ...(shop && { tint: 1 }) })
    }
    // a window on every other outside stretch, and fewer in masonry, so that it shows
    const outward = [e.a, e.b].find((t) => roomAt(t[0], t[1]) < 0)
    if (outward && !shop && !doors.has(key) && !covered && (e.x + e.z) % (masonry ? 3 : 2) === 1) {
      const sign = outward === e.b ? 1 : -1
      const [x, , z] = point(0.5, 0)
      shutters(x, z, e.axis === 'x' ? [0, sign] : [sign, 0], -0.05, 0.62)
    }
  }
  for (const [p, top] of posts) {
    // a timber wall has a post at every tile; masonry stands by itself between its corners
    const met = ways.get(p)!
    if (masonry && met.length === 2 && met[0] === met[1]) continue
    const [x, z] = p.split(',').map(Number)
    const up = shop ? top - 0.12 : top // below the sheets of its roof, which are thin
    board(shop ? PLASTER : DARK, [0.2, up - FLOOR, 0.2], at(x, (up + FLOOR) / 2, z), shop ? { tint: 1 } : {})
    if (shop) board(RED, [0.22, 0.18, 0.22], at(x, FLOOR + 0.09, z), { tint: 1 })
  }
}

/** Columns along the outer edge of roofed open floor: at every corner, and every second tile between. */
export function columns({ walls: style, rooms, roofs }: HousePlan, at: At) {
  const roofed = (x: number, z: number) => roofs.some((r) => inside(r.area, x, z))
  const room = (x: number, z: number) => rooms.some((r) => inside(r, x, z))
  const xs = roofs.flatMap((r) => [r.area[0], r.area[2] + 1])
  const zs = roofs.flatMap((r) => [r.area[1], r.area[3] + 1])
  for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
    for (let z = Math.min(...zs); z <= Math.max(...zs); z++) {
      const around = [[x - 1, z - 1], [x, z - 1], [x - 1, z], [x, z]]
      const n = around.filter((t) => roofed(t[0], t[1])).length
      if (n === 0 || n === 4 || around.some((t) => room(t[0], t[1]))) continue
      if (n === 2 && (x + z) % 2 === 1) continue
      // pulled in a little, so it stands under the roof
      const lean = [0, 1].map((axis) => Math.sign(around.filter((t) => roofed(t[0], t[1])).reduce((s, t) => s + t[axis] + 0.5 - [x, z][axis], 0)))
      const [px, , pz] = at(x + lean[0] * 0.15, 0, z + lean[1] * 0.15)
      const over = roofs.filter((r) => around.some((t) => inside(r.area, t[0], t[1])))
      const stand = style === 'shopwall' ? pillar : column
      stand(px, pz, EAVE_Y + Math.min(...over.map(shiftOf)))
    }
  }
}
