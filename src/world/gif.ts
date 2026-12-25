/** Just enough of the GIF format to read what a paint program saves, and to write the first maps. */
export type Image = { width: number; height: number; rgb: Uint8Array }
export type Color = [number, number, number]

const MAX_CODE = 4096

/** The first frame of a GIF. */
export function decodeGif(bytes: Uint8Array): Image {
  if (String.fromCharCode(...bytes.subarray(0, 3)) !== 'GIF') throw new Error('This is not a GIF')
  let at = 6
  const byte = () => {
    if (at >= bytes.length) throw new Error('This GIF is cut off')
    return bytes[at++]
  }
  const short = () => byte() | (byte() << 8)
  const palette = (flags: number) => (flags & 0x80 ? Uint8Array.from({ length: 3 * (2 << (flags & 7)) }, byte) : null)
  /** Data comes in blocks of up to 255 bytes, ending with an empty one. */
  const blocks = () => {
    const data: number[] = []
    for (let size = byte(); size; size = byte()) for (let i = 0; i < size; i++) data.push(byte())
    return data
  }

  at += 4 // screen size, which the frame repeats
  const flags = byte()
  at += 2
  const global = palette(flags)
  for (let mark = byte(); mark !== 0x3b; mark = byte()) {
    if (mark === 0x21) {
      byte() // which extension
      blocks()
      continue
    }
    if (mark !== 0x2c) break
    at += 4 // where the frame sits
    const width = short()
    const height = short()
    const local = byte()
    const colors = palette(local) ?? global
    if (!colors) throw new Error('This GIF has no colours')
    const minBits = byte()
    const indices = unpack(blocks(), minBits, width * height)
    const rgb = new Uint8Array(width * height * 3)
    rowOrder(height, (local & 0x40) !== 0).forEach((row, stored) => {
      for (let x = 0; x < width; x++) {
        const c = indices[stored * width + x] * 3
        rgb.set(colors.subarray(c, c + 3), (row * width + x) * 3)
      }
    })
    return { width, height, rgb }
  }
  throw new Error('This GIF has no picture')
}

/** Which row of the picture each stored row is. Interlaced GIFs store them in four passes. */
function rowOrder(height: number, interlaced: boolean): number[] {
  const passes = interlaced ? [[0, 8], [4, 8], [2, 4], [1, 2]] : [[0, 1]]
  return passes.flatMap(([from, step]) => Array.from({ length: Math.max(0, Math.ceil((height - from) / step)) }, (_, i) => from + i * step))
}

/** LZW, as GIF uses it: codes grow from `minBits + 1` to 12 bits, lowest bit first. */
function unpack(data: number[], minBits: number, size: number): Uint8Array {
  const clear = 1 << minBits
  const end = clear + 1
  const out = new Uint8Array(size)
  const prefix = new Int32Array(MAX_CODE)
  const last = new Uint8Array(MAX_CODE)
  const first = new Uint8Array(MAX_CODE)
  const length = new Int32Array(MAX_CODE)
  for (let c = 0; c < clear; c++) [prefix[c], last[c], first[c], length[c]] = [-1, c, c, 1]

  let bits = minBits + 1
  let next = end + 1
  let previous = -1
  let buffer = 0
  let held = 0
  let filled = 0
  let at = 0
  while (filled < size) {
    while (held < bits && at < data.length) {
      buffer |= data[at++] << held
      held += 8
    }
    if (held < bits) break
    const code = buffer & ((1 << bits) - 1)
    buffer >>= bits
    held -= bits
    if (code === clear) {
      bits = minBits + 1
      next = end + 1
      previous = -1
      continue
    }
    if (code === end) break
    if (code > next || (code === next && previous < 0)) throw new Error('This GIF is damaged')
    if (previous >= 0 && next < MAX_CODE) {
      prefix[next] = previous
      first[next] = first[previous]
      last[next] = code === next ? first[previous] : first[code]
      length[next] = length[previous] + 1
      next++
      if (next === 1 << bits && bits < 12) bits++
    }
    let c = code
    for (let i = filled + length[code] - 1; c >= 0; i--, c = prefix[c]) if (i < size) out[i] = last[c]
    filled += length[code]
    previous = code
  }
  if (filled < size) throw new Error('This GIF is cut off')
  return out
}

function pack(indices: Uint8Array): number[] {
  const out: number[] = []
  const table = new Map<number, number>()
  let bits = 9
  let next = 258
  let buffer = 0
  let held = 0
  const emit = (code: number) => {
    buffer |= code << held
    held += bits
    while (held >= 8) {
      out.push(buffer & 255)
      buffer >>= 8
      held -= 8
    }
  }
  emit(256)
  let run = indices[0]
  for (let i = 1; i < indices.length; i++) {
    const key = run * 256 + indices[i]
    const code = table.get(key)
    if (code !== undefined) {
      run = code
      continue
    }
    emit(run)
    run = indices[i]
    // the reader learns each entry one code later, so it widens its codes one entry later too
    if (next === MAX_CODE) {
      emit(256)
      table.clear()
      bits = 9
      next = 258
    } else {
      table.set(key, next++)
      if (next > 1 << bits && bits < 12) bits++
    }
  }
  emit(run)
  emit(257)
  if (held > 0) out.push(buffer & 255)
  return out
}

export function encodeGif(width: number, height: number, indices: Uint8Array, palette: Color[]): Uint8Array {
  const short = (n: number) => [n & 255, n >> 8]
  const colors = Array.from({ length: 256 }, (_, i) => palette[i] ?? [0, 0, 0]).flat()
  const data = pack(indices)
  const out = [
    ...new TextEncoder().encode('GIF89a'), ...short(width), ...short(height), 0xf7, 0, 0, ...colors,
    0x2c, 0, 0, 0, 0, ...short(width), ...short(height), 0, 8,
  ]
  for (let at = 0; at < data.length; at += 255) {
    const block = data.slice(at, at + 255)
    out.push(block.length)
    for (const b of block) out.push(b)
  }
  out.push(0, 0x3b)
  return Uint8Array.from(out)
}
