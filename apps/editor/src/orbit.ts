/** What the 3D views share: the light, and a camera that looks down at a point on the ground. */
import * as THREE from 'three'

export function litScene(): THREE.Scene {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x2b2f3a)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.3))
  const sun = new THREE.DirectionalLight(0xffffff, 2.4)
  sun.position.set(-1, 0.8, -0.5) // low in the north west, so slopes show
  scene.add(sun)
  return scene
}

/** The camera for a map of this size in tiles, from the south to begin with. `changed` is called when it moves. */
export function orbitCamera(wide: number, deep: number, changed: () => void) {
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000)
  const eye = { x: wide / 2, z: deep / 2, far: Math.max(wide, deep) * 2, turn: 0, tilt: 0.9 }
  const aim = () => {
    const along = Math.cos(eye.tilt) * eye.far
    camera.position.set(eye.x + Math.sin(eye.turn) * along, Math.sin(eye.tilt) * eye.far, eye.z + Math.cos(eye.turn) * along)
    camera.lookAt(eye.x, 0, eye.z)
    camera.updateMatrixWorld()
    changed()
  }
  return {
    camera,
    aim,
    /** A drag of so many canvas pixels moves the ground along, or turns and tilts round it. */
    drag(dx: number, dy: number, turning: boolean, high: number) {
      if (turning) {
        eye.turn -= dx * 0.008
        eye.tilt = Math.min(1.5, Math.max(0.3, eye.tilt + dy * 0.008))
      } else {
        const step = (2 * eye.far * Math.tan((camera.fov * Math.PI) / 360)) / high
        const [sin, cos] = [Math.sin(eye.turn), Math.cos(eye.turn)]
        eye.x += (-dx * cos - dy * sin) * step
        eye.z += (dx * sin - dy * cos) * step
      }
      aim()
    },
    /** Comes closer or goes further, towards what is at `at` on the ground. */
    zoom(closer: boolean, at: [number, number] | null) {
      const far = Math.min(Math.max(wide, deep) * 3, Math.max(8, eye.far * (closer ? 0.85 : 1.18)))
      if (at) {
        const share = far / eye.far
        eye.x = at[0] + (eye.x - at[0]) * share
        eye.z = at[1] + (eye.z - at[1]) * share
      }
      eye.far = far
      aim()
    },
    /** Q and E turn. */
    key(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || (event.key !== 'q' && event.key !== 'e')) return
      eye.turn += event.key === 'q' ? Math.PI / 12 : -Math.PI / 12
      aim()
    },
  }
}
