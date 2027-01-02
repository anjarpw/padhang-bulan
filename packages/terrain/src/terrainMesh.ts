import * as THREE from 'three'
import { flowOf } from './flow'
import { CHUNK, contains, type Rect, type Tile } from './grid'
import { PIXELS } from './groundMap'
import type { Ground } from './ground'
import type { Face } from './polygonGround'
import { BAND, layerOf, outcrop } from './strata'
import { LEVEL_HEIGHT, smoothstep } from './terrain'
import { faceColor, KINDS, onSlope, SLOPE_SHADES, STEEPNESS } from './zones'

export { SLOPE_SHADES }

export const DETAIL = PIXELS // cells per tile side, one for each step of the elevation image
const SPAN = 1 // slopes are measured this many corners to each side
const RELIEF = 2.2 // slopes are lit as if they were steeper, because the camera looks down on them
const SAND = new THREE.Color(0xe0cd98)
const RIVERBED = new THREE.Color(0x6f7f66)

const NEIGHBOURS = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => ({ dx: i / DETAIL, dz: j / DETAIL, weight: ((2 - Math.abs(i)) * (2 - Math.abs(j))) / 16 })))

/**
 * One smooth piece of ground: a vertex on every cell corner and one in every cell's middle, joined as
 * four triangles. Neighbouring pieces share edge points, normals and colours, so no seams show.
 *
 * The zoning only says which kind of ground is where. A corner is drawn in the average of the colours
 * around it, and a middle in the average of its corners, so that painted edges are not jagged.
 */
