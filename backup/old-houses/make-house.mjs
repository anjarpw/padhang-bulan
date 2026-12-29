// Builds public/models/house*.glb: Joglos with a front terrace, in several shapes. Run it again after a change: npm run make:house
import * as THREE from 'three'
import { writeGlb } from './glb.mjs'
import { board, clay, column, DARK, EAVE, EAVES, finial, FLOOR, LEAF, parts, POT, RATTAN, random, ridge, round, shutters, start, STONE, stone, tiles, TOP_OF_WALL, vary, WOOD, wood } from './house-parts.mjs'

// ---- wooden walls
/** A wall of upright planks between two corners, with rails. `gap` leaves room for the door. */
function wall(ax, az, bx, bz, gap = 0, top = TOP_OF_WALL) {
  const length = Math.hypot(bx - ax, bz - az)
  const turnY = -Math.atan2(bz - az, bx - ax)
  const place = (t) => [ax + ((bx - ax) * t) / length, az + ((bz - az) * t) / length]
  const n = Math.round(length / 0.27)
  const wide = length / n
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * wide
    if (Math.abs(t - length / 2) < gap / 2) continue
    const [x, z] = place(t)
    board(WOOD, [wide - 0.018, top - FLOOR, 0.07 + random() * 0.03], [x, (top + FLOOR) / 2, z], { turnY })
  }
  const [mx, mz] = place(length / 2)
  board(DARK, [length, top - FLOOR, 0.03], [mx, (top + FLOOR) / 2, mz], { turnY, tint: 0.45 })
  for (const [y, h] of [[FLOOR + 0.09, 0.18], [top - 0.08, 0.16]]) board(DARK, [length + 0.08, h, 0.15], [mx, y, mz], { turnY })
}
function door(front) {
  // ---- double door with carved panels
  board(DARK, [1.72, 1.86, 0.06], [0, FLOOR + 0.93, front + 0.02], { tint: 0.55 })
  for (const s of [-1, 1]) {
    board(DARK, [0.14, 1.95, 0.2], [s * 0.82, FLOOR + 0.97, front + 0.06], { tint: 1.1 })
    board(WOOD, [0.7, 1.72, 0.07], [s * 0.37, FLOOR + 0.87, front + 0.08], { tint: 1.12 })
    for (const [y, h] of [[0.42, 0.52], [1.06, 0.5], [1.52, 0.22]]) {
      board(DARK, [0.52, h, 0.03], [s * 0.37, FLOOR + y, front + 0.125], { tint: 0.95 })
      board(WOOD, [0.38, h - 0.13, 0.03], [s * 0.37, FLOOR + y, front + 0.145], { tint: 1.25 })
    }
    round(RATTAN, new THREE.SphereGeometry(0.035, 10, 8), [s * 0.07, FLOOR + 0.8, front + 0.16], 0.8)
  }
  board(DARK, [1.9, 0.16, 0.22], [0, FLOOR + 1.93, front + 0.06], { tint: 1.1 })
}

/** A wide wooden bench with a woven seat, for a deep terrace. */
function daybed(x, z) {
  board(RATTAN, [0.8, 0.08, 1.5], [x, FLOOR + 0.36, z])
  board(DARK, [0.07, 0.34, 1.5], [x - 0.4, FLOOR + 0.55, z])
  for (const dx of [-0.34, 0.34]) for (const dz of [-0.68, 0.68]) board(DARK, [0.08, 0.34, 0.08], [x + dx, FLOOR + 0.17, z + dz])
}

