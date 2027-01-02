/**
 * A map saved as SVG, in three layers: the zoning (Z), where one can walk (E), and the contour lines (C).
 * A contour line with `data-elevation-strict` is an upright step instead of part of a slope, and one with
 * `data-bevel` gives heights over the bare ground (see bevel.ts).
 * Over them lies the helping grid (see cells.ts), which is only to look at and is not read back.
 * The names of places are `<text>`s in a layer of their own, which is left out of a map without any.
 * Guide lines, which the game's config can refer to by id, are in a layer of their own too.
 * Places are written in tiles from the north-west corner of the walkable box, so the padding is below 0.
 */
import type { Bevel } from './bevel'
import { CELL, cellsAlong, columnName, linesAlong } from './cells'
import { STEP, type Contours, type Line } from './contours'
import type { Color } from './gif'
import { KIND_COLORS, KINDS, plainKind, TWICE, type Zone } from './kinds'
import { lookOf } from './zoning'
import type { Point, Region } from './shapes'
import type { Frame } from './size'

/** Regions are in tiles from the land's north-west corner. Kind 0, `auto`, is ground with no zone painted. */
export type VectorMap = {
  frame: Frame
  /** By kind of ground (see `TWICE`), in the order they are drawn. They may overlap. */
  zones: Map<number, Region>
  explorable: Region
  contours: Contours
  /** What places are called, to talk about the map by. The game does not use them. */
  names?: Name[]
  /** Lines drawn for things to follow, such as fences. */
  guides?: Guide[]
}

/** `d` is kept just as it is in the file, in tiles from the walkable box's north-west corner, so that a hand-drawn curve stays one. */
export type Guide = { id: string; d: string }

/** `at` is in tiles from the land's north-west corner, as everything else is. */
export type Name = { text: string; at: Point }

const SHADES = 200
const LOWEST_SHADE = -8 // units of height that the darkest grey stands for

const number = (n: number) => String(Math.round(n * 1000) / 1000)
const hex = (color: Color) => `#${color.map((v) => v.toString(16).padStart(2, '0')).join('')}`
const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const unescaped = (text: string) => text.replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&')

/** Lines every 10 tiles over the whole map, with the name of each column along the top and of each row on the left, and each cell marked with its own. */
export function gridLayer({ w, d, margin }: Frame): string {
  const [wide, deep] = [w + 2 * margin, d + 2 * margin]
  const label = (x: number, z: number, text: string | number) => `<text x="${number(x - margin)}" y="${number(z - margin)}">${text}</text>`
  const lines = [
    ...linesAlong(wide).map((x) => `M${number(x - margin)} ${-margin}v${deep}`),
    ...linesAlong(deep).map((z) => `M${-margin} ${number(z - margin)}h${wide}`),
  ]
  return [
    `<g id="grid" font-family="sans-serif" font-size="3" text-anchor="middle" fill="#ffffff" stroke="#000000" stroke-width="0.5" paint-order="stroke">`,
    `<path fill="none" stroke-opacity="0.35" stroke-width="0.15" d="${lines.join('')}"/>`,
    ...cellsAlong(wide).map(({ index, middle }) => label(middle, 4, columnName(index))),
    ...cellsAlong(deep).map(({ index, middle }) => label(2, middle + 1, index + 1)),
    // small enough not to hide what is drawn under it
    `<g font-size="1.2" text-anchor="start" stroke-width="0.25" fill-opacity="0.85">`,
    ...cellsAlong(deep).flatMap(({ index: row }) => cellsAlong(wide).map(({ index }) => label(index * CELL + 0.4, row * CELL + 1.4, `${columnName(index)}${row + 1}`))),
    `</g>`,
    `</g>`,
  ].join('\n')
}

/** The attributes that tell a zone: a kind of ground that belongs to a group is named `kind@group`. */
function grouped(name: string): string {
  const [kind, group] = name.split('@')
  return `data-kind="${escaped(kind)}"${group ? ` data-zone-group="${escaped(group)}"` : ''}`
}

