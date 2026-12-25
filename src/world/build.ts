/** Turns a MapConfig and its images into the ground and the objects of an area. */
import type { MapConfig, ObjectDescription, SourceFile } from '../render/mapConfig'
import type { Footprint, Plant } from './areas'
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

/** A plant drawn exactly at a point. It blocks the tile the point is in. */
function plantAt(source: ObjectDescription & { types: 'determined-many' }, x: number, z: number): MapObject {
  const { kind, height, vary: more } = plant(source.source)
  return {
    id: `Pohon ${x},${z}`, kind, x: Math.floor(x), z: Math.floor(z), w: 1, d: 1,
    height: height + more * vary(x, z), walkable: false, at: { x, z },
  }
}

function plant(source: SourceFile | (() => object)): Plant {
  if (typeof source !== 'function') throw new Error(`Only trees made by a function can be planted, not ${source.path}`)
  return source() as Plant
}

/** A `determined-single` object. A file is a house model; a function makes a plant. */
function single(o: ObjectDescription & { types: 'determined-single' }, footprints: Record<string, Footprint>): MapObject {
  const [[a, , b, x], [, , , y], [c, , e, z]] = o.transform
  const level = y / LEVEL_HEIGHT
  const made = typeof o.source === 'function' ? (o.source() as Plant) : null
  const model = made ? undefined : (o.source as SourceFile).path.replace(/^.*\/|\.glb$/g, '')
  const local = made ? { w: made.size ?? 1, d: made.size ?? 1, solid: undefined } : footprints[model!]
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
  if (made) return { ...shape, id: made.name ?? `Pohon ${x},${z}`, kind: made.kind, height: made.height, walkable: false }
  return { ...shape, id: `${model} ${area.x},${area.z}`, kind: 'house', model, height: 5.7, walkable: false, floor: 0.5, solid: local.solid!.map(tiles) }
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

  const objects = config.Objects.flatMap((o, n): MapObject[] => {
    if (o.types === 'determined-single') return [single(o, footprints)]
    if (o.types === 'determined-many') return dots(land, image(o.area)).map((p) => plantAt(o, p.x, p.z))
    return scattered(land, image(o.area), o.probabilityOfSeeding, o.sources.length, n + 11).map((p) =>
      plantAt({ types: 'determined-many', source: o.sources[p.source], area: o.area }, p.x, p.z))
  })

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
