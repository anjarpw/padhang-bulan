/**
 * The kinds of ground: the built-in ones, and those a map adds. The editor's server checks the added ones too,
 * so this file stands on its own.
 */
import type { Color } from './gif.ts'

/** `auto` leaves the colour to the steepness. A painted zone holds the number of its kind. */
export const KINDS = ['auto', 'grass', 'sand', 'gravel', 'rock', 'water'] as const

/**
 * A kind that is drawn again, after others, is kept apart under its number plus this, and again plus twice this, so
 * that the order the zones were drawn in is not lost.
 */
export const TWICE = 256
export const plainKind = (key: number) => key % TWICE

/** On screen and in the saved image, one for each kind. */
export const KIND_COLORS: Color[] = [
  [0, 0, 0],
  [126, 172, 76],
  [229, 207, 152],
  [178, 160, 138],
  [141, 141, 146],
  [47, 111, 214],
]

/** A kind of ground that a map adds to the built-in ones. Its number follows theirs, in the order it was added. */
export type Zone = { name: string; color: Color }

/** The colour of every kind of ground of a map. */
export const palette = (own: readonly Zone[]): Color[] => [...KIND_COLORS, ...own.map((zone) => zone.color)]

/** A map's own kinds, as saved. Their names and colours tell them apart, so no two are alike. */
export function zonesFrom(json: unknown): Zone[] {
  if (json === null || json === undefined) return []
  if (!Array.isArray(json) || json.length + KINDS.length > 256) throw new Error('a list of zones is expected')
  const names = new Set<string>([...KINDS, 'void'])
  const colors = new Set(KIND_COLORS.map(String))
  return json.map((entry: Partial<Zone>) => {
    const name = typeof entry?.name === 'string' ? entry.name.trim() : ''
    const color = entry?.color
    const sound = Array.isArray(color) && color.length === 3 && color.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)
    if (!name || names.has(name.toLowerCase())) throw new Error(`a zone needs a name of its own, not "${name}"`)
    if (!sound || colors.has(String(color))) throw new Error(`the zone "${name}" needs a colour of its own`)
    names.add(name.toLowerCase())
    colors.add(String(color))
    return { name, color: [...color] as Color }
  })
}