export function writeSvg({ frame: { w, d, margin }, zones, explorable, contours, names: places = [], guides = [] }: VectorMap, own: readonly Zone[] = []): string {
  const path = (points: Point[], closed: boolean) => `M${points.map(([x, z]) => `${number(x - margin)} ${number(z - margin)}`).join('L')}${closed ? 'Z' : ''}`
  const region = (rings: Region) => rings.map((r) => path(r, true)).join('')
  const names = [...KINDS, ...own.map((zone) => zone.name)]
  const colors = [...KIND_COLORS, ...own.map((zone) => zone.color)]
  const [wide, deep] = [w + 2 * margin, d + 2 * margin]
  const whole = `x="${-margin}" y="${-margin}" width="${wide}" height="${deep}"`
  const shade = (height: number) => {
    const grey = Math.min(SHADES - 1, Math.max(0, Math.round((height - LOWEST_SHADE) / STEP)))
    return hex([grey, grey, grey])
  }
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margin} ${-margin} ${wide} ${deep}" data-w="${w}" data-d="${d}" data-margin="${margin}">`,
    `<g id="zoning">`,
    `<rect ${whole} fill="${hex(KIND_COLORS[1])}"/>`,
    ...[...zones].filter(([, rings]) => rings.length).map(([key, rings]) => {
      const kind = plainKind(key)
      const unseen = lookOf(names[kind]).hidden ? ' fill-opacity="0"' : ''
      return `<path ${grouped(names[kind])} fill="${hex(colors[kind])}"${unseen} fill-rule="evenodd" d="${region(rings)}"/>`
    }),
    `</g>`,
    `<g id="explorable" opacity="0.3">`,
    `<path fill="#000000" fill-rule="evenodd" d="M${-margin} ${-margin}h${wide}v${deep}h${-wide}Z${region(explorable)}"/>`,
    `<path data-explorable="1" fill="#ffffff" fill-rule="evenodd" d="${region(explorable)}"/>`,
    `</g>`,
    `<g id="contour" fill="none" stroke-width="0.15" data-base="${number(contours.base)}">`,
    ...contours.lines.map((line) => `<path data-height="${number(line.height)}"${line.strict ? ' data-elevation-strict="true"' : ''} stroke="${shade(line.height)}" d="${path(line.points, line.closed)}"/>`),
    ...(contours.bevels ?? []).map((bevel) => `<path data-bevel="${escaped(bevel.name)}" data-height="${number(bevel.height)}"${bevel.strict ? ' data-elevation-strict="true"' : ''}${bevel.cut ? ' data-cut="true"' : ''}${bevel.bank ? ` data-bank="${number(bevel.bank)}"` : ''} stroke="${bevel.strict ? '#c2410c' : '#f59e0b'}" d="${region(bevel.region)}"/>`),
    `</g>`,
    ...(guides.length
      ? [`<g id="guides" fill="none" stroke="#3b1d0a" stroke-width="0.4">`, ...guides.map(({ id, d }) => `<path id="${escaped(id)}" d="${d}"/>`), `</g>`]
      : []),
    gridLayer({ w, d, margin }),
    ...(places.length
      ? [
          `<g id="names" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" dominant-baseline="middle" fill="#ffe14d" stroke="#000000" stroke-width="0.8" paint-order="stroke">`,
          ...places.map(({ text, at: [x, z] }) => `<text x="${number(x - margin)}" y="${number(z - margin)}">${escaped(text)}</text>`),
          `</g>`,
        ]
      : []),
    `</svg>`,
    '',
  ].join('\n')
}

const attribute = (tag: string, name: string) => {
  const found = new RegExp(`\\s${name}="([^"]*)"`).exec(tag)
  return found ? unescaped(found[1]) : null
}
const needed = (tag: string, name: string) => {
  const value = Number(attribute(tag, name) ?? NaN)
  if (!Number.isFinite(value)) throw new Error(`the map's SVG lacks ${name}`)
  return value
}

const CURVE_STEP = 0.5 // tiles between the points read along a curve

/** The points along a cubic Bezier curve, after its start, no further apart than `step`. */
function flattened(a: Point, b: Point, c: Point, d: Point, step: number): Point[] {
  // the controls are no shorter a way than the curve, so the points come no further apart than the step
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(d[0] - c[0], d[1] - c[1])
  const steps = Math.max(1, Math.ceil(long / step))
  return Array.from({ length: steps }, (_, i): Point => {
    const t = (i + 1) / steps
    const [p, q, r, u] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3]
    return [0, 1].map((k) => p * a[k] + q * b[k] + r * c[k] + u * d[k]) as Point
  })
}

/**
 * The lines of a path. Only absolute M, L, C and Z are read: straight segments, as `writeSvg` writes, and cubic
 * Bezier curves, as a river drawn by hand has.
 */
