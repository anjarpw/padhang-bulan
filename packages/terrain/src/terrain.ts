import type { Rect } from './grid'

/** Ground height is measured in levels, with no upper limit. One level is half a tile, and the sea is at 0.5. */
export const LEVEL_HEIGHT = 0.5
export const SEA_LEVEL = 0.5

/** Eases from 0 to 1 as v goes from `from` to `to`. Works in both directions. */
export function smoothstep(from: number, to: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** 1 in the middle, easing down to 0 at the edge. */
export const dome = (t: number) => (t >= 1 ? 0 : (1 + Math.cos(Math.PI * t)) / 2)

/** Gentle bumps, so open ground is never perfectly flat. */
export function bumps(x: number, z: number, size = 1): number {
  return size * (0.25 * Math.sin(x * 0.31 + 1) * Math.cos(z * 0.27) + 0.15 * Math.sin(x * 0.13 - z * 0.19))
}

/** Short ups and downs, as on the road to the jungle and all through it. */
export function rolling(x: number, z: number): number {
  return 2.6 * Math.sin(x * 0.28) + 0.9 * Math.sin(z * 0.23 + x * 0.1)
}

/** Distance to the edge of a rectangle: negative inside, positive outside. */
export function edgeOf(r: Rect, x: number, z: number): number {
  const dx = Math.abs(x - r.x - r.w / 2) - r.w / 2
  const dz = Math.abs(z - r.z - r.d / 2) - r.d / 2
  return Math.min(Math.max(dx, dz), 0) + Math.hypot(Math.max(dx, 0), Math.max(dz, 0))
}

export const edgeOfCircle = (cx: number, cz: number, r: number, x: number, z: number) => Math.hypot(x - cx, z - cz) - r

/** Distance to the edge of a corridor between two points. */
export function edgeOfTunnel(ax: number, az: number, bx: number, bz: number, r: number, x: number, z: number): number {
  const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)))
  return Math.hypot(x - mix(ax, bx, t), z - mix(az, bz, t)) - r
}

/** Pulls the ground to one level inside a rectangle, easing out over a few tiles. */
export function flatten(h: number, r: Rect & { level: number }, x: number, z: number, ease = 3): number {
  return mix(r.level, h, smoothstep(0, ease, edgeOf(r, x, z)))
}
