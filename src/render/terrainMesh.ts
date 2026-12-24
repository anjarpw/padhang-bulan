import * as THREE from 'three'
import type { Rect } from '../world/grid'
import type { Region } from '../world/map'
import { LEVEL_HEIGHT, smoothstep } from '../world/terrain'

const DETAIL = 4 // points per tile side
const RELIEF = 2.2 // slopes are lit as if they were steeper, because the camera looks down on them
const SAND = new THREE.Color(0xe0cd98)
const RICE = new THREE.Color(0xc2cc5a)
const RIVERBED = new THREE.Color(0x6f7f66)

/** One smooth piece of ground. Neighbouring pieces share edge points and normals, so no seams show. */
export function buildGround(region: Region, area: Rect): THREE.BufferGeometry {
  const { spec } = region
  const nx = area.w * DETAIL + 1
  const nz = area.d * DETAIL + 1
  const wide = nx + 2 // one extra point on every side, to know the slope at the edges
  const heights = new Float32Array(wide * (nz + 2))
  for (let j = 0; j < nz + 2; j++) {
    for (let i = 0; i < wide; i++) heights[j * wide + i] = region.heightAt(area.x + (i - 1) / DETAIL, area.z + (j - 1) / DETAIL)
  }

  const [base, alt, high, dirt, rock] = [spec.colors.base, spec.colors.alt, spec.colors.high, spec.colors.path, spec.colors.rock].map((c) => new THREE.Color(c))
  const positions = new Float32Array(nx * nz * 3)
  const normals = new Float32Array(nx * nz * 3)
  const colors = new Float32Array(nx * nz * 3)
  const index: number[] = []
  const normal = new THREE.Vector3()
  const color = new THREE.Color()
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const at = (j + 1) * wide + i + 1
      const n = j * nx + i
      const x = area.x + i / DETAIL
      const z = area.z + j / DETAIL
      const h = heights[at]
      const dx = ((heights[at + 1] - heights[at - 1]) * DETAIL) / 2 // levels per tile
      const dz = ((heights[at + wide] - heights[at - wide]) * DETAIL) / 2
      positions.set([x, h * LEVEL_HEIGHT, z], n * 3)
      normal.set(-dx * LEVEL_HEIGHT * RELIEF, 1, -dz * LEVEL_HEIGHT * RELIEF).normalize().toArray(normals, n * 3)

      const wobble = Math.sin(x * 1.7 + z * 0.9) * 0.2 + Math.sin(z * 2.3 - x * 1.1) * 0.12
      const field = spec.field?.(x, z) ?? 0
      color.copy(base).lerp(alt, 0.5 + 0.5 * Math.sin(x * 0.37 + 2) * Math.sin(z * 0.41))
      color.lerp(high, smoothstep(...spec.paleBetween, h) * 0.8)
      if (field > 0) color.lerp(RICE, field * 0.85)
      if (spec.sand) color.lerp(SAND, spec.sand(x, z))
      const road = spec.path ? 1 - smoothstep(-0.1, 0.45, spec.path(x, z) + wobble) : 0
      color.lerp(dirt, road)
      // ground too steep to climb turns to rock, so the player can see where Bagus can't go
      color.lerp(rock, smoothstep(0.95, 1.35, Math.hypot(dx, dz)) * (1 - field) * (1 - road))
      if (spec.water) {
        const inside = spec.water(x, z)
        if (!spec.light.lantern) color.lerp(SAND, smoothstep(-0.9, -0.1, inside + wobble * 0.5) * (1 - smoothstep(0.9, 1.7, h - region.waterLevelAt(x, z))))
        color.lerp(RIVERBED, smoothstep(0.3, 1.2, inside))
      }
      // slopes facing the afternoon sun are warmer, the others cooler and darker
      const sunny = Math.max(-1, Math.min(1, (dx * 0.83 - dz * 0.55) * 0.9))
      color.multiplyScalar(1 + sunny * 0.2)
      color.toArray(colors, n * 3)
      if (i < nx - 1 && j < nz - 1) index.push(n, n + nx, n + 1, n + 1, n + nx, n + nx + 1)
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
