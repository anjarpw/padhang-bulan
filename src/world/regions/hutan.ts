import { scatter, tree } from '../layout'
import type { RegionSpec } from '../map'
import { edgeOfCircle, mix, rolling, smoothstep } from '../terrain'

const middle = (x: number) => 30 - 9 * Math.sin(Math.max(0, 57 - x) / 12)
const CLEARING = { x: 15, z: middle(15), r: 6 }
const POND = { x: 41, z: 46, r: 5, level: 12 }

const pond = (x: number, z: number) => -edgeOfCircle(POND.x, POND.z, POND.r + Math.sin(Math.atan2(z - POND.z, x - POND.x) * 3) * 0.7, x, z)
const path = (x: number, z: number) =>
  Math.min(x > CLEARING.x ? Math.abs(z - middle(x)) * 0.8 - 1 : Infinity, edgeOfCircle(CLEARING.x, CLEARING.z, CLEARING.r, x, z))

export const hutan: RegionSpec = {
  id: 'hutan',
  name: 'Hutan',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 58, z: 30 },
  /** Ups and downs that continue from the village road, with a level bank around the pond. */
  height: (x, z) => {
    const h = mix(14 + rolling(x - 79, z + 18), POND.level, smoothstep(-6, -1, pond(x, z)))
    return mix(h, POND.level - 2, smoothstep(0, 1.6, pond(x, z)))
  },
  path,
  water: pond,
  waterLevel: () => POND.level - 0.5,
  paleBetween: [13, 22],
  colors: { base: 0x4e7f45, alt: 0x62924b, high: 0x7ea25c, path: 0xa08a5c, rock: 0x6d6350 },
  light: { sky: 0x9cc4b2, sun: 1.7, ambient: 1.25 },
  objects: [
    { id: 'Beringin tua', kind: 'tree', x: 13, z: Math.round(CLEARING.z) - 2, w: 3, d: 3, height: 7, walkable: false },
    ...scatter({ x: -30, z: -30, w: 120, d: 120 }, 11, (x, z, random) => {
      const size = 2.6 + random() * 2
      const wanted = random() < 0.24
      const [cx, cz] = [x + 0.5, z + 0.5]
      return wanted && path(cx, cz) > 0.7 && pond(cx, cz) < -1 ? tree(x, z, size) : null
    }),
  ],
  exits: [{ area: { x: 59, z: 29, w: 1, d: 2 }, to: 'desa', at: { x: -19, z: 48 }, facing: 'E' }],
}