export function pointsOfPath(d: string, margin: number, step = CURVE_STEP): { points: Point[]; closed: boolean }[] {
  if (/[^MLCZ0-9.,\-\s]/.test(d)) throw new Error('the map has a path with curves other than C, or relative steps, which are not read')
  return [...d.matchAll(/M([^MZ]*)(Z?)/g)].map(([, body, z]) => {
    const points: Point[] = []
    // a move, then each command with the numbers that are its own
    for (const [, command, numbers] of `M${body}`.matchAll(/([MLC])([^MLC]*)/g)) {
      const n = numbers.trim().split(/[\s,]+/).map(Number)
      const pairs = Array.from({ length: n.length / 2 }, (_, i): Point => [n[2 * i] + margin, n[2 * i + 1] + margin])
      if (command !== 'C') points.push(...pairs)
      else for (let i = 0; i + 2 < pairs.length; i += 3) points.push(...flattened(points[points.length - 1], pairs[i], pairs[i + 1], pairs[i + 2], step))
    }
    return { points, closed: z === 'Z' }
  })
}

/** `own` are the kinds of ground the map adds to the built-in ones, in the order their numbers follow. */
export function readSvg(text: string): { map: VectorMap; own: Zone[] } {
  const root = /<svg\b[^>]*>/.exec(text)?.[0]
  if (!root) throw new Error('not an SVG map')
  const frame = { w: needed(root, 'data-w'), d: needed(root, 'data-d'), margin: needed(root, 'data-margin') }
  const layer = (id: string) => {
    const found = new RegExp(`<g id="${id}"([^>]*)>([\\s\\S]*?)</g>`).exec(text)
    if (!found) throw new Error(`the map's SVG has no ${id} layer`)
    return { head: found[1], paths: found[2].match(/<path\b[^>]*>/g) ?? [] }
  }
  const own: Zone[] = []
  const zones = new Map<number, Region>()
  for (const tag of layer('zoning').paths) {
    const group = attribute(tag, 'data-zone-group')
    const name = `${attribute(tag, 'data-kind') ?? ''}${group ? `@${group}` : ''}`
    let kind = (KINDS as readonly string[]).indexOf(name)
    if (kind < 0) kind = own.findIndex((zone) => zone.name === name) + KINDS.length
    if (kind < KINDS.length && !(KINDS as readonly string[]).includes(name)) {
      const fill = lookOf(name).color ?? attribute(tag, 'fill') ?? ''
      kind = KINDS.length + own.push({ name, color: [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16)) as Color }) - 1
    }
    let key = kind
    while (zones.has(key)) key += TWICE
    zones.set(key, pointsOfPath(attribute(tag, 'd') ?? '', frame.margin).map((s) => s.points))
  }
  const white = layer('explorable').paths.find((tag) => attribute(tag, 'data-explorable'))
  const explorable = white ? pointsOfPath(attribute(white, 'd') ?? '', frame.margin).map((s) => s.points) : []
  const contour = layer('contour')
  const strict = (tag: string) => attribute(tag, 'data-elevation-strict') === 'true'
  const lines: Line[] = contour.paths.flatMap((tag) =>
    attribute(tag, 'data-bevel') !== null ? [] : pointsOfPath(attribute(tag, 'd') ?? '', frame.margin).map((s) => ({ height: needed(tag, 'data-height'), ...s, ...(strict(tag) && { strict: true }) })),
  )
  const bevels: Bevel[] = contour.paths.flatMap((tag) => {
    const name = attribute(tag, 'data-bevel')
    return name === null ? [] : [{ name, height: needed(tag, 'data-height'), strict: strict(tag), ...(attribute(tag, 'data-cut') === 'true' && { cut: true }), ...(attribute(tag, 'data-bank') !== null && { bank: needed(tag, 'data-bank') }), region: pointsOfPath(attribute(tag, 'd') ?? '', frame.margin).map((s) => s.points) }]
  })
  const written = /<g id="names"[^>]*>([\s\S]*?)<\/g>/.exec(text)?.[1] ?? ''
  const names: Name[] = [...written.matchAll(/(<text\b[^>]*>)([^<]*)<\/text>/g)].map(([, tag, said]) => ({ text: unescaped(said), at: [needed(tag, 'x') + frame.margin, needed(tag, 'y') + frame.margin] }))
  const guides: Guide[] = (/<g id="guides"[^>]*>([\s\S]*?)<\/g>/.exec(text)?.[1].match(/<path\b[^>]*>/g) ?? []).map((tag) => ({ id: attribute(tag, 'id') ?? '', d: attribute(tag, 'd') ?? '' }))
  return { map: { frame, zones, explorable, contours: { base: needed(contour.head, 'data-base'), lines, ...(bevels.length && { bevels }) }, ...(names.length && { names }), ...(guides.length && { guides }) }, own }
}

/** The size, in corners, of the height grid of a map. */
export const gridOf = ({ w, d, margin }: Frame) => ({ width: (w + 2 * margin) * 2 + 1, height: (d + 2 * margin) * 2 + 1 })
