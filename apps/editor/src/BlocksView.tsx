/** Step 5's view: the blocks as the game would get them, with smooth shading. */
import type { Block, Blocks } from '@padhang/terrain/blocks'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { litScene, orbitCamera } from './orbit'

/** One block as a shape to draw: each polygon as a fan of triangles from its first corner. */
function shape({ positions, normals, colors, polygons }: Block): THREE.BufferGeometry {
  const colour = new THREE.Color()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors.flatMap((c) => colour.setHex(c).toArray()), 3))
  geometry.setIndex(polygons.flatMap((p) => p.slice(2).flatMap((v, i) => [p[0], p[i + 1], v])))
  return geometry
}

/** The sides of polygons that lie along the border of their block, a little above the ground. */
function border({ x, z, positions, polygons }: Block, size: number): THREE.BufferGeometry {
  const points: number[] = []
  for (const polygon of polygons) {
    polygon.forEach((v, i) => {
      const w = polygon[(i + 1) % polygon.length]
      const along = (k: 0 | 2, at: number) => positions[v * 3 + k] === at && positions[w * 3 + k] === at
      if (![along(0, x * size), along(0, (x + 1) * size), along(2, z * size), along(2, (z + 1) * size)].includes(true)) return
      for (const end of [v, w]) points.push(positions[end * 3], positions[end * 3 + 1] + 0.05, positions[end * 3 + 2])
    })
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
}

export function BlocksView({ made, borders }: { made: Blocks; borders: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<THREE.Scene | null>(null)
  const lines = useRef<THREE.Group | null>(null)
  const ground = useRef<THREE.Group | null>(null)
  const render = useRef<(() => void) | null>(null)
  const [wide, deep] = made.index.tiles

  // the screen and the camera stay while the blocks are made again, so the view doesn't jump
  useEffect(() => {
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    const element = renderer.domElement
    host.current!.append(element)
    scene.current = litScene()
    let frame = 0
    const redraw = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        renderer.render(scene.current!, view.camera)
      })
    }
    const view = orbitCamera(wide, deep, redraw)
    render.current = redraw

    let held: { x: number; y: number } | null = null
    const down = (event: PointerEvent) => {
      event.preventDefault()
      element.setPointerCapture(event.pointerId)
      held = { x: event.clientX, y: event.clientY }
    }
    const moved = (event: PointerEvent) => {
      if (!held) return
      view.drag(event.clientX - held.x, event.clientY - held.y, event.shiftKey || (event.buttons & 2) !== 0, element.clientHeight)
      held = { x: event.clientX, y: event.clientY }
    }
    const up = () => (held = null)
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const box = element.getBoundingClientRect()
      const ray = new THREE.Raycaster()
      ray.setFromCamera(new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), view.camera)
      const hit = ray.intersectObject(ground.current!)[0]?.point
      view.zoom(event.deltaY < 0, hit ? [hit.x, hit.z] : null)
    }
    const menu = (event: Event) => event.preventDefault()
    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', moved)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', up)
    element.addEventListener('wheel', wheel, { passive: false })
    element.addEventListener('contextmenu', menu)
    window.addEventListener('keydown', view.key)
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      renderer.setSize(width, height)
      view.camera.aspect = width / height
      view.camera.updateProjectionMatrix()
      view.aim()
    })
    observer.observe(host.current!)

    return () => {
      render.current = null
      observer.disconnect()
      window.removeEventListener('keydown', view.key)
      cancelAnimationFrame(frame)
      renderer.dispose()
      renderer.forceContextLoss()
      element.remove()
    }
  }, [wide, deep])

  useEffect(() => {
    const paint = new THREE.MeshLambertMaterial({ vertexColors: true })
    const ink = new THREE.LineBasicMaterial({ color: 0xffffff })
    const meshes = new THREE.Group().add(...made.blocks.map((block) => new THREE.Mesh(shape(block), paint)))
    const outlines = new THREE.Group().add(...made.blocks.map((block) => new THREE.LineSegments(border(block, made.index.size), ink)))
    scene.current!.add(meshes, outlines)
    lines.current = outlines
    ground.current = meshes
    render.current?.()
    return () => {
      scene.current!.remove(meshes, outlines)
      for (const child of [...meshes.children, ...outlines.children]) (child as THREE.Mesh).geometry.dispose()
      paint.dispose()
      ink.dispose()
      lines.current = ground.current = null
    }
  }, [made])

  useEffect(() => {
    if (lines.current) lines.current.visible = borders
    render.current?.()
  }, [made, borders])

  return <div className="view ground" ref={host} />
}
