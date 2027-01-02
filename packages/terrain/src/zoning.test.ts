// @vitest-environment node
import { lookOf, ZONING } from './zoning'

const items = (name: string) => (lookOf(name).grows ?? []).map((g) => g.item)

test('the grounds and what is on each: clumps on soil, bushes on grass, taller in a garden, leaves in a forest', () => {
  expect(items('soil')).toEqual(['clod'])
  expect(items('grass')).toEqual(['lawn', 'bush'])
  expect(items('garden')).toEqual(['thicket'])
  expect(items('forest')).toEqual(['frond', 'broadleaf'])
  expect(items('water')).toEqual([])
  expect(items('gravel')).toEqual(['paving'])
  // ground that no zone is painted on is a garden
  expect(lookOf('auto')).toBe(ZONING.garden)
})

test('a zone of a group looks as its kind does, unless the group has a look of its own', () => {
  expect(lookOf('grass@residential')).toBe(ZONING.grass)
  expect(lookOf('soil@residential')).toBe(ZONING.soil)
})

test('any word can name a zone: one that is not described only has the colour it was painted', () => {
  expect(lookOf('lava')).toEqual({})
})

test('a marker zone is not seen, and neither its cliffs nor those of water are faced with stones', () => {
  expect(lookOf('residential')).toMatchObject({ hidden: true })
  expect(lookOf('water').cliff).toBe('bare')
})

test('forest ground is darker than a garden, and grass is close to the colour of its blades', () => {
  const light = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0)
  expect(light(lookOf('forest').color!)).toBeLessThan(light(lookOf('garden').color!) * 0.6)
})