/** A lower room against one side of the Joglo, under its own sloping roof that also covers that end of the terrace. */
function sideRoom(side, { edge, back, front, depth }) {
  const [inside, outside] = [edge - side * 0.4, edge + side * 1.6]
  const up = 1.85
  const [left, right] = [Math.min(inside, outside), Math.max(inside, outside)]
  wall(left, front, right, front, 0, up)
  wall(left, back, right, back, 0, up)
  wall(outside, back, outside, front, 0, up)
  for (const z of [back, front]) board(DARK, [0.2, up - FLOOR + 0.1, 0.2], [outside, (up + FLOOR) / 2, z])
  shutters((inside + outside) / 2, front, [0, 1], -0.22)
  for (const z of [back + 1.1, front - 1.35]) shutters(outside, z, [side, 0], -0.22)

  const eave = edge + side * 1.95
  const [zBack, zFront] = [back - 0.4, depth / 2 + 0.05]
  const [low, high] = [up - 0.07, EAVES - 0.04]
  const lower = [new THREE.Vector3(eave, low, zFront), new THREE.Vector3(eave, low, zBack)]
  const upper = [new THREE.Vector3(inside, high, zBack), new THREE.Vector3(inside, high, zFront)]
  if (side < 0) {
    lower.reverse()
    upper.reverse()
  }
  tiles(lower[0], lower[1], upper[0], upper[1])
  for (const z of [zBack, zFront]) ridge(new THREE.Vector3(eave, low, z), new THREE.Vector3(inside, high, z), 0.07)
  board(EAVE, [0.06, 0.11, zFront - zBack], [eave - side * 0.03, low - 0.05, (zFront + zBack) / 2], { tint: 1 })
  // the triangles between the walls and the slope
  const under = (x) => low + ((high - low) * (eave - x)) / (eave - inside)
  for (const z of [back, front]) {
    const [a, b, c, d] = [[inside, up], [outside, up], [outside, under(outside)], [inside, under(inside)]].map(([x, y]) => new THREE.Vector3(x, y, z))
    const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d, a, c, b, a, d, c])
    g.setAttribute('uv', new THREE.Float32BufferAttribute([a, b, c, a, c, d, a, c, b, a, d, c].flatMap((p) => [p.x * 0.55, p.y * 0.55]), 2))
    parts.add(WOOD, g, 0.8)
  }
  column(outside, depth / 2 - 0.5, under(outside))
  pot(edge + side * 0.9, depth / 2 + 0.02, 0.9)
}

/** Eaves: a board with a row of small carved teeth. */
function eaves(ring) {
  for (let s = 0; s < 4; s++) {
    const [a, b] = [ring[s], ring[(s + 1) % 4]].map((p) => p.clone().multiply(new THREE.Vector3(0.975, 1, 0.98)))
    const length = a.distanceTo(b)
    const turnY = -Math.atan2(b.z - a.z, b.x - a.x)
    const m = a.clone().lerp(b, 0.5)
    board(EAVE, [length, 0.11, 0.06], [m.x, EAVES - 0.05, m.z], { turnY, tint: 1 })
    const n = Math.round(length / 0.16)
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, (i + 0.5) / n)
      round(EAVE, new THREE.ConeGeometry(0.07, 0.13, 4).rotateX(Math.PI).rotateY(turnY + Math.PI / 4), [p.x, EAVES - 0.16, p.z], vary(0.08) * 1.15)
    }
  }
}

function chair(x, z, turnY) {
  const at = (dx, y, dz) => [x + Math.cos(turnY) * dx + Math.sin(turnY) * dz, FLOOR + y, z - Math.sin(turnY) * dx + Math.cos(turnY) * dz]
  board(RATTAN, [0.46, 0.06, 0.44], at(0, 0.36, 0), { turnY })
  board(RATTAN, [0.46, 0.5, 0.05], at(0, 0.64, -0.23), { turnY, turnX: -0.18 })
  for (const s of [-1, 1]) {
    board(RATTAN, [0.05, 0.05, 0.46], at(s * 0.24, 0.56, 0), { turnY })
    for (const d of [-0.19, 0.19]) board(RATTAN, [0.05, d > 0 ? 0.56 : 0.4, 0.05], at(s * 0.22, d > 0 ? 0.28 : 0.2, d), { turnY, tint: 0.8 })
  }
}
function pot(x, z, size) {
  const profile = [[0, 0], [0.13, 0], [0.2, 0.14], [0.2, 0.24], [0.14, 0.34], [0.17, 0.38], [0.14, 0.37], [0, 0.34]]
  round(POT, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * size, y * size)), 16), [x, 0, z])
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    const lean = 0.25 + (i % 4) * 0.22
    const leaf = new THREE.SphereGeometry(1, 8, 6).scale(0.055 * size, 0.25 * size, 0.018 * size).translate(0, 0.24 * size, 0).rotateX(lean).rotateY(a)
    round(LEAF, leaf, [x, 0.34 * size, z], vary(0.25))
  }
}
/**
 * One whole house. `main` is the width of the Joglo itself, `depth` its length, `terrace` the open part in front,
 * `wing` adds a 2 tile room on the right (1) or left (-1), and `pitch` stretches the steep roof.
 */
