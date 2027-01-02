/**
 * An area's ground read from the triangles the editor saves, instead of from images: heights, walkability and
 * kinds of ground. Places are in the game's tiles and heights in levels.
 */
import type { Color } from './gif'
import { GROUND_COLORS, PIXELS, shoresOf } from './groundMap'
import type { Rect } from './grid'
import { edgeOf, LEVEL_HEIGHT, mix, smoothstep } from './terrain'
import type { Mesh } from './vectorize'
import { faceColor, KINDS } from './zones'
import { lookOf } from './zoning'

/** What the game needs of a saved polygon. Vertices are in tiles from the land's north-west corner, and heights in units. */
export type Polygon = Mesh & {
  heights: number[]
  /** How much of each height is a bevel's, standing over the bare ground. */
  raised?: number[]
  /** For each triangle, whether it is the side of a bevel. */
  banks?: boolean[]
  palette?: Color[]
  /** The name of each kind of ground, as its look is found by (see zoning.ts). */
  names?: string[]
  /** For each triangle, every kind of ground over it, the one that is seen last. */
  covers?: number[][]
  /** By id, the strokes of each of the map's guide lines, in tiles as the vertices are. */
  guides?: Record<string, Corner[][]>
}
type Corner = [number, number]
/**
 * One triangle, for drawing. `steepness` is rise over run, and `color` is given for a kind of the map's own. A
 * `bank` is the side of raised ground, and a `wall` an upright one, seen as a line from above. `levels` are the
 * heights of the points, which the place alone does not tell where ground steps up.
 */
export type Face = { points: Corner[]; kind: number; steepness: number; color?: string; /** the names of the zones over it */ zones?: string[]; cliff?: 'bare'; bank?: boolean; wall?: boolean; levels?: number[] }

// Around a flat place the ground comes back to its own height over at least EASE tiles, and over RAMP tiles
// for every level between the two, so that a steep slope can still be walked up
const EASE = 3
const RAMP = 3
const LONGEST = 16
const BELOW = 0.3 // levels the water surface stays under its banks
const DEPTH = 0.4 // levels of water over the bed, where that is higher than the banks allow

