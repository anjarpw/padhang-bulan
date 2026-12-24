import type { Rect } from '../grid'
import { scatter, tree, type MapObject } from '../layout'
import type { RegionSpec } from '../map'
import { bumps, edgeOf, edgeOfCircle, flatten, smoothstep } from '../terrain'

const CAVE: Rect = { x: 40, z: 27, w: 5, d: 4 }
const YARD = { x: 39, z: 26, w: 7, d: 8, level: 40.4 }
const middle = (z: number) => 30 + 7 * Math.sin(Math.max(0, 57 - z) / 9)
const SUMMIT = { x: middle(14), z: 13, r: 5 }

/** Climbs north from level 25 to about 51 at the summit, and drops steeply on both sides. */
function height(x: number, z: number): number {
  const sides = 1 - 0.65 * smoothstep(17, 26, Math.abs(x - 31))
  return flatten(25 + bumps(x, z, 0.5) + 26 * smoothstep(58, 10, z) * sides, YARD, x, z, 6)
}

const path = (x: number, z: number) =>
  Math.min(
    z > SUMMIT.z ? Math.abs(x - middle(z)) * 0.8 - 1 : Infinity,
    edgeOfCircle(SUMMIT.x, SUMMIT.z, SUMMIT.r, x, z),
    edgeOf({ x: 29, z: 31, w: 15, d: 2 }, x, z),
  )

export const bukit: RegionSpec = {
  id: 'bukit',
  name: 'Bukit',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 30, z: 58 },
  height,
  path,
  paleBetween: [28, 52],
  colors: { base: 0x8aae5a, alt: 0xa9b965, high: 0xcfc68e, path: 0xcdb083, rock: 0x8b7a68 },
  light: { sky: 0xc9dff0, sun: 2.4, ambient: 1.45 },
  objects: [
    { id: 'Mulut gua', kind: 'cave', ...CAVE, height: 3, walkable: false, level: YARD.level },
    ...scatter({ x: -30, z: -30, w: 120, d: 120 }, 31, (x, z, random): MapObject | null => {
      const size = random()
      const wanted = random()
      const [cx, cz] = [x + 0.5, z + 0.5]
      if (path(cx, cz) < 0.7 || edgeOf(YARD, cx, cz) < 1) return null
      const outside = x < 0 || z < 0 || x >= 60 || z >= 60
      if (wanted < (outside ? 0.14 : 0.035)) return tree(x, z, 1.8 + size)
      return wanted > 0.965 ? { id: `Batu ${x},${z}`, kind: 'rock', x, z, w: 1, d: 1, height: 0.5 + size * 0.7, walkable: false } : null
    }),
  ],
  exits: [
    { area: { x: 29, z: 59, w: 2, d: 1 }, to: 'desa', at: { x: 35, z: 1 }, facing: 'S' },
    { area: { x: 42, z: 30, w: 1, d: 1 }, to: 'gua', at: { x: 15, z: 22 }, facing: 'N' },
  ],
}
