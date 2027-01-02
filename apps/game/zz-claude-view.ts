import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildPuddles, puddlesIn } from '@padhang/terrain/puddles'
import { paintRock } from '@padhang/terrain/rockPaint'
import { buildDetail, scatterDetail } from '@padhang/terrain/scatter'
import { buildGround } from '@padhang/terrain/terrainMesh'
import { Mirror } from './src/render/Mirror'
import { buildObject } from './src/render/models'
import { loadMaps, regionOf, SPECS } from './src/world/regions'
import { applySizes } from './src/world/size'

const read = async (path: string) => new Uint8Array(await (await fetch(`/${path}`)).arrayBuffer())
const q = new URLSearchParams(location.search)
const n = (key: string, or: number) => Number(q.get(key) ?? or)

async function show() {
  await applySizes(SPECS, read, (id) => id === 'desa')
  await loadMaps(read)
  const region = regionOf('desa')
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(innerWidth, innerHeight)
  document.body.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xbcd8ea)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x556644, 2.1))
  const sun = new THREE.DirectionalLight(0xffffff, 1.5)
  sun.position.set(4, 8, 6)
  scene.add(sun)
  // x and z are of map.svg, which starts 20 tiles west of the game's
  const [x, z] = [n('x', 63) + SPECS.desa.bounds.x, n('z', 68)]
  const reach = n('reach', 26)
  const area = { x: Math.floor(x - reach), z: Math.floor(z - reach), w: reach * 2, d: reach * 2 }
  scene.add(new THREE.Mesh(buildGround(region, area), paintRock(new THREE.MeshLambertMaterial({ vertexColors: true }))))
  for (const mesh of buildDetail(scatterDetail(region, area))) scene.add(mesh)
  const mirror = new Mirror()
  const water = buildPuddles(puddlesIn(region, area))
  if (water) scene.add(new THREE.Mesh(water, mirror.material))
  const models = new Map<string, THREE.Object3D>()
  for (const file of ['fences', 'trees']) {
    const gltf = await new GLTFLoader().loadAsync(`/models/${file}.glb`)
    gltf.scene.traverse((o) => { if (/^([a-z]+_\d+x\d+|fence_[a-z]+_\d)$/.test(o.name)) models.set(o.name, o) })
  }
  for (const m of models.values()) m.position.set(0, 0, 0)
  for (const o of region.objects as any[]) {
    const model = models.get(o.model)
    if (!model || Math.abs(o.x - x) > reach || Math.abs(o.z - z) > reach) continue
    scene.add(buildObject(o, model, (px, pz) => region.heightAt(px, pz)))
  }
  const y = region.heightAt(x, z) * 0.5
  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 500)
  camera.position.set(x + n('dx', 0), y + n('up', 14), z + n('dz', 22))
  camera.lookAt(x, y, z)
  mirror.draw(renderer, scene, camera, y, innerWidth, innerHeight, 0)
  renderer.render(scene, camera)
}
show().catch((e) => { document.body.textContent = String(e?.stack ?? e) })
