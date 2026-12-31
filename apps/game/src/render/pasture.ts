/** What the animals of a pasture roam around: a clear pond, a mud pond, ploughed soil, or a haystack. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { randomAt } from '@padhang/terrain/random'
import type { PlacedObject } from '../world/map'
import { SOIL, within } from '../world/pasture'

/** The surfaces that mirror what is around them. The view gives them their material, by these names. */
export type Shine = 'pond' | 'mud'

/** Units from the level of a pond to its surface. */
export const SURFACE = { pond: 0.075, mud: 0.05 }

const EARTH = new THREE.MeshLambertMaterial({ vertexColors: true })
/** Until the view gives a sheet its mirror. */
const PLAIN = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })

type Shape = THREE.BufferGeometry
/** Colours a shape, unless its corners have colours already, and leaves it ready to be joined to others. */
function painted(shape: Shape, color: number, shade = 1): Shape {
  const g = shape.index ? shape.toNonIndexed() : shape
  g.deleteAttribute('uv')
  const c = new THREE.Color(color).multiplyScalar(shade)
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.getAttribute('position').count }, () => [c.r, c.g, c.b]).flat(), 3))
  return g
}

type Rim = [number, number][]
/** How far inside an outline a place is, in tiles. Negative outside. */
function depthIn(rim: Rim, x: number, z: number): number {
  let near = Infinity
  rim.forEach(([ax, az], i) => {
    const [bx, bz] = rim[(i + 1) % rim.length]
    const [dx, dz] = [bx - ax, bz - az]
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    near = Math.min(near, Math.hypot(x - ax - t * dx, z - az - t * dz))
  })
  return within(rim, x, z) ? near : -near
}

