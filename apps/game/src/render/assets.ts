import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HABITS } from '../world/herd'
import plans from '../world/plans.json'
import { buildHouse, type HousePlan } from './house-construction'

const PLANS: Record<string, HousePlan> = plans

/** Objects with a model of their own: the houses of `world/plans.json`, and what has a file in public/models. */
export const MODELED = [...Object.keys(plans), 'trees', 'fences']

/** Everyone with a file in public/models. */
const PEOPLE = ['bagus', 'ajeng', 'darto', 'dodo', 'penjaga']
const ANIMALS = Object.keys(HABITS)

export type Model = { scene: THREE.Group; clips: THREE.AnimationClip[] }

const asked = new Map<string, Promise<Model | null>>()

/** Builds a house from its plan, or loads public/models/<name>.glb, once. Gives null when it is missing or broken, so a simple shape can stay. */
export function loadModel(name: string): Promise<Model | null> {
  let model = asked.get(name)
  if (!model) asked.set(name, (model = fetchModel(name)))
  return model
}

/**
 * Loads every model ahead of the game, and tells how many are there and what is being done. The files come all
 * at once. The houses are built after them, one by one, each told before it is begun.
 */
export async function loadModels(told: (done: number, total: number, doing: string) => Promise<void> | void): Promise<void> {
  const names = [...MODELED, ...PEOPLE, ...ANIMALS]
  const houses = names.filter((name) => name in PLANS)
  const files = names.filter((name) => !(name in PLANS))
  let done = 0
  await told(done, names.length, `Mengunduh ${files.length} berkas bentuk 3D`)
  await Promise.all(files.map(async (name) => {
    await loadModel(name)
    await told(++done, names.length, `${PEOPLE.includes(name) ? 'Warga' : ANIMALS.includes(name) ? 'Hewan' : 'Bentuk'} ${name} siap`)
  }))
  for (const name of houses) {
    await told(done, names.length, `Membangun rumah ${name} (${done - files.length + 1} dari ${houses.length})`)
    await loadModel(name)
    done++
  }
  await told(done, names.length, 'Semua bentuk siap, membuka desa')
}

async function fetchModel(name: string): Promise<Model | null> {
  try {
    if (name in PLANS) {
      return { scene: buildHouse(PLANS[name], name), clips: [] }
    }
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
