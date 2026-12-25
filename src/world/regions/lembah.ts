import type { AreaInfo } from '../build'

export const lembah: AreaInfo = {
  id: 'lembah',
  name: 'Lembah',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 30, z: 1 },
  paleBetween: [8, 22],
  colors: { base: 0x79b25c, alt: 0x9cc66b, high: 0xb9c98a, rock: 0x8d8170 },
  light: { sky: 0xcfe6ea, sun: 2.3, ambient: 1.5 },
  exits: [{ area: { x: 29, z: 0, w: 2, d: 1 }, to: 'desa', at: { x: 35, z: 98 }, facing: 'N' }],
}
