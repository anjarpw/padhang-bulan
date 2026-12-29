// Shared by the scripts that build models: textures, colored parts, and writing a .glb with images inside.
import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b
      this.onloadend?.()
    })
  }
}

export function randomFrom(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Smooth noise that repeats after `px` by `py` cells, so textures tile without seams. */
export function noise(seed, px, py) {
  const random = randomFrom(seed)
  const grid = Array.from({ length: px * py }, random)
  const at = (x, y) => grid[(((y % py) + py) % py) * px + (((x % px) + px) % px)]
  const ease = (t) => t * t * (3 - 2 * t)
  return (u, v) => {
    const [x, y] = [u * px, v * py]
    const [ix, iy] = [Math.floor(x), Math.floor(y)]
    const [fx, fy] = [ease(x - ix), ease(y - iy)]
    const row = (j) => at(ix, j) * (1 - fx) + at(ix + 1, j) * fx
    return row(iy) * (1 - fy) + row(iy + 1) * fy
  }
}

/** A square PNG. `pixel(u, v)` gives [r, g, b] from 0 to 1. */
export function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 3 + 1))
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      pixel(x / size, y / size).forEach((c, k) => (raw[y * (size * 3 + 1) + 1 + x * 3 + k] = Math.max(0, Math.min(255, Math.round(c * 255)))))
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0)
    body.copy(out, 4)
    out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(size, 0)
  head.writeUInt32BE(size, 4)
  head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

/** Collects many small shapes, and joins them into one mesh per material. */
export class Parts {
  shapes = new Map()

  add(material, geometry, color = 1) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const [r, gr, b] = typeof color === 'number' ? [color, color, color] : color
    const count = g.getAttribute('position').count
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: count }, () => [r, gr, b]).flat(), 3))
    if (!g.getAttribute('normal')) g.computeVertexNormals()
    this.shapes.set(material, [...(this.shapes.get(material) ?? []), g])
  }

  /** How many shapes each material has now, to move only the ones added later. */
  count() {
    return new Map([...this.shapes].map(([m, shapes]) => [m, shapes.length]))
  }

  /** Turns the shapes added later round the upright axis through the origin. */
  turn(since, angle) {
    for (const [m, shapes] of this.shapes) for (const g of shapes.slice(since.get(m) ?? 0)) g.rotateY(angle)
  }

  /** Stretches the height of the shapes added later about `base`, then raises them by `shift`. */
  stretch(since, base, scale, shift) {
    for (const [m, shapes] of this.shapes) for (const g of shapes.slice(since.get(m) ?? 0)) g.translate(0, -base, 0).scale(1, scale, 1).translate(0, base + shift, 0)
  }

  move(since, x, y, z) {
    for (const [m, shapes] of this.shapes) for (const g of shapes.slice(since.get(m) ?? 0)) g.translate(x, y, z)
  }

  build(name) {
    const root = new THREE.Object3D()
    root.name = name
    for (const [material, shapes] of this.shapes) {
      const mesh = new THREE.Mesh(mergeVertices(mergeGeometries(shapes)), material)
      mesh.name = `${name}_${material.name}`
      root.add(mesh)
    }
    return root
  }
}

const pad = (b, fill) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4, fill)])

/** Writes a .glb. `textures` maps a material name to a PNG that colors it. */
export async function writeGlb(path, root, { animations = [], textures = {} } = {}) {
  const plain = Buffer.from(await new GLTFExporter().parseAsync(root, { binary: true, animations }))
  const jsonLength = plain.readUInt32LE(12)
  const json = JSON.parse(plain.toString('utf8', 20, 20 + jsonLength))
  let data = pad(plain.subarray(28 + jsonLength), 0)
  for (const [name, image] of Object.entries(textures)) {
    const material = json.materials.find((m) => m.name === name)
    if (!material) throw new Error(`No material called ${name}`)
    json.bufferViews.push({ buffer: 0, byteOffset: data.length, byteLength: image.length })
    data = pad(Buffer.concat([data, image]), 0)
    json.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }]
    const source = (json.images ??= []).push({ mimeType: 'image/png', bufferView: json.bufferViews.length - 1 }) - 1
    const index = (json.textures ??= []).push({ sampler: 0, source }) - 1
    material.pbrMetallicRoughness.baseColorTexture = { index }
  }
  json.buffers[0].byteLength = data.length
  const text = pad(Buffer.from(JSON.stringify(json)), 0x20)
  const head = Buffer.alloc(20)
  head.write('glTF', 0)
  head.writeUInt32LE(2, 4)
  head.writeUInt32LE(28 + text.length + data.length, 8)
  head.writeUInt32LE(text.length, 12)
  head.write('JSON', 16)
  const dataHead = Buffer.alloc(8)
  dataHead.writeUInt32LE(data.length, 0)
  dataHead.write('BIN\0', 4)
  const file = Buffer.concat([head, text, dataHead, data])
  writeFileSync(path, file)
  return file.length
}
