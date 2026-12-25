import * as THREE from 'three'
import type { Rect } from '../world/grid'
import { PIXELS } from '../world/groundMap'
import type { Region } from '../world/map'
import { LEVEL_HEIGHT, smoothstep } from '../world/terrain'

export const DETAIL = PIXELS // cells per tile side, one for each step of the elevation image
/** Heights come in whole steps, so slopes are measured this many corners to each side, or every step would show. */
const SPAN = 2
const RELIEF = 2.2 // slopes are lit as if they were steeper, because the camera looks down on them
const SAND = new THREE.Color(0xe0cd98)
const RIVERBED = new THREE.Color(0x6f7f66)

const NEIGHBOURS = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => ({ dx: i / DETAIL, dz: j / DETAIL, weight: ((2 - Math.abs(i)) * (2 - Math.abs(j))) / 16 })))

/**
 * A corner blended with the ones around it, so that whole steps draw as slopes. Flat ground and even slopes stay
 * as they are. Only the drawing uses this: walking goes by the heights in the image.
 */
const softened = (region: Region, x: number, z: number) =>
  NEIGHBOURS.reduce((sum, n) => sum + n.weight * region.heightAt(x + n.dx, z + n.dz), 0)

/**
 * One smooth piece of ground: a vertex on every cell corner and one in every cell's middle, joined as
 * four triangles. Neighbouring pieces share edge points and normals, so no seams show.
 */
export function buildGround(region: Region, area: Rect): THREE.BufferGeometry {
  const { spec } = region
  const [across, down] = [area.w * DETAIL, area.d * DETAIL] // cells
  const nx = across + 1
  const corners = nx * (down + 1)
  const count = corners + across * down
  const wide = nx + 2 * SPAN // extra corners on every side, to know the slope at the edges
  const heights = new Float32Array(wide * (down + 1 + 2 * SPAN))
  for (let j = 0; j < down + 1 + 2 * SPAN; j++) {
    for (let i = 0; i < wide; i++) heights[j * wide + i] = softened(region, area.x + (i - SPAN) / DETAIL, area.z + (j - SPAN) / DETAIL)
  }

  const [base, alt, high, rock] = [spec.colors.base, spec.colors.alt, spec.colors.high, spec.colors.rock].map((c) => new THREE.Color(c))
  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const index: number[] = []
  const normal = new THREE.Vector3()
  const color = new THREE.Color()
  /** Puts vertex `n` at x, z, with slopes in levels per tile. */
  const place = (n: number, x: number, z: number, h: number, dx: number, dz: number) => {
    positions.set([x, h * LEVEL_HEIGHT, z], n * 3)
    normal.set(-dx * LEVEL_HEIGHT * RELIEF, 1, -dz * LEVEL_HEIGHT * RELIEF).normalize().toArray(normals, n * 3)

    const wobble = Math.sin(x * 1.7 + z * 0.9) * 0.2 + Math.sin(z * 2.3 - x * 1.1) * 0.12 // ragged shores
    color.copy(base).lerp(alt, 0.5 + 0.5 * Math.sin(x * 0.37 + 2) * Math.sin(z * 0.41))
    color.lerp(high, smoothstep(...spec.paleBetween, h) * 0.8)
    if (spec.sand) color.lerp(SAND, spec.sand(x, z))
    // ground too steep to climb turns to rock, so the player can see where Bagus can't go
    color.lerp(rock, smoothstep(0.95, 1.35, Math.hypot(dx, dz)) )
    if (spec.water) {
      const inside = spec.water(x, z)
      color.lerp(RIVERBED, smoothstep(0.3, 1.2, inside + wobble * 0.5))
    }
    // slopes facing the afternoon sun are warmer, the others cooler and darker
    const sunny = Math.max(-1, Math.min(1, (dx * 0.83 - dz * 0.55) * 0.9))
    color.multiplyScalar(1 + sunny * 0.2)
    color.toArray(colors, n * 3)
  }

  const slopes = new Float32Array(corners * 2) // of every corner, across and down, in levels per tile
  for (let j = 0; j <= down; j++) {
    for (let i = 0; i <= across; i++) {
      const at = (j + SPAN) * wide + i + SPAN
      const n = j * nx + i
      const dx = ((heights[at + SPAN] - heights[at - SPAN]) * DETAIL) / (2 * SPAN)
      const dz = ((heights[at + SPAN * wide] - heights[at - SPAN * wide]) * DETAIL) / (2 * SPAN)
      slopes.set([dx, dz], n * 2)
      place(n, area.x + i / DETAIL, area.z + j / DETAIL, heights[at], dx, dz)
    }
  }
  for (let j = 0; j < down; j++) {
    for (let i = 0; i < across; i++) {
      const at = (j + SPAN) * wide + i + SPAN
      const middle = (heights[at] + heights[at + 1] + heights[at + wide] + heights[at + wide + 1]) / 4
      const nw = j * nx + i
      const x = corners + j * across + i
      // the middle takes the slope of its corners, so that it is lit like them
      const [dx, dz] = [0, 1].map((axis) => [nw, nw + 1, nw + nx, nw + nx + 1].reduce((sum, n) => sum + slopes[n * 2 + axis], 0) / 4)
      place(x, area.x + (i + 0.5) / DETAIL, area.z + (j + 0.5) / DETAIL, middle, dx, dz)
      const [ne, se, sw] = [nw + 1, nw + nx + 1, nw + nx]
      index.push(nw, x, ne, ne, x, se, se, x, sw, sw, x, nw)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.setIndex(index)
  return g
}

/** The water surface over one piece of ground, or null when it has none. Rivers can slope. */
export function buildWater(region: Region, area: Rect): THREE.BufferGeometry | null {
  const { water } = region.spec
  if (!water) return null
  const positions: number[] = []
  for (let x = area.x; x < area.x + area.w; x++) {
    for (let z = area.z; z < area.z + area.d; z++) {
      const corners = [[x, z], [x, z + 1], [x + 1, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]]
      if (!corners.some(([cx, cz]) => water(cx, cz) > -0.5)) continue
      for (const [cx, cz] of corners) positions.push(cx, region.waterLevelAt(cx, cz) * LEVEL_HEIGHT, cz)
    }
  }
  if (positions.length === 0) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.computeVertexNormals()
  return g
}

/** Lines of equal height, one for each whole level, as pairs of points. */
export function contourPoints(region: Region): number[] {
  const { bounds: b } = region.spec
  const points: number[] = []
  for (let x = b.x; x < b.x + b.w; x++) {
    for (let z = b.z; z < b.z + b.d; z++) {
      const corners = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]].map(([cx, cz]) => ({ x: cx, z: cz, h: region.heightAt(cx, cz) }))
      const heights = corners.map((c) => c.h)
      for (let level = Math.floor(Math.min(...heights)) + 1; level < Math.max(...heights); level++) {
        const crossings = corners.flatMap((a, i) => {
          const c = corners[(i + 1) % 4]
          if (a.h < level === c.h < level) return []
          const t = (level - a.h) / (c.h - a.h)
          return [[a.x + (c.x - a.x) * t, 0.05, a.z + (c.z - a.z) * t]]
        })
        points.push(...crossings.flat())
      }
    }
  }
  return points
}
