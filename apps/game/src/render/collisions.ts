/** What can be walked into, drawn for debug mode. */
import type { Rect } from '@padhang/terrain/grid'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import type { Slab } from '../world/layout'
import { blocksOf, runOf, type Region } from '../world/map'

const TALL = 0.8 // units a box stands

type Corner = [number, number, number]

/** The edges of every box and slab that an object or a person stands in the way with, as pairs of places. */
export function collisionBoxes(region: Region): number[] {
  const boxes = region.objects.flatMap(blocksOf)
  for (const { at } of region.spec.people ?? []) boxes.push({ ...at, w: 1, d: 1 }) // a person takes a whole tile
  return boxes.flatMap((box) => {
    const foot = 'from' in box ? slabFoot(box) : boxFoot(region, box)
    // round its foot, round its top, and up at each corner
    return foot.flatMap(([ax, ay, az], i) => {
      const [bx, by, bz] = foot[(i + 1) % 4]
      return [ax, ay, az, bx, by, bz, ax, ay + TALL, az, bx, by + TALL, bz, ax, ay, az, ax, ay + TALL, az]
    })
  })
}

/** The corners of the foot of a box, which stands level on the ground at its middle. */
function boxFoot(region: Region, { x, z, w, d }: Rect): Corner[] {
  const y = region.heightAt(x + w / 2, z + d / 2) * LEVEL_HEIGHT
  return [[x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d]]
}

/** The corners of the foot of a slab, which lies along its line and rises with it. */
function slabFoot(slab: Slab): Corner[] {
  const { ux, uz, half } = runOf(slab)
  const [x, z] = [(slab.from[0] + slab.to[0]) / 2, (slab.from[2] + slab.to[2]) / 2]
  const corner = (along: number, across: number, level: number): Corner => [x + ux * half * along - uz * (slab.wide / 2) * across, level * LEVEL_HEIGHT, z + uz * half * along + ux * (slab.wide / 2) * across]
  return [corner(-1, -1, slab.from[1]), corner(1, -1, slab.to[1]), corner(1, 1, slab.to[1]), corner(-1, 1, slab.from[1])]
}
