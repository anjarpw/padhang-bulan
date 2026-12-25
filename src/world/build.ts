/** Turns a MapConfig and its images into the ground and the objects of an area. */
import type { MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import { TREES, type Footprint } from './areas'
import type { Image } from './gif'
import type { Rect } from './grid'
import { dots, groundFrom, scattered } from './groundMap'
import type { MapObject } from './layout'
import type { RegionSpec } from './map'
import { LEVEL_HEIGHT, SEA_LEVEL } from './terrain'

/** Everything about an area that doesn't come from its images. */
export type AreaInfo = Omit<RegionSpec, 'height' | 'water' | 'waterLevel' | 'sand' | 'objects'>

/** The images a config needs. */
export function imagesOf({ zoning, elevation, waterLevel, Objects }: MapConfig): SourceFile[] {
  const areas = Objects.flatMap((o) => (o.types === 'determined-single' ? [] : [o.area]))
  return [zoning, elevation, ...(waterLevel ? [waterLevel] : []), ...areas]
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

export function buildSpec(info: AreaInfo, config: MapConfig, images: Map<string, Image>, footprints: Record<string, Footprint>): RegionSpec {
  const land = landOf(info)
  const image = (file: SourceFile) => {
    const found = images.get(file.path)
    if (!found) throw new Error(`${file.path} is not loaded`)
    return found
  }
  const ground = groundFrom(land, {
    elevation: image(config.elevation),
    zoning: image(config.zoning),
    waterLevel: config.waterLevel && image(config.waterLevel),
  })
  /** The average around a point, which takes the steps out of slopes without moving flat ground. */
  const height = (x: number, z: number) =>
    (ground.levelAt(x - 0.25, z - 0.25) + ground.levelAt(x + 0.25, z - 0.25) + ground.levelAt(x - 0.25, z + 0.25) + ground.levelAt(x + 0.25, z + 0.25)) / 4

  // houses first, so that no tree grows into one, then the single trees, the painted ones and the random ones
  const houses = config.Objects.flatMap((o) => (o.types === 'determined-single' && fileOf(o.source).path !== TREES ? [single(o, footprints)] : []))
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
  const decks = (config.decks ?? []).map((d): MapObject => ({ ...d, id: `deck ${d.x},${d.z}`, kind: 'deck', height: 1, walkable: true }))
  const objects = [...houses, ...trees, ...decks]

  return {
    ...info,
    height,
    sand: ground.sandAt,
    ...(ground.hasWater && {
      water: ground.waterDistanceAt,
      waterLevel: (x: number, z: number) => ground.waterLevelAt(x, z) ?? SEA_LEVEL,
    }),
    objects,
  }
}
