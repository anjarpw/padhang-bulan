/** Bagus and a villager side by side, drawn as a cartoon: flat steps of light and a dark outline. */
import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { loadModel } from './assets'

const TOWARDS = 0.42 // radians that each turns to the other
const WAIST = 0.47 // the lowest height in the picture, in units
const TALL = 0.8 // units from there to the top of it
const ROOM = 0.24 // units that each needs on both sides
const OUTLINE = 0.006
const WIDEST = 0.4 // how far lips open in a talk, as a share of a wide open mouth
const SMALL = 0.05 // parts of a face are no bigger than this, and get no outline
const PATTERN = /_(lace|motif|stripe|seam)_|_(Eyes|Glasses)/ // nor does what is on a cloth, or on a painted face
/** The ink of an outline. The further it is set `back`, in units, the fewer lines it leaves within the shape. */
const inkSet = (back: number) => {
  const ink = new THREE.MeshBasicMaterial({ color: 0x1c1410, side: THREE.BackSide })
  ink.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${OUTLINE};`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nmvPosition.xyz *= 1.0 - ${back.toFixed(3)} / mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;`)
  }
  ink.customProgramCacheKey = () => `ink ${back}`
  return ink
}
const INK = inkSet(0)
const FACE_INK = inkSet(0.04) // a painted face has its own lines
const STEPS = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat)
STEPS.needsUpdate = true

/** Gives the shapes flat steps of light, and a copy turned inside out as their outline. */
function cartoon(of: THREE.Object3D) {
  const meshes: THREE.Mesh[] = []
  of.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o) })
  for (const mesh of meshes) {
    const { color, map, transparent, opacity, side } = mesh.material as THREE.MeshStandardMaterial
    mesh.material = new THREE.MeshToonMaterial({ color, map, transparent, opacity, side, gradientMap: STEPS })
    mesh.geometry.computeBoundingSphere()
    if (mesh.geometry.boundingSphere!.radius > SMALL && !PATTERN.test(mesh.name)) {
      const outline = new THREE.Mesh(mesh.geometry, mesh.morphTargetInfluences ? FACE_INK : INK)
      outline.morphTargetInfluences = mesh.morphTargetInfluences // so that it follows the lips and the lids
      mesh.add(outline)
    }
  }
}

/**
 * Opens the mouth from 0 to 1. A painted face has the shape `Talk` for it. The others have two mouths, of which one is
 * shown: `Smile`, and `Talk`, which opens.
 */
function mouthOf(figure: THREE.Object3D) {
  const [smile, talk] = ['Smile', 'Talk'].map((name) => figure.getObjectByName(name))
  const lips: { all: number[]; at: number }[] = []
  figure.traverse((o) => {
    const at = o instanceof THREE.Mesh ? o.morphTargetDictionary?.Talk : undefined
    if (at !== undefined) lips.push({ all: (o as THREE.Mesh).morphTargetInfluences!, at })
  })
  return (much: number) => {
    for (const { all, at } of lips) all[at] = much * WIDEST
    const open = much > 0.15
    if (smile) smile.visible = !open
    if (talk) talk.scale.set(open ? 0.75 + 0.25 * much : 0.01, open ? 0.3 + 0.7 * much : 0.01, 1)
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
    const sun = new THREE.DirectionalLight(0xffffff, 2.1)
    sun.position.set(-1.5, 3, 3)
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.15), sun)
    Promise.all(['bagus', model].map(loadModel)).then((models) => {
      if (this.gone) return
      models.forEach((loaded, n) => {
        if (!loaded) return
        const figure = clone(loaded.scene) as THREE.Group
        cartoon(figure)
        figure.getObjectByName('Look')?.rotation.set(0, 0, 0) // he looks up at the village's camera, but not here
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
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material !== INK && o.material !== FACE_INK) (o.material as THREE.Material).dispose() })
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }
}
