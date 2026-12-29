/** Bagus and a villager side by side, drawn as a cartoon: flat steps of light and a dark outline. */
import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { loadModel } from './assets'

const TOWARDS = 0.42 // radians that each turns to the other
const WAIST = 0.4 // the lowest height in the picture, in units
const TALL = 0.95 // units from there to the top of it
const ROOM = 0.24 // units that each needs on both sides
const OUTLINE = 0.006
const SMALL = 0.05 // parts of a face are no bigger than this, and get no outline
const INK = new THREE.MeshBasicMaterial({ color: 0x1c1410, side: THREE.BackSide })
INK.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${OUTLINE};`)
}
const STEPS = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat)
STEPS.needsUpdate = true

/** Gives the shapes flat steps of light, and a copy turned inside out as their outline. */
function cartoon(of: THREE.Object3D) {
  const meshes: THREE.Mesh[] = []
  of.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o) })
  for (const mesh of meshes) {
    const { color } = mesh.material as THREE.MeshStandardMaterial
    mesh.material = new THREE.MeshToonMaterial({ color, gradientMap: STEPS })
    mesh.geometry.computeBoundingSphere()
    if (mesh.geometry.boundingSphere!.radius > SMALL) mesh.add(new THREE.Mesh(mesh.geometry, INK))
  }
}

/** The models have no mouth, as nobody sees it from above. This one smiles, and opens to talk. */
function mouthOf(figure: THREE.Object3D) {
  const [smile, open] = [new THREE.Group(), new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0x5c1f1c }))]
  smile.add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0035, 6, 16, Math.PI * 0.7).rotateZ(Math.PI * 1.15), new THREE.MeshBasicMaterial({ color: 0x4a1f18 })))
  smile.position.set(0, 0.116, 0.148)
  smile.rotation.x = 0.35 // along the chin
  open.position.set(0, 0.09, 0.136)
  figure.getObjectByName('Head')?.add(smile, open)
  /** From 0, closed, to 1. */
  return (much: number) => {
    smile.visible = much < 0.15
    open.visible = !smile.visible
    open.scale.set(0.022, 0.004 + 0.016 * much, 0.012)
  }
}

export class Duet {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(18, 1, 0.1, 20)
  private cast: { figure: THREE.Group; mixer: THREE.AnimationMixer; mouth: (much: number) => void }[] = []
  private observer: ResizeObserver
  private frame = 0
  private last = 0
  private gone = false
  /** Who is speaking, 0 for Bagus. */
  speaking: 0 | 1 | null = null

  constructor(host: HTMLElement, model: string) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    host.append(this.renderer.domElement)
    this.observer = new ResizeObserver(() => this.fit(host.clientWidth, host.clientHeight))
    this.observer.observe(host)
    const sun = new THREE.DirectionalLight(0xffffff, 2.4)
    sun.position.set(-1.5, 3, 3)
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.3), sun)
    Promise.all(['bagus', model].map(loadModel)).then((models) => {
      if (this.gone) return
      models.forEach((loaded, n) => {
        if (!loaded) return
        const figure = clone(loaded.scene) as THREE.Group
        cartoon(figure)
        figure.rotation.y = n ? -TOWARDS : TOWARDS
        const mixer = new THREE.AnimationMixer(figure)
        const idle = THREE.AnimationClip.findByName(loaded.clips, 'Idle')
        if (idle) mixer.clipAction(idle).play()
        this.scene.add(figure)
        this.cast[n] = { figure, mixer, mouth: mouthOf(figure) }
      })
      this.fit(host.clientWidth, host.clientHeight)
      this.frame = requestAnimationFrame(this.tick)
    })
  }

  /** Puts each in the middle of their half of the picture, from the waist up. */
  private fit(w: number, h: number) {
    if (!w || !h) return
    this.renderer.setSize(w, h)
    const aspect = w / h
    const tall = Math.max(TALL, (4 * ROOM) / aspect) // smaller on a narrow screen, so that both fit
    const c = this.camera
    c.aspect = aspect
    c.position.set(0, WAIST + tall / 2, tall / 2 / Math.tan((c.fov * Math.PI) / 360))
    c.updateProjectionMatrix()
    const apart = Math.min(0.5, (tall * aspect) / 4)
    this.cast.forEach(({ figure }, n) => (figure.position.x = n ? apart : -apart))
  }

  private tick = (now: number) => {
    const seconds = Math.min(0.1, (now - this.last) / 1000)
    this.last = now
    this.cast.forEach(({ figure, mixer, mouth }, n) => {
      mixer.update(seconds)
      const speaks = this.speaking === n
      figure.position.y = speaks ? 0.006 * Math.abs(Math.sin(now / 190)) : 0
      mouth(speaks ? Math.abs(Math.sin(now / 95) * Math.sin(now / 230)) : 0)
    })
    this.renderer.render(this.scene, this.camera)
    this.frame = requestAnimationFrame(this.tick)
  }

  dispose() {
    this.gone = true
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material !== INK) (o.material as THREE.Material).dispose() })
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }
}
