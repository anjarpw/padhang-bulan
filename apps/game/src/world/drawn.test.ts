import { crossings, settler } from './drawn'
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