function buildHouse({ main = 6, depth = 8, terrace = 3, wing = 0, pitch = 1, bench = false }, seed) {
  start(seed)
  const width = main + (wing ? 2 : 0)
  const half = main / 2
  const wx = half - 0.4
  const back = 0.4 - depth / 2
  const front = depth / 2 - terrace - 0.05
  const frontRow = depth / 2 - 0.5
  const shift = -wing // the Joglo moves over to make place for the wing

  // ---- stone base and terrace floor, one piece under everything so no two floors overlap
  board(STONE, [width - 0.1, FLOOR + 0.3, depth - 0.3], [-shift, (FLOOR - 0.3) / 2, -0.05], { tint: 0.9, scale: 0.42 })
  board(STONE, [2.2, 0.13, 0.42], [0, 0.065, depth / 2], { tint: 1, scale: 0.42 })

  // ---- wooden walls
  wall(-wx, front, wx, front, 1.7)
  wall(-wx, back, wx, back)
  wall(-wx, back, -wx, front)
  wall(wx, back, wx, front)
  for (const x of [-wx, wx]) for (const z of [back, front]) board(DARK, [0.2, TOP_OF_WALL - FLOOR + 0.1, 0.2], [x, (TOP_OF_WALL + FLOOR) / 2, z])
  const window = (wx + 0.8) / 2
  for (const x of [-window, window]) shutters(x, front, [0, 1])
  for (const z of [back + 1.1, front - 1.35]) for (const s of [-1, 1]) if (s !== wing) shutters(s * wx, z, [s, 0])
  door(front)

  // ---- terrace: columns on stone feet, carved braces and beams
  const inner = Math.min(1.15, half - 1)
  const columns = [-(half - 0.35), -inner, inner, half - 0.35].map((x) => [x, frontRow])
  const rows = Math.floor((frontRow - front - 1.25) / 1.3)
  const first = front + 1.25
  if (frontRow - first > 0.8)
    for (let i = 0; i < Math.max(1, rows); i++) {
      const z = first + (i * (frontRow - first)) / Math.max(1, rows)
      columns.push([-(half - 0.35), z], [half - 0.35, z])
    }
  for (const [x, z] of columns) column(x, z, EAVES)
  for (const [x, z] of columns.slice(0, 4)) {
    for (const s of [-1, 1]) {
      if (Math.abs(x + s * 0.3) > half - 0.3) continue
      board(DARK, [0.46, 0.08, 0.07], [x + s * 0.2, EAVES - 0.24, z], { turnZ: -s * 0.85, tint: 1.05 })
    }
  }
  board(DARK, [main - 0.4, 0.17, 0.15], [0, EAVES + 0.02, frontRow], { tint: 1.05 })
  for (const s of [-1, 1]) board(DARK, [0.15, 0.17, terrace - 0.3], [s * (half - 0.35), EAVES + 0.02, (front + frontRow) / 2 - 0.025], { tint: 1.05 })

  // ---- the roof: one wide shallow pyramid, with a small steep one on top
  const top = (back + front) / 2 + 0.175 // the steep part sits over the middle of the closed rooms
  const ring = (x, zBack, zFront, y) => [[-x, y, zFront], [x, y, zFront], [x, y, zBack], [-x, y, zBack]].map((p) => new THREE.Vector3(...p))
  const steepRing = (x, z, y) => ring(x, top - z, top + z, EAVES + 0.42 + (y - 0.42) * pitch)
  const rings = [
    ring(half + 0.42, -(depth / 2 + 0.4), depth / 2 + 0.1, EAVES),
    ring(half - 0.55, -(depth / 2 - 0.58), depth / 2 - 1.4, EAVES + 0.42),
    steepRing(half - 1.38, 1.5, 0.98), // here the slope changes
    steepRing(half - 1.98, 0.86, 1.95),
    steepRing(Math.max(0.2, half - 2.5), 0.05, 3.05),
  ]
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let s = 0; s < 4; s++) {
      const n = (s + 1) % 4
      tiles(rings[r][s], rings[r][n], rings[r + 1][n], rings[r + 1][s])
    }
  }
  for (let r = 0; r + 1 < rings.length; r++) for (let s = 0; s < 4; s++) ridge(rings[r][s], rings[r + 1][s])
  const peak = rings.at(-1)
  const [west, east] = [peak[0].clone().lerp(peak[3], 0.5), peak[1].clone().lerp(peak[2], 0.5)]
  ridge(west, east, 0.12)
  finial(west, 0.22)
  finial(east, -0.22)
  finial(west.clone().lerp(east, 0.5), 0, 0.75)
  for (const [i, p] of rings[0].entries()) finial(p, i === 0 || i === 3 ? 0.5 : -0.5, 0.6)
  eaves(rings[0])
  // wooden ceiling, seen from the terrace
  board(EAVE, [main + 0.5, 0.04, depth + 0.2], [0, EAVES, -0.15], { tint: 0.6 })

  // ---- on the terrace: two chairs with small tables, and plants in pots
  for (const s of [-1, 1]) {
    chair(s * (half - 0.65), front + 0.67, -s * 0.5)
    round(RATTAN, new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), [s * (half - 1.28), FLOOR + 0.4, front + 0.47], 0.95)
    round(DARK, new THREE.CylinderGeometry(0.04, 0.12, 0.38, 8), [s * (half - 1.28), FLOOR + 0.19, front + 0.47], 1)
  }
  if (bench) daybed(-(half - 1), (front + frontRow) / 2 + 0.6)
  const edge = depth / 2 + 0.02
  pot(-1.6, edge, 1.05)
  pot(1.6, edge, 1.05)
  if (main >= 6) {
    pot(-(half - 0.95), edge + 0.03, 0.8)
    pot(half - 0.25, edge, 0.9)
  }

  parts.move(new Map(), shift, 0, 0)
  if (wing) sideRoom(wing, { edge: shift * 1 + wing * half, back, front, depth })
  return parts.build('Joglo')
}

// ---- the shapes. `tiles` is the footprint in the game. house.glb comes first, so it stays as it was.
const HOUSES = {
  house: { tiles: [6, 8] },
  'house-kecil': { tiles: [5, 7], main: 5, depth: 7, terrace: 2 },
  'house-lebar': { tiles: [8, 8], main: 8 },
  'house-sayap-kanan': { tiles: [8, 8], wing: 1 },
  'house-sayap-kiri': { tiles: [8, 8], wing: -1 },
  'house-serambi': { tiles: [6, 10], depth: 10, terrace: 5, bench: true },
  'house-tinggi': { tiles: [6, 9], depth: 9, terrace: 4, pitch: 1.3 },
}
for (const [i, [name, shape]] of Object.entries(HOUSES).entries()) {
  const size = await writeGlb(new URL(`../public/models/${name}.glb`, import.meta.url), buildHouse(shape, i && 17 + i), {
    textures: { wood, darkwood: wood, roofwood: wood, stone, roof: clay },
  })
  console.log(`public/models/${name}.glb: ${shape.tiles.join('x')} tiles, ${Math.round(size / 1024)} KB`)
}
