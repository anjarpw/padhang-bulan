/** Painting on a map's outlines. The rules are those of the two zoning steps of the editor. */
import type { Rect } from './grid'
import { box as boxRegion, contains, intersect, piecesOf, regionOfPiece, subtract, tidy, union, type Region } from './shapes'
import type { VectorMap } from './svgMap'
import { plainKind } from './kinds'

/** The kind of ground where nothing is painted. */
export const VOID = -1

export type Paint = {
  /** Which of the two is being drawn. */
  explorable: boolean
  /** The kind to paint, or null to rub out what this layer drew. */
  kind: number | null
  /** The only place, in tiles, that can be walked on. */
  box: Rect | null
  /** Paints only over these kinds, and `VOID`. Empty is over everything. */
  only: ReadonlySet<number>
  /** Marker zones, which are painted apart: a stroke of another kind leaves them be, and one of theirs only adds to them. */
  markers?: ReadonlySet<number>
}
export type Painting = Pick<VectorMap, 'frame' | 'zones' | 'explorable'>

const landOf = ({ frame: { w, d, margin } }: Painting) => boxRegion({ x: 0, z: 0, w: w + 2 * margin, d: d + 2 * margin })
/** The zones of one kind, however many times it was drawn. */
const zonesOf = ({ zones }: Painting, kind: number) => [...zones].filter(([key]) => plainKind(key) === kind)
const together = (found: [number, Region][]): Region => found.reduce<Region>((all, [, r]) => union(all, r), [])
const zoned = ({ zones }: Painting, markers?: ReadonlySet<number>): Region => together([...zones].filter(([key]) => !markers?.has(plainKind(key))))

/** The ground of one kind: kind 0 is explorable ground with no zone, and `VOID` what is neither. */
function ofKind(map: Painting, kind: number): Region {
  if (kind === VOID) return subtract(subtract(landOf(map), zoned(map)), map.explorable)
  if (kind === 0) return subtract(map.explorable, zoned(map))
  return together(zonesOf(map, kind))
}

/** Paints a shape, and gives back the layers as they are afterwards. The ones given are left as they were. */
export function paint(map: Painting, shape: Region, { explorable, kind, box, only, markers }: Paint): Painting {
  let area = intersect(shape, landOf(map))
  if (only.size) area = intersect(area, [...only].reduce<Region>((all, k) => union(all, ofKind(map, k)), []))
  const inside = box ? intersect(area, boxRegion(box)) : area
  const zones = new Map(map.zones)
  const strip = (from: Region) => {
    for (const [k, region] of zones) if (!markers?.has(plainKind(k))) zones.set(k, tidy(subtract(region, from)))
  }
  const add = (to: number) => zones.set(to, tidy(union(zones.get(to) ?? [], area)))
  if (kind !== null && markers?.has(kind)) {
    add(kind)
    return { ...map, zones }
  }
  if (kind === null) {
    // explorable paint rubs out walkable ground in the box and painted ground outside it
    const painted = zoned(map, markers)
    const target = explorable
      ? union(intersect(inside, map.explorable), subtract(intersect(subtract(area, inside), painted), map.explorable))
      : subtract(intersect(area, painted), map.explorable)
    strip(target)
    return { frame: map.frame, zones, explorable: tidy(subtract(map.explorable, target)) }
  }
  const cleared = subtract(map.explorable, area)
  strip(area)
  if (kind > 0) add(kind)
  return { frame: map.frame, zones, explorable: tidy(explorable ? union(cleared, inside) : cleared) }
}

/**
 * Fills the patch at a place: what is joined to it and can, or can't, be walked on as it can. With
 * `sameKind` it also stops where the kind of ground changes.
 */
export function fill(map: Painting, x: number, z: number, how: Paint, sameKind: boolean): Painting {
  let area = contains(map.explorable, x, z) ? map.explorable : subtract(landOf(map), map.explorable)
  if (sameKind) {
    // the one that is seen there: the last drawn of those over the place
    const found = [...map.zones].findLast(([key, region]) => !how.markers?.has(plainKind(key)) && contains(region, x, z))
    area = intersect(area, found ? found[1] : subtract(landOf(map), zoned(map, how.markers)))
  }
  if (how.explorable && how.box) {
    const inBox = contains(boxRegion(how.box), x, z)
    area = inBox ? intersect(area, boxRegion(how.box)) : subtract(area, boxRegion(how.box))
  }
  const piece = piecesOf(area).find((p) => contains(regionOfPiece(p), x, z))
  return piece ? paint(map, regionOfPiece(piece), how) : map
}
