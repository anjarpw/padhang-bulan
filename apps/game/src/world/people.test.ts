import { VILLAGERS } from '../llm/character/villagers'
import type { Person } from './layout'
import { personNear, TALKING } from './people'
import { regionOf, SPECS } from './regions'

test('Ajeng and Pak Darto stand a short walk from the start, on free ground', () => {
  const { start, people = [] } = SPECS.desa
  expect(people.map((p) => p.name)).toEqual(['Ajeng', 'Pak Darto'])
  const region = regionOf('desa')
  // every tile he gets to, by how many steps
  const steps = new Map([[`${start.x},${start.z}`, 0]])
  const queue = [start]
  for (const from of queue) {
    const n = steps.get(`${from.x},${from.z}`)!
    if (n >= 20) continue
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const to = { x: from.x + dx, z: from.z + dz }
      if (steps.has(`${to.x},${to.z}`) || !region.canStep(from, to)) continue
      steps.set(`${to.x},${to.z}`, n + 1)
      queue.push(to)
    }
  }
  for (const person of people) {
    expect(personNear([person], start)).toBeNull() // no chat before he takes a step
    expect(region.standingLevel(person.at)).toBeNull() // nobody walks through them
    expect(Math.min(...queue.filter((t) => personNear([person], t)).map((t) => steps.get(`${t.x},${t.z}`)!))).toBeLessThanOrEqual(6)
    expect(VILLAGERS[person.model]).toBeDefined()
  }
})

test('the nearest one is talked with, and nobody from afar', () => {
  const person = (name: string, x: number): Person => ({ name, model: name, at: { x, z: 0 }, facing: 'S' })
  const people = [person('a', 0), person('b', 3)]
  expect(personNear(people, { x: 2, z: 0 })?.name).toBe('b')
  expect(personNear(people, { x: 3 + TALKING + 0.1, z: 0 })).toBeNull()
  expect(personNear(undefined, { x: 0, z: 0 })).toBeNull()
})
