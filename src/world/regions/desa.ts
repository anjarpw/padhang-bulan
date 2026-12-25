import { FOOTPRINTS, HOUSES } from '../areas'
import type { AreaInfo } from '../build'

/** The double door is in the middle of the Joglo, which a side room pushes off center. */
const doors = HOUSES.flatMap(({ model, x, z, wing, to }) =>
  to ? [{ area: { x: x + FOOTPRINTS[model].w / 2 - (wing ?? 0) - 1, z: z + 4, w: 2, d: 1 }, to, at: { x: 4, z: 7 }, facing: 'N' as const }] : [],
)

export const desa: AreaInfo = {
  id: 'desa',
  name: 'Desa',
  bounds: { x: -20, z: 0, w: 120, d: 100 },
  margin: 30,
  start: { x: 56, z: 47 },
  paleBetween: [16, 30],
  colors: { base: 0x83b058, alt: 0xa4bf68, high: 0xc3c884, rock: 0x94775a },
  light: { sky: 0xbfe3ef, sun: 2.2, ambient: 1.5 },
  exits: [
    { area: { x: -20, z: 48, w: 1, d: 2 }, to: 'hutan', at: { x: 58, z: 30 }, facing: 'W' },
    { area: { x: 99, z: 48, w: 1, d: 2 }, to: 'pantai', at: { x: 1, z: 30 }, facing: 'E' },
    { area: { x: 35, z: 0, w: 2, d: 1 }, to: 'bukit', at: { x: 30, z: 58 }, facing: 'N' },
    { area: { x: 35, z: 99, w: 2, d: 1 }, to: 'lembah', at: { x: 30, z: 1 }, facing: 'S' },
    ...doors,
  ],
}
