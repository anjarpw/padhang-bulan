// Builds public/models/trees.glb: the trees of each kind, one per footprint it comes in. Run: npm run make:trees
// The kinds and sizes are those of SPECIES in src/world/areas.ts.
import * as THREE from 'three'
import { foliage, LEAF, SPRIG } from './foliage.mjs'
import { noise, Parts, png, randomFrom, writeGlb } from './glb.mjs'

// a few broad stripes, and no grain
const ridges = noise(21, 8, 2)
const bark = png(128, (u, v) => {
  const l = ridges(u, v) > 0.62 ? 0.74 : 0.92
  return [l, l * 0.97, l * 0.93]
})
const mat = (name, color, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.95, metalness: 0, vertexColors: true, side })
const BARK = mat('bark', 0x8a6a4a)
const NEEDLE = mat('needle', 0x3c6b3a, THREE.DoubleSide)
const CANE = mat('cane', 0xa7b84e)

const v = (x, y, z) => new THREE.Vector3(x, y, z)

/** What the makers of all kinds share. Each starts its own chance, so one kind can change without the others. */
function kit(seed) {
  const random = randomFrom(seed)
  const between = (a, b) => a + random() * (b - a)
  const parts = new Parts()

  /** A tapered limb from one point to another, square as a sawn beam. */
  function limb(from, to, thick, thin, tone = between(0.97, 1.03), material = BARK) {
    const along = to.clone().sub(from)
    // a square's corners are further out than its sides: a little wider, it looks as thick as a round one
    let g = new THREE.CylinderGeometry(thin * 1.2, thick * 1.2, along.length(), 4, 1, true)
    g.rotateY(Math.PI / 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), along.clone().normalize()))
    g.translate(...from.clone().addScaledVector(along, 0.5).toArray())
    g = g.toNonIndexed()
    g.computeVertexNormals() // each face flat
    parts.add(material, g, tone)
  }

  /** A squared block, a little lower than it is wide and set a little askew: six flat faces. */
  function block(center, half) {
    const g = new THREE.BoxGeometry(half * 2, half * 1.5, half * 2)
    g.rotateX(between(-0.14, 0.14)).rotateZ(between(-0.14, 0.14)).rotateY(between(0, Math.PI / 2))
    return g.translate(center.x, center.y, center.z)
  }

  /**
   * A lump of leaves about `half` from its middle to its sides: twenty flat faces round corners pushed in and out
   * unevenly, so that no two of them are alike.
   */
  function lump(center, half) {
    const g = new THREE.IcosahedronGeometry(half * 1.38, 0)
    const at = g.getAttribute('position')
    const out = new Map() // by the corner's place, so that the faces that meet there still do
    for (let i = 0; i < at.count; i++) {
      const p = v(at.getX(i), at.getY(i), at.getZ(i))
      const key = p.toArray().map((c) => c.toFixed(3)).join()
      if (!out.has(key)) out.set(key, p.clone().multiplyScalar(between(0.68, 1.15)).add(v(between(-0.2, 0.2), between(-0.2, 0.2), between(-0.2, 0.2)).multiplyScalar(half)))
      at.setXYZ(i, ...out.get(key).toArray())
    }
    g.scale(1, 0.75, 1).rotateX(between(-0.4, 0.4)).rotateZ(between(-0.4, 0.4)).rotateY(between(0, Math.PI * 2))
    g.computeVertexNormals() // each face flat
    return g.translate(center.x, center.y, center.z)
  }

  /** A cloud of leaves: one lump, with smaller ones round it that break up its outline, lighter on top. */
  function clump(center, r, tone) {
    const lit = (k) => (typeof tone === 'number' ? tone * k : tone.map((c) => c * k))
    parts.add(LEAF, lump(center, r * 0.76), tone)
    const count = 5
    const turn = between(0, Math.PI * 2)
    for (let i = 0; i < count; i++) {
      // spread evenly round it, from a little under its middle to its top
      const y = -0.2 + (1.1 * (i + 0.5)) / count
      const a = turn + i * 2.4
      const out = v(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y))
      const wide = r * between(0.53, 0.62)
      const at = v(out.x, out.y * 0.72, out.z).multiplyScalar(r * 0.66).add(center)
      parts.add(y > 0.4 ? SPRIG : LEAF, lump(at, wide * 0.78), lit(0.98 + 0.1 * y))
    }
  }

  /** A flat shape from triangles, each three points. */
  function flat(material, triangles, tone) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flatMap((p) => p.toArray()), 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(triangles.flatMap((p) => [p.x, p.z]), 2))
    g.computeVertexNormals()
    parts.add(material, g, tone)
  }

  return { between, parts, limb, block, lump, clump, flat }
}

