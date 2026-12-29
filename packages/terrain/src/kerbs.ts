/**
 * Raised ground: each kind of ground may stand higher than the bare ground, and climbs to its height in a steep bank
 * from wherever it meets lower ground. Places are in tiles, and heights in units, which are as long as a tile.
 */

export type Corner = [number, number]
type Edge = { a: Corner; b: Corner; low: number }

const FINE = 1.5 // the longest a side by a raised edge may be, so that the bank follows it
const STEEP = 1.5 // how much a bank rises for each tile across

const fromSide = (x: number, z: number, [ax, az]: Corner, [bx, bz]: Corner) => {
  const [dx, dz] = [bx - ax, bz - az]
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - ax - t * dx, z - az - t * dz)
}

/** `heights[n]` is how high triangle `n` of `triangles` stands. */
export function kerbsOf(triangles: Corner[][], heights: number[]) {
  // where two triangles that stand at different heights share a side
  const sides = new Map<string, { a: Corner; b: Corner; low: number; high: number }>()
  triangles.forEach((t, n) => t.forEach((a, i) => {
    const b = t[(i + 1) % 3]
    const [from, to] = [a.join(), b.join()]
    const key = from < to ? `${from} ${to}` : `${to} ${from}`
    const side = sides.get(key)
    if (!side) sides.set(key, { a, b, low: heights[n], high: heights[n] })
    else [side.low, side.high] = [Math.min(side.low, heights[n]), Math.max(side.high, heights[n])]
  }))
  const edges: Edge[] = [...sides.values()].filter((s) => s.high > s.low)
  const reach = heights.reduce((most, h) => Math.max(most, h), 0) / STEEP // the widest a bank can be

  /** The edges that pass through each tile. */
  const tiles = new Map<string, Edge[]>()
  for (const edge of edges) {
    const [xs, zs] = [0, 1].map((k) => [edge.a[k], edge.b[k]])
    for (let x = Math.floor(Math.min(...xs)); x <= Math.floor(Math.max(...xs)); x++) {
      for (let z = Math.floor(Math.min(...zs)); z <= Math.floor(Math.max(...zs)); z++) {
        const found = tiles.get(`${x},${z}`)
        if (found) found.push(edge)
        else tiles.set(`${x},${z}`, [edge])
      }
    }
  }
  const some = (x: number, z: number, far: number, test: (edge: Edge) => void) => {
    for (let i = Math.floor(x - far); i <= Math.floor(x + far); i++) {
      for (let j = Math.floor(z - far); j <= Math.floor(z + far); j++) tiles.get(`${i},${j}`)?.forEach(test)
    }
  }

  /** How high the banks near a point would have it, or Infinity with no edge near. */
  const climb = (x: number, z: number) => {
    let up = Infinity
    some(x, z, reach, (e) => { up = Math.min(up, e.low + STEEP * fromSide(x, z, e.a, e.b)) })
    return up
  }

  /** How high a point stands, on ground that goes as high as `own` away from any edge. */
  const at = (x: number, z: number, own: number) => (own > 0 ? Math.min(own, climb(x, z)) : 0)

  /** Whether a side is long, and near enough to an edge to climb somewhere along it. */
  const coarse = (a: Corner, b: Corner) => {
    const long = Math.hypot(a[0] - b[0], a[1] - b[1])
    if (long <= FINE) return false
    const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    let near = false
    some(x, z, long / 2 + reach, (e) => { near ||= fromSide(x, z, e.a, e.b) < long / 2 + reach })
    return near
  }

  /**
   * A triangle cut until no side of it is coarse. Whether a side is cut depends on that side alone, so that the
   * triangles that share it are cut alike, and no gap opens between them.
   */
  const cut = (t: Corner[]): Corner[][] => {
    const marked = t.map((a, i) => coarse(a, t[(i + 1) % 3]))
    const count = marked.filter(Boolean).length
    if (count === 0) return [t]
    // turned so that the first side is cut, and with two, the first and second
    const turn = count === 1 ? marked.indexOf(true) : count === 2 ? (marked.indexOf(false) + 1) % 3 : 0
    const [p, q, r] = [0, 1, 2].map((i) => t[(turn + i) % 3])
    const middle = (a: Corner, b: Corner): Corner => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    const [pq, qr, rp] = [middle(p, q), middle(q, r), middle(r, p)]
    const parts = count === 1 ? [[p, pq, r], [pq, q, r]]
      : count === 2 ? [[pq, q, qr], [p, pq, qr], [p, qr, r]]
      : [[p, pq, rp], [pq, q, qr], [rp, qr, r], [pq, qr, rp]]
    return parts.flatMap(cut)
  }

  /** A small triangle parted where its bank reaches the top, into pieces that are all bank or all flat. */
  const parted = (t: Corner[], own: number): { points: Corner[]; bank?: true }[] => {
    // how far each corner is above the top, had the bank kept on climbing
    const over = t.map(([x, z]) => Math.min(climb(x, z), own + 1) - own)
    const low = over.map((v) => v < -1e-6)
    const count = low.filter(Boolean).length
    if (count === 0) return [{ points: t }]
    if (count === 3) return [{ points: t, bank: true }]
    const lone = low.indexOf(count === 1) // the corner that is on the other side from the two others
    const [a, b, c] = [0, 1, 2].map((i) => t[(lone + i) % 3])
    const [ua, ub, uc] = [0, 1, 2].map((i) => over[(lone + i) % 3])
    /** Where the side from `a` to another corner reaches the top. */
    const top = (to: Corner, u: number): Corner => [0, 1].map((k) => a[k] + ((to[k] - a[k]) * ua) / (ua - u)) as Corner
    const [ab, ac] = [top(b, ub), top(c, uc)]
    const piece = (points: Corner[], bank: boolean) => (bank ? { points, bank: true as const } : { points })
    return [piece([a, ab, ac], low[lone]), piece([ab, b, c], !low[lone]), piece([ab, c, ac], !low[lone])]
      .filter(({ points: [p, q, r] }) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) > 1e-9)
  }

  /** The pieces to draw a triangle as, which stands `own` high away from any edge. */
  const pieces = (t: Corner[], own: number) => cut(t).flatMap((part) => (own > 0 ? parted(part, own) : [{ points: part }]))

  return { at, pieces }
}
