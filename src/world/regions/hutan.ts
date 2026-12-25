import type { AreaInfo } from '../build'

export const hutan: AreaInfo = {
  id: 'hutan',
  name: 'Hutan',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 58, z: 30 },
  paleBetween: [13, 22],
  colors: { base: 0x4e7f45, alt: 0x62924b, high: 0x7ea25c, rock: 0x6f5436 },
  light: { sky: 0x9cc4b2, sun: 1.7, ambient: 1.25 },
  exits: [{ area: { x: 59, z: 29, w: 1, d: 2 }, to: 'desa', at: { x: -19, z: 48 }, facing: 'E' }],
}
