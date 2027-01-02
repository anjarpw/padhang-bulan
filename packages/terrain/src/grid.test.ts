import { CHUNK, hull, overlaps, touches, visibleArea, widened, type Corners } from './grid'

const view = visibleArea({ x: 50, z: 50 })

test('the visible area is 5 x 5 blocks of 10 x 10 tiles, the center in the middle one', () => {
  expect(view).toEqual({ x: 30, z: 30, w: 50, d: 50 })
  expect(visibleArea({ x: 59, z: 59 })).toEqual(view)
  expect(visibleArea({ x: 60, z: 49 })).toEqual({ x: 40, z: 20, w: 50, d: 50 })
  expect(visibleArea({ x: -1, z: -10 })).toEqual({ x: -30, z: -30, w: 50, d: 50 })
})

test('it starts on the edge of a block', () => {
  for (let at = -25; at < 25; at++) expect(Math.abs(visibleArea({ x: at, z: at }).x % CHUNK)).toBe(0)
})

test('an object is visible when a single tile is inside', () => {
  expect(overlaps({ x: 79, z: 48, w: 10, d: 2 }, view)).toBe(true)
  expect(overlaps({ x: 25, z: 40, w: 6, d: 8 }, view)).toBe(true)
})

test('an object that only touches the edge is hidden', () => {
  expect(overlaps({ x: 80, z: 48, w: 10, d: 2 }, view)).toBe(false)
  expect(overlaps({ x: 24, z: 40, w: 6, d: 8 }, view)).toBe(false)
})

// as the game camera sees flat ground: wider at the far (north) end
const trapezoid: Corners = [[-13, -10], [13, -10], [9, 6], [-9, 6]]

test('a margin pushes every side of a shape out by that many tiles', () => {
  const square: Corners = [[0, 0], [10, 0], [10, 10], [0, 10]]
  expect(widened(square, 2)).toEqual([[-2, -2], [12, -2], [12, 12], [-2, 12]])
  expect(widened([...square].reverse(), 2)).toEqual([[-2, 12], [12, 12], [12, -2], [-2, -2]]) // either way round
  const out = widened(trapezoid, 5)
  trapezoid.forEach(([ax, az], n) => {
    const [bx, bz] = trapezoid[(n + 1) % 4]
    for (const [x, z] of [out[n], out[(n + 1) % 4]]) expect(Math.abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) / Math.hypot(bx - ax, bz - az)).toBeCloseTo(5)
  })
})

test('an area is in a shape when some of it is inside, not merely inside the box around the shape', () => {
  expect(touches({ x: -2, z: -2, w: 4, d: 4 }, trapezoid)).toBe(true) // inside
  expect(touches({ x: 10, z: -10, w: 10, d: 10 }, trapezoid)).toBe(true) // across a side
  expect(touches({ x: -40, z: -40, w: 80, d: 80 }, trapezoid)).toBe(true) // around it
  expect(touches({ x: 11, z: 3, w: 2, d: 3 }, trapezoid)).toBe(false) // beside a slanted side
  expect(touches({ x: 13, z: -5, w: 5, d: 5 }, trapezoid)).toBe(false) // past the widest point
  expect(touches({ x: -2, z: 6, w: 4, d: 4 }, trapezoid)).toBe(false) // only touches the edge
})

test('the hull of some points is the convex shape round them, with no point twice and none along a side', () => {
  const square: Corners = [[0, 0], [10, 0], [10, 10], [0, 10]]
  const shape = hull([...square, [5, 5], [5, 0], [10, 10], [0, 0]])
  expect(shape).toHaveLength(4)
  expect([...shape].sort()).toEqual([...square].sort())
  expect(widened(shape, 1).flat().every(Number.isFinite)).toBe(true)
  // two trapezoids, one further off than the other
  const both = hull([...trapezoid, ...trapezoid.map(([x, z]): [number, number] => [x * 1.5, z * 1.5 - 12])])
  for (const [x, z] of trapezoid) expect(touches({ x: x - 0.1, z: z - 0.1, w: 0.2, d: 0.2 }, both)).toBe(true)
  expect(both.length).toBeGreaterThanOrEqual(4)
  expect(both.length).toBeLessThanOrEqual(8)
})
