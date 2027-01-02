/** Turns a MapConfig and its images into the ground and the objects of an area. */
import type { Deck, MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import { crossings } from './drawn'
import { SPECIES, TREES, type Footprint } from './areas'
import { distanceTo } from '@padhang/terrain/bevel'
import { fenceObjects } from './fence'
import type { Image } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { excludables, type Exclusion } from '@padhang/terrain/ground'
import { on } from '@padhang/terrain/scatter'
import { dots, groundFrom, scattered } from '@padhang/terrain/groundMap'
import { polygonFrom, type Polygon } from '@padhang/terrain/polygonGround'
import { middlesOf } from './pasture'
import { archAt, type MapObject } from './layout'
import { covers, type RegionSpec } from './map'
import { LEVEL_HEIGHT, SEA_LEVEL } from '@padhang/terrain/terrain'

/** Everything about an area that doesn't come from its images. */
export type AreaInfo = Omit<RegionSpec, 'height' | 'walkable' | 'water' | 'waterLevel' | 'sand' | 'faces' | 'faceCuts' | 'objects' | 'kerb' | 'built' | 'trees' | 'pastures'>

/** The images a config needs. */
export function imagesOf({ zoning, elevation, waterLevel, Objects }: MapConfig): SourceFile[] {
  const areas = Objects.flatMap((o) => (o.types === 'determined-many' || o.types === 'random-many' ? [o.area] : []))
  return [...[zoning, elevation, waterLevel].filter((f) => f !== undefined), ...areas]
}

type Door = { to: string; area: Rect; outside: { x: number; z: number } }

/** The ways into the houses that lead somewhere: just behind the double door, which faces south. */
export function doorsOf({ Objects }: MapConfig, plans: Record<string, { foundation: number[]; items: { item: string; at: number[] }[] }>): Door[] {
  return Objects.flatMap((o) => {
    if (o.types !== 'determined-single' || !o.to) return []
    const { foundation: [w, d], items } = plans[fileOf(o.source).path.replace(/^.*\/|\.glb$/g, '')]
    const door = items.find((i) => i.item === 'double-door')
    if (!door) return []
    const [x, z] = [o.transform[0][3] - w / 2 + Math.floor(door.at[0]) - 1, o.transform[2][3] - d / 2 + door.at[1] - 1]
    return [{ to: o.to, area: { x, z, w: 2, d: 1 }, outside: { x, z: z + 1 } }]
  })
}

/** The land, as far as the walking rules and the renderer are concerned. */
export function landOf({ bounds: b, margin: m }: Pick<RegionSpec, 'bounds' | 'margin'>): Rect {
  return { x: b.x - m, z: b.z - m, w: b.w + 2 * m, d: b.d + 2 * m }
}

/** A number from 0 to 1 that belongs to a place. */
const vary = (x: number, z: number) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1

function fileOf(source: SourceFile | (() => object)): SourceFile {
  if (typeof source === 'function') throw new Error('Models made by a function are not supported yet')
  return source
}

/** Trees may share this much of their combined width before one of them is too close. */
const APART = 0.35

/** A tree seeded at a point. Only its trunk blocks, half a tile across, so Bagus can walk under its branches. */
function treeAt(x: number, z: number, kind: string, size: number): MapObject {
  const edge = (v: number) => Math.round((v - 0.25) * 4) / 4
  return {
    solid: [{ x: edge(x), z: edge(z), w: 0.5, d: 0.5 }],
    id: `Pohon ${x},${z}`, kind: 'tree', model: `${kind}_${size}x${size}`, x: Math.floor(x), z: Math.floor(z), w: 1, d: 1,
    height: size * 1.15, walkable: false, at: { x, z },
  }
}

/** The trees a source names, by kind. A kind named alone, such as palm, stands for all its sizes. */
function kindsOf(source: SourceFile): [string, number[]][] {
  const found = new Map<string, number[]>()
  for (const name of source.nodes ?? []) {
    const [kind, tiles] = name.split('_')
    const made = SPECIES[kind]
    const sizes = tiles ? [Number(tiles.split('x')[0])] : made
    if (!made || !sizes.every((n) => made.includes(n))) {
      throw new Error(`"${name}" is not a kind of tree: use ${Object.keys(SPECIES).join(', ')}, alone or with a size as in palm_3x3`)
    }
    found.set(kind, [...(found.get(kind) ?? []), ...sizes])
  }
  return [...found]
}

/**
 * Seeds trees one by one. Each takes a size from its source, or a smaller one where there is less room.
 * A painted tree (`always`) grows however crowded it is; a random one with no room is left out.
 */
export function planter(houses: MapObject[]) {
  const grown: { x: number; z: number; size: number }[] = []
  const fits = (x: number, z: number, size: number) =>
    grown.every((t) => Math.hypot(t.x - x, t.z - z) >= (t.size + size) * APART) &&
    houses.every((h) => x + size / 2 <= h.x || x - size / 2 >= h.x + h.w || z + size / 2 <= h.z || z - size / 2 >= h.z + h.d)
  return (source: SourceFile, x: number, z: number, always: boolean): MapObject[] => {
    const kinds = kindsOf(source)
    if (source.path !== TREES || kinds.length === 0) throw new Error(`Only trees from ${TREES} can be seeded, not ${source.path}`)
    // which kind first, so that a kind made in many sizes is no more common than one made in one
    const [kind, sizes] = kinds[kinds.length > 1 ? Math.floor(vary(z + 1, x + 7) * kinds.length) : 0]
    const least = SPECIES[kind][0]
    const wanted = sizes[Math.floor(vary(x, z) * sizes.length)]
    const smaller = [wanted, ...sizes.filter((n) => n < wanted).sort((a, b) => b - a), least]
    const size = smaller.find((n) => fits(x, z, n)) ?? (always ? least : null)
    if (size === null) return []
    grown.push({ x, z, size })
    return [treeAt(x, z, kind, size)]
  }
}

/** A `determined-single` object. A file is a house model; a function makes a plant. */
export function houseObject(o: ObjectDescription & { types: 'determined-single' }, footprints: Record<string, Footprint>): MapObject {
  const [[a, , b, x], [, , , y], [c, , e, z]] = o.transform
  const level = y / LEVEL_HEIGHT
  const file = fileOf(o.source)
  const model = file.path.replace(/^.*\/|\.glb$/g, '')
  const local = footprints[model]
  if (!local) throw new Error(`No footprint is known for the model ${model}`)

  /** The tiles a rectangle of the footprint covers, after the transform. */
  const tiles = (r: Rect): Rect => {
    const corners = [[r.x, r.z], [r.x + r.w, r.z], [r.x, r.z + r.d], [r.x + r.w, r.z + r.d]].map(([px, pz]) => [px - local.w / 2, pz - local.d / 2])
    const xs = corners.map(([px, pz]) => Math.round(x + a * px + b * pz))
    const zs = corners.map(([px, pz]) => Math.round(z + c * px + e * pz))
    return { x: Math.min(...xs), z: Math.min(...zs), w: Math.max(...xs) - Math.min(...xs), d: Math.max(...zs) - Math.min(...zs) }
  }
  // off the grid, as at 45 degrees, the house doesn't fill the box around it: its tiles are picked one by one
  const slanted = Math.abs(a * c) > 1e-6
  const whole = { x: 0, z: 0, w: local.w, d: local.d }
  let area: Rect
  let solid: Rect[]
  let floored: Rect[] | undefined
  if (slanted) {
    const corners = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => [(u - 0.5) * local.w, (v - 0.5) * local.d])
    const xs = corners.map(([px, pz]) => x + a * px + b * pz)
    const zs = corners.map(([px, pz]) => z + c * px + e * pz)
    const [left, top] = [Math.floor(Math.min(...xs)), Math.floor(Math.min(...zs))]
    area = { x: left, z: top, w: Math.ceil(Math.max(...xs)) - left, d: Math.ceil(Math.max(...zs)) - top }
    /** The tiles whose middle is over one of these rectangles of the footprint. */
    const under = (rects: Rect[]) => {
      const det = a * e - b * c
      const found: Rect[] = []
      for (let i = area.x; i < area.x + area.w; i++) {
        for (let j = area.z; j < area.z + area.d; j++) {
          const [dx, dz] = [i + 0.5 - x, j + 0.5 - z]
          const [px, pz] = [(e * dx - b * dz) / det + local.w / 2, (a * dz - c * dx) / det + local.d / 2]
          if (rects.some((r) => px >= r.x && px < r.x + r.w && pz >= r.z && pz < r.z + r.d)) found.push({ x: i, z: j, w: 1, d: 1 })
        }
      }
      return found
    }
    solid = under(local.solid)
    floored = under([whole])
  } else {
    area = tiles(whole)
    solid = local.solid.map(tiles)
  }
  /** The corners of a rectangle of the footprint, in turn, where the transform puts them. */
  const corners = (r: Rect) => [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]].map(([px, pz]): [number, number] => {
    const [u, v] = [px - local.w / 2, pz - local.d / 2]
    return [x + a * u + b * v, z + c * u + e * v]
  })
  const outline = { base: corners(whole), rooms: local.solid.filter((r) => r.w * r.d > 1).map(corners) } // chairs are left off
  const turned = a !== 1 || b !== 0 || c !== 0 || e !== 1
  const shape = { ...area, level, at: { x, z }, outline, ...(turned && { transform: o.transform }), ...(floored && { floored }) }
  return { ...shape, id: `${model} ${area.x},${area.z}`, kind: 'house', model, height: 5.7, walkable: false, floor: 0.5, solid }
}

