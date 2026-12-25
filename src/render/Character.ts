import * as THREE from 'three'
import { loadModel } from './assets'
import { addSilhouette } from './models'

const BLEND = 0.12 // seconds to change between standing and walking
const PATIENCE = 0.08 // short pauses between two steps don't count as standing still

/** Someone in the world: a simple shape at first, then their .glb model with its animations. */
export class Character {
  readonly object = new THREE.Group()
  private mixer: THREE.AnimationMixer | null = null
  private idle: THREE.AnimationAction | null = null
  private walk: THREE.AnimationAction | null = null
  private walking = 0
  private still = 1
  private gone = false

  constructor(model: string, simple: THREE.Group, strideSeconds: number) {
    addSilhouette(simple)
    this.object.add(simple)
    loadModel(model).then((loaded) => {
      if (!loaded || this.gone) return
      addSilhouette(loaded.scene)
      this.object.clear()
      this.object.add(loaded.scene)
      this.mixer = new THREE.AnimationMixer(loaded.scene)
      const action = (name: string) => {
        const clip = THREE.AnimationClip.findByName(loaded.clips, name)
        return clip ? this.mixer!.clipAction(clip).play() : null
      }
      this.idle = action('Idle')
      this.walk = action('Walk')
      if (this.walk) this.walk.timeScale = this.walk.getClip().duration / strideSeconds
    })
  }

  update(seconds: number, moving: boolean) {
    this.still = moving ? 0 : this.still + seconds
    const target = this.still < PATIENCE ? 1 : 0
    this.walking += Math.sign(target - this.walking) * Math.min(Math.abs(target - this.walking), seconds / BLEND)
    this.walk?.setEffectiveWeight(this.walking)
    this.idle?.setEffectiveWeight(1 - this.walking)
    this.mixer?.update(seconds)
  }

  dispose() {
    this.gone = true
    this.mixer?.stopAllAction()
  }
}
