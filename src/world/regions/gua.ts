import type { AreaInfo } from '../build'

export const gua: AreaInfo = {
  id: 'gua',
  name: 'Gua',
  bounds: { x: 0, z: 0, w: 30, d: 24 },
  margin: 10,
  start: { x: 15, z: 22 },
  paleBetween: [2, 10],
  bare: true,
  colors: { base: 0x6f6a78, alt: 0x7d7683, high: 0x4a4656, slopes: [0x5c5766, 0x504a5c, 0x3c3848, 0x77747e] },
  light: { sky: 0x0d0c16, sun: 0.35, ambient: 0.55, lantern: true },
  exits: [{ area: { x: 14, z: 23, w: 3, d: 1 }, to: 'bukit', at: { x: 42, z: 31 }, facing: 'S' }],
}
