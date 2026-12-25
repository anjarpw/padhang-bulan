/** A layer of small things on the slopes: scrub, brushwood and stones. They are only there to look at. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Rect } from './grid'
import { randomFrom } from './random'
import type { Ground } from './ground'
import { LEVEL_HEIGHT, smoothstep } from './terrain'

export type Kind = 'scrub' | 'brush' | 'stone'
/** `shade` is from 0 to 1, between the two colours of its kind. */
export type Item = { kind: Kind; x: number; y: number; z: number; size: number; turn: number; shade: number }

const TRIES = 3 // places tried in each tile
const MOST = 0.7 // of them are used on a steep slope

/** The same tile always gives the same numbers, whichever piece of ground it is built with. */
function randomAt(x: number, z: number): () => number {
  const random = randomFrom(((((x * 73856093) ^ (z * 19349663)) >>> 0) % 2147483646) + 1)
  random()
  random()
  return random
}

export function scatterDetail(ground: Ground, area: Rect): Item[] {
  const { water, sand, bare, clean } = ground.spec
  if (clean) return []
  const items: Item[] = []
  for (let tx = area.x; tx < area.x + area.w; tx++) {
    for (let tz = area.z; tz < area.z + area.d; tz++) {
      const random = randomAt(tx, tz)
      for (let n = 0; n < TRIES; n++) {
        const [x, z, chance, pick, size, turn, shade] = [tx + random(), tz + random(), random(), random(), random(), random(), random()]
        const across = ground.heightAt(x + 0.5, z) - ground.heightAt(x - 0.5, z)
        const down = ground.heightAt(x, z + 0.5) - ground.heightAt(x, z - 0.5)
        const steepness = Math.hypot(across, down) * LEVEL_HEIGHT // rise over run
        if (chance >= MOST * smoothstep(0.08, 0.5, steepness)) continue
        if ((water?.(x, z) ?? -1) > -0.3) continue
        const stones = 0.1 + 0.8 * smoothstep(0.4, 1.1, steepness)
        const brush = (1 - stones) * 0.6 * smoothstep(0.15, 0.6, steepness)
        const kind: Kind = bare || pick < stones ? 'stone' : pick < stones + brush ? 'brush' : 'scrub'
        if (kind !== 'stone' && (sand?.(x, z) ?? 0) > 0.5) continue
        items.push({ kind, x, y: ground.heightAt(x, z) * LEVEL_HEIGHT, z, size: 0.6 + 0.9 * size, turn: turn * Math.PI * 2, shade })
      }
    }
  }
  return items
}

/** A part of a shape, moved and turned into place. */
function part(geometry: THREE.BufferGeometry, x: number, y: number, z: number, leanX = 0, leanZ = 0): THREE.BufferGeometry {
  return geometry.rotateX(leanX).rotateZ(leanZ).translate(x, y, z)
}

const clump = (r: number) => new THREE.IcosahedronGeometry(r, 0)
/** A twig that stands on the ground and leans outwards. */
const twig = (height: number) => new THREE.ConeGeometry(0.025, height, 4).translate(0, height / 2, 0).toNonIndexed()

const SHAPES: Record<Kind, THREE.BufferGeometry> = {
  scrub: mergeGeometries([part(clump(0.17), 0, 0.1, 0), part(clump(0.12), 0.15, 0.07, 0.06), part(clump(0.11), -0.1, 0.06, -0.11)]),
  brush: mergeGeometries([part(twig(0.42), 0, 0, 0), part(twig(0.34), 0.03, 0, 0, 0, -0.6), part(twig(0.36), -0.03, 0, 0, 0, 0.55), part(twig(0.3), 0, 0, 0.03, 0.65), part(twig(0.32), 0, 0, -0.03, -0.6)]),
  stone: clump(0.16).scale(1, 0.6, 0.85).translate(0, 0.04, 0),
}
const COLOURS: Record<Kind, [THREE.Color, THREE.Color]> = {
  scrub: [new THREE.Color(0x2f5a22), new THREE.Color(0x688f36)],
  brush: [new THREE.Color(0x4f3a22), new THREE.Color(0x977640)],
  stone: [new THREE.Color(0x6c665e), new THREE.Color(0xaca69c)],
}
const MATERIAL = new THREE.MeshLambertMaterial({ flatShading: true })

/** One mesh for each kind, however many there are of it. Call `dispose` on each when it goes. */
export function buildDetail(items: Item[]): THREE.InstancedMesh[] {
  const spot = new THREE.Object3D()
  const color = new THREE.Color()
  return (Object.keys(SHAPES) as Kind[]).flatMap((kind) => {
    const these = items.filter((i) => i.kind === kind)
    if (these.length === 0) return []
    const mesh = new THREE.InstancedMesh(SHAPES[kind], MATERIAL, these.length)
    these.forEach((item, n) => {
      spot.position.set(item.x, item.y, item.z)
      spot.rotation.y = item.turn
      spot.scale.setScalar(item.size)
      spot.updateMatrix()
      mesh.setMatrixAt(n, spot.matrix)
      mesh.setColorAt(n, color.copy(COLOURS[kind][0]).lerp(COLOURS[kind][1], item.shade))
    })
    mesh.castShadow = mesh.receiveShadow = true
    mesh.raycast = () => {} // a click has to hit the ground under it
    mesh.computeBoundingSphere()
    return [mesh]
  })
}