/** How far down, in units, a house model's own stone floor reaches. */
const SLAB = 0.3
/** How far a house's floor stands above its level, in levels. */
const FLOOR = 0.5

/**
 * A house on the ground as it lies. Its floor is never below the highest ground under it, so that none comes up
 * through it, and on a slope stone fills in from there down to the lowest.
 */
function stood(house: MapObject, height: (x: number, z: number) => number, { w, d }: Footprint): MapObject {
  /** The lowest and highest ground over some tiles, taken every half tile. */
  const range = (rects: Rect[]) => {
    let [low, high] = [Infinity, -Infinity]
    for (const r of rects) {
      for (let x = r.x; x <= r.x + r.w; x += 0.5) {
        for (let z = r.z; z <= r.z + r.d; z += 0.5) {
          const at = height(x, z)
          low = Math.min(low, at)
          high = Math.max(high, at)
        }
      }
    }
    return [low, high]
  }
  const [low, high] = range(house.floored ?? [house])
  const level = high - Math.min(FLOOR, high - low)
  // to a tile around it too, where its pots and step stand
  const [bottom] = range([{ x: house.x - 1, z: house.z - 1, w: house.w + 2, d: house.d + 2 }])
  const depth = (level - bottom) * LEVEL_HEIGHT
  return { ...house, level, ...(depth > SLAB && { plinth: { w, d, depth: depth + 0.1 } }) }
}

