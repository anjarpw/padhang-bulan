import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import plans from '../world/plans.json'

/** Objects that have a file in public/models. Add a name here once its .glb is there. */
export const MODELED = ['house', 'house-kecil', 'house-lebar', 'house-sayap-kanan', 'house-sayap-kiri', 'house-serambi', 'house-tinggi', ...Object.keys(plans), 'trees']

export type Model = { scene: THREE.Group; clips: THREE.AnimationClip[] }

/** Loads public/models/<name>.glb. Gives null when it is missing or broken, so a simple shape can stay. */
export async function loadModel(name: string): Promise<Model | null> {
  try {
    const { scene, animations } = await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`)
    scene.traverse((o) => {
      o.castShadow = o.receiveShadow = true
      if (o instanceof THREE.Mesh && o.material.map) o.material.map.anisotropy = 8 // keeps textures sharp at an angle
    })
    return { scene, clips: animations }
  } catch (e) {
    console.info(`No usable model for "${name}", so it keeps its simple shape.`, e)
    return null
  }
}
