import { shapeGround } from './ground'

function worker() {
  const made = { sent: [] as string[], closed: false, onmessage: null as null | ((e: { data: unknown }) => void), onerror: null as null | ((e: { message: string }) => void), postMessage: (text: string) => void made.sent.push(text), terminate: () => void (made.closed = true) }
  return made
}

test('the map goes to a worker, which tells how far it is, and hands the ground back', async () => {
  const fake = worker()
  const told: unknown[] = []
  const shaped = shapeGround('<svg/>', (...telling) => void told.push(telling), () => fake as unknown as Worker)
  expect(fake.sent).toEqual(['<svg/>'])
  fake.onmessage!({ data: { task: 'cut', done: 1, total: 4 } })
  fake.onmessage!({ data: { polygon: { vertices: [] } } })
  expect(await shaped).toEqual({ vertices: [] })
  expect(told).toEqual([['cut', 1, 4]])
  expect(fake.closed).toBe(true)
})

test.each(['onmessage', 'onerror'] as const)('a worker that fails, told through %s, says why and is closed', async (way) => {
  const fake = worker()
  const shaped = shapeGround('<svg/>', () => {}, () => fake as unknown as Worker)
  if (way === 'onmessage') fake.onmessage!({ data: { error: 'no zoning layer' } })
  else fake.onerror!({ message: 'no zoning layer' })
  await expect(shaped).rejects.toThrow('no zoning layer')
  expect(fake.closed).toBe(true)
})