/** The broad rain tree: a forked trunk under a wide crown that fills `size` x `size` tiles. */
function trembesi(size) {
  const { between, parts, limb, clump } = kit(100 + size)
  const radius = size / 2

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
  return parts.build(`trembesi_${size}x${size}`)
}

/** The banyan: many stems grown into one, a low dense crown, and roots hanging from it. */
function beringin(size) {
  const { between, parts, limb, clump } = kit(200 + size)
  const radius = size / 2
  const thick = 0.07 * size
  const top = v(0, size * 0.44, 0)
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + between(-0.2, 0.2)
    const out = v(Math.cos(a), 0, Math.sin(a))
    const waist = out.clone().multiplyScalar(thick * 0.7).setY(size * 0.24)
    limb(out.clone().multiplyScalar(thick * 2).setY(-0.02), waist, thick * 0.75, thick * 0.5)
    limb(waist, top.clone().addScaledVector(out, thick * 1.1), thick * 0.5, thick * 0.45)
  }

  const dark = [0.7, 0.8, 0.72]
  const r = radius * 0.4
  const reach = radius - r * 1.16
  const crown = size * 0.64
  const spots = []
  const around = 6 + Math.floor(size / 2)
  for (let i = 0; i < around; i++) {
    const a = (i / around) * Math.PI * 2 + between(-0.15, 0.15)
    spots.push([v(Math.cos(a) * reach, crown + between(-0.05, 0.03) * size, Math.sin(a) * reach), r * between(0.9, 1)])
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + between(-0.3, 0.3)
    spots.push([v(Math.cos(a) * reach * 0.6, crown + 0.15 * size, Math.sin(a) * reach * 0.6), r * between(0.95, 1.08)])
  }
  spots.push([v(0, crown + 0.26 * size, 0), r * 1.15])
  spots.push([v(0, crown + 0.02 * size, 0), r * 1.35])
  for (const [i, [at, wide]] of spots.entries()) {
    limb(top, at, thick * 0.6, thick * 0.12)
    const height = THREE.MathUtils.clamp((at.y - crown) / (0.3 * size) + 0.2, 0, 1)
    clump(at, wide, dark.map((c) => c * (0.9 + 0.25 * height)))
    if (i >= around) continue
    // roots from the underside of the outer clumps: most hang free, every third has reached the ground
    for (let k = 0; k < 3; k++) {
      const from = at.clone().add(v(between(-0.5, 0.5) * wide, -wide * 0.35, between(-0.5, 0.5) * wide))
      const down = i % 3 === 0 && k === 0
      const end = from.clone().setY(down ? -0.05 : from.y * between(0.3, 0.65))
      limb(from, end, down ? thick * 0.2 : 0.035, down ? thick * 0.28 : 0.02, between(1.05, 1.2))
    }
  }
  return parts.build(`beringin_${size}x${size}`)
}

