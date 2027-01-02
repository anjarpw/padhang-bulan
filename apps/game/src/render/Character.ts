import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { loadModel } from './assets'
import { addSilhouette } from './models'

const BLEND = 0.12 // seconds to change between standing and walking
const PATIENCE = 0.08 // short pauses between two steps don't count as standing still

/** Someone in the world: a simple shape at first, then their .glb model with its animations. */
export class Character {
  readonly object = new THREE.Group()
  private mixer: THREE.AnimationMixer | null = null
  private head: THREE.Object3D | null = null // the joint that their head is raised by, if their model has one
  private idle: THREE.AnimationAction | null = null
  private walk: THREE.AnimationAction | null = null
  private walking = 0
  private still = 1
  private gone = false

  /**
   * With `seen`, they show as a flat shape behind whatever covers them. `ahead` is how many seconds into its
   * animations it starts, so that a herd doesn't move as one.
   */
  constructor(model: string, simple: THREE.Group, strideSeconds: number, seen = false, ahead = 0) {
    if (seen) addSilhouette(simple)
    this.object.add(simple)
    loadModel(model).then((loaded) => {
      if (!loaded || this.gone) return
      const scene = clone(loaded.scene) // the loaded one is kept for the next time
      if (seen) addSilhouette(scene)
      this.object.clear()
      this.object.add(scene)
      this.head = scene.getObjectByName('Look') ?? null
      this.mixer = new THREE.AnimationMixer(scene)
      const action = (name: string) => {
        const clip = THREE.AnimationClip.findByName(loaded.clips, name)
        return clip ? this.mixer!.clipAction(clip).play() : null
      }
      this.idle = action('Idle')
      this.walk = action('Walk')
      if (this.walk) this.walk.timeScale = this.walk.getClip().duration / strideSeconds
      this.mixer.update(ahead)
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

  /** Holds the head up by so many degrees. No animation moves it. */
  raiseHead(degrees: number) {
    if (this.head) this.head.rotation.x = THREE.MathUtils.degToRad(-degrees)
  }

  dispose() {
    this.gone = true
    this.mixer?.stopAllAction()
  }
}
