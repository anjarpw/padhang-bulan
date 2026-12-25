import * as THREE from 'three'
import { vi } from 'vitest'
import { Character } from './Character'

vi.mock('./assets', () => ({
  loadModel: async () => {
    const scene = new THREE.Group()
    const part = new THREE.Object3D()
    part.name = 'Leg'
    scene.add(part)
    // Idle keeps the leg at 0, Walk keeps it at 1, so its position shows how much he is walking
    const clip = (name: string, x: number) => new THREE.AnimationClip(name, 1, [new THREE.VectorKeyframeTrack('Leg.position', [0, 1], [x, 0, 0, x, 0, 0])])
    return { scene, clips: [clip('Idle', 0), clip('Walk', 1)] }
  },
}))

test('he stands still until he moves, and stands again after stopping', async () => {
  const c = new Character('bagus', new THREE.Group(), 0.4)
  await Promise.resolve().then(() => Promise.resolve())
  const leg = () => c.object.getObjectByName('Leg')!.position.x
  const run = (seconds: number, moving: boolean) => {
    for (let t = 0; t < seconds; t += 0.02) c.update(0.02, moving)
  }
  run(0.5, false)
  expect(leg()).toBeCloseTo(0)
  run(0.5, true)
  expect(leg()).toBeCloseTo(1)
  run(0.04, false) // the short gap between two steps
  expect(leg()).toBeCloseTo(1)
  run(0.5, false)
  expect(leg()).toBeCloseTo(0)
})
