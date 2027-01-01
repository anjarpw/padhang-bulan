/** Add-ons a house plan can list in `items`. Each one is built at the origin facing south (+z), then turned and placed. */
import * as THREE from 'three'
import type { HousePlan } from './plan'
import { board, DARK, FLOOR, LEAF, parts, PLASTER, POT, RATTAN, RED, round, SIGN, STONE, vary, WOOD } from './pieces'

const TURN: Record<string, number> = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 }

/** A double door with carved panels, 2 tiles wide. It stands against the wall behind it. */
function doubleDoor() {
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

export const ITEMS: Record<string, (options: { size?: number }) => void> = { 'double-door': doubleDoor, step, chair, table, pot, bench, sign, flag }

/** Builds one item and puts it at `x, z`, looking the way `facing` says. */
export function addItem({ item, facing, at: _, ...options }: HousePlan['items'][number], x: number, z: number) {
  if (!ITEMS[item]) throw new Error(`No item called ${item}`)
  if (!(facing in TURN)) throw new Error(`${item}: cannot face ${facing}`)
  const first = parts.count()
  ITEMS[item](options)
  parts.turn(first, (TURN[facing] * Math.PI) / 4)
  parts.move(first, x, 0, z)
}
