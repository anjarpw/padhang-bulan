/** The raised floor of a house: stones, wood or tiles. */
import type { HousePlan } from './plan'
import { board, FLOOR, FLOOR_TILES, FLOOR_WOOD, STONE, vary } from './pieces'

/** The raised floor: stone all through, or a stone base with planks or tiles on top. */
export function floor({ foundation: [w, d], floor: kind, floorProps }: HousePlan) {
  const top = kind === 'stones' ? 0 : 0.04
  board(STONE, [w + 0.2, FLOOR + 0.3 - top, d + 0.2], [0, (FLOOR - 0.3 - top) / 2, 0], { tint: 0.95, scale: 0.42 })
  if (kind === 'tiles') board(FLOOR_TILES[floorProps!.textureType], [w + 0.12, top, d + 0.12], [0, FLOOR - top / 2, 0], { tint: 1, scale: 1, grain: 0, offset: false })
  if (kind === 'wood') {
    const planks = Math.round((d + 0.12) / 0.25)
    const wide = (d + 0.12) / planks
    for (let i = 0; i < planks; i++) board(FLOOR_WOOD, [w + 0.12, top, wide - 0.012], [0, FLOOR - top / 2, -(d + 0.12) / 2 + (i + 0.5) * wide], { tint: vary(0.14) })
  }
}
