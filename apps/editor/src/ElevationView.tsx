/** Step 4: the triangles in a tilted 3D view, raised and lowered with a soft brush. */
import { PIXELS } from '@padhang/terrain/groundMap'
import { heightAt, HIGHEST, LOWEST, softStroke, steepnessAt, type Heights } from '@padhang/terrain/heights'
import type { Mesh } from '@padhang/terrain/vectorize'
import { faceColor } from '@padhang/terrain/zones'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { darker } from './colours'

type Props = {
  mesh: Mesh
  heights: Heights
  /** Goes up when the heights were changed from outside, by an undo. */
  version: number
  /** The brush's width in tiles. */
  diameter: number
  /** How far a stroke of the left button raises its middle. The right button does the opposite. */
  amount: number
  /** A stroke has ended; `before` is how the heights were. */
  onStroke: (before: Float32Array) => void
}

const RING = 64

export function ElevationView({ mesh, heights, version, ...brush }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef(brush)
  const refresh = useRef<(() => void) | null>(null)
  useEffect(() => {
    latest.current = brush
  })

  useEffect(() => {
    const [wide, deep] = [(heights.width - 1) / PIXELS, (heights.height - 1) / PIXELS]
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    const element = renderer.domElement
    host.current!.append(element)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x2b2f3a)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.3))
    const sun = new THREE.DirectionalLight(0xffffff, 2.4)
    sun.position.set(-1, 0.8, -0.5) // low in the north west, so slopes show
    scene.add(sun)
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000)

    const geometry = new THREE.BufferGeometry()
    const positions = new THREE.BufferAttribute(new Float32Array(mesh.triangles.length * 9), 3)
    const colours = new THREE.BufferAttribute(new Float32Array(mesh.triangles.length * 9), 3)
    geometry.setAttribute('position', positions)
    geometry.setAttribute('color', colours)
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
    const ground = new THREE.Mesh(geometry, material)
    ground.frustumCulled = false
    scene.add(ground)

    const ringGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(RING * 3), 3))
    const ringMaterial = new THREE.LineBasicMaterial({ color: 0xffe08a, depthTest: false })
    const ring = new THREE.LineLoop(ringGeometry, ringMaterial)
    ring.frustumCulled = false
    ring.visible = false
    scene.add(ring)

    let frame = 0
    const render = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        renderer.render(scene, camera)
      })
    }

    const middles = mesh.triangles.map((t) => [0, 1].map((k) => (mesh.vertices[t[0]][k] + mesh.vertices[t[1]][k] + mesh.vertices[t[2]][k]) / 3))
    const palette = new Map<string, THREE.Color>()
    const colourOf = (n: number) => {
      const kind = mesh.zones[n]
      const plain = faceColor(kind, kind ? 0 : steepnessAt(heights, middles[n][0], middles[n][1]))
      const hex = mesh.walkable[n] ? plain : darker(plain)
      let colour = palette.get(hex)
      if (!colour) palette.set(hex, (colour = new THREE.Color(hex)))
      return colour
    }
    /** Lifts and colours the triangles whose middle is in a box, in tiles. */
    const update = (west = -Infinity, north = -Infinity, east = Infinity, south = Infinity) => {
      for (const [n, triangle] of mesh.triangles.entries()) {
        const [x, z] = middles[n]
        if (x < west || x > east || z < north || z > south) continue
        const colour = colourOf(n)
        triangle.forEach((v, k) => {
          const [vx, vz] = mesh.vertices[v]
          positions.setXYZ(n * 3 + k, vx, heightAt(heights, vx, vz), vz)
          colours.setXYZ(n * 3 + k, colour.r, colour.g, colour.b)
        })
      }
      positions.needsUpdate = colours.needsUpdate = true
      render()
    }

    // the camera looks down at a point on the ground, from the south to begin with
    const eye = { x: wide / 2, z: deep / 2, far: Math.max(wide, deep) * 2, turn: 0, tilt: 0.9 }
    const aim = () => {
      const along = Math.cos(eye.tilt) * eye.far
      camera.position.set(eye.x + Math.sin(eye.turn) * along, Math.sin(eye.tilt) * eye.far, eye.z + Math.cos(eye.turn) * along)
      camera.lookAt(eye.x, 0, eye.z)
      camera.updateMatrixWorld()
      render()
    }

    /** Where on the ground the pointer is, in tiles: the first place along its ray that is under ground. */
    const raycaster = new THREE.Raycaster()
    const pick = (event: MouseEvent): [number, number] | null => {
      const box = element.getBoundingClientRect()
      raycaster.setFromCamera(new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera)
      const { origin, direction } = raycaster.ray
      if (direction.y >= 0) return null
      const point = new THREE.Vector3()
      const under = (t: number) => {
        raycaster.ray.at(t, point)
        return point.x >= 0 && point.x <= wide && point.z >= 0 && point.z <= deep && point.y <= heightAt(heights, point.x, point.z)
      }
      const end = (LOWEST - 0.5 - origin.y) / direction.y
      for (let t = Math.max(0, (HIGHEST - origin.y) / direction.y), before = t; t <= end; before = t, t += 0.25) {
        if (!under(t)) continue
        let [low, high] = [before, t]
        for (let i = 0; i < 8; i++) {
          const mid = (low + high) / 2
          if (under(mid)) high = mid
          else low = mid
        }
        raycaster.ray.at(high, point)
        return [point.x, point.z]
      }
      return null
    }

    const showRing = (at: [number, number] | null) => {
      ring.visible = at !== null
      if (at) {
        const around = ringGeometry.getAttribute('position')
        for (let i = 0; i < RING; i++) {
          const angle = (i / RING) * Math.PI * 2
          const [x, z] = [at[0] + (Math.cos(angle) * latest.current.diameter) / 2, at[1] + (Math.sin(angle) * latest.current.diameter) / 2]
          around.setXYZ(i, x, heightAt(heights, x, z) + 0.1, z)
        }
        around.needsUpdate = true
      }
      render()
    }

    let stroke: { before: Float32Array; cover: Float32Array; last: [number, number]; amount: number } | null = null
    let held: { x: number; y: number } | null = null // the middle button's last place
    const move = (to: [number, number]) => {
      const { diameter } = latest.current
      const from = stroke!.last
      softStroke(heights, stroke!.before, stroke!.cover, from, to, diameter, stroke!.amount)
      stroke!.last = to
      // a corner changes the slope of what is up to a tile or two further off
      const reach = diameter / 2 + 3
      update(Math.min(from[0], to[0]) - reach, Math.min(from[1], to[1]) - reach, Math.max(from[0], to[0]) + reach, Math.max(from[1], to[1]) + reach)
    }
    const down = (event: PointerEvent) => {
      event.preventDefault()
      element.setPointerCapture(event.pointerId)
      if (event.button === 1) {
        held = { x: event.clientX, y: event.clientY }
        return
      }
      const at = event.button === 0 || event.button === 2 ? pick(event) : null
      if (!at) return
      const amount = event.button === 2 ? -latest.current.amount : latest.current.amount
      stroke = { before: heights.units.slice(), cover: new Float32Array(heights.units.length), last: at, amount }
      move(at)
      showRing(at)
    }
    const moved = (event: PointerEvent) => {
      if (held) {
        const [dx, dy] = [event.clientX - held.x, event.clientY - held.y]
        held = { x: event.clientX, y: event.clientY }
        if (event.shiftKey) {
          eye.turn -= dx * 0.008
          eye.tilt = Math.min(1.5, Math.max(0.3, eye.tilt + dy * 0.008))
        } else {
          const step = (2 * eye.far * Math.tan((camera.fov * Math.PI) / 360)) / element.clientHeight
          const [sin, cos] = [Math.sin(eye.turn), Math.cos(eye.turn)]
          eye.x += (-dx * cos - dy * sin) * step
          eye.z += (dx * sin - dy * cos) * step
        }
        aim()
        return
      }
      const at = pick(event)
      if (stroke && at) move(at)
      showRing(at)
    }
    const up = () => {
      held = null
      if (!stroke) return
      const { before } = stroke
      stroke = null
      if (heights.units.some((u, i) => u !== before[i])) latest.current.onStroke(before)
    }
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const far = Math.min(Math.max(wide, deep) * 3, Math.max(8, eye.far * (event.deltaY < 0 ? 0.85 : 1.18)))
      const at = pick(event)
      // towards what is under the pointer
      if (at) {
        const share = far / eye.far
        eye.x = at[0] + (eye.x - at[0]) * share
        eye.z = at[1] + (eye.z - at[1]) * share
      }
      eye.far = far
      aim()
    }
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || (event.key !== 'q' && event.key !== 'e')) return
      eye.turn += event.key === 'q' ? Math.PI / 12 : -Math.PI / 12
      aim()
    }
    const leave = () => showRing(null)
    const menu = (event: Event) => event.preventDefault()

    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', moved)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', up)
    element.addEventListener('pointerleave', leave)
    element.addEventListener('wheel', wheel, { passive: false })
    element.addEventListener('contextmenu', menu)
    window.addEventListener('keydown', key)
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      aim()
    })
    observer.observe(host.current!)
    update()
    refresh.current = () => update()

    return () => {
      refresh.current = null
      observer.disconnect()
      window.removeEventListener('keydown', key)
      cancelAnimationFrame(frame)
      geometry.dispose()
      ringGeometry.dispose()
      material.dispose()
      ringMaterial.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      element.remove()
    }
  }, [mesh, heights])

  useEffect(() => refresh.current?.(), [version])

  return <div className="view ground" ref={host} />
}