/** Kelor: a thin pale trunk, a few upright branches, small airy tufts of leaves and long pods. */
function moringa(size) {
  const { between, parts, limb, lump } = kit(300 + size)
  const pale = [1.35, 1.35, 1.3]
  const fork = v(0.08, size * 0.5, -0.05)
  limb(v(0, -0.05, 0), fork, 0.13, 0.09, pale)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + between(-0.3, 0.3)
    const far = size * between(0.2, 0.3)
    const tip = v(Math.cos(a) * far, size * (i === 0 ? 1.28 : between(0.92, 1.16)), Math.sin(a) * far)
    const bend = fork.clone().lerp(tip, 0.5).add(v(Math.cos(a) * 0.15, -0.1, Math.sin(a) * 0.15))
    limb(fork, bend, 0.075, 0.05, pale)
    limb(bend, tip, 0.05, 0.025, pale)
    // sprays of leaves along the upper half: many small lumps, with gaps between them
    for (let k = 0; k < 11; k++) {
      const at = bend.clone().lerp(tip, between(0.15, 1.05)).add(v(between(-0.38, 0.38), between(-0.16, 0.3), between(-0.38, 0.38)))
      parts.add(k % 3 ? SPRIG : LEAF, lump(at, between(0.11, 0.18)), k % 3 ? [1.25, 1.2, 0.8] : [1.35, 1.3, 0.85])
    }
    if (i % 2) continue
    for (let k = 0; k < 2; k++) {
      const from = bend.clone().lerp(tip, between(0.1, 0.4))
      limb(from, from.clone().add(v(between(-0.08, 0.08), -between(0.75, 1.05), between(-0.08, 0.08))), 0.06, 0.025, [0.85, 1.4, 0.55])
    }
  }
  return parts.build(`moringa_${size}x${size}`)
}

/** Cemara: a straight trunk in four-sided skirts of needles, each smaller than the one below. */
function cemara(size) {
  const { between, parts, limb, flat } = kit(400 + size)
  const tall = size * 1.6
  limb(v(0, -0.05, 0), v(0, tall * 0.7, 0), size * 0.06, size * 0.025, 0.8)
  const tiers = 5
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1)
    const low = tall * (0.16 + 0.6 * t)
    const wide = size * (0.49 - 0.31 * t)
    const peak = v(0, low + tall * (0.3 - 0.06 * t), 0)
    const turn = between(0, Math.PI / 2)
    const hem = Array.from({ length: 4 }, (_, k) => {
      const a = (k / 4) * Math.PI * 2 + turn
      return v(Math.cos(a) * wide, low - 0.01 * size, Math.sin(a) * wide)
    })
    for (let k = 0; k < 4; k++) flat(NEEDLE, [peak, hem[(k + 1) % 4], hem[k]], 0.85 + 0.3 * t + (k % 2) * 0.08)
  }
  return parts.build(`cemara_${size}x${size}`)
}

/** A clump of canes from one root, leaning apart, ringed at their joints and leafy towards the top. */
function bamboo(size) {
  const { between, parts, limb, flat } = kit(500 + size)
  const canes = size === 3 ? 12 : 18
  for (let i = 0; i < canes; i++) {
    const a = i * 2.4 + between(-0.2, 0.2)
    const spread = Math.sqrt((i + 0.5) / canes)
    const out = v(Math.cos(a), 0, Math.sin(a))
    const foot = out.clone().multiplyScalar(spread * size * 0.17)
    const tall = size * between(1.15, 1.6) * (1.1 - spread * 0.2)
    const lean = spread * size * between(0.1, 0.2)
    const at = (t) => foot.clone().addScaledVector(out, lean * t * t).setY(tall * t - 0.05)
    const thick = between(0.045, 0.065)
    const tone = [between(0.9, 1.1), between(0.95, 1.05), between(0.8, 1.1)]
    const joints = 5
    for (let j = 0; j < joints; j++) {
      const [from, to] = [at(j / joints), at((j + 1) / joints)]
      const narrow = 1 - (j / joints) * 0.45
      limb(from, to, thick * narrow, thick * narrow * 0.92, tone, CANE)
      limb(to.clone().add(v(0, -0.035, 0)), to.clone().add(v(0, 0.015, 0)), thick * narrow * 1.3, thick * narrow * 1.3, 0.7, CANE)
    }
    // sprays of blade-shaped leaves
    for (let s = 0; s < 5; s++) {
      const joint = at(0.46 + s * 0.135)
      for (let k = 0; k < 6; k++) {
        const turn = between(0, Math.PI * 2)
        const way = v(Math.cos(turn), between(-0.7, 0.1), Math.sin(turn)).normalize()
        const side = v(-way.z, 0.15, way.x).normalize().multiplyScalar(0.1)
        const long = between(0.4, 0.6)
        const mid = joint.clone().addScaledVector(way, long * 0.45)
        const end = joint.clone().addScaledVector(way, long)
        flat(SPRIG, [joint, mid.clone().add(side), end, joint, end, mid.clone().sub(side)], [between(0.95, 1.2), 1.1, 0.75])
      }
    }
  }
  return parts.build(`bamboo_${size}x${size}`)
}

