import { randomFrom, type MapObject } from '../layout'
import type { RegionSpec } from '../map'
import { bumps, edgeOfCircle, edgeOfTunnel, mix, smoothstep } from '../terrain'

const POOL = { x: 22.5, z: 8, r: 2.4 }

/** Distance to the cave wall: negative on the floor. */
function wall(x: number, z: number): number {
  const rough = 0.35 * Math.sin(x * 1.9 + z) + 0.3 * Math.sin(z * 2.3 - x * 0.7)
  return rough + Math.min(
    edgeOfCircle(15, 17, 5, x, z),
    edgeOfCircle(8, 8, 5.5, x, z),
    edgeOfCircle(22, 9, 5.5, x, z),
    edgeOfTunnel(15, 17, 8, 8, 2.2, x, z),
    edgeOfTunnel(15, 17, 22, 9, 2.2, x, z),
    edgeOfTunnel(15, 17, 15, 28, 1.7, x, z),
  )
}
const pool = (x: number, z: number) => -edgeOfCircle(POOL.x, POOL.z, POOL.r, x, z)

const random = randomFrom(3)
const crystals = [[5, 5], [10, 4], [4, 10], [11, 11], [18, 6], [26, 10], [19, 12], [11, 17], [18, 19]].map(([x, z]): MapObject => ({
  id: `Kristal ${x},${z}`, kind: 'crystal', x, z, w: 1, d: 1, height: 0.8 + random() * 0.7, walkable: false, color: random() < 0.5 ? 0x6fd6e8 : 0xc08bf0,
}))

export const gua: RegionSpec = {
  id: 'gua',
  name: 'Gua',
  bounds: { x: 0, z: 0, w: 30, d: 24 },
  margin: 10,
  start: { x: 15, z: 22 },
  height: (x, z) => mix(1.2 + bumps(x, z, 0.7) + 3.6 * smoothstep(0, 1.8, wall(x, z)), 0, smoothstep(0, 1, pool(x, z))),
  water: pool,
  paleBetween: [2, 10],
  colors: { base: 0x6f6a78, alt: 0x7d7683, high: 0x4a4656, path: 0x6f6a78, rock: 0x504a5c },
  light: { sky: 0x0d0c16, sun: 0.35, ambient: 0.55, lantern: true },
  objects: crystals,
  exits: [{ area: { x: 14, z: 23, w: 3, d: 1 }, to: 'bukit', at: { x: 42, z: 31 }, facing: 'S' }],
}
