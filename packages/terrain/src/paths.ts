/** Makes the paths traced from pictures and height grids fine lines, without the steps of what they came from. */
import type { Point } from './shapes'

const PASSES = 12

/**
 * Evens out a path, holding every point within `most` tiles of where it was, so that neighbouring lines can't
 * cross. The ends of an open path, and points that are `fixed`, stay.
 */
export function smoothLine(points: Point[], closed: boolean, most: number, fixed: (p: Point) => boolean = () => false): Point[] {
  const count = points.length
  let line = points
  for (let pass = 0; pass < PASSES; pass++) {
    line = line.map((p, i) => {
      if ((!closed && (i === 0 || i === count - 1)) || fixed(points[i])) return p
      const [a, b] = [line[(i + count - 1) % count], line[(i + 1) % count]]
      const [x, z] = [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]
      const [dx, dz] = [x - points[i][0], z - points[i][1]]
      const far = Math.hypot(dx, dz)
      return far > most ? [points[i][0] + (dx / far) * most, points[i][1] + (dz / far) * most] : [x, z]
    })
  }
  return line
}

/** Leaves out the points that are within `within` of the line past them. */
export function simplify(points: Point[], closed: boolean, within: number): Point[] {
  const count = points.length
  if (count < 4) return points
  const line = closed ? [...points, points[0]] : points
  const keep = new Array<boolean>(line.length).fill(false)
  const opposite = closed ? count >> 1 : line.length - 1
  keep[0] = keep[opposite] = keep[line.length - 1] = true
  const spans: [number, number][] = [[0, opposite], [opposite, line.length - 1]]
  while (spans.length) {
    const [from, to] = spans.pop()!
    const [[ax, az], [bx, bz]] = [line[from], line[to]]
    const [dx, dz] = [bx - ax, bz - az]
    let [worst, off] = [-1, within]
    for (let i = from + 1; i < to; i++) {
      const t = Math.max(0, Math.min(1, ((line[i][0] - ax) * dx + (line[i][1] - az) * dz) / (dx * dx + dz * dz || 1)))
      const far = Math.hypot(line[i][0] - ax - dx * t, line[i][1] - az - dz * t)
      if (far > off) [worst, off] = [i, far]
    }
    if (worst < 0) continue
    keep[worst] = true
    spans.push([from, worst], [worst, to])
  }
  return points.filter((_, i) => keep[i])
}
