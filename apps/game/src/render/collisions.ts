/** What can be walked into, drawn for debug mode. */
import type { Rect } from '@padhang/terrain/grid'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import type { Region } from '../world/map'

const TALL = 0.8 // units a box stands

/** The edges of every box that an object or a person stands in the way with, as pairs of places. */
export function collisionBoxes(region: Region): number[] {
  const boxes: Rect[] = region.objects.flatMap((o) => (o.walkable ? [] : (o.solid ?? [o])))
  for (const { at } of region.spec.people ?? []) boxes.push({ x: at.x + 0.25, z: at.z + 0.25, w: 0.5, d: 0.5 })
  return boxes.flatMap(({ x, z, w, d }) => {
    const y = region.heightAt(x + w / 2, z + d / 2) * LEVEL_HEIGHT
    const ring = [[x, z], [x + w, z], [x + w, z + d], [x, z + d]]
    // round its foot, round its top, and up at each corner
    return ring.flatMap(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % 4]
      return [ax, y, az, bx, y, bz, ax, y + TALL, az, bx, y + TALL, bz, ax, y, az, ax, y + TALL, az]
    })
  })
}
