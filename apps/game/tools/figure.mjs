// What the people's models are made of: rounded parts on joints, and animations of the joints.
import { writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

// The exporter expects a browser. This is the only part of it that it needs.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b
      this.onloadend?.()
    })
  }
}

export const materialsOf = (colors) => Object.fromEntries(
  Object.entries(colors).map(([name, color]) => [name, new THREE.MeshStandardMaterial({ name, color, roughness: 0.9, metalness: 0 })]),
)
export const ball = (x, y = x, z = x) => new THREE.SphereGeometry(1, 20, 14).scale(x, y, z)
/** A rounded limb that hangs down from its joint, thinner at the end. */
export const limb = (length, top, bottom) => {
  const points = []
  for (let i = 0; i <= 6; i++) points.push(new THREE.Vector2(Math.cos(((i / 6 - 1) * Math.PI) / 2) * bottom, -length + Math.sin(((i / 6 - 1) * Math.PI) / 2) * bottom))
  for (let i = 0; i <= 6; i++) points.push(new THREE.Vector2(Math.cos(((i / 6) * Math.PI) / 2) * top, Math.sin(((i / 6) * Math.PI) / 2) * top))
  points[0].x = points.at(-1).x = 0
  return new THREE.LatheGeometry(points, 16)
}
export const joint = (name, parent, x, y, z) => {
  const o = new THREE.Object3D()
  o.name = name
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
/** Gives a function that puts a shape of one of the materials on a joint. */
export const putter = (materials) => (parent, geometry, material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geometry, materials[material])
  m.name = `${parent.name}_${material}_${parent.children.length}`
  m.position.set(x, y, z)
  parent.add(m)
  return m
}

// Animation: every joint follows a formula, sampled so that the last pose equals the first.
const SAMPLES = 24
export const turn = (node, seconds, pose) => {
  const times = []
  const values = []
  for (let i = 0; i <= SAMPLES; i++) {
    times.push((i / SAMPLES) * seconds)
    values.push(...new THREE.Quaternion().setFromEuler(new THREE.Euler(...pose((i / SAMPLES) * Math.PI * 2))).toArray())
  }
  return new THREE.QuaternionKeyframeTrack(`${node.name}.quaternion`, times, values)
}
export const move = (node, seconds, y) => {
  const times = Array.from({ length: SAMPLES + 1 }, (_, i) => (i / SAMPLES) * seconds)
  const values = times.flatMap((t) => [node.position.x, node.position.y + y((t / seconds) * Math.PI * 2), node.position.z])
  return new THREE.VectorKeyframeTrack(`${node.name}.position`, times, values)
}

/** Writes public/models/<name>.glb. */
export async function save(name, root, animations) {
  const glb = await new GLTFExporter().parseAsync(root, { binary: true, animations })
  writeFileSync(new URL(`../public/models/${name}.glb`, import.meta.url), Buffer.from(glb))
  console.log(`public/models/${name}.glb: ${Math.round(glb.byteLength / 1024)} KB`)
}
