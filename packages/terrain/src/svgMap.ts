/**
 * A map saved as SVG, in three layers: the zoning (Z), where one can walk (E), and the contour lines (C).
 * A contour line with `data-elevation-strict` is an upright step instead of part of a slope, and one with
 * `data-bevel` gives heights over the bare ground (see bevel.ts).
 * Places are written in tiles from the north-west corner of the walkable box, so the padding is below 0.
 */
import type { Bevel } from './bevel'
import { STEP, type Contours, type Line } from './contours'
import type { Color } from './gif'
import { KIND_COLORS, KINDS, type Zone } from './kinds'
import type { Point, Region } from './shapes'
import type { Frame } from './size'

/** Regions are in tiles from the land's north-west corner. Kind 0, `auto`, is ground with no zone painted. */
export type VectorMap = {
  frame: Frame
  /** By kind of ground. They do not overlap. */
  zones: Map<number, Region>
  explorable: Region
  contours: Contours
}

const SHADES = 200
const LOWEST_SHADE = -8 // units of height that the darkest grey stands for

const number = (n: number) => String(Math.round(n * 1000) / 1000)
const hex = (color: Color) => `#${color.map((v) => v.toString(16).padStart(2, '0')).join('')}`
const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const unescaped = (text: string) => text.replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&')

export function writeSvg({ frame: { w, d, margin }, zones, explorable, contours }: VectorMap, own: readonly Zone[] = []): string {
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
    ...[...zones].filter(([, rings]) => rings.length).map(([kind, rings]) => `<path data-kind="${escaped(names[kind])}" fill="${hex(colors[kind])}" fill-rule="evenodd" d="${region(rings)}"/>`),
    `</g>`,
    `<g id="explorable" opacity="0.3">`,
    `<path fill="#000000" fill-rule="evenodd" d="M${-margin} ${-margin}h${wide}v${deep}h${-wide}Z${region(explorable)}"/>`,
    `<path data-explorable="1" fill="#ffffff" fill-rule="evenodd" d="${region(explorable)}"/>`,
    `</g>`,
    `<g id="contour" fill="none" stroke-width="0.15" data-base="${number(contours.base)}">`,
    ...contours.lines.map((line) => `<path data-height="${number(line.height)}"${line.strict ? ' data-elevation-strict="true"' : ''} stroke="${shade(line.height)}" d="${path(line.points, line.closed)}"/>`),
    ...(contours.bevels ?? []).map((bevel) => `<path data-bevel="${escaped(bevel.name)}" data-height="${number(bevel.height)}"${bevel.strict ? ' data-elevation-strict="true"' : ''} stroke="${bevel.strict ? '#c2410c' : '#f59e0b'}" d="${region(bevel.region)}"/>`),
    `</g>`,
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

/** Only the straight segments that `writeSvg` writes are read: M, L and Z. */
function subpaths(d: string, margin: number): { points: Point[]; closed: boolean }[] {
  if (/[^MLZ0-9.\-\s]/.test(d)) throw new Error('the map has a path with curves or relative steps, which is not read')
  return [...d.matchAll(/M([^MZ]*)(Z?)/g)].map(([, body, z]) => ({
    points: body.split('L').map((pair): Point => {
      const [x, y] = pair.trim().split(/\s+/).map(Number)
      return [x + margin, y + margin]
    }),
    closed: z === 'Z',
  }))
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
    const name = attribute(tag, 'data-kind') ?? ''
    let kind = (KINDS as readonly string[]).indexOf(name)
    if (kind < 0) {
      const fill = attribute(tag, 'fill') ?? ''
      kind = KINDS.length + own.push({ name, color: [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16)) as Color }) - 1
    }
    zones.set(kind, subpaths(attribute(tag, 'd') ?? '', frame.margin).map((s) => s.points))
  }
  const white = layer('explorable').paths.find((tag) => attribute(tag, 'data-explorable'))
  const explorable = white ? subpaths(attribute(white, 'd') ?? '', frame.margin).map((s) => s.points) : []
  const contour = layer('contour')
  const strict = (tag: string) => attribute(tag, 'data-elevation-strict') === 'true'
  const lines: Line[] = contour.paths.flatMap((tag) =>
    attribute(tag, 'data-bevel') !== null ? [] : subpaths(attribute(tag, 'd') ?? '', frame.margin).map((s) => ({ height: needed(tag, 'data-height'), ...s, ...(strict(tag) && { strict: true }) })),
  )
  const bevels: Bevel[] = contour.paths.flatMap((tag) => {
    const name = attribute(tag, 'data-bevel')
    return name === null ? [] : [{ name, height: needed(tag, 'data-height'), strict: strict(tag), region: subpaths(attribute(tag, 'd') ?? '', frame.margin).map((s) => s.points) }]
  })
  return { map: { frame, zones, explorable, contours: { base: needed(contour.head, 'data-base'), lines, ...(bevels.length && { bevels }) } }, own }
}

/** The size, in corners, of the height grid of a map. */
export const gridOf = ({ w, d, margin }: Frame) => ({ width: (w + 2 * margin) * 2 + 1, height: (d + 2 * margin) * 2 + 1 })