/** The box of each deck's length and width, and what it lists as not to be in it. */
export function exclusionsOf(decks: Deck[]): Exclusion[] {
  return decks.flatMap(({ length, width, transform, excludes }) => {
    const what = excludables(excludes ?? '')
    if (!what.length) return []
    const [[cos, , , x], , [sin, , , z]] = transform
    const floor = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): [number, number] => {
      const [u, v] = [(i * length) / 2, (j * width) / 2]
      return [x + u * cos - v * sin, z + u * sin + v * cos]
    })
    return [{ floor, what }]
  })
}

/** A bridge or pier, where its transform puts it. `height` is the ground's, for ends that rest on it. */
export function deckObject({ length, width, transform, onBanks, rise, ramp, bare }: Deck, height: (x: number, z: number) => number): MapObject {
  const [[cos, , , x], [, , , y], [sin, , , z]] = transform
  const eighths = Math.atan2(sin, cos) / (Math.PI / 4)
  if (Math.abs(eighths - Math.round(eighths)) > 1e-6) throw new Error(`The deck at ${x}, ${z} must be turned in steps of 45°`)
  const ends = [-length / 2, length / 2].map((u) => y / LEVEL_HEIGHT + (onBanks ? height(x + u * cos, z + u * sin) : 0)) as [number, number]
  // an arch over banks of its own shape is raised until the ground doesn't show through it
  let arch = rise
  if (onBanks && arch !== undefined) {
    for (let t = 0.1; t <= 0.9; t += 0.5 / length) {
      // the middle and both sides
      for (const v of [-width / 2, 0, width / 2]) {
        const ground = height(x + (t - 0.5) * length * cos - v * sin, z + (t - 0.5) * length * sin + v * cos)
        arch = Math.max(arch, (ground - ends[0] - (ends[1] - ends[0]) * t) / archAt(t, ramp))
      }
    }
  }
  /** The tiles around it on one axis: from where, and how many. */
  const span = (middle: number, along: number, across: number) => {
    const reach = (Math.abs(along) * length + Math.abs(across) * width) / 2
    const from = Math.floor(middle - reach + 1e-6)
    return [from, Math.ceil(middle + reach - 1e-6) - from]
  }
  const [[left, w], [top, d]] = [span(x, cos, sin), span(z, sin, cos)]
  return {
    id: `deck ${x},${z}`, kind: 'deck', x: left, z: top, w, d, height: 1, walkable: true,
    at: { x, z }, level: (ends[0] + ends[1]) / 2, deck: { length, width, ends, rise: arch, ramp, bare }, transform,
  }
}

