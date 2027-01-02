/** Add-ons a house plan can list in `items`. Each one is built at the origin facing south (+z), then turned and placed. */
import * as THREE from 'three'
import type { HousePlan } from './plan'
import { ROOFINGS } from './roofs'
import { board, BOARD, DARK, FLOOR, GLASS, GREY, LEAF, parts, PLASTER, POT, RATTAN, RED, ROOF_TRIM, round, SIGN, STONE, vary, WOOD } from './pieces'

type Options = { size?: number; look?: string }
const AWNING = ROOFINGS.metal.material // as the roof: it turns see-through when Bagus is under it
const AWNING_RED = ROOFINGS.metal.tiles[0][0]

const TURN: Record<string, number> = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 }

/** A double door with carved panels, 2 tiles wide. It stands against the wall behind it. Its `look` may be `glass`. */
function doubleDoor({ look }: Options) {
  if (look === 'glass') return glassDoor()
  board(DARK, [1.72, 1.86, 0.06], [0, FLOOR + 0.93, 0.02], { tint: 0.55 })
  for (const s of [-1, 1]) {
    board(DARK, [0.14, 1.95, 0.2], [s * 0.82, FLOOR + 0.97, 0.06], { tint: 1.1 })
    board(WOOD, [0.7, 1.72, 0.07], [s * 0.37, FLOOR + 0.87, 0.08], { tint: 1.12 })
    for (const [y, h] of [[0.42, 0.52], [1.06, 0.5], [1.52, 0.22]]) {
      board(DARK, [0.52, h, 0.03], [s * 0.37, FLOOR + y, 0.125], { tint: 0.95 })
      board(WOOD, [0.38, h - 0.13, 0.03], [s * 0.37, FLOOR + y, 0.145], { tint: 1.25 })
    }
    round(RATTAN, new THREE.SphereGeometry(0.035, 10, 8), [s * 0.07, FLOOR + 0.8, 0.16], 0.8)
  }
  board(DARK, [1.9, 0.16, 0.22], [0, FLOOR + 1.93, 0.06], { tint: 1.1 })
}

/** The stone step up to the foundation. */
function step() {
  board(STONE, [2.2, 0.13, 0.42], [0, 0.065, 0], { tint: 1, scale: 0.42 })
}

function chair() {
  board(RATTAN, [0.46, 0.06, 0.44], [0, FLOOR + 0.36, 0])
  board(RATTAN, [0.46, 0.5, 0.05], [0, FLOOR + 0.64, -0.23], { turnX: -0.18 })
  for (const s of [-1, 1]) {
    board(RATTAN, [0.05, 0.05, 0.46], [s * 0.24, FLOOR + 0.56, 0])
    for (const d of [-0.19, 0.19]) board(RATTAN, [0.05, d > 0 ? 0.56 : 0.4, 0.05], [s * 0.22, FLOOR + (d > 0 ? 0.28 : 0.2), d], { tint: 0.8 })
  }
}

/** A small round table. */
function table() {
  round(RATTAN, new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), [0, FLOOR + 0.4, 0], 0.95)
  round(DARK, new THREE.CylinderGeometry(0.04, 0.12, 0.38, 8), [0, FLOOR + 0.19, 0], 1)
}

/** A plant in a clay pot. It stands on the ground, not on the foundation. */
function pot({ size = 1 }: { size?: number }) {
  const profile = [[0, 0], [0.13, 0], [0.2, 0.14], [0.2, 0.24], [0.14, 0.34], [0.17, 0.38], [0.14, 0.37], [0, 0.34]]
  round(POT, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * size, y * size)), 16), [0, 0, 0])
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    const lean = 0.25 + (i % 4) * 0.22
    const leaf = new THREE.SphereGeometry(1, 8, 6).scale(0.055 * size, 0.25 * size, 0.018 * size).translate(0, 0.24 * size, 0).rotateX(lean).rotateY(a)
    round(LEAF, leaf, [0, 0.34 * size, 0], vary(0.25))
  }
}

