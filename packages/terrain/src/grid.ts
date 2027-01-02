/** An area of tiles. x grows east, z grows south; (x, z) is the north-west corner. */
export type Rect = { x: number; z: number; w: number; d: number }
export type Tile = { x: number; z: number }

/** The ground is built in blocks of this many tiles to a side. */
export const CHUNK = 10
/** 5 x 5 blocks, Bagus in the middle one: what the game draws when its camera sees the sky, and so has no edge. */
export const VISIBLE = 5 * CHUNK

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.z < b.z + b.d && a.z + a.d > b.z
}

export function contains(area: Rect, t: Tile): boolean {
  return t.x >= area.x && t.x < area.x + area.w && t.z >= area.z && t.z < area.z + area.d
}

export function visibleArea(center: Tile): Rect {
  const from = (at: number) => (Math.floor(at / CHUNK) - 2) * CHUNK // on the edge of a block, so that no sixth one shows
  return { x: from(center.x), z: from(center.z), w: VISIBLE, d: VISIBLE }
}

/** The corners of a convex shape on the ground, as x, z, in turn. */
export type Corners = [number, number][]

/** A convex shape with each of its sides pushed out by a margin, in tiles. */
export function widened(shape: Corners, margin: number): Corners {
  // twice the area, whose sign tells which way round the corners go
  const round = Math.sign(shape.reduce((sum, [x, z], n) => sum + x * shape[(n + 1) % shape.length][1] - shape[(n + 1) % shape.length][0] * z, 0))
  /** Of length 1, out of the shape, from the side that starts at corner n. */
  const outward = shape.map(([x, z], n) => {
    const [bx, bz] = shape[(n + 1) % shape.length]
    const long = Math.hypot(bx - x, bz - z)
    return [(round * (bz - z)) / long, (round * (x - bx)) / long]
  })
  return shape.map(([x, z], n) => {
    const [ax, az] = outward[(n + shape.length - 1) % shape.length]
    const [bx, bz] = outward[n]
    const far = margin / (1 + ax * bx + az * bz) // where the two sides meet again
    return [x + (ax + bx) * far, z + (az + bz) * far]
  })
}

/** The convex shape round some points, its corners in turn: none twice, and none along a side. */
export function hull(points: Corners): Corners {
  const sorted = [...points].sort(([ax, az], [bx, bz]) => ax - bx || az - bz)
  const turns = ([ox, oz]: [number, number], [ax, az]: [number, number], [bx, bz]: [number, number]) => (ax - ox) * (bz - oz) - (az - oz) * (bx - ox)
  const half = (along: Corners) => {
    const kept: Corners = []
    for (const p of along) {
      while (kept.length > 1 && turns(kept[kept.length - 2], kept[kept.length - 1], p) <= 1e-9) kept.pop()
      kept.push(p)
    }
    return kept.slice(0, -1) // its last corner starts the other half
  }
  return [...half(sorted), ...half([...sorted].reverse())]
}

/** Whether some of an area is inside a convex shape. Only touching its edge is not enough. */
export function touches(area: Rect, shape: Corners): boolean {
  const box: Corners = [[area.x, area.z], [area.x + area.w, area.z], [area.x + area.w, area.z + area.d], [area.x, area.z + area.d]]
  // two convex shapes are apart when a line along a side of one has them on either side of it
  return [box, shape].every((sides) => sides.every(([x, z], n) => {
    const [bx, bz] = sides[(n + 1) % sides.length]
    const along = ([px, pz]: [number, number]) => px * (bz - z) + pz * (x - bx)
    const [one, other] = [box.map(along), shape.map(along)]
    return Math.max(...one) > Math.min(...other) + 1e-9 && Math.max(...other) > Math.min(...one) + 1e-9
  }))
}
