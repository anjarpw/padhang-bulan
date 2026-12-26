// the areas as they are written: the setup has loaded the maps, which moves ways in and out onto what is drawn
vi.resetModules()
const { AREAS } = await import('./regions')
const { desa } = await import('./regions/desa')
const { applySizes, resized } = await import('./size')

const bytes = (text: string) => new TextEncoder().encode(text)
const village = (id: string) => id === 'desa' // the one drawn from a polygon
const sized = (files: Record<string, string>) => async (path: string) => {
  if (!(path in files)) throw new Error('not found')
  return bytes(files[path])
}

test('a resized village keeps its north-west corner, has 20 tiles of padding, and its edge exits move with the edges', () => {
  const spec = resized(desa, { N: 9, M: 8 })
  expect(spec.bounds).toEqual({ x: -20, z: 0, w: 90, d: 80 })
  expect(spec.margin).toBe(20)
  const doors = (to: string) => to.startsWith('rumah')
  expect(spec.exits.filter((e) => !doors(e.to)).map((e) => [e.to, e.area.x, e.area.z])).toEqual([
    ['hutan', -20, 48], ['pantai', 69, 48], ['bukit', 35, 0], ['lembah', 35, 79],
  ])
  expect(spec.exits.filter((e) => doors(e.to))).toEqual(desa.exits.filter((e) => doors(e.to)))
})

test('the size saved with the village is applied to it, and to the ways into it', async () => {
  const specs = structuredClone(AREAS)
  const held = specs.desa
  await applySizes(specs, sized({ 'maps/desa/size.json': '{"N":9,"M":8}' }), village)
  expect(specs.desa).toBe(held) // the screens hold on to it
  expect(held.bounds.w).toBe(90)
  expect(specs.pantai.exits[0].at).toEqual({ x: 68, z: 48 })
  expect(specs.lembah.exits[0].at).toEqual({ x: 35, z: 78 })
  expect(specs.hutan.exits[0].at).toEqual({ x: -19, z: 48 })
  expect(specs.hutan.bounds).toEqual(AREAS.hutan.bounds)
})

test('an area with no saved size stays as it is, and a broken size is an error', async () => {
  const specs = structuredClone(AREAS)
  await applySizes(specs, sized({}), village)
  await applySizes(specs, sized({ 'maps/desa/size.json': '<!doctype html>' }), village) // a server's page for a missing file
  expect(specs.desa.bounds).toEqual(AREAS.desa.bounds)
  await expect(applySizes(specs, sized({ 'maps/desa/size.json': '{"N":0}' }), village)).rejects.toThrow(/size/)
})