const FINE = 0.125 // tiles between two corners of the ground of a pond
type Band = [depth: number, y: number, color: number]
/** Ground whose height and colour go by how far inside the outline it is. `bands` start outside. */
function shaped(rim: Rim, bands: Band[], height: (x: number, z: number) => number = () => 0): Shape {
  const from = bands[0][0]
  const [xs, zs] = [0, 1].map((k) => rim.map((p) => p[k]))
  const [left, top] = [Math.min(...xs) + from - FINE, Math.min(...zs) + from - FINE]
  const across = Math.ceil((Math.max(...xs) - from + FINE - left) / FINE) + 1
  const down = Math.ceil((Math.max(...zs) - from + FINE - top) / FINE) + 1
  const [at, colors, index, depths]: number[][] = [[], [], [], []]
  const colours = bands.map(([, , c]) => new THREE.Color(c))
  const color = new THREE.Color()
  for (let j = 0; j < down; j++) {
    for (let i = 0; i < across; i++) {
      const [x, z] = [left + i * FINE, top + j * FINE]
      const depth = depthIn(rim, x, z)
      const found = bands.findIndex(([d]) => d > depth)
      const n = found < 0 ? bands.length - 1 : Math.max(1, found)
      const [a, b] = [bands[n - 1], bands[n]]
      const t = Math.min(1, Math.max(0, (depth - a[0]) / (b[0] - a[0])))
      at.push(x, a[1] + (b[1] - a[1]) * t + height(x, z), z)
      color.copy(colours[n - 1]).lerp(colours[n], t)
      colors.push(color.r, color.g, color.b)
      depths.push(depth)
    }
  }
  for (let j = 0; j + 1 < down; j++) {
    for (let i = 0; i + 1 < across; i++) {
      const [a, b, c, d] = [j * across + i, j * across + i + 1, (j + 1) * across + i, (j + 1) * across + i + 1]
      if (Math.max(depths[a], depths[b], depths[c], depths[d]) >= from) index.push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const loose = g.toNonIndexed()
  g.dispose()
  return loose
}

/** A place beside the outline, `out` tiles outside it. */
function beside(rim: Rim, i: number, out: number): [number, number] {
  const [[ax, az], [bx, bz]] = [rim.at(i - 1)!, rim[(i + 1) % rim.length]]
  const long = Math.hypot(bx - ax, bz - az) || 1
  return [rim[i][0] + ((bz - az) / long) * out, rim[i][1] - ((bx - ax) / long) * out]
}

/** A level sheet that fills the outline, and mirrors. */
function sheet(rim: Rim, y: number, shine: Shine): THREE.Mesh {
  const g = new THREE.ShapeGeometry(new THREE.Shape(rim.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, y, 0)
  const m = new THREE.Mesh(g, PLAIN)
  m.userData.own = true
  m.userData.shine = shine
  return m
}

function mesh(shapes: Shape[], material: THREE.Material, casts = true): THREE.Mesh {
  const m = new THREE.Mesh(mergeGeometries(shapes), material)
  m.userData.own = true
  m.castShadow = casts
  m.receiveShadow = true
  return m
}

const stone = (size: number) => new THREE.IcosahedronGeometry(size, 0).scale(1, 0.65, 0.85)

function pond(rim: Rim, random: () => number): THREE.Object3D[] {
  const shapes = [shaped(rim, [
    [-0.4, -0.15, 0x7eac4c], [-0.2, 0.1, 0x8aa554], [-0.04, 0.095, 0xa98f62], [0.12, 0.05, 0xd8cda0],
    [0.45, 0.018, 0x86b9a8], [1.1, 0.014, 0x3f93a0], [2, 0.012, 0x2f7f93],
  ])]
  rim.forEach((_, i) => {
    const [size, out, turn, kind] = [0.07 + 0.11 * random(), 0.05 + 0.15 * random(), random() * 6, random()]
    if (kind < 0.3) {
      const [x, z] = beside(rim, i, out)
      shapes.push(painted(stone(size).rotateY(turn).translate(x, 0.1, z), 0x9a968c, 0.8 + 0.4 * random()))
    }
    if (i % 16 > 3) return
    for (let n = 0; n < 3; n++) { // reeds stand in clumps
      const h = 0.45 + 0.4 * random()
      const [x, z] = beside(rim, i, -0.12 + 0.2 * random())
      const [px, pz] = [x + 0.2 * (random() - 0.5), z + 0.2 * (random() - 0.5)]
      const lean = 0.25 * (random() - 0.5)
      shapes.push(painted(new THREE.ConeGeometry(0.022, h, 4).translate(0, h / 2, 0).rotateZ(lean).translate(px, 0.02, pz), 0x5d8f3a, 0.8 + 0.4 * random()))
      if (n < 1) shapes.push(painted(new THREE.CapsuleGeometry(0.03, 0.1, 2, 6).translate(0, h * 0.95, 0).rotateZ(lean).translate(px, 0.02, pz), 0x6b4426))
    }
  })
  for (let n = 0; n < 6; n++) { // lily pads, one in two with a flower
    const [x, z] = beside(rim, Math.floor(random() * rim.length), -0.4 - 0.4 * random())
    const size = 0.13 + 0.08 * random()
    if (depthIn(rim, x, z) < 0.3) continue
    shapes.push(painted(new THREE.CircleGeometry(size, 12, random() * 6, 5.6).rotateX(-Math.PI / 2).translate(x, SURFACE.pond + 0.012, z), 0x4f9145))
    if (n % 2) shapes.push(painted(new THREE.ConeGeometry(0.05, 0.07, 6).rotateX(Math.PI).translate(x, SURFACE.pond + 0.05, z), 0xf3b6cf))
  }
  return [mesh(shapes, EARTH), sheet(rim, SURFACE.pond, 'pond')]
}

function mud(rim: Rim, random: () => number): THREE.Object3D[] {
  const ground = [shaped(rim, [
    [-0.45, -0.15, 0x83a050], [-0.22, 0.07, 0x8a6a48], [-0.05, 0.09, 0x74553a], [0.12, SURFACE.mud, 0x60432d], [0.8, SURFACE.mud, 0x523826], [2, SURFACE.mud, 0x463020],
  ])]
  rim.forEach((_, i) => { // clods thrown up around it
    if (random() < 0.7) return
    const [x, z] = beside(rim, i, 0.02 + 0.22 * random())
    ground.push(painted(stone(0.05 + 0.08 * random()).rotateY(random() * 6).translate(x, 0.08, z), 0x6b4b32, 0.8 + 0.4 * random()))
  })
  return [mesh(ground, EARTH), sheet(rim, SURFACE.mud + 0.006, 'mud')]
}

const ROW = 0.55 // units between two ridges

function soil(rim: Rim, random: () => number): THREE.Object3D[] {
  const shapes = [shaped(rim, [[-0.4, -0.15, 0x7d7a42], [-0.12, SOIL * 0.7, 0x6a4a30], [0.1, SOIL, 0x4f3423], [1, SOIL, 0x4a3020]])]
  const reach = Math.max(...rim.map(([x, z]) => Math.hypot(x, z)))
  for (let z = -Math.floor(reach / ROW) * ROW; z < reach; z += ROW) {
    // where the row crosses the outline
    const ends = rim.flatMap(([ax, az], i) => {
      const [bx, bz] = rim[(i + 1) % rim.length]
      return az > z !== bz > z ? [ax + ((bx - ax) * (z - az)) / (bz - az)] : []
    }).sort((a, b) => a - b)
    for (let n = 0; n + 1 < ends.length; n += 2) {
      const [from, to] = [ends[n] + 0.22, ends[n + 1] - 0.22]
      if (to - from < 0.6) continue
      const ridge = new THREE.CapsuleGeometry(0.17, to - from - 0.34, 3, 8, Math.ceil((to - from) * 2)).rotateZ(Math.PI / 2)
      const p = ridge.getAttribute('position')
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (0.5 + 0.12 * Math.sin(p.getX(i) * 5 + z * 9)))
      ridge.computeVertexNormals()
      shapes.push(painted(ridge.translate((from + to) / 2, SOIL - 0.01, z), 0x5b3b27, 0.9 + 0.2 * random()))
      for (let x = from + 0.2; x < to - 0.1; x += 0.42) { // seedlings
        if (random() < 0.3) continue
        for (const side of [-1, 1]) {
          shapes.push(painted(new THREE.SphereGeometry(1, 6, 4).scale(0.075, 0.015, 0.035).translate(side * 0.06, 0, 0).rotateZ(side * 0.6).rotateY(random() * 3).translate(x, SOIL + 0.13, z), 0x6fae3d, 0.85 + 0.3 * random()))
        }
      }
    }
  }
  return [mesh(shapes, EARTH)]
}

const STRAW = 0xdcb04c

/** One haystack, as wide as 2 tiles. */
function haystack(random: () => number): Shape[] {
  const side = [[0.9, -0.3], [0.93, 0.1], [0.95, 0.4], [0.88, 0.8], [0.7, 1.2], [0.42, 1.55], [0.12, 1.78], [0, 1.8]].map(([x, y]) => new THREE.Vector2(x, y))
  const stack = new THREE.LatheGeometry(side, 26)
  const p = stack.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const bulge = 1 + 0.035 * Math.sin(Math.atan2(z, x) * 7 + y * 4) + 0.025 * Math.sin(Math.atan2(z, x) * 3 - y * 9)
    p.setXYZ(i, x * bulge, y, z * bulge)
  }
  stack.computeVertexNormals()
  const shapes = [painted(stack, STRAW, 0.85), painted(new THREE.CylinderGeometry(0.035, 0.045, 0.6, 6).translate(0, 1.95, 0), 0x7a5532)]
  const straw = (long: number) => new THREE.BoxGeometry(0.018, long, 0.018)
  for (let n = 0; n < 230; n++) { // stalks that hang down its sides
    const t = random() ** 0.8
    const k = Math.min(side.length - 2, 1 + Math.floor(t * (side.length - 2)))
    const s = t * (side.length - 2) - (k - 1)
    const spot = side[k].clone().lerp(side[k + 1], Math.min(1, Math.max(0, s)))
    const slope = Math.atan2(side[k].x - side[k + 1].x, side[k + 1].y - side[k].y)
    const g = straw(0.22 + 0.2 * random()).rotateX(-slope - 0.12).rotateZ(0.5 * (random() - 0.5)).translate(0, spot.y, spot.x + 0.02)
    shapes.push(painted(g.rotateY(random() * Math.PI * 2), STRAW, 0.75 + 0.5 * random()))
  }
  for (let n = 0; n < 60; n++) { // and more that lie around it
    const g = straw(0.2 + 0.2 * random()).rotateX(Math.PI / 2).rotateY(random() * 6).translate(0, 0.06, 0.9 + 0.5 * random() ** 2)
    shapes.push(painted(g.rotateY(random() * Math.PI * 2), STRAW, 0.8 + 0.4 * random()))
  }
  return shapes
}

/** Haystacks big and small, on ground strewn with straw. */
function hay(o: PlacedObject, rim: Rim, random: () => number, height: (x: number, z: number) => number): THREE.Object3D[] {
  const shapes = [shaped(rim, [[-0.3, -0.12, 0x9aa552], [-0.1, 0.02, 0xb79a4e], [0.2, 0.04, 0xc4a04a], [1, 0.05, 0xa98638]], height)]
  for (const { x, z, w } of o.stacks!) {
    const [px, pz, size] = [x + w / 2 - o.at!.x, z + w / 2 - o.at!.z, (w / 2) * (0.96 + 0.06 * random())]
    for (const g of haystack(random)) shapes.push(g.scale(size, size * (w === 1 ? 1.15 : 1), size).translate(px, height(px, pz), pz))
  }
  return [mesh(shapes, EARTH)]
}

/** The origin is its middle, on the ground. `height` is the ground's around there, in units above its level. */
export function buildMiddle(o: PlacedObject, height: (x: number, z: number) => number = () => 0): THREE.Object3D[] {
  const rim = o.rim!.map(([x, z]): [number, number] => [x - o.at!.x, z - o.at!.z])
  const random = randomAt(o.x + 97, o.z - 31)
  if (o.kind === 'pond') return pond(rim, random)
  if (o.kind === 'mud') return mud(rim, random)
  if (o.kind === 'soil') return soil(rim, random)
  return hay(o, rim, random, height)
}
