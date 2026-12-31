import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HABITS } from '../world/herd'
import plans from '../world/plans.json'

/** Objects that have a file in public/models. Add a name here once its .glb is there. */
export const MODELED = [...Object.keys(plans), 'trees', 'fences']

/** Everyone with a file in public/models. */
const PEOPLE = ['bagus', 'ajeng', 'darto']
const ANIMALS = Object.keys(HABITS)

export type Model = { scene: THREE.Group; clips: THREE.AnimationClip[] }

const asked = new Map<string, Promise<Model | null>>()

/** Loads public/models/<name>.glb once. Gives null when it is missing or broken, so a simple shape can stay. */
export function loadModel(name: string): Promise<Model | null> {
  let model = asked.get(name)
  if (!model) asked.set(name, (model = fetchModel(name)))
  return model
}

/** Loads every model ahead of the game, and tells how many are there. */
export async function loadModels(told: (done: number, total: number) => void): Promise<void> {
  const names = [...MODELED, ...PEOPLE, ...ANIMALS]
  let done = 0
  told(done, names.length)
  await Promise.all(names.map(async (name) => {
    await loadModel(name)
    told(++done, names.length)
  }))
}

async function fetchModel(name: string): Promise<Model | null> {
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
