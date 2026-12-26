/** Turns a MapConfig and its images into the ground and the objects of an area. */
import type { Deck, MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import { crossings } from './drawn'
import { TREES, type Footprint } from './areas'
import type { Image } from '@padhang/terrain/gif'
import type { Rect } from '@padhang/terrain/grid'
import { dots, groundFrom, scattered } from '@padhang/terrain/groundMap'
import { polygonFrom, type Polygon } from '@padhang/terrain/polygonGround'
import { archAt, type MapObject } from './layout'
import { covers, type RegionSpec } from './map'
import { LEVEL_HEIGHT, SEA_LEVEL } from '@padhang/terrain/terrain'

/** Everything about an area that doesn't come from its images. */
export type AreaInfo = Omit<RegionSpec, 'height' | 'walkable' | 'water' | 'waterLevel' | 'sand' | 'faces' | 'faceCuts' | 'objects'>

/** The images a config needs. */
export function imagesOf({ zoning, elevation, waterLevel, Objects }: MapConfig): SourceFile[] {
  const areas = Objects.flatMap((o) => (o.types === 'determined-single' ? [] : [o.area]))
  return [...[zoning, elevation, waterLevel].filter((f) => f !== undefined), ...areas]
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

/** A tree seeded at a point. It blocks only the tile it stands in, so Bagus can walk under its branches. */
function treeAt(x: number, z: number, size: number): MapObject {
  return {
    id: `Pohon ${x},${z}`, kind: 'tree', model: `tree_${size}x${size}`, x: Math.floor(x), z: Math.floor(z), w: 1, d: 1,
    height: size * 1.15, walkable: false, at: { x, z },
  }
}

/**
 * Seeds trees one by one. Each takes a size from its source, or a smaller one where there is less room.
 * A painted tree (`always`) grows however crowded it is; a random one with no room is left out.
 */
function planter(houses: MapObject[]) {
  const grown: { x: number; z: number; size: number }[] = []
  const fits = (x: number, z: number, size: number) =>
    grown.every((t) => Math.hypot(t.x - x, t.z - z) >= (t.size + size) * APART) &&
    houses.every((h) => x + size / 2 <= h.x || x - size / 2 >= h.x + h.w || z + size / 2 <= h.z || z - size / 2 >= h.z + h.d)
  return (source: SourceFile, x: number, z: number, always: boolean): MapObject[] => {
    const sizes = (source.nodes ?? []).map((n) => Number(n.split('x').pop()))
    if (source.path !== TREES || sizes.length === 0) throw new Error(`Only trees from ${TREES} can be seeded, not ${source.path}`)
    const wanted = sizes[Math.floor(vary(x, z) * sizes.length)]
    const smaller = [wanted, ...sizes.filter((n) => n < wanted).sort((a, b) => b - a), 3]
    const size = smaller.find((n) => fits(x, z, n)) ?? (always ? 3 : null)
    if (size === null) return []
    grown.push({ x, z, size })
    return [treeAt(x, z, size)]
  }
}

/** A `determined-single` object. A file is a house model; a function makes a plant. */
function single(o: ObjectDescription & { types: 'determined-single' }, footprints: Record<string, Footprint>): MapObject {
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
  const area = tiles({ x: 0, z: 0, w: local.w, d: local.d })
  const turned = a !== 1 || b !== 0 || c !== 0 || e !== 1
  const shape = { ...area, level, at: { x, z }, ...(turned && { transform: o.transform }) }
  return { ...shape, id: `${model} ${area.x},${area.z}`, kind: 'house', model, height: 5.7, walkable: false, floor: 0.5, solid: local.solid.map(tiles) }
}

/** A bridge or pier, where its transform puts it. `height` is the ground's, for ends that rest on it. */
export function deckObject({ length, width, transform, onBanks, rise, ramp }: Deck, height: (x: number, z: number) => number): MapObject {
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
    at: { x, z }, level: (ends[0] + ends[1]) / 2, deck: { length, width, ends, rise: arch, ramp }, transform,
  }
}

export function buildSpec(info: AreaInfo, config: MapConfig, images: Map<string, Image>, footprints: Record<string, Footprint>, polygon?: Polygon): RegionSpec {
  const land = landOf(info)
  const image = (file: SourceFile) => {
    const found = images.get(file.path)
    if (!found) throw new Error(`${file.path} is not loaded`)
    return found
  }
  // houses first, so that no tree grows into one, then the single trees, the painted ones and the random ones
  let houses = config.Objects.flatMap((o) => (o.types === 'determined-single' && fileOf(o.source).path !== TREES ? [single(o, footprints)] : []))
  const painted = () => {
    if (!config.zoning || !config.elevation) throw new Error(`${config.name} has neither a polygon nor images of its ground`)
    return groundFrom(land, {
      elevation: image(config.elevation),
      zoning: image(config.zoning),
      waterLevel: config.waterLevel && image(config.waterLevel),
      base: config.base,
    })
  }
  // a polygon is sculpted freely, so it is flattened under each house, a tile to every side
  const made = polygon && polygonFrom(land, polygon, houses.map((h) => ({ x: h.x - 1, z: h.z - 1, w: h.w + 2, d: h.d + 2 })))
  const ground = made ?? painted()
  if (made) houses = houses.map((h) => ({ ...h, level: undefined })) // they stand on the ground they flattened
  const plant = planter(houses)
  const trees = [
    ...config.Objects.flatMap((o) => {
      if (o.types !== 'determined-single' || fileOf(o.source).path !== TREES) return []
      const [[, , , x], [, y], [, , , z]] = [o.transform[0], [0, o.transform[1][3]], o.transform[2]]
      return plant(fileOf(o.source), x, z, true).map((t) => ({ ...t, level: y / LEVEL_HEIGHT }))
    }),
    ...config.Objects.flatMap((o) => (o.types === 'determined-many' ? dots(land, image(o.area)).flatMap((p) => plant(fileOf(o.source), p.x, p.z, true)) : [])),
    ...config.Objects.flatMap((o, n) => (o.types === 'random-many'
      ? scattered(land, image(o.area), o.probabilityOfSeeding, o.sources.length, n + 11).flatMap((p) => plant(fileOf(o.sources[p.source]), p.x, p.z, false))
      : [])),
  ]
  // the village's bridges go where its drawing needs them
  const cut = made && config.bridge ? crossings(info.bounds, made.walkableAt, (x, z) => made.waterDistanceAt(x, z) > 0).map(config.bridge) : []
  const decks = [...(config.decks ?? []), ...cut].map((d) => deckObject(d, ground.levelAt))
  // the trees were painted for flat ground: none stays where the polygon now has a river
  const dry = made ? trees.filter((t) => made.waterDistanceAt(t.at!.x, t.at!.z) < 0) : trees
  const clear = dry.filter((t) => !decks.some((d) => covers(d, t))) // nor through a bridge
  const objects = [...houses, ...clear, ...decks]

  return {
    ...info,
    height: ground.levelAt,
    sand: ground.sandAt,
    ...(made && { walkable: made.walkableAt, faces: made.faces, faceCuts: houses.length ? 3 : 1 }), // cut only to follow flattened ground
    ...(ground.hasWater && {
      water: ground.waterDistanceAt,
      waterLevel: (x: number, z: number) => ground.waterLevelAt(x, z) ?? SEA_LEVEL,
    }),
    objects,
  }
}