/** A wide wooden bench with a woven seat, for a deep terrace. */
function bench() {
  board(RATTAN, [1.5, 0.08, 0.8], [0, FLOOR + 0.36, 0])
  board(DARK, [1.5, 0.34, 0.07], [0, FLOOR + 0.55, -0.4])
  for (const x of [-0.68, 0.68]) for (const z of [-0.34, 0.34]) board(DARK, [0.08, 0.34, 0.08], [x, FLOOR + 0.17, z])
}

/** A board on two posts that names the shop. */
function sign() {
  for (const s of [-1, 1]) board(DARK, [0.1, 1.5, 0.1], [s * 0.95, 0.75, 0], { tint: 0.9 })
  round(SIGN, new THREE.BoxGeometry(2.5, 1, 0.08).scale(0.8, 0.5, 1), [0, 1.35, 0.02], 1)
}

/** The red and white flag on a pole. */
function flag() {
  board(DARK, [0.07, 3.1, 0.07], [0, 1.55, 0], { tint: 0.8 })
  board(RED, [0.9, 0.3, 0.03], [0.48, 2.85, 0], { tint: 1, scale: 0.05 })
  board(PLASTER, [0.9, 0.3, 0.03], [0.48, 2.55, 0], { tint: 1, scale: 0.05 })
}

/** The way into a shop: two glass leaves in white frames, between red curtains. */
function glassDoor() {
  board(GLASS, [1.3, 1.5, 0.05], [0, FLOOR + 0.76, 0.06], { tint: 1 })
  for (const x of [-0.66, 0, 0.66]) board(PLASTER, [x ? 0.07 : 0.1, 1.56, 0.1], [x, FLOOR + 0.78, 0.08], { tint: 1 })
  for (const y of [0.05, 0.62, 1.53]) board(PLASTER, [1.38, 0.07, 0.1], [0, FLOOR + y, 0.08], { tint: 1 })
  for (const s of [-1, 1]) {
    board(RED, [0.03, 0.3, 0.05], [s * 0.11, FLOOR + 0.84, 0.15], { tint: 1 }) // handles
    for (const n of [0, 1]) board(RED, [0.065, 1.5, 0.05 + n * 0.03], [s * (0.57 - n * 0.065), FLOOR + 0.78, 0.07], { tint: 1 - n * 0.14 })
    board(PLASTER, [0.14, 1.66, 0.16], [s * 0.77, FLOOR + 0.83, 0.07], { tint: 1 })
  }
  board(PLASTER, [1.68, 0.12, 0.16], [0, FLOOR + 1.64, 0.07], { tint: 1 })
}

/** A red roller shutter in a white frame, `size` wide. It stands against the wall behind it. */
function shutter({ size = 1.6 }: Options) {
  const [wide, high] = [size - 0.22, 1.58]
  const slats = 13
  for (let i = 0; i < slats; i++) board(RED, [wide, high / slats - 0.022, 0.06], [0, FLOOR + ((i + 0.5) * high) / slats, 0.08], { tint: 0.82, turnX: 0.2 })
  board(RED, [wide, high, 0.03], [0, FLOOR + high / 2, 0.055], { tint: 0.42 })
  board(PLASTER, [0.3, 0.035, 0.04], [0, FLOOR + 0.12, 0.13], { tint: 0.8 }) // its handle
  for (const s of [-1, 1]) board(PLASTER, [0.14, high + 0.08, 0.16], [s * (size / 2 - 0.03), FLOOR + high / 2 + 0.04, 0.07], { tint: 1 })
  board(PLASTER, [size + 0.08, 0.12, 0.16], [0, FLOOR + high + 0.06, 0.07], { tint: 1 })
}

