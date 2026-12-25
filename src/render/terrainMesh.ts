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
/** The colours of ground that is not flat: dark green, sandy brown, earthy dark brown and rocky gray. */
export const SLOPE_SHADES = [0x3f6b2a, 0xc49a5a, 0x5c3d24, 0x8d8d92] as const
/** Where each of them begins, as rise over run: 10%, 40%, 80% and 200%. */
const STEEPNESS = [0.1, 0.4, 0.8, 2]

const NEIGHBOURS = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => ({ dx: i / DETAIL, dz: j / DETAIL, weight: ((2 - Math.abs(i)) * (2 - Math.abs(j))) / 16 })))

/**
 * A corner blended with the ones around it, so that whole steps draw as slopes. Flat ground and even slopes stay
 * as they are. Only the drawing uses this: walking goes by the heights in the image.
 */
const softened = (region: Region, x: number, z: number) =>
  NEIGHBOURS.reduce((sum, n) => sum + n.weight * region.heightAt(x + n.dx, z + n.dz), 0)

/**
 * One smooth piece of ground: a vertex on every cell corner and one in every cell's middle, joined as
 * four triangles. Neighbouring pieces share edge points, normals and colours, so no seams show.
 *
 * The zoning only says which kind of ground is where. A corner is drawn in the average of the colours
 * around it, and a middle in the average of its corners, so that painted edges are not jagged.
 */
export function buildGround(region: Region, area: Rect): THREE.BufferGeometry {
  const { spec } = region
  const [across, down] = [area.w * DETAIL, area.d * DETAIL] // cells
  const nx = across + 1
  const corners = nx * (down + 1)
  const count = corners + across * down
  const margin = SPAN + 1 // extra corners on every side: one to average colours with, and the rest for its slope
  const wide = nx + 2 * margin
  const heights = new Float32Array(wide * (down + 1 + 2 * margin))
  for (let j = 0; j < down + 1 + 2 * margin; j++) {
    for (let i = 0; i < wide; i++) heights[j * wide + i] = softened(region, area.x + (i - margin) / DETAIL, area.z + (j - margin) / DETAIL)
  }
  const heightOf = (i: number, j: number) => heights[(j + margin) * wide + i + margin]
  /** In levels per tile. */
  const slopeOf = (i: number, j: number) => [
    ((heightOf(i + SPAN, j) - heightOf(i - SPAN, j)) * DETAIL) / (2 * SPAN),
    ((heightOf(i, j + SPAN) - heightOf(i, j - SPAN)) * DETAIL) / (2 * SPAN),
  ]

  const [base, alt, high] = [spec.colors.base, spec.colors.alt, spec.colors.high].map((c) => new THREE.Color(c))
  const shades = (spec.colors.slopes ?? SLOPE_SHADES).map((c) => new THREE.Color(c))
  const color = new THREE.Color()
  /** The colour of the ground at one point by itself. */
  const paint = (x: number, z: number, h: number, dx: number, dz: number) => {
    const wobble = Math.sin(x * 1.7 + z * 0.9) * 0.2 + Math.sin(z * 2.3 - x * 1.1) * 0.12 // ragged shores
    color.copy(base).lerp(alt, 0.5 + 0.5 * Math.sin(x * 0.37 + 2) * Math.sin(z * 0.41))
    color.lerp(high, smoothstep(...spec.paleBetween, h) * 0.35) // only a little, so that flat ground stays green
    // the steepness chart, with a short fade at each limit so that the edges are not jagged
    const steepness = Math.hypot(dx, dz) * LEVEL_HEIGHT // levels per tile to rise over run
    const reached = STEEPNESS.map((from) => smoothstep(from * 0.9, from * 1.1, steepness))
    color.lerp(shades[0], reached[0])
    if (spec.sand) color.lerp(SAND, spec.sand(x, z)) // painted sand stays sand until it gets steeper still
    for (let n = 1; n < shades.length; n++) color.lerp(shades[n], reached[n])
    if (spec.water) {
      const inside = spec.water(x, z)
      color.lerp(RIVERBED, smoothstep(0.3, 1.2, inside + wobble * 0.5))
    }
    // slopes facing the afternoon sun are warmer, the others cooler and darker
    const sunny = Math.max(-1, Math.min(1, (dx * 0.83 - dz * 0.55) * 0.9))
    return color.multiplyScalar(1 + sunny * 0.1) // gently, so that it doesn't hide the shades of the slope
  }
  const painted = new Float32Array((nx + 2) * (down + 3) * 3) // every corner and one ring around them
  const paintedAt = (i: number, j: number) => ((j + 1) * (nx + 2) + i + 1) * 3
  for (let j = -1; j <= down + 1; j++) {
    for (let i = -1; i <= across + 1; i++) paint(area.x + i / DETAIL, area.z + j / DETAIL, heightOf(i, j), ...(slopeOf(i, j) as [number, number])).toArray(painted, paintedAt(i, j))
  }

  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const index: number[] = []
  const normal = new THREE.Vector3()
  /** Puts vertex `n` at x, z, with slopes in levels per tile. */
  const place = (n: number, x: number, z: number, h: number, dx: number, dz: number) => {
    positions.set([x, h * LEVEL_HEIGHT, z], n * 3)
    normal.set(-dx * LEVEL_HEIGHT * RELIEF, 1, -dz * LEVEL_HEIGHT * RELIEF).normalize().toArray(normals, n * 3)
  }

  const slopes = new Float32Array(corners * 2) // of every corner, across and down
  for (let j = 0; j <= down; j++) {
    for (let i = 0; i <= across; i++) {
      const n = j * nx + i
      const [dx, dz] = slopeOf(i, j)
      slopes.set([dx, dz], n * 2)
      place(n, area.x + i / DETAIL, area.z + j / DETAIL, heightOf(i, j), dx, dz)
      for (const near of NEIGHBOURS) {
        const from = paintedAt(i + near.dx * DETAIL, j + near.dz * DETAIL)
        for (let c = 0; c < 3; c++) colors[n * 3 + c] += near.weight * painted[from + c]
      }
    }
  }
  for (let j = 0; j < down; j++) {
    for (let i = 0; i < across; i++) {
      const nw = j * nx + i
      const [ne, se, sw] = [nw + 1, nw + nx + 1, nw + nx]
      const x = corners + j * across + i
      const around = [nw, ne, se, sw]
      const middle = (heightOf(i, j) + heightOf(i + 1, j) + heightOf(i, j + 1) + heightOf(i + 1, j + 1)) / 4
      // the middle takes the slope and the colour of its corners, so that it looks like them
      const [dx, dz] = [0, 1].map((axis) => around.reduce((sum, n) => sum + slopes[n * 2 + axis], 0) / 4)
      place(x, area.x + (i + 0.5) / DETAIL, area.z + (j + 0.5) / DETAIL, middle, dx, dz)
      for (let c = 0; c < 3; c++) colors[x * 3 + c] = around.reduce((sum, n) => sum + colors[n * 3 + c], 0) / 4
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
