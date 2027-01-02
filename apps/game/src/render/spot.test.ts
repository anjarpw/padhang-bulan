import * as THREE from 'three'
import { spotOn, type Thing } from './spot'

const ground = () => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial())
  mesh.updateMatrixWorld()
  return mesh
}
/** A model is a group of meshes, as those loaded from a file are. */
const model = (x: number, z: number) => {
  const group = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial()))
  group.position.set(x, 1, z)
  group.updateMatrixWorld()
  return group
}
const down = (x: number, z: number) => new THREE.Raycaster(new THREE.Vector3(x, 50, z), new THREE.Vector3(0, -1, 0))

test('a click on bare ground gives the place itself, not its tile', () => {
  const spot = spotOn(down(3.27, -4.81), [{ object: ground() }])!
  expect(spot.x).toBeCloseTo(3.27)
  expect(spot.z).toBeCloseTo(-4.81)
  expect(spot.object).toBeUndefined()
})

test('a click on a thing also tells what it is and where it stands', () => {
  const things: Thing[] = [{ object: ground() }, { object: model(2, 5), name: 'palm_3x3', at: { x: 2, z: 5 } }]
  const spot = spotOn(down(2.3, 5.1), things)!
  expect(spot.x).toBeCloseTo(2.3)
  expect(spot.z).toBeCloseTo(5.1)
  expect(spot.object).toEqual({ name: 'palm_3x3', x: 2, z: 5 })
})

test('what is not shown is clicked through, and empty sky gives nothing', () => {
  const hidden = model(2, 5)
  hidden.visible = false
  expect(spotOn(down(2, 5), [{ object: ground() }, { object: hidden, name: 'house', at: { x: 2, z: 5 } }])!.object).toBeUndefined()
  expect(spotOn(down(50, 50), [{ object: ground() }])).toBeNull()
})

test('a click on the ground that a thin thing stands on names it, though the click passed beside it', () => {
  const rail = { object: model(20, 20), name: 'fence_wood_2', at: { x: 3, z: 4 }, boxes: [{ x: 2.75, z: 4, w: 0.25, d: 0.25 }] }
  expect(spotOn(down(2.9, 4.1), [{ object: ground() }, rail])!.object).toEqual({ name: 'fence_wood_2', x: 3, z: 4 })
  expect(spotOn(down(3.1, 4.1), [{ object: ground() }, rail])!.object).toBeUndefined() // off its ground
})