/** A coconut palm: a bent ringed trunk, arching fronds with notched edges, and nuts beneath them. */
function palm(size) {
  const { between, parts, limb, block, flat } = kit(600 + size)
  const tall = size * 1.55
  const lean = size * 0.06
  const at = (t) => v(lean * t * t, tall * t - 0.05, 0)
  const rings = 12
  for (let i = 0; i < rings; i++) {
    const thick = size * (0.075 - 0.03 * (i / rings))
    limb(at(i / rings), at((i + 1) / rings), thick * 0.82, thick, i % 2 ? 1.1 : 0.95)
  }
  const head = at(1)
  const fronds = 10
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2 + between(-0.15, 0.15)
    const out = v(Math.cos(a), 0, Math.sin(a))
    const across = v(-out.z, 0, out.x)
    const upper = i % 2
    const reach = size * (upper ? 0.39 : 0.46)
    const rise = size * (upper ? 0.42 : 0.2)
    const droop = size * (upper ? 0.22 : 0.33)
    const steps = 10
    const spine = (t) => head.clone().addScaledVector(out, reach * t).add(v(0, rise * Math.sin(t * Math.PI * 0.6) - droop * t * t, 0))
    const edge = (t, side, k) => {
      const wide = size * 0.11 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.1)) * (k % 2 ? 0.55 : 1)
      return spine(t).addScaledVector(across, side * wide).add(v(0, -wide * 0.55, 0))
    }
    const triangles = []
    for (let k = 0; k < steps; k++) {
      const [t, u] = [k / steps, (k + 1) / steps]
      for (const side of [-1, 1]) triangles.push(spine(t), edge(t, side, k), spine(u), spine(u), edge(t, side, k), edge(u, side, k + 1))
    }
    flat(SPRIG, triangles, upper ? [1.05, 1.15, 0.8] : [0.85, 0.95, 0.75])
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.4
    parts.add(BARK, block(head.clone().add(v(Math.cos(a) * size * 0.06, -size * 0.07, Math.sin(a) * size * 0.06)), size * 0.05), [1.1, 0.9, 0.4])
  }
  return parts.build(`palm_${size}x${size}`)
}

const MAKERS = [
  [trembesi, [3, 4, 5, 6, 7]], [beringin, [5, 7]], [moringa, [3]], [cemara, [3, 4]], [bamboo, [3, 4]], [palm, [3, 4]],
]

// side by side, so each can be seen on its own. Each tree's own origin is at the foot of its trunk.
const root = new THREE.Object3D()
root.name = 'Trees'
let x = 0
for (const [make, sizes] of MAKERS) {
  for (const size of sizes) {
    const t = make(size)
    t.position.x = x + size / 2
    x += size + 1
    root.add(t)
  }
}
const bytes = await writeGlb(new URL('../public/models/trees.glb', import.meta.url), root, {
  textures: { bark, leaf: foliage, sprig: foliage },
})
console.log(`public/models/trees.glb: ${root.children.map((t) => t.name).join(', ')}, ${Math.round(bytes / 1024)} KB`)
