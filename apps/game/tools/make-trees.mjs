// Builds public/models/trees.glb: big shade trees, one per footprint from 3x3 to 7x7 tiles. Run: npm run make:trees
import * as THREE from 'three'
import { noise, Parts, png, randomFrom, writeGlb } from './glb.mjs'

const SIZES = [3, 4, 5, 6, 7]

const ridges = noise(21, 24, 3)
const rough = noise(22, 32, 32)
const bark = png(128, (u, v) => {
  const l = 0.45 + 0.5 * ridges(u, v) + 0.2 * (rough(u, v) - 0.5)
  return [l, l * 0.97, l * 0.93]
})
const clusters = noise(23, 10, 10)
const fine = noise(24, 32, 32)
const foliage = png(128, (u, v) => {
  const l = 0.62 + 0.36 * clusters(u, v) + 0.3 * (fine(u, v) - 0.5)
  return [l * 0.97, l, l * 0.9]
})

const mat = (name, color, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.95, metalness: 0, vertexColors: true, side })
const BARK = mat('bark', 0x8a6a4a)
const LEAF = mat('leaf', 0x558f3f)
const SPRIG = mat('sprig', 0x6aa348, THREE.DoubleSide)

const v = (x, y, z) => new THREE.Vector3(x, y, z)

/** A tree that fills `size` x `size` tiles, standing on the origin. */
function tree(size) {
  const random = randomFrom(100 + size)
  const between = (a, b) => a + random() * (b - a)
  const parts = new Parts()
  const radius = size / 2

  /** A tapered limb from one point to another. */
  function limb(from, to, thick, thin) {
    const along = to.clone().sub(from)
    const g = new THREE.CylinderGeometry(thin, thick, along.length(), 9, 1, true)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), along.clone().normalize()))
    g.translate(...from.clone().addScaledVector(along, 0.5).toArray())
    parts.add(BARK, g, between(0.85, 1.1))
  }

  /** A lumpy ball of leaves, with loose leaves around it to break up the outline. */
  function clump(center, r, tone) {
    const g = new THREE.IcosahedronGeometry(r, 2)
    const p = g.getAttribute('position')
    const bumps = noise(Math.floor(between(1, 9999)), 7, 7)
    for (let i = 0; i < p.count; i++) {
      const q = v(p.getX(i), p.getY(i), p.getZ(i))
      const d = q.clone().normalize()
      // by direction, so shared corners move together and no gaps open
      q.multiplyScalar(0.78 + 0.34 * bumps(d.x * 0.5 + d.y * 0.21, d.z * 0.5 + d.y * 0.33))
      p.setXYZ(i, q.x, q.y * 0.72, q.z)
    }
    g.computeVertexNormals()
    parts.add(LEAF, g.translate(center.x, center.y, center.z), tone)

    const points = []
    const normals = []
    const uvs = []
    const count = Math.round(90 * r * r) + 30
    for (let i = 0; i < count; i++) {
      const y = between(-0.6, 1)
      const a = between(0, Math.PI * 2)
      const out = v(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y))
      const at = v(out.x, out.y * 0.72, out.z).multiplyScalar(r * between(0.92, 1.08)).add(center)
      const side = v(between(-1, 1), between(-1, 1), between(-1, 1)).cross(out).normalize()
      const up = out.clone().cross(side).normalize().addScaledVector(out, 0.5).normalize()
      const long = between(0.09, 0.14)
      const [tip, tail] = [at.clone().addScaledVector(up, long), at.clone().addScaledVector(up, -long)]
      const [l, rgt] = [at.clone().addScaledVector(side, long * 0.55), at.clone().addScaledVector(side, -long * 0.55)]
      const [ou, ov] = [random(), random()]
      for (const [q, s, t] of [[tail, 0, 0], [rgt, 0.1, 0], [tip, 0.1, 0.1], [tail, 0, 0], [tip, 0.1, 0.1], [l, 0, 0.1]]) {
        points.push(q)
        normals.push(out.x, out.y, out.z) // lit like the ball they grow from
        uvs.push(ou + s, ov + t)
      }
    }
    const sprigs = new THREE.BufferGeometry().setFromPoints(points)
    sprigs.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    sprigs.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    parts.add(SPRIG, sprigs, tone * between(0.95, 1.15))
  }

  const fork = v(between(-0.08, 0.08) * radius, size * 0.42, between(-0.08, 0.08) * radius)
  const thick = 0.09 * size
  limb(v(0, 0, 0), fork, thick, thick * 0.62)
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + between(-0.3, 0.3)
    limb(v(Math.cos(a) * thick * 0.4, size * 0.1, Math.sin(a) * thick * 0.4), v(Math.cos(a) * thick * 2.3, -0.06, Math.sin(a) * thick * 2.3), thick * 0.45, thick * 0.04)
  }

  // the crown: a ring of clumps around the outside, a few higher up, and one on top
  const r = radius * 0.4
  const reach = radius - r * 1.16
  const crown = size * 0.72
  const spots = []
  const around = 5 + Math.floor(size / 2)
  for (let i = 0; i < around; i++) {
    const a = (i / around) * Math.PI * 2 + between(-0.2, 0.2)
    spots.push([v(Math.cos(a) * reach, crown + between(-0.09, 0.05) * size, Math.sin(a) * reach), r * between(0.88, 1)])
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + between(-0.3, 0.3)
    spots.push([v(Math.cos(a) * reach * 0.5, crown + 0.17 * size, Math.sin(a) * reach * 0.5), r * between(0.9, 1.05)])
  }
  spots.push([v(0, crown + 0.29 * size, 0), r * 0.95])
  spots.push([v(0, crown + 0.03 * size, 0), r * 1.2])

  for (const [i, [at, wide]] of spots.entries()) {
    const bend = fork.clone().lerp(at, 0.5).add(v(0, -0.04 * size, 0))
    if (i < around + 3) {
      limb(fork, bend, thick * 0.4, thick * 0.26)
      limb(bend, at, thick * 0.26, thick * 0.08)
    } else limb(fork, at, thick * 0.55, thick * 0.1)
    clump(at, wide, 0.82 + 0.3 * THREE.MathUtils.clamp((at.y - crown) / (0.3 * size) + 0.3, 0, 1))
  }
  return parts.build(`tree_${size}x${size}`)
}

// side by side, so each can be seen on its own. Each tree's own origin is at the foot of its trunk.
const root = new THREE.Object3D()
root.name = 'Trees'
let x = 0
for (const size of SIZES) {
  const t = tree(size)
  t.position.x = x + size / 2
  x += size + 1
  root.add(t)
}
const bytes = await writeGlb(new URL('../public/models/trees.glb', import.meta.url), root, {
  textures: { bark, leaf: foliage, sprig: foliage },
})
console.log(`public/models/trees.glb: ${SIZES.map((s) => `${s}x${s}`).join(', ')}, ${Math.round(bytes / 1024)} KB`)
