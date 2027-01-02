/** The materials and the small pieces that every house is built from. */
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { randomFrom } from '@padhang/terrain/random'
import { TILES } from './textures'

export const FLOOR = 0.25
export const TOP_OF_WALL = 2.2
export let random = randomFrom(17)
export const vary = (amount = 0.08) => 1 - amount + random() * amount * 2

/** One shade of grey, or [r, g, b]. */
export type Tint = number | number[]
export type Xyz = [number, number, number]
/** How many shapes each material had at some moment. */
type Since = Map<THREE.Material, number>
type Laid = { tint?: Tint; turnY?: number; turnX?: number; turnZ?: number; scale?: number; grain?: number; offset?: boolean }

/** Collects many small shapes, and joins them into one mesh per material. */
export class Parts {
  shapes = new Map<THREE.Material, THREE.BufferGeometry[]>()

  add(material: THREE.Material, geometry: THREE.BufferGeometry, color: Tint = 1) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const [r, gr, b] = typeof color === 'number' ? [color, color, color] : color
    const count = g.getAttribute('position').count
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: count }, () => [r, gr, b]).flat(), 3))
    if (!g.getAttribute('normal')) g.computeVertexNormals()
    this.shapes.set(material, [...(this.shapes.get(material) ?? []), g])
  }

  /** How many shapes each material has now, to move only the ones added later. */
  count() {
    return new Map([...this.shapes].map(([m, shapes]) => [m, shapes.length]))
  }

  /** Turns the shapes added later round the upright axis through the origin. */
  turn(since: Since, angle: number) {
    for (const [m, shapes] of this.shapes) for (const g of shapes.slice(since.get(m) ?? 0)) g.rotateY(angle)
  }

  /** Stretches the height of the shapes added later about `base`, then raises them by `shift`. */
  stretch(since: Since, base: number, scale: number, shift: number) {
    for (const [m, shapes] of this.shapes) for (const g of shapes.slice(since.get(m) ?? 0)) g.translate(0, -base, 0).scale(1, scale, 1).translate(0, base + shift, 0)
  }

  move(since: Since, x: number, y: number, z: number) {
    for (const [m, shapes] of this.shapes) for (const g of shapes.slice(since.get(m) ?? 0)) g.translate(x, y, z)
  }

  build(name: string) {
    const root = new THREE.Object3D()
    root.name = name
    for (const [material, shapes] of this.shapes) {
      const mesh = new THREE.Mesh(mergeVertices(mergeGeometries(shapes)), material)
      mesh.name = `${name}_${material.name}`
      root.add(mesh)
    }
    return root
  }
}

export let parts = new Parts()

export const mat = (name: string, color: number, roughness = 0.92) => new THREE.MeshStandardMaterial({ name, color, roughness, metalness: 0, vertexColors: true })
export const WOOD = mat('wood', 0xc99463)
export const DARK = mat('darkwood', 0x9c6e4c)
export const EAVE = mat('roofwood', 0x9c6e4c) // everything named roof turns see-through when Bagus is under it
export const STONE = mat('stone', 0xb3aa98)
export const ROOF = mat('roof', 0xffffff)
export const BRICK = mat('wall-brick', 0xffffff)
export const WALL_STONE = mat('wall-stone', 0x8d93a0)
export const PLASTER = mat('wall-plaster', 0xf6f2ea)
export const RED = mat('kopdes-red', 0xc9252c)
export const SIGN = mat('kopdes-sign', 0xffffff, 0.6)
export const BOARD = mat('kopdes-board', 0xffffff, 0.6)
export const GREY = mat('kopdes-grey', 0x85898d)
export const GLASS = mat('glass', 0xa9d3de, 0.2)
export const ROOF_TRIM = mat('roof-trim', 0xf4f1ea, 0.7) // the white edge of a roof of metal sheets
export const FLOOR_WOOD = mat('floor-wood', 0xdcab6c, 0.7)
export const FLOOR_TILES = Object.fromEntries(Object.keys(TILES).map((kind) => [kind, mat(`floor-tiles-${kind}`, 0xffffff, 0.45)]))
export const RATTAN = mat('rattan', 0xc99a5b)
export const POT = mat('pot', 0x9a5a3e)
export const LEAF = mat('leaf', 0x4f8a45)

/** A box whose texture keeps its real size, with the grain along its longest side. */
export function board(material: THREE.Material, [w, h, d]: Xyz, [x, y, z]: Xyz, { tint = vary(), turnY = 0, turnX = 0, turnZ = 0, scale = 0.55, grain, offset = true }: Laid = {}) {
  const g = new THREE.BoxGeometry(w, h, d)
  const size = [w, h, d]
  // the axis the texture runs along: the longest side, unless one is given, as for courses of brick
  const long = grain ?? size.indexOf(Math.max(...size))
  const [position, normal, uv] = ['position', 'normal', 'uv'].map((n) => g.getAttribute(n))
  // without an offset, pieces laid side by side carry on each other's pattern
  const [ou, ov] = offset ? [random(), random()] : [0, 0]
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const n = [normal.getX(i), normal.getY(i), normal.getZ(i)].map(Math.abs)
    const flat = [0, 1, 2].filter((a) => n[a] < 0.5)
    const along = flat.includes(long) ? long : flat[0]
    const across = flat.find((a) => a !== along)
    uv.setXY(i, p[along] * scale + ou, p[across!] * scale + ov)
  }
  parts.add(material, g.rotateX(turnX).rotateY(turnY).rotateZ(turnZ).translate(x, y, z), tint)
}
export const round = (material: THREE.Material, geometry: THREE.BufferGeometry, [x, y, z]: Xyz, tint: Tint = vary(0.1)) => parts.add(material, geometry.translate(x, y, z), tint)

/** Starts a new house. Give a seed to restart the random numbers. */
export function start(seed?: number) {
  if (seed) random = randomFrom(seed)
  parts = new Parts()
  return parts
}
