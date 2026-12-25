import type { AreaInfo } from '../build'

export const pantai: AreaInfo = {
  id: 'pantai',
  name: 'Pantai',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 1, z: 30 },
  paleBetween: [3, 9],
  colors: { base: 0x8fb860, alt: 0xadc470, high: 0xc3c884, rock: 0x94775a },
  light: { sky: 0xc4e8f5, sun: 2.5, ambient: 1.55 },
  exits: [{ area: { x: 0, z: 29, w: 1, d: 2 }, to: 'desa', at: { x: 98, z: 48 }, facing: 'W' }],
}
