// @vitest-environment node
import { decodeGif, encodeGif, type Color } from './gif'

const greys: Color[] = Array.from({ length: 256 }, (_, i) => [i, i, i])
const redOf = (rgb: Uint8Array) => Array.from({ length: rgb.length / 3 }, (_, i) => rgb[i * 3])

test('round trips all 256 greys, in an image big enough to restart the code table', () => {
  let seed = 7
  const indices = Uint8Array.from({ length: 300 * 300 }, (_, i) => (i < 256 ? i : (seed = (seed * 16807) % 2147483647) % 256))
  const image = decodeGif(encodeGif(300, 300, indices, greys))
  expect([image.width, image.height]).toEqual([300, 300])
  expect(redOf(image.rgb)).toEqual([...indices])
})

test('round trips long runs of one colour', () => {
  const indices = new Uint8Array(500 * 40).fill(3)
  expect(redOf(decodeGif(encodeGif(500, 40, indices, greys)).rgb)).toEqual([...indices])
})

test('reads an interlaced gif with a local palette and extension blocks', () => {
  // 1 x 4 pixels. Interlaced rows are stored in the order 0, 2, 1, 3.
  const bytes = Uint8Array.from([
    ...new TextEncoder().encode('GIF89a'), 1, 0, 4, 0, 0x00, 0, 0, // no global palette
    0x21, 0xfe, 2, 104, 105, 0, // comment extension
    0x21, 0xf9, 4, 1, 0, 0, 0, 0, // graphic control extension
    0x2c, 0, 0, 0, 0, 1, 0, 4, 0, 0xc1, // local palette of 4, interlaced
    10, 10, 10, 20, 20, 20, 30, 30, 30, 40, 40, 40,
    2, 3, 0x84, 0x32, 0x05, 0, // codes: clear, 0, 2, 1, 3, end
    0x3b,
  ])
  expect(redOf(decodeGif(bytes).rgb)).toEqual([10, 20, 30, 40])
})

test('rejects a file that is not a gif', () => {
  expect(() => decodeGif(new TextEncoder().encode('PNG, not this'))).toThrow(/not a GIF/)
})

test('rejects a gif that ends early', () => {
  const whole = encodeGif(20, 20, new Uint8Array(400), greys)
  expect(() => decodeGif(whole.slice(0, whole.length - 8))).toThrow(/cut off/)
})
