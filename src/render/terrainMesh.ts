import * as THREE from 'three'
import type { Rect } from '../world/grid'
import { PIXELS } from '../world/groundMap'
import type { Region } from '../world/map'
import { LEVEL_HEIGHT, smoothstep } from '../world/terrain'

export const DETAIL = PIXELS // cells per tile side, one for each step of the elevation image
const RELIEF = 2.2 // slopes are lit as if they were steeper, because the camera looks down on them
const SAND = new THREE.Color(0xe0cd98)
const RIVERBED = new THREE.Color(0x6f7f66)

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
  const wide = nx + 2 // one extra corner on every side, to know the slope at the edges
  const heights = new Float32Array(wide * (down + 3))
  for (let j = 0; j < down + 3; j++) {
    for (let i = 0; i < wide; i++) heights[j * wide + i] = region.heightAt(area.x + (i - 1) / DETAIL, area.z + (j - 1) / DETAIL)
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

  for (let j = 0; j <= down; j++) {
    for (let i = 0; i <= across; i++) {
      const at = (j + 1) * wide + i + 1
      const dx = ((heights[at + 1] - heights[at - 1]) * DETAIL) / 2
      const dz = ((heights[at + wide] - heights[at - wide]) * DETAIL) / 2
      place(j * nx + i, area.x + i / DETAIL, area.z + j / DETAIL, heights[at], dx, dz)
    }
  }
  for (let j = 0; j < down; j++) {
    for (let i = 0; i < across; i++) {
      const at = (j + 1) * wide + i + 1
      const [a, b, c, d] = [heights[at], heights[at + 1], heights[at + wide + 1], heights[at + wide]]
      const x = corners + j * across + i
      place(x, area.x + (i + 0.5) / DETAIL, area.z + (j + 0.5) / DETAIL, (a + b + c + d) / 4, ((b + c - a - d) * DETAIL) / 2, ((c + d - a - b) * DETAIL) / 2)
      const nw = j * nx + i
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
