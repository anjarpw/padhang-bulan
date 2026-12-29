// The leaves of the village's trees, shared with what else is made of them, such as hedges
import * as THREE from 'three'
import { noise, png } from './glb.mjs'

const clusters = noise(23, 10, 10)
const fine = noise(24, 32, 32)
export const foliage = png(128, (u, v) => {
  const l = 0.62 + 0.36 * clusters(u, v) + 0.3 * (fine(u, v) - 0.5)
  return [l * 0.97, l, l * 0.9]
})

const mat = (name, color, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.95, metalness: 0, vertexColors: true, side })
/** The solid heart of a crown, and the loose leaves around it. */
export const LEAF = mat('leaf', 0x558f3f)
export const SPRIG = mat('sprig', 0x6aa348, THREE.DoubleSide)
