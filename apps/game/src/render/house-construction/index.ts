/**
 * Builds a house from its plan, out of the floors, walls, roofs and items of this folder. The game does this as it
 * loads, so a change to `world/plans.json` needs only a reload.
 *
 * A plan has these, all counted in tiles, with z = 0 at the back:
 *   foundation [width, depth], and `floor`: stones, wood or tiles; floorProps.textureType is white, gray, checker,
 *              terracotta or motif tiles
 *   rooms      [x1, z1, x2, z2] per room, both ends included, with `walls`: woodwall, brickwall, stonewall,
 *              plasterwall or shopwall (white, with a red foot, and no timber or windows)
 *   roofs      { type, area: [x1, z1, x2, z2], pitch, props } where `pitch` (default 1) makes it steeper or flatter,
 *              and props.textureType is terracotta, mossy, dark, glazed-red, old, patched
 *              or metal (long ribbed sheets with a white edge); props['y-shift'] raises
 *              (or lowers) a roof and props['y-scale'] stretches its height, so that neighbours fit. Walls and columns
 *              reach up to it
 *   items      { item, at: [x, z], facing } add-ons such as doors and chairs, see items.ts. `at` is a point measured
 *              in tiles from the back left corner, so [0.5, 0.5] is the middle of the first tile. facing is N, NE, E,
 *              SE, S, SW, W or NW. `size` is how wide a shutter, canopy or panel is. A plan with a double-door gets no automatic doors.
 * Roof types: pyramid, joglo, prism-n/e/s/w (ridged, gable end facing that way), prism-center (joins the prisms that
 * touch it: L, T or +), side-n/e/s/w (one slope, low on that side).
 */
import * as THREE from 'three'
import { floor } from './floors'
import { addItem } from './items'
import { parts, start } from './pieces'
import type { At, HousePlan } from './plan'
import { fitted } from './roofs'
import { brick, clay, plain, kopdesBoard, type Picture, signboard, stone, TILES, wood } from './textures'
import { columns, MASONRY, walls } from './walls'

export type { HousePlan } from './plan'

const FLOORS = ['stones', 'wood', 'tiles']

// the picture on each material that has one
const PICTURES: Record<string, Picture> = {
  wood, darkwood: wood, roofwood: wood, stone, 'floor-wood': wood, 'wall-brick': brick,
  ...Object.fromEntries(Object.entries(TILES).map(([kind, tile]) => [`floor-tiles-${kind}`, tile])),
  'wall-stone': stone, 'wall-plaster': plain, 'kopdes-red': plain, 'kopdes-sign': signboard, 'kopdes-board': kopdesBoard,
  'kopdes-grey': plain, glass: plain, 'roof-trim': plain, 'roof-metal': plain,
  roof: clay, 'roof-mossy': clay, 'roof-dark': clay, 'roof-glazed': clay, 'roof-old': clay, 'roof-patched': clay,
}

const textures = new Map<Picture, THREE.DataTexture>() // painted once, and shared by every house

function textureOf(picture: Picture): THREE.DataTexture {
  let texture = textures.get(picture)
  if (texture) return texture
  const { size, paint } = picture
  const pixels = new Uint8Array(size * size * 4).fill(255)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      paint(x / size, y / size).forEach((c, k) => (pixels[(y * size + x) * 4 + k] = Math.max(0, Math.min(255, Math.round(c * 255)))))
    }
  }
  texture = new THREE.DataTexture(pixels, size, size)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 8 // keeps it sharp at an angle
  texture.needsUpdate = true
  textures.set(picture, texture)
  return texture
}

function check(name: string, { foundation: [w, d], floor, floorProps, walls, rooms, roofs }: HousePlan) {
  if (!FLOORS.includes(floor)) throw new Error(`${name}: no floor called ${floor}`)
  if (floor === 'tiles' && !((floorProps?.textureType ?? '') in TILES)) throw new Error(`${name}: no tiles called ${floorProps?.textureType}`)
  if (!(walls in MASONRY)) throw new Error(`${name}: no walls called ${walls}`)
  for (const [label, areas] of [['rooms', rooms], ['roofs', roofs.map((r) => r.area)]] as const) {
    for (const [i, a] of areas.entries()) {
      const [x1, z1, x2, z2] = a
      if (x1 < 0 || z1 < 0 || x2 >= w || z2 >= d || x1 > x2 || z1 > z2) throw new Error(`${name}: ${label} [${a}] is not on the foundation`)
      for (const b of areas.slice(i + 1)) {
        if (x1 <= b[2] && b[0] <= x2 && z1 <= b[3] && b[1] <= z2) throw new Error(`${name}: ${label} [${a}] and [${b}] overlap`)
      }
    }
  }
}

/** The house, one mesh for each material, facing south around its middle. */
export function buildHouse(plan: HousePlan, name = 'house'): THREE.Group {
  check(name, plan)
  const [w, d] = plan.foundation
  const at: At = (x, y, z) => [x - w / 2, y, z - d / 2]
  start(101) // the same house every time
  floor(plan)
  walls(plan, at)
  columns(plan, at)
  for (const roof of plan.roofs) fitted(roof, plan.roofs, at)
  for (const item of plan.items) {
    const [x, , z] = at(item.at[0], 0, item.at[1])
    addItem(item, x, z)
  }
  const meshes = parts.build('Plan').children as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[]
  for (const mesh of meshes) {
    // a material of its own for each house, as a file of its own had
    mesh.material = mesh.material.clone()
    const picture = PICTURES[mesh.material.name]
    if (picture) mesh.material.map = textureOf(picture)
    mesh.castShadow = mesh.receiveShadow = true
  }
  return new THREE.Group().add(...meshes)
}
