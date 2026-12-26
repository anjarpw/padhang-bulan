import { expect, test } from 'vitest'
import { frameFor, gamePicture, madeAt, reframed } from './bounds'

test('an area has the size saved with it, or else the one the game has', () => {
  expect(frameFor('desa', null)).toEqual({ w: 120, d: 100, margin: 30 })
  expect(frameFor('desa', { N: 9, M: 8 })).toEqual({ w: 90, d: 80, margin: 20 })
  expect(frameFor('nowhere', null)).toBeNull()
  expect(frameFor('pantai', null)).not.toBeNull() // its map can be edited while the game leaves it out
})

/** The layers of a map of 10 x 10 tiles to walk in, with `margin` around it. 2 pixels to a tile. */
function layers(margin: number) {
  const side = (10 + 2 * margin) * 2
  return {
    mask: { width: side, height: side, pixels: new Uint8Array(side * side) },
    zones: { width: side, height: side, pixels: new Uint8Array(side * side) },
    heights: { width: side + 1, height: side + 1, units: new Float32Array((side + 1) ** 2) },
  }
}

test('a resized map keeps everything where it was, counted from the north-west corner of the box', () => {
  const old = layers(30)
  const at = 30 * 2 + 3 // 3 pixels inside the box
  old.mask.pixels[at * old.mask.width + at] = 1
  old.zones.pixels[at * old.zones.width + at] = 3
  old.heights.units[at * old.heights.width + at] = 2.5
  const made = reframed(old, { w: 10, d: 10, margin: 30 }, { w: 20, d: 10, margin: 10 })
  expect([made.mask.width, made.mask.height, made.heights.width]).toEqual([80, 60, 81])
  const moved = 10 * 2 + 3
  expect(made.mask.pixels[moved * 80 + moved]).toBe(1)
  expect(made.zones.pixels[moved * 80 + moved]).toBe(3)
  expect(made.heights.units[moved * 81 + moved]).toBe(2.5)
})

test('white that was outside the old box, and so ignored, does not come into a bigger one', () => {
  const old = layers(30)
  old.mask.pixels.fill(1)
  const made = reframed(old, { w: 10, d: 10, margin: 30 }, { w: 20, d: 10, margin: 10 })
  expect(made.mask.pixels.reduce((a, b) => a + b)).toBe(20 * 20)
})

test("the game's pictures are moved to a new size, even one with as many pixels as the old", () => {
  const game = { w: 10, d: 10, margin: 30 } // 140 pixels each way
  const frame = { w: 50, d: 50, margin: 10 } // and so is this
  const rgb = new Uint8Array(140 * 140 * 3)
  rgb[(60 * 140 + 60) * 3] = 200 // the box's corner
  const made = gamePicture({ width: 140, height: 140, rgb }, 0, game, frame)!
  expect(made.rgb[(20 * 140 + 20) * 3]).toBe(200)
  expect(gamePicture({ width: 7, height: 7, rgb: new Uint8Array(147) }, 0, game, frame)).toBeNull()
})

test('pictures saved with another padding are known by their size', () => {
  const frame = { w: 90, d: 80, margin: 20 }
  expect(madeAt({ width: 220, height: 200 }, frame)).toEqual({ w: 90, d: 80, margin: 10 })
  expect(madeAt({ width: 260, height: 240 }, frame)).toEqual(frame)
  expect(madeAt({ width: 220, height: 240 }, frame)).toBeNull() // another padding across than down
  expect(madeAt({ width: 100, height: 80 }, frame)).toBeNull() // smaller than the box itself
})
