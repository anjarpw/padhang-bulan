import type { AreaInfo } from '../build'

export const bukit: AreaInfo = {
  id: 'bukit',
  name: 'Bukit',
  bounds: { x: 0, z: 0, w: 60, d: 60 },
  margin: 30,
  start: { x: 30, z: 58 },
  paleBetween: [28, 52],
  colors: { base: 0x8aae5a, alt: 0xa9b965, high: 0xcfc68e, rock: 0x8b7a68 },
  light: { sky: 0xc9dff0, sun: 2.4, ambient: 1.45 },
  exits: [
    { area: { x: 29, z: 59, w: 2, d: 1 }, to: 'desa', at: { x: 35, z: 1 }, facing: 'S' },
    { area: { x: 42, z: 30, w: 1, d: 1 }, to: 'gua', at: { x: 15, z: 22 }, facing: 'N' },
  ],
}
