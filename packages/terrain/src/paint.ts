/**
 * Painting the ground: where it can be walked on, and what kind it is. Explorable paint makes a place walkable,
 * except outside the box, and unexplorable paint is only to look at. Each can be held to some of what is there.
 */
import { contains, type Rect } from './grid'
import { patch, swept, type Mask } from './pathMask'

/** `mask` holds 1 where one can walk, and `zones` the number of the kind of ground everywhere. */
export type Ground = { mask: Mask; zones: Mask }

/** The kind of ground where nothing is painted. */
export const VOID = -1

export type Paint = {
  /** Which of the two is being drawn. */
  explorable: boolean
  /** The kind to paint, or null to rub out what this layer drew. */
  kind: number | null
  /** The only place, in pixels, that can be walked on. Null is everywhere. */
  box: Rect | null
  /** Paints only over these kinds, and `VOID`. Empty is over everything. */
  only: ReadonlySet<number>
}

const inBox = (box: Rect | null, at: number, width: number) => !box || contains(box, { x: at % width, z: Math.floor(at / width) })

/** What is at a pixel. White outside the box doesn't count. */
export function groundAt({ mask, zones }: Ground, at: number, box: Rect | null): { explorable: boolean; kind: number } {
  const explorable = mask.pixels[at] === 1 && inBox(box, at, mask.width)
  return { explorable, kind: explorable ? zones.pixels[at] : zones.pixels[at] || VOID }
}

function put(ground: Ground, at: number, { explorable, kind, box, only }: Paint): void {
  const is = groundAt(ground, at, box)
  if (only.size && !only.has(is.kind)) return
  // explorable paint turns unexplorable on the padding
  const walk = explorable && inBox(box, at, ground.mask.width)
  if (kind === null && (is.explorable !== walk || is.kind === VOID)) return
  ground.mask.pixels[at] = Number(walk && kind !== null)
  ground.zones.pixels[at] = kind ?? 0
}

/** Paints with a round brush along a straight line, in pixels. */
export function dab(ground: Ground, from: [number, number], to: [number, number], diameter: number, paint: Paint): void {
  swept(ground.mask, from, to, diameter, (at) => put(ground, at, paint))
}

/**
 * Fills the patch around a pixel: what is joined to it and can, or can't, be walked on as it can. With
 * `sameKind` it also stops where the kind of ground changes.
 */
export function fill(ground: Ground, x: number, y: number, paint: Paint, sameKind: boolean): void {
  const { width } = ground.mask
  const walk = (at: number) => groundAt(ground, at, paint.box).explorable
  const joined = patch(ground.mask, x, y, (at, start) => {
    // explorable paint does something else on the padding, so a fill of it stays on the side of the box it starts on
    if (paint.explorable && inBox(paint.box, at, width) !== inBox(paint.box, start, width)) return false
    return walk(at) === walk(start) && (!sameKind || ground.zones.pixels[at] === ground.zones.pixels[start])
  })
  // painted only now, so that the patch is found as the ground was
  for (const at of joined) put(ground, at, paint)
}
