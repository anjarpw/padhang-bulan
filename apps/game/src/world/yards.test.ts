// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { loadMaps, regionOf, SPECS } from './regions'
import { readSvg } from '@padhang/terrain/svgMap'
import { contains, intersect, piecesOf, regionOfPiece } from '@padhang/terrain/shapes'
import { decodeGif } from '@padhang/terrain/gif'
import { dots } from '@padhang/terrain/groundMap'
import { KINDS } from '@padhang/terrain/zones'

test('every house of the village has a fenced yard, and the three homes can still be reached', async () => {
  await loadMaps(async (p) => new Uint8Array(await readFile(`public/${p}`)))
  const region = regionOf('desa')
  const houses = region.objects.filter((o) => o.kind === 'house')
  const fences = region.objects.filter((o) => o.kind === 'fence')
  // looking out of each house, fence is met on at least three sides: the fourth may be the way in
  const fenced = new Set(fences.flatMap((f) => f.solid!.map((t) => `${t.x},${t.z}`)))
  for (const h of houses) {
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) =>
      Array.from({ length: 80 }, (_, i) => i / 2).some((far) => fenced.has(`${Math.floor(h.at!.x + dx * far)},${Math.floor(h.at!.z + dz * far)}`)))
    expect(sides.length, h.id).toBeGreaterThanOrEqual(3)
  }
  // and no fence takes any of a road
  const { map } = readSvg(await readFile('public/maps/desa/map.svg', 'utf8'))
  const roads = map.zones.get(KINDS.indexOf('gravel'))!
  const onRoad = fences.flatMap((f) => f.solid!).filter((t) => contains(roads, t.x + 0.5 - region.land.x, t.z + 0.5 - region.land.z))
  expect(onRoad.map((t) => `${t.x},${t.z}`)).toEqual([])
  const seen = new Set([`${region.spec.start.x},${region.spec.start.z}`])
  const open = [region.spec.start]
  while (open.length) {
    const t = open.pop()!
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: t.x + dx, z: t.z + dz }
      if (!seen.has(`${n.x},${n.z}`) && region.canStep(t, n)) {
        seen.add(`${n.x},${n.z}`)
        open.push(n)
      }
    }
  }
  const homes = SPECS.desa.exits.filter((e) => e.to.startsWith('rumah'))
  expect(homes).toHaveLength(3)
  for (const { to, area } of homes) expect([0, 1].some((i) => seen.has(`${area.x + i},${area.z + 1}`)), to).toBe(true)
}, 60_000)

test('each yard has one to three trees, the forest has many more, and none stands on a road', async () => {
  await loadMaps(async (p) => new Uint8Array(await readFile(`public/${p}`)))
  const region = regionOf('desa')
  const { map } = readSvg(await readFile('public/maps/desa/map.svg', 'utf8'))
  const zone = (name: string) => map.zones.get(KINDS.indexOf(name as (typeof KINDS)[number]))!
  const planted = async (name: string) => dots(region.land, decodeGif(new Uint8Array(await readFile(`public/maps/desa/${name}.gif`))))
  /** Whether a place of the game is within a region of the map, which counts from the land's corner. */
  const within = (area: Parameters<typeof contains>[0], { x, z }: { x: number; z: number }) => contains(area, x - region.land.x, z - region.land.z)

  const [yard, forest] = [await planted('yard-trees'), await planted('forest-trees')]
  const boxes = piecesOf(intersect(zone('grass'), map.explorable)).map(regionOfPiece)
  for (const h of region.objects.filter((o) => o.kind === 'house')) {
    const box = boxes.find((b) => within(b, h.at!))!
    const mine = yard.filter((t) => within(box, t)).length
    expect(mine, h.id).toBeGreaterThanOrEqual(1)
    expect(mine, h.id).toBeLessThanOrEqual(3)
  }
  expect(forest.length).toBeGreaterThan(yard.length * 3)
  const trees = region.objects.filter((o) => o.kind === 'tree')
  expect(trees.length).toBe(yard.length + forest.length)
  expect(trees.filter((t) => within(zone('gravel'), t.at!)).map((t) => t.id)).toEqual([])
}, 60_000)
