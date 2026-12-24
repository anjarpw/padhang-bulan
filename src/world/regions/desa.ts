import type { Rect } from '../grid'
import { scatter, tree, type MapObject } from '../layout'
import type { RegionSpec } from '../map'
import { bumps, dome, edgeOf, flatten, mix, rolling, smoothstep } from '../terrain'

/** The middle of the village. The hill road climbs from here, and the beach and valley roads go down. */
const VILLAGE = 14
const HOUSES = [
  { id: 'Rumah Bagus', x: 40, z: 38, w: 6, d: 8, to: 'rumah-bagus' },
  { id: 'Rumah Desi', x: 26, z: 52, w: 6, d: 8, to: 'rumah-desi' },
  { id: 'Rumah Ratna', x: 16, z: 36, w: 6, d: 8, to: 'rumah-ratna' },
] as const
/** Runs west to east. `level` is the height at both ends, `top` the height in the middle. */
const BRIDGE: MapObject = { id: 'Jembatan', kind: 'deck', x: 63, z: 48, w: 10, d: 2, height: 5.2, walkable: true, level: VILLAGE, top: VILLAGE + 9 }
const PATHS: Rect[] = [
  { x: -60, z: 48, w: 200, d: 2 },
  { x: 35, z: -40, w: 2, d: 180 },
]
const HILL = { x: 56.5, z: 30, height: 9 }
const FIELDS = { x: 50, z: 67, radius: 11, height: 5 }

/** Steep on most sides, with a long gentle slope to the south that Bagus can climb. */
function hill(x: number, z: number): number {
  const angle = Math.atan2(z - HILL.z, x - HILL.x)
  const radius = 9.5 + 7.5 * Math.max(0, Math.sin(angle)) ** 3 + 0.6 * Math.sin(3 * angle + 1)
  return HILL.height * dome(Math.hypot(x - HILL.x, z - HILL.z) / radius)
}

/** Rice terraces: flat steps with rounded edges that follow the slope. */
function terraces(x: number, z: number): number {
  const h = FIELDS.height * dome(Math.hypot(x - FIELDS.x, z - FIELDS.z) / FIELDS.radius)
  return Math.floor(h) + smoothstep(0.25, 1, h % 1)
}

const field = (x: number, z: number) => 1 - smoothstep(0.78, 0.95, Math.hypot(x - FIELDS.x, z - FIELDS.z) / FIELDS.radius)
const river = (x: number, z: number) => 4 - Math.abs(x - 68 - 1.6 * Math.sin((z - 49) / 9))
const path = (x: number, z: number) => Math.min(...PATHS.map((p) => edgeOf(p, x, z)))

/** The large shape of the land, which the roads follow. */
function land(x: number, z: number): number {
  const toHill = 14 * smoothstep(34, -16, z)
  const toBeach = 13.6 * smoothstep(76, 112, x)
  const toValley = 12 * smoothstep(62, 114, z)
  const toJungle = rolling(x, z) * smoothstep(14, -8, x)
  return VILLAGE + toHill - toBeach - toValley + toJungle
}

/** The river comes down from the hill, so its surface drops on the way south. */
const riverLevel = (_x: number, z: number) => land(68, z) - 1

function height(x: number, z: number): number {
  const features = bumps(x, z) + hill(x, z) + terraces(x, z)
  let h = land(x, z) + features * smoothstep(0, 3, path(x, z))
  for (const flat of HOUSES) h = flatten(h, { ...flat, level: VILLAGE }, x, z)
  return mix(h, riverLevel(x, z) - 1.2, smoothstep(0, 0.8, river(x, z)))
}

const bounds: Rect = { x: -20, z: 0, w: 120, d: 100 }
const clear: Rect[] = [{ x: 53, z: 26, w: 7, d: 24 }, ...HOUSES.map((h) => ({ x: h.x - 1, z: h.z - 1, w: h.w + 2, d: h.d + 3 }))]

export const desa: RegionSpec = {
  id: 'desa',
  name: 'Desa',
  bounds,
  margin: 30,
  start: { x: 56, z: 47 },
  height,
  path,
  water: river,
  waterLevel: riverLevel,
  field,
  paleBetween: [16, 30],
  colors: { base: 0x83b058, alt: 0xa4bf68, high: 0xc3c884, path: 0xd5b87f, rock: 0x94775a },
  light: { sky: 0xbfe3ef, sun: 2.2, ambient: 1.5 },
  objects: [
    ...HOUSES.map(({ id, x, z, w, d }): MapObject => ({ id, kind: 'house', x, z, w, d, level: VILLAGE, height: 3, walkable: false })),
    BRIDGE,
    ...scatter({ x: -50, z: -30, w: 180, d: 160 }, 7, (x, z, random) => {
      const outside = x < bounds.x || z < 0 || x >= 100 || z >= 100
      const size = 2 + random()
      if (random() > (outside ? 0.2 : 0.05)) return null
      const [cx, cz] = [x + 0.5, z + 0.5]
      if (river(cx, cz) > -0.8 || path(cx, cz) < 0.6 || field(cx, cz) > 0 || hill(cx, cz) > 7) return null
      return clear.some((r) => edgeOf(r, cx, cz) < 0) ? null : tree(x, z, size)
    }),
  ],
  exits: [
    { area: { x: -20, z: 48, w: 1, d: 2 }, to: 'hutan', at: { x: 58, z: 30 }, facing: 'W' },
    { area: { x: 99, z: 48, w: 1, d: 2 }, to: 'pantai', at: { x: 1, z: 30 }, facing: 'E' },
    { area: { x: 35, z: 0, w: 2, d: 1 }, to: 'bukit', at: { x: 30, z: 58 }, facing: 'N' },
    { area: { x: 35, z: 99, w: 2, d: 1 }, to: 'lembah', at: { x: 30, z: 1 }, facing: 'S' },
    ...HOUSES.map((h) => ({ area: { x: h.x + 2, z: h.z + 7, w: 1, d: 1 }, to: h.to, at: { x: 4, z: 7 }, facing: 'N' as const })),
  ],
}
