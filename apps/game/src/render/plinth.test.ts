// @vitest-environment node
import * as THREE from 'three'
import { buildObject, disposeObject } from './models'
import type { PlacedObject } from '../world/map'

const house: PlacedObject = { id: 'h', kind: 'house', x: 0, z: 0, w: 6, d: 8, height: 5.7, walkable: false, level: 4 }
const bounds = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o)

test('a raised house stands on stone that reaches down to the low ground, under its pots and step too', () => {
  const stone = new THREE.MeshStandardMaterial({ name: 'stone' })
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 8.2), stone)
  slab.name = 'Plan_stone'
  const model = new THREE.Group().add(slab)
  const built = buildObject({ ...house, plinth: { w: 6, d: 8, depth: 1.5 } }, model)
  built.position.set(0, 0, 0)
  const box = bounds(built)
  expect(box.min.y).toBeCloseTo(-1.5)
  expect(box.max.z).toBeGreaterThan(4.5)
  const plinth = built.getObjectByName('plinth') as THREE.Mesh
  expect(plinth.material).toBe(stone)
  expect(plinth.geometry.getAttribute('color')).toBeDefined()
  disposeObject(built)
})

test('a house on flat ground gets no extra stone', () => {
  expect(buildObject(house, new THREE.Group()).getObjectByName('plinth')).toBeUndefined()
})
