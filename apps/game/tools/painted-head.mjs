// A head with painted skin, ready made in tools/heads, for a body built here. It has the shapes `Talk` and `Blink`.
import { readFileSync } from 'node:fs'
import * as THREE from 'three'

const NUMBERS = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3 }

/**
 * Puts the head of tools/heads/<name>.glb on a joint, `scale` times as large, with the chin at `chin` over the joint.
 * Below the chin it is drawn in to `neck` of its width, made `long` times as long and moved `lean` to the front, so that
 * it goes into the collar. Gives the mesh of the face, and
 * the pictures by the name of their material, for writeGlb.
 */
export function paintedHead(joint, name, { scale, chin, back = 0, neck = 1, long = 1, lean = 0 }) {
  const file = readFileSync(new URL(`./heads/${name}.glb`, import.meta.url))
  const length = file.readUInt32LE(12)
  const json = JSON.parse(file.toString('utf8', 20, 20 + length))
  const bytes = ({ byteOffset = 0, byteLength }) => file.subarray(28 + length + byteOffset, 28 + length + byteOffset + byteLength)
  const read = (index) => {
    const { bufferView, byteOffset = 0, componentType, count, type } = json.accessors[index]
    const numbers = NUMBERS[componentType]
    const from = bytes(json.bufferViews[bufferView]).subarray(byteOffset)
    return new numbers(new Uint8Array(from.subarray(0, count * SIZES[type] * numbers.BYTES_PER_ELEMENT)).buffer)
  }
  const pictures = {}
  const materials = json.materials.map(({ name: of, alphaMode, pbrMetallicRoughness: { baseColorFactor: [r, g, b, a] = [1, 1, 1, 1], baseColorTexture } }) => {
    const material = new THREE.MeshStandardMaterial({ name: `head-${of.toLowerCase()}`, roughness: 0.9, metalness: 0 })
    material.color.setRGB(r, g, b)
    if (alphaMode === 'BLEND') Object.assign(material, { transparent: true, opacity: a, side: THREE.DoubleSide })
    if (baseColorTexture) pictures[material.name] = bytes(json.bufferViews[json.images[json.textures[baseColorTexture.index].source].bufferView])
    return material
  })
  let face
  for (const { name: part, primitives: [{ attributes, indices, material, targets = [] }], extras } of json.meshes) {
    const g = new THREE.BufferGeometry()
    const at = read(attributes.POSITION)
    // how wide it still is at a height: all of it from the chin up
    const width = (y) => neck + (1 - neck) * THREE.MathUtils.smoothstep(y, CHIN - 0.03, CHIN + 0.004)
    const middle = -0.02 // of the neck, from front to back
    for (let i = 0; i < at.length; i += 3) {
      const wide = part === 'Face' ? width(at[i + 1]) : 1
      at[i] *= wide * scale
      const under = part === 'Face' ? 1 - THREE.MathUtils.smoothstep(at[i + 1], 0, CHIN) : 0
      at[i + 2] = (middle + (at[i + 2] - middle) * wide) * scale + back + under * lean
      const y = at[i + 1] - CHIN
      at[i + 1] = (y < 0 && part === 'Face' ? y * long : y) * scale + chin
    }
    g.setAttribute('position', new THREE.BufferAttribute(at, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(read(attributes.NORMAL), 3))
    if (attributes.TEXCOORD_0 !== undefined) g.setAttribute('uv', new THREE.BufferAttribute(read(attributes.TEXCOORD_0), 2))
    if (attributes.COLOR_0 !== undefined) { // soft shadows
      g.setAttribute('color', new THREE.BufferAttribute(read(attributes.COLOR_0), 3))
      materials[material].vertexColors = true
    }
    g.setIndex(new THREE.BufferAttribute(read(indices), 1))
    if (targets.length) {
      g.morphTargetsRelative = true
      g.morphAttributes.position = targets.map(({ POSITION }, n) => {
        const moved = new THREE.BufferAttribute(read(POSITION).map((v) => v * scale), 3)
        moved.name = extras.targetNames[n]
        return moved
      })
    }
    const mesh = new THREE.Mesh(g, materials[material])
    mesh.name = `${joint.name}_${part}`
    joint.add(mesh)
    if (part === 'Face') face = mesh
  }
  return { face, pictures }
}

/**
 * Draws a neck in to `radius` where it goes into the collar, at the height of the head's joint, and carries on below it.
 * The joint is in the middle of the collar, so the neck stays within it however the head is held. `from` is the height
 * where it starts to get narrower. With `jaw`, only what is behind and under the jaw moves.
 */
export function tuckNeck(mesh, { radius, from, jaw = false }) {
  const at = mesh.geometry.attributes.position
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]
    const low = 1 - THREE.MathUtils.smoothstep(y, 0.005, from)
    const behind = jaw && y > 0.005 ? 1 - THREE.MathUtils.smoothstep(z, -0.05, 0.06) : 1
    const k = 1 + (Math.min(1, radius / Math.hypot(x, z)) - 1) * low * behind
    at.setXYZ(i, x * k, y < 0 ? Math.max(y * 1.5, -0.05) : y, z * k)
  }
}
/** What is seen of the neck inside a collar: it closes the gap around it. `radius` is the collar's, on the inside. */
export const throat = (radius) => new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(radius, 0.022, radius)

const CHIN = 0.036 // how high the chin is in the files of tools/heads