export function polygonFrom(
  land: Rect,
  { vertices, triangles, walkable, zones, heights, raised, banks: sloped, palette, names, covers }: Polygon,
  flat: Rect[] = [],
) {
  const [wide, deep] = [0, 1].map((k) => vertices.reduce((most, v) => Math.max(most, v[k]), 0))
  if (wide !== land.w || deep !== land.d) throw new Error(`The polygon is ${wide} x ${deep}, expected ${land.w} x ${land.d}`)

  const clamp = (v: number, most: number) => Math.min(most, Math.max(0, v))
  // the triangles that reach into each tile, so that a place is found quickly
  const tiles: number[][] = Array.from({ length: land.w * land.d }, () => [])
  const tileOf = (v: number, most: number) => clamp(Math.floor(v), most - 1)
  triangles.forEach((t, n) => {
    const [xs, zs] = [0, 1].map((k) => t.map((v) => vertices[v][k]))
    for (let j = tileOf(Math.min(...zs), land.d); j <= tileOf(Math.max(...zs), land.d); j++) {
      for (let i = tileOf(Math.min(...xs), land.w); i <= tileOf(Math.max(...xs), land.w); i++) tiles[j * land.w + i].push(n)
    }
  })

  /** The triangle a place is in, and how much each of its corners counts there. Outside the land, the nearest edge. */
  const find = (x: number, z: number) => {
    const [px, pz] = [clamp(x - land.x, land.w), clamp(z - land.z, land.d)]
    let best = { n: 0, weights: [1, 0, 0], inside: -Infinity }
    for (const n of tiles[tileOf(pz, land.d) * land.w + tileOf(px, land.w)]) {
      const [[ax, az], [bx, bz], [cx, cz]] = triangles[n].map((v) => vertices[v])
      const area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
      const a = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / area
      const b = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / area
      const inside = Math.min(a, b, 1 - a - b)
      if (inside > best.inside) best = { n, weights: [a, b, 1 - a - b], inside }
      if (inside >= -1e-9) break
    }
    return best
  }

  const meshLevel = (x: number, z: number) => {
    const { n, weights } = find(x, z)
    return triangles[n].reduce((sum, v, k) => sum + heights[v] * weights[k], 0) / LEVEL_HEIGHT
  }
  const found = flat.map((r) => ({ ...r, level: meshLevel(r.x + r.w / 2, r.z + r.d / 2) }))
  const pads = found.map((pad) => {
    // how far its level is from the ground around it, and from the flat places near it
    const near = found.filter((o) => Math.hypot(Math.max(0, o.x - pad.x - pad.w, pad.x - o.x - o.w), Math.max(0, o.z - pad.z - pad.d, pad.z - o.z - o.d)) < LONGEST)
    const levels = [0, 0.5, 1].flatMap((i) => [0, 0.5, 1].map((j) => meshLevel(pad.x + pad.w * i, pad.z + pad.d * j))).concat(near.map((o) => o.level))
    const most = Math.max(...levels.map((level) => Math.abs(level - pad.level)))
    return { ...pad, ease: Math.min(LONGEST, Math.max(EASE, RAMP * most)) }
  })
  const bareAt = (x: number, z: number) => {
    let [most, sum, total] = [0, 0, 0]
    for (const pad of pads) {
      const far = edgeOf(pad, x, z)
      if (far <= 0) return pad.level
      const pull = 1 - smoothstep(0, pad.ease, far)
      if (pull === 0) continue
      const share = pull / far // the nearer a flat place, the more it counts; between two, the ground falls evenly
      sum += share * pad.level
      total += share
      most = Math.max(most, pull)
    }
    return most ? mix(meshLevel(x, z), sum / total, most) : meshLevel(x, z)
  }

  const corners = triangles.map((t) => t.map((v): Corner => [land.x + vertices[v][0], land.z + vertices[v][1]]))
  /** How much of the height at a place is a bevel's, in levels. */
  const kerbAt = (x: number, z: number) => {
    if (!raised) return 0
    const { n, weights } = find(x, z)
    return triangles[n].reduce((sum, v, k) => sum + raised[v] * weights[k], 0) / LEVEL_HEIGHT
  }
  const levelAt = bareAt

  // the shores are worked out from a zoning image, made here from the triangles
  const [width, height] = [land.w * PIXELS, land.d * PIXELS]
  const rgb = new Uint8Array(width * height * 3)
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const kind = KINDS[zones[find(land.x + (i + 0.5) / PIXELS, land.z + (j + 0.5) / PIXELS).n]]
      rgb.set(GROUND_COLORS[kind === 'water' || kind === 'sand' ? kind : 'grass'], (j * width + i) * 3)
    }
  }
  const shores = shoresOf(land, { width, height, rgb })

  // the corners where water meets land: the surface is level with them
  const wet = KINDS.indexOf('water')
  const touched = [new Set<number>(), new Set<number>()]
  triangles.forEach((t, n) => t.forEach((v) => touched[Number(zones[n] === wet)].add(v)))
  const banks = [...touched[1]].filter((v) => touched[0].has(v)).map((v) => ({
    x: land.x + vertices[v][0], z: land.z + vertices[v][1], level: heights[v] / LEVEL_HEIGHT,
  }))
  const waterLevelAt = (x: number, z: number): number | null => {
    let [sum, total] = [0, 0]
    for (const bank of banks) {
      const share = 1 / ((bank.x - x) ** 2 + (bank.z - z) ** 2 + 0.1) ** 2
      sum += share * bank.level
      total += share
    }
    if (!total) return null
    const surface = sum / total - BELOW
    return shores.waterDistanceAt(x, z) > 0 ? Math.max(levelAt(x, z) + DEPTH, surface) : surface
  }

  /** What a face takes from the look of the zone that is seen on it. */
  const looks = (kind: number) => (names && lookOf(names[kind]).cliff === 'bare' ? { cliff: 'bare' as const } : {})

  /** Upright faces where two triangles meet at different heights, in the kind of the higher ground. */
  function walls(): Face[] {
    const found: Face[] = []
    const sides = new Map<string, { n: number; a: number; b: number }>()
    triangles.forEach((t, n) => t.forEach((a, i) => {
      const b = t[(i + 1) % 3]
      const other = sides.get(`${vertices[b]} ${vertices[a]}`) // it runs the other way round there
      if (!other) return void sides.set(`${vertices[a]} ${vertices[b]}`, { n, a, b })
      const [here, there] = [[a, b], [other.b, other.a]].map((side) => side.map((v) => heights[v] / LEVEL_HEIGHT))
      if (Math.max(Math.abs(here[0] - there[0]), Math.abs(here[1] - there[1])) < 0.03) return
      const above = here[0] + here[1] > there[0] + there[1]
      // seen from the lower ground, along the higher triangle's side
      const [p, q] = (above ? [a, b] : [other.a, other.b]).map((v): Corner => [land.x + vertices[v][0], land.z + vertices[v][1]])
      const [top, foot] = above ? [here, there] : [[there[1], there[0]], [here[1], here[0]]]
      const kind = zones[above ? n : other.n]
      const own = kind >= KINDS.length && palette ? { color: faceColor(kind, 0, palette) } : {}
      const face = { kind, steepness: Infinity, bank: true, wall: true, ...own, ...looks(kind) }
      found.push({ ...face, points: [p, p, q], levels: [top[0], foot[0], foot[1]] }, { ...face, points: [p, q, q], levels: [top[0], foot[1], top[1]] })
    }))
    return found
  }

  const faces: Face[] = triangles.flatMap((t, n) => {
    const points = corners[n]
    const [[ax, az], [bx, bz], [cx, cz]] = points
    const [ah, bh, ch] = t.map((v) => heights[v])
    const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az)
    const across = ((bh - ah) * (cz - az) - (ch - ah) * (bz - az)) / det
    const down = ((bx - ax) * (ch - ah) - (cx - ax) * (bh - ah)) / det
    const own = zones[n] >= KINDS.length && palette ? { color: faceColor(zones[n], 0, palette) } : {}
    const over = names && covers?.[n].length ? { zones: [...new Set(covers[n].map((kind) => names[kind]))] } : {}
    const face = { kind: zones[n], steepness: Math.hypot(across, down), ...own, ...looks(zones[n]), ...over }
    if (!raised) return [{ points, ...face }]
    const bank = sloped?.[n]
    return [{ points, ...face, levels: [ah, bh, ch].map((h) => h / LEVEL_HEIGHT), ...(bank && { bank }) }]
  })
  if (raised) faces.push(...walls())

  const walkableAt = (x: number, z: number) => walkable[find(x, z).n]
  const onRoad = (x: number, z: number) => KINDS[zones[find(x, z).n]] === 'gravel'
  const roadAt = (x: number, z: number) => walkableAt(x, z) && onRoad(x, z)

  return { ...shores, levelAt, kerbAt, waterLevelAt, walkableAt, roadAt, onRoad, faces }
}