export function buildGround(ground: Ground, area: Rect): THREE.BufferGeometry {
  const { spec } = ground
  if (spec.faces) return buildFaces(ground, spec.faces, area)
  const [across, down] = [area.w * DETAIL, area.d * DETAIL] // cells
  const nx = across + 1
  const corners = nx * (down + 1)
  const count = corners + across * down
  const margin = SPAN + 1 // extra corners on every side: one to average colours with, and the rest for its slope
  const wide = nx + 2 * margin
  const heights = new Float32Array(wide * (down + 1 + 2 * margin))
  for (let j = 0; j < down + 1 + 2 * margin; j++) {
    for (let i = 0; i < wide; i++) heights[j * wide + i] = ground.heightAt(area.x + (i - margin) / DETAIL, area.z + (j - margin) / DETAIL)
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

const CUTS = 3 // each side of a face, unless the ground says otherwise
const UPRIGHT = 4 // levels per tile that an upright face is lit as
const BANK_RELIEF = 0.8 // a bank is lit gently, since its colour already tells how steep it is

/**
 * Splits the triangles into blocks of `CHUNK` x `CHUNK` tiles, by where their middles are, and gives back those
 * of a piece of ground. A block is then built from its own triangles, without a search through the whole map.
 */
export function facesWithin(faces: Face[]): (area: Rect) => Face[] {
  const blocks = new Map<string, { face: Face; middle: Tile }[]>()
  for (const face of faces) {
    const [x, z] = [0, 1].map((k) => (face.points[0][k] + face.points[1][k] + face.points[2][k]) / 3)
    const key = `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`
    let block = blocks.get(key)
    if (!block) blocks.set(key, (block = []))
    block.push({ face, middle: { x, z } })
  }
  return (area) => {
    const found: Face[] = []
    for (let i = Math.floor(area.x / CHUNK); i * CHUNK < area.x + area.w; i++) {
      for (let j = Math.floor(area.z / CHUNK); j * CHUNK < area.z + area.d; j++) {
        for (const { face, middle } of blocks.get(`${i},${j}`) ?? []) if (contains(area, middle)) found.push(face)
      }
    }
    return found
  }
}

const split = new WeakMap<Face[], ReturnType<typeof facesWithin>>() // each map's triangles are split once

function withinOf(faces: Face[]) {
  let within = split.get(faces)
  if (!within) split.set(faces, (within = facesWithin(faces)))
  return within
}

/** A corner of a triangle being drawn: x, level, z, then its normal, then its colour. */
type Vertex = number[]

/** The part of a flat shape where `keep` is not below 0. */
function clip(shape: Vertex[], keep: (v: Vertex) => number): Vertex[] {
  return shape.flatMap((a, i) => {
    const b = shape[(i + 1) % shape.length]
    const [from, to] = [keep(a), keep(b)]
    const inside = from >= 0 ? [a] : []
    return from >= 0 === to >= 0 ? inside : [...inside, a.map((value, k) => value + (b[k] - value) * (from / (from - to)))]
  })
}

/** Whether three corners span nothing, as a cut through a corner leaves them. */
function flat([a, b, c]: Vertex[]) {
  const [u, v] = [b, c].map((p) => [p[0] - a[0], (p[1] - a[1]) * LEVEL_HEIGHT, p[2] - a[2]])
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) < 1e-9
}

/** A triangle cut where it passes from one layer of the ground to the next, each piece as much in its layer's colour as `strength` says. */
function layered(triangle: Vertex[], strength: number): Vertex[] {
  const levels = triangle.map((v) => v[1])
  const first = Math.floor(Math.min(...levels) / BAND + 1e-6)
  const last = Math.max(first, Math.ceil(Math.max(...levels) / BAND - 1e-6) - 1)
  const found: Vertex[] = []
  const color = new THREE.Color()
  const layer = new THREE.Color()
  for (let n = first; n <= last; n++) {
    const piece = clip(clip(triangle, (v) => v[1] - n * BAND), (v) => (n + 1) * BAND - v[1])
    layer.set(layerOf((n + 0.5) * BAND))
    for (let i = 1; i + 1 < piece.length; i++) {
      const corners = [piece[0], piece[i], piece[i + 1]]
      if (flat(corners)) continue
      for (const v of corners) {
        color.setRGB(v[6], v[7], v[8]).lerp(layer, strength)
        found.push([...v.slice(0, 6), color.r, color.g, color.b])
      }
    }
  }
  return found
}

/** The triangles of one piece of ground, those whose middle is in it: one kind each, shaded smoothly by slope. */
function buildFaces(ground: Ground, faces: Face[], area: Rect): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const colors: number[] = []
  const rocks: number[] = [] // how much of the painted stones each corner shows
  const color = new THREE.Color()
  const normal = new THREE.Vector3()
  const cuts = ground.spec.faceCuts ?? CUTS
  const within = withinOf(faces)
  /** The slope at a corner, in levels per tile. Faces that meet there share it, so the light and shade don't facet. */
  const slopes = new Map<string, [number, number]>()
  // without the raised edges: a bank is lit by its own slope, and must not shade the flat ground above and below it
  const bareAt = (x: number, z: number) => ground.heightAt(x, z) - (ground.spec.kerb?.(x, z) ?? 0)
  const slopeAt = (x: number, z: number) => {
    const key = `${x},${z}`
    let found = slopes.get(key)
    if (!found) {
      found = [bareAt(x + 0.5, z) - bareAt(x - 0.5, z), bareAt(x, z + 0.5) - bareAt(x, z - 0.5)]
      slopes.set(key, found)
    }
    return found
  }
  for (const { points, kind, color: own, cliff, bank, wall, levels, steepness: lean } of within(area)) {
    const rock = cliff === 'bare' || KINDS[kind] === 'water' ? 0 : outcrop(wall ? Infinity : lean)
    const [a, b, c] = points
    /** The corner i steps towards b and j towards c, as x, level, z. */
    const at = (i: number, j: number): [number, number, number] => {
      const [px, pz] = [0, 1].map((k) => a[k] + ((b[k] - a[k]) * i + (c[k] - a[k]) * j) / cuts)
      return [px, levels ? levels[0] + ((levels[1] - levels[0]) * i + (levels[2] - levels[0]) * j) / cuts : ground.heightAt(px, pz), pz]
    }
    const add = (...corners: [number, number, number][]) => {
      // a bank is flat from its foot to its top, and lit as such
      let tilt: [number, number] | undefined
      if (wall) {
        const [[ax, , az], [bx, , bz]] = [a, b, c].map(([x, z]) => [x, 0, z]).filter(([x, , z], n, all) => n === all.findIndex((o) => o[0] === x && o[2] === z))
        const long = Math.hypot(bx - ax, bz - az)
        // lit as if it leaned back a little, or it would be black from above
        tilt = [((az - bz) / long) * UPRIGHT, ((bx - ax) / long) * UPRIGHT]
      } else if (bank) {
        const [[ax, ah, az], [bx, bh, bz], [cx, ch, cz]] = corners
        const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az)
        tilt = [((bh - ah) * (cz - az) - (ch - ah) * (bz - az)) / det, ((bx - ax) * (ch - ah) - (cx - ax) * (bh - ah)) / det]
      }
      const triangle = corners.map(([x, level, z]): Vertex => {
        const [dx, dz] = tilt ?? slopeAt(x, z)
        if (KINDS[kind] === 'water') color.copy(RIVERBED)
        else {
          const steepness = wall ? Infinity : Math.hypot(dx, dz) * LEVEL_HEIGHT
          color.set(own ? onSlope(own, kind, steepness) : faceColor(kind, steepness))
        }
        const relief = LEVEL_HEIGHT * (bank && !wall ? BANK_RELIEF : RELIEF)
        normal.set(-dx * relief, 1, -dz * relief).normalize()
        return [x, level, z, normal.x, normal.y, normal.z, color.r, color.g, color.b]
      })
      for (const [x, level, z, nx, ny, nz, r, g, b] of rock ? layered(triangle, rock) : triangle) {
        positions.push(x, level * LEVEL_HEIGHT, z)
        normals.push(nx, ny, nz)
        colors.push(r, g, b)
        rocks.push(rock)
      }
    }
    for (let i = 0; i < cuts; i++) {
      for (let j = 0; i + j < cuts; j++) {
        add(at(i, j), at(i + 1, j), at(i, j + 1))
        if (i + j + 1 < cuts) add(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1))
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.setAttribute('rock', new THREE.Float32BufferAttribute(rocks, 1))
  return g
}

/** What white water is, as a share of the colour of the water's own material, which it is multiplied by. */
const FOAM = [9, 2.4, 1.7]
const REACH = 2 // tiles

/**
 * The colour of each corner of the water: its own where it lies level, broken white where it runs down. The fall is
 * taken over a few tiles, so that the little the surface stands up against a shore does not count.
 */
function foam(ground: Ground, positions: number[]): number[] {
  const colors: number[] = []
  for (let n = 0; n < positions.length; n += 3) {
    const [x, z] = [positions[n], positions[n + 2]]
    const here = positions[n + 1] / LEVEL_HEIGHT
    const falls = [[REACH, 0], [-REACH, 0], [0, REACH], [0, -REACH]].map(([dx, dz]) => Math.abs(here - ground.waterLevelAt(x + dx, z + dz)))
    const white = smoothstep(0.25, 0.8, (Math.max(...falls) * LEVEL_HEIGHT) / REACH) // rise over run
    const broken = 0.55 + 0.45 * Math.sin(x * 7.3 + z * 3.1) * Math.sin(x * 2.9 - z * 8.7) // streaks and gaps
    colors.push(...FOAM.map((most) => 1 + (most - 1) * white * broken))
  }
  return colors
}

/** The water surface over one piece of ground, or null when it has none. Rivers can slope. */
export function buildWater(ground: Ground, area: Rect): THREE.BufferGeometry | null {
  const { water } = ground.spec
  if (!water) return null
  const positions: number[] = []
  const { faces } = ground.spec
  if (faces) {
    // the water painted in the map, so that its shore is as smooth as it was drawn
    for (const { points, kind } of withinOf(faces)(area)) {
      if (KINDS[kind] !== 'water') continue
      for (const [x, z] of points) positions.push(x, ground.waterLevelAt(x, z) * LEVEL_HEIGHT, z)
    }
  } else for (let x = area.x; x < area.x + area.w; x++) {
    for (let z = area.z; z < area.z + area.d; z++) {
      const corners = [[x, z], [x, z + 1], [x + 1, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]]
      if (!corners.some(([cx, cz]) => water(cx, cz) > -0.5)) continue
      for (const [cx, cz] of corners) positions.push(cx, ground.waterLevelAt(cx, cz) * LEVEL_HEIGHT, cz)
    }
  }
  if (positions.length === 0) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(foam(ground, positions), 3))
  const flow = flowOf(ground)
  g.setAttribute('flow', new THREE.Float32BufferAttribute(positions.flatMap((_, i) => (i % 3 ? [] : flow(positions[i], positions[i + 2]))), 2))
  // lit as level water, so that the triangles of a painted pond don't show
  if (faces) g.setAttribute('normal', new THREE.Float32BufferAttribute(positions.map((_, i) => Number(i % 3 === 1)), 3))
  else g.computeVertexNormals()
  return g
}

/** Lines of equal height, one for each whole level, as pairs of points. */
export function contourPoints(ground: Ground): number[] {
  const { bounds: b } = ground.spec
  const points: number[] = []
  for (let x = b.x; x < b.x + b.w; x++) {
    for (let z = b.z; z < b.z + b.d; z++) {
      const corners = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]].map(([cx, cz]) => ({ x: cx, z: cz, h: ground.heightAt(cx, cz) }))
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
