import { scatter, tree, type MapObject } from '../layout'
import type { RegionSpec } from '../map'
import { bumps, edgeOfCircle, mix, smoothstep } from '../terrain'

const middle = (z: number) => 30 + 6 * Math.sin(Math.max(0, z) / 11)
const GARDEN = { x: middle(44), z: 44, r: 7 }
const floor = (z: number) => 5 - 3.5 * smoothstep(-5, 60, z)
const FLOWERS = [0xf28fb0, 0xf6d04d, 0xffffff, 0xb58be0, 0xf2784b]

const stream = (x: number, z: number) => 2 - Math.abs(x - middle(z) - 10)
const path = (x: number, z: number) => (z < GARDEN.z ? Math.abs(x - middle(z)) * 0.88 - 1 : Infinity)
const garden = (x: number, z: number) => edgeOfCircle(GARDEN.x, GARDEN.z, GARDEN.r, x, z)

export const lembah: RegionSpec = {
  id: 'lembah',
  name: 'Lembah',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 30, z: 1 },
  /** The floor sinks slowly to the south, between two high and steep walls. */
  height: (x, z) => {
    const walls = 17 * smoothstep(14, 25, Math.abs(x - middle(z)))
    return mix(floor(z) + bumps(x, z, 0.6) + walls, floor(z) - 2, smoothstep(0, 0.9, stream(x, z)))
  },
  path,
  water: stream,
  waterLevel: (_x, z) => floor(z) - 0.8,
  paleBetween: [8, 22],
  colors: { base: 0x79b25c, alt: 0x9cc66b, high: 0xb9c98a, path: 0xd8c08c, rock: 0x8d8170 },
  light: { sky: 0xcfe6ea, sun: 2.3, ambient: 1.5 },
  objects: [
    ...scatter({ x: Math.floor(GARDEN.x - 8), z: GARDEN.z - 8, w: 17, d: 17 }, 5, (x, z, random): MapObject | null => {
      const color = FLOWERS[Math.floor(random() * FLOWERS.length)]
      const wanted = random() < 0.6
      const [cx, cz] = [x + 0.5, z + 0.5]
      return wanted && garden(cx, cz) < 0 && path(cx, cz) > 0 && stream(cx, cz) < -0.5
        ? { id: `Bunga ${x},${z}`, kind: 'flower', x, z, w: 1, d: 1, height: 0.5, walkable: true, color }
        : null
    }),
    ...scatter({ x: -30, z: -30, w: 120, d: 120 }, 23, (x, z, random) => {
      const size = 2 + random()
      const [cx, cz] = [x + 0.5, z + 0.5]
      const high = Math.abs(cx - middle(cz)) > 21
      if (random() > (high ? 0.2 : 0.04)) return null
      const steep = !high && Math.abs(cx - middle(cz)) > 14
      return !steep && path(cx, cz) > 0.7 && garden(cx, cz) > 0.5 && stream(cx, cz) < -0.8 ? tree(x, z, size) : null
    }),
  ],
  exits: [{ area: { x: 29, z: 0, w: 2, d: 1 }, to: 'desa', at: { x: 35, z: 98 }, facing: 'N' }],
}
