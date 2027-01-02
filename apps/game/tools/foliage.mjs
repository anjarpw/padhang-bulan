// The leaves of the village's trees, shared with what else is made of them, such as hedges
import * as THREE from 'three'
import { noise, png } from './glb.mjs'

// flat, in broad patches of two shades, as a cartoon's leaves are painted
const clusters = noise(23, 5, 5)
export const foliage = png(128, (u, v) => {
  const l = clusters(u, v) > 0.55 ? 0.98 : 0.88
  return [l * 0.97, l, l * 0.9]
})

const mat = (name, color, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.95, metalness: 0, vertexColors: true, side })
/** The solid heart of a crown, and the loose leaves around it. */
export const LEAF = mat('leaf', 0x558f3f)
export const SPRIG = mat('sprig', 0x6aa348, THREE.DoubleSide)
