import { crossings, settler, wayOut } from './drawn'
import { Region } from './map'
import { SPECS } from './regions'

/** A drawn map: `.` road, `w` water that can be waded, `~` water that can't, a space land that can't be walked on. */
function drawn(rows: string[]) {
  const at = (x: number, z: number) => rows[Math.floor(z)]?.[Math.floor(x)] ?? ' '
  return {
    area: { x: 0, z: 0, w: rows[0].length, d: rows.length },
    open: (x: number, z: number) => at(x, z) === '.' || at(x, z) === 'w',
    wet: (x: number, z: number) => at(x, z) === 'w' || at(x, z) === '~',
  }
}
const bridges = (rows: string[]) => {
  const { area, open, wet } = drawn(rows)
  return crossings(area, open, wet)
}
const bank = '        ~~~~        '
const road = '........~~~~........'

test('a road cut by a river gets one bridge, along its middle, a tile onto the road at each side', () => {
  expect(bridges([bank, bank, road, road, road, bank, bank])).toEqual([{ x: 10, z: 3.5, degrees: 0, length: 6 }])
})

test('a road that only wades through the water is bridged too', () => {
  const ford = '........wwww........'
  expect(bridges([bank, bank, ford, ford, ford, bank, bank])).toEqual([{ x: 10, z: 3.5, degrees: 0, length: 6 }])
})

test('each cut gets its own bridge', () => {
  const rows = [bank, road, road, road, bank, bank, bank, bank, bank, road, road, road, bank]
  expect(bridges(rows).map((b) => b.z)).toEqual([2.5, 10.5])
})

test('no bridge leads nowhere, or over dry land', () => {
  const end = '........~~~~        '
  expect(bridges([bank, end, end, end, bank])).toEqual([])
  const gap = '........    ........'
  expect(bridges([gap, gap, gap])).toEqual([])
})

test('a bridge can run at 45 degrees', () => {
  // a road from north west to south east, with a river across it
  const rows = Array.from({ length: 24 }, (_, z) => Array.from({ length: 24 }, (_, x) => {
    const water = Math.abs(x + z - 23) <= 3
    if (Math.abs(x - z) <= 1) return water ? '~' : '.'
    return water ? '~' : ' '
  }).join(''))
  const [bridge, ...others] = bridges(rows)
  expect([others, bridge.degrees, bridge.x, bridge.z]).toEqual([[], 45, 12, 12])
})

/** A region that is walkable where the rows have road. */
function region(rows: string[]) {
  const { area, open } = drawn(rows)
  return new Region({ ...SPECS.desa, bounds: area, margin: 0, height: () => 0, walkable: open, objects: [], exits: [] })
}

test('a start that is fine stays where it is', () => {
  expect(settler(region(['.....', '.....', '.....']))({ x: 4, z: 0 })).toEqual({ x: 4, z: 0 })
})

test('a start off the walkable ground moves to the nearest roomy tile of the largest piece', () => {
  const islet = ['... ........', '... ........', '... ........', '            ']
  const settle = settler(region(islet))
  expect(settle({ x: 1, z: 1 })).toEqual({ x: 5, z: 1 })
  expect(settle({ x: 6, z: 3 })).toEqual({ x: 6, z: 1 })
})

/** The tiles of drawn ground, and where a way out on an edge of it goes. */
function outOf(rows: string[], facing: 'N' | 'E' | 'S' | 'W', x: number, z: number) {
  const { area, open } = drawn(rows)
  const ground = new Set<string>()
  for (let j = 0; j < area.d; j++) for (let i = 0; i < area.w; i++) if (open(i, j)) ground.add(`${i},${j}`)
  const upright = facing === 'W' || facing === 'E'
  return wayOut(area, { area: { x, z, w: upright ? 1 : 2, d: upright ? 2 : 1 }, facing }, ground)
}

const field = [
  '              ...   ',
  '              ...   ',
  '....................',
  '....................',
  '              ...   ',
  '              ...   ',
  '  ....        ...   ',
  '  ....        ...   ',
]

test('a way out moves to where a road reaches its edge, as wide as the road, with the way in just inside', () => {
  expect(outOf(field, 'N', 5, 0)).toEqual({ area: { x: 14, z: 0, w: 3, d: 1 }, inside: { x: 15, z: 1 } })
  expect(outOf(field, 'E', 19, 6)).toEqual({ area: { x: 19, z: 2, w: 1, d: 2 }, inside: { x: 18, z: 2 } })
})

test('of the roads that reach an edge, the nearest is taken', () => {
  expect(outOf(field, 'S', 3, 7)!.area).toEqual({ x: 2, z: 7, w: 4, d: 1 })
  expect(outOf(field, 'S', 17, 7)!.area).toEqual({ x: 14, z: 7, w: 3, d: 1 })
})

test('a way out on wide open ground keeps its width and its place', () => {
  const open = Array.from({ length: 4 }, () => '.'.repeat(20))
  expect(outOf(open, 'N', 5, 0)!.area).toEqual({ x: 5, z: 0, w: 2, d: 1 })
})

test('a road that stops just short of an edge still leads out; one that stops well short does not', () => {
  const short = (gap: number) => Array.from({ length: 3 }, () => ' '.repeat(gap) + '.'.repeat(20 - gap))
  expect(outOf(short(2), 'W', 0, 0)!.area).toEqual({ x: 2, z: 0, w: 1, d: 3 })
  expect(outOf(short(3), 'W', 0, 0)).toBeNull()
})

test('a door away from the edges stays where it is', () => {
  expect(outOf(field, 'N', 14, 4)).toBeNull()
})

test('someone put down beside a narrow road is put on it, not at a roomier place far off', () => {
  const rows = ['...            ', '...            ', '...............', '               ']
  expect(settler(region(rows))({ x: 12, z: 1 })).toEqual({ x: 12, z: 2 })
})