/** A red awning on white struts along a shop front, `size` wide, with a string of red and white flags below its edge. */
function canopy({ size = 4 }: Options) {
  const [top, low, out] = [2.3, 2.02, 0.92]
  const tilt = Math.atan2(top - low, out)
  const ribs = Math.round(size / 0.25)
  const along = (i: number) => -size / 2 + ((i + 0.5) * size) / ribs
  board(AWNING, [size, 0.04, Math.hypot(out, top - low)], [0, (top + low) / 2, out / 2], { turnX: tilt, tint: AWNING_RED })
  for (let i = 0; i < ribs; i++) board(AWNING, [0.07, 0.05, Math.hypot(out, top - low)], [along(i), (top + low) / 2 + 0.03, out / 2], { turnX: tilt, tint: AWNING_RED.map((c) => c * 1.2) })
  board(ROOF_TRIM, [size + 0.06, 0.12, 0.05], [0, low - 0.01, out + 0.01], { tint: 1 })
  for (const s of [-1, 1]) board(ROOF_TRIM, [0.05, 0.12, Math.hypot(out, top - low)], [s * (size / 2 + 0.01), (top + low) / 2, out / 2], { turnX: tilt, tint: 1 })
  const flags = Math.round(size / 0.2)
  for (let i = 0; i < flags; i++) {
    const wide = size / flags
    const g = new THREE.BufferGeometry().setFromPoints([[-0.45, 0], [0, -0.17], [0.45, 0], [0.45, 0], [0, -0.17], [-0.45, 0]].map(([x, y]) => new THREE.Vector3(x * wide, y, 0)))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2))
    round(i % 2 ? PLASTER : RED, g, [-size / 2 + (i + 0.5) * wide, low - 0.06, out + 0.01], 1)
  }
}

/** A grey stretch of wall, `size` wide, with the name of the Kopdes on it. */
function panel({ size = 2 }: Options) {
  const high = 2.36
  board(GREY, [size, high, 0.08], [0, FLOOR + high / 2, 0.06], { tint: 1 })
  const wide = Math.min(size - 0.2, 1.8)
  round(BOARD, new THREE.BoxGeometry(wide, wide / 2, 0.07), [0, FLOOR + 1.45, 0.13], 1)
}

/** Three sacks of rice, one on top. */
function sacks() {
  const sack = (x: number, y: number, turn: number) => {
    round(PLASTER, new THREE.SphereGeometry(1, 14, 10).scale(0.27, 0.13, 0.19).rotateY(turn), [x, FLOOR + y, 0], 0.93)
    round(RED, new THREE.SphereGeometry(1, 14, 10).scale(0.1, 0.136, 0.15).rotateY(turn), [x, FLOOR + y, 0], 1)
  }
  sack(-0.24, 0.12, 0.1)
  sack(0.27, 0.12, -0.12)
  sack(0.02, 0.34, 0.05)
}

/** Two crates of the harvest: chilli and greens. */
function crates() {
  for (const [s, material, tint] of [[-1, RED, 1], [1, LEAF, 1.15]] as const) {
    const x = s * 0.27
    board(WOOD, [0.46, 0.04, 0.4], [x, FLOOR + 0.1, 0])
    for (const d of [-1, 1]) {
      for (const y of [0.13, 0.25]) board(WOOD, [0.48, 0.09, 0.03], [x, FLOOR + y, d * 0.2])
      for (const y of [0.13, 0.25]) board(WOOD, [0.03, 0.09, 0.4], [x + d * 0.23, FLOOR + y, 0])
    }
    for (let i = 0; i < 12; i++) round(material, new THREE.SphereGeometry(0.075, 8, 6).scale(1.15, 0.8, 1), [x - 0.15 + (i % 4) * 0.1, FLOOR + 0.28 + (i % 3) * 0.015, -0.12 + Math.floor(i / 4) * 0.12], tint * vary(0.12))
  }
}

export const ITEMS: Record<string, (options: Options) => void> = { 'double-door': doubleDoor, step, chair, table, pot, bench, sign, flag, shutter, canopy, panel, sacks, crates }

/** Builds one item and puts it at `x, z`, looking the way `facing` says. */
export function addItem({ item, facing, at: _, ...options }: HousePlan['items'][number], x: number, z: number) {
  if (!ITEMS[item]) throw new Error(`No item called ${item}`)
  if (!(facing in TURN)) throw new Error(`${item}: cannot face ${facing}`)
  const first = parts.count()
  ITEMS[item](options)
  parts.turn(first, (TURN[facing] * Math.PI) / 4)
  parts.move(first, x, 0, z)
}
