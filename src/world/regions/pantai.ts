import { scatter, tree, type MapObject } from '../layout'
import type { RegionSpec } from '../map'
import { bumps, edgeOf, mix, smoothstep } from '../terrain'

const PIER: MapObject = { id: 'Dermaga', kind: 'deck', x: 33, z: 29, w: 14, d: 2, height: 0.9, walkable: true, level: 1.5 }

const ROAD = { x: -30, z: 29, w: 64, d: 2 }

const sea = (x: number, z: number) => x - 36 - 3 * Math.sin((z - 30) / 7) - 1.2 * Math.sin((z - 30) / 3.1)
const path = (x: number, z: number) => edgeOf({ x: -30, z: 29, w: 55, d: 2 }, x, z)

export const pantai: RegionSpec = {
  id: 'pantai',
  name: 'Pantai',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 1, z: 30 },
  /** The road keeps going down until it reaches the sand. */
  height: (x, z) => {
    const land = 1.1 + 4.4 * smoothstep(27, -8, x) + bumps(x, z) * smoothstep(0, 3, edgeOf(ROAD, x, z))
    return mix(land, -1, smoothstep(-1, 3, sea(x, z)))
  },
  path,
  water: sea,
  sand: (x, z) => smoothstep(-14, -9, sea(x, z) + bumps(x, z, 3)),
  paleBetween: [3, 9],
  colors: { base: 0x8fb860, alt: 0xadc470, high: 0xc3c884, path: 0xdcc490, rock: 0x94775a },
  light: { sky: 0xc4e8f5, sun: 2.5, ambient: 1.55 },
  objects: [
    PIER,
    ...scatter({ x: -30, z: -30, w: 80, d: 120 }, 41, (x, z, random): MapObject | null => {
      const size = random()
      const wanted = random()
      const [cx, cz] = [x + 0.5, z + 0.5]
      if (path(cx, cz) < 0.7 || edgeOf(PIER, cx, cz) < 2 || sea(cx, cz) > -3) return null
      if (sea(cx, cz) > -11) return wanted < 0.04 ? { id: `Kelapa ${x},${z}`, kind: 'palm', x, z, w: 1, d: 1, height: 3 + size, walkable: false } : null
      return wanted < (x < 0 || z < 0 || z >= 60 ? 0.2 : 0.06) ? tree(x, z, 2 + size) : null
    }),
  ],
  exits: [{ area: { x: 0, z: 29, w: 1, d: 2 }, to: 'desa', at: { x: 98, z: 48 }, facing: 'W' }],
}