/** The parts of putting an area together, each told as it begins. */
export type Part = 'ground' | 'houses' | 'trees' | 'bridges' | 'fences'

export function buildSpec(...given: Parameters<typeof buildSteps>): RegionSpec {
  const steps = buildSteps(...given)
  for (;;) {
    const step = steps.next()
    if (step.done) return step.value
  }
}

/** As `buildSpec`, stopping before each part, so that a screen can say what is being done. */
export function* buildSteps(info: AreaInfo, config: MapConfig, images: Map<string, Image>, footprints: Record<string, Footprint>, polygon?: Polygon): Generator<Part, RegionSpec> {
  const land = landOf(info)
  const image = (file: SourceFile) => {
    const found = images.get(file.path)
    if (!found) throw new Error(`${file.path} is not loaded`)
    return found
  }
  // houses first, so that no tree grows into one, then the single trees, the painted ones and the random ones
  let houses = config.Objects.flatMap((o) => (o.types === 'determined-single' && fileOf(o.source).path !== TREES ? [houseObject(o, footprints)] : []))
  const painted = () => {
    if (!config.zoning || !config.elevation) throw new Error(`${config.name} has neither a polygon nor images of its ground`)
    return groundFrom(land, {
      elevation: image(config.elevation),
      zoning: image(config.zoning),
      waterLevel: config.waterLevel && image(config.waterLevel),
      base: config.base,
    })
  }
  yield 'ground'
  const made = polygon && polygonFrom(land, polygon)
  const ground = made ?? painted()
  yield 'houses'
  // a polygon's ground is left as it was drawn, roads and all: a house fits itself to it
  if (made) houses = houses.map((h) => stood(h, made.levelAt, footprints[h.model!]))
  yield 'trees'
  const plant = planter(houses)
  const trees = [
    ...config.Objects.flatMap((o) => {
      if (o.types !== 'determined-single' || fileOf(o.source).path !== TREES) return []
      const [[, , , x], [, y], [, , , z]] = [o.transform[0], [0, o.transform[1][3]], o.transform[2]]
      // it stands on the ground, unless its transform lifts it to a height
      return plant(fileOf(o.source), x, z, true).map((t) => (y ? { ...t, level: y / LEVEL_HEIGHT } : t))
    }),
    ...config.Objects.flatMap((o) => (o.types === 'determined-many' ? dots(land, image(o.area)).flatMap((p) => plant(fileOf(o.source), p.x, p.z, true)) : [])),
    ...config.Objects.flatMap((o, n) => (o.types === 'random-many'
      ? scattered(land, image(o.area), o.probabilityOfSeeding, o.sources.length, n + 11).flatMap((p) => plant(fileOf(o.sources[p.source]), p.x, p.z, false))
      : [])),
  ]
  yield 'bridges'
  // the village's bridges go where its drawing needs them
  const cut = made && config.bridge ? crossings(info.bounds, made.roadAt, (x, z) => made.waterDistanceAt(x, z) > 0).map(config.bridge) : []
  const decks = [...(config.decks ?? []), ...cut].map((d) => deckObject(d, ground.levelAt))
  const excluded = exclusionsOf(config.decks ?? [])
  // the trees were painted for flat ground: none stays where the polygon now has a river
  const dry = made ? trees.filter((t) => made.waterDistanceAt(t.at!.x, t.at!.z) < 0) : trees
  /** The strokes of the path an object follows: its own places, or a guide line of the map, which starts where the land does. */
  const strokes = (o: { path: [number, number][] } | { pathRefOnMap: string }): [number, number][][] => {
    if (!('pathRefOnMap' in o)) return [o.path]
    const drawn = polygon?.guides?.[o.pathRefOnMap]
    if (!drawn) throw new Error(`${config.name}'s map has no guide line ${o.pathRefOnMap}`)
    return drawn.map((line) => line.map(([x, z]) => [land.x + x, land.z + z]))
  }
  // the paths of stepping stones are road too, as far as what grows is concerned
  const trails = config.Objects.flatMap((o) => (o.types === 'stepping-stones' ? strokes(o).map((points) => ({ points, width: o.width })) : []))
  const trodden = trails.map(({ points, width }) => ({ near: distanceTo(points.slice(1).map((b, i): [[number, number], [number, number]] => [points[i], b])), reach: Math.max(width / 2, 1.1) /* every tile the path goes through is clear, and no trunk stands between it and its rail */ }))
  const road = made && ((x: number, z: number) => made.onRoad(x, z) || trodden.some((t) => t.near([x, z]) <= t.reach))
  // nor on a road, which may have been drawn over where trees were painted
  const onRoad = (t: Rect) => !!road && Array.from({ length: t.w * t.d }, (_, i) => road(t.x + (i % t.w) + 0.5, t.z + Math.floor(i / t.w) + 0.5)).some(Boolean)
  /** Whether a tree covers any of a box that excludes trees. */
  const shutOut = (t: Rect) => excluded.some(({ floor, what }) => what.includes('tree')
    && Array.from({ length: t.w * t.d }, (_, i) => on(floor, t.x + (i % t.w) + 0.5, t.z + Math.floor(i / t.w) + 0.5, 0)).some(Boolean))
  const clear = dry.filter((t) => !decks.some((d) => covers(d, t)) && !onRoad(t) && !shutOut(t)) // nor through a bridge
  yield 'fences'
  const fences = config.Objects.flatMap((o) => (o.types === 'follow-path' ? strokes(o).flatMap((path) => fenceObjects(path, fileOf(o.source).nodes ?? [], ground.levelAt)) : []))
  const pastures = config.Objects.flatMap((o) => (o.types === 'pasture' ? [o] : []))
  const middles = pastures.flatMap((p) => middlesOf(p, ground.levelAt))
  const objects = [...houses, ...clear, ...fences, ...decks, ...middles]

  return {
    ...info,
    height: ground.levelAt,
    sand: ground.sandAt,
    ...(made && { walkable: made.walkableAt, faces: made.faces, kerb: made.kerbAt, road, faceCuts: 1 }), // flat triangles, cut where they bend
    trails,
    built: [...houses.map((h) => h.outline!.base), ...middles.map((m) => m.rim!)],
    pastures,
    trees: clear,
    excluded,
    ...(ground.hasWater && {
      water: ground.waterDistanceAt,
      waterLevel: (x: number, z: number) => ground.waterLevelAt(x, z) ?? SEA_LEVEL,
    }),
    objects,
  }
}
