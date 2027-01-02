/** What a click in debug mode hits: the very place, and the thing there if it is one. */
import * as THREE from 'three'

/** Something that can be clicked. Only what has a name is told of; the rest is ground. */
export type Thing = { object: THREE.Object3D; name?: string; at?: { x: number; z: number } }
export type Spot = { x: number; z: number; object?: { name: string; x: number; z: number } }

const shown = (o: THREE.Object3D): boolean => o.visible && (!o.parent || shown(o.parent))

export function spotOn(ray: THREE.Raycaster, things: Thing[]): Spot | null {
  const hit = ray.intersectObjects(things.map((t) => t.object)).find((h) => shown(h.object))
  if (!hit) return null
  // a model is hit on one of its parts
  let thing: Thing | undefined
  for (let o: THREE.Object3D | null = hit.object; o && !thing; o = o.parent) thing = things.find((t) => t.object === o)
  const { x, z } = hit.point
  return { x, z, ...(thing?.name && thing.at && { object: { name: thing.name, x: thing.at.x, z: thing.at.z } }) }
}
