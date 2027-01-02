import { VILLAGERS } from '../llm/character/villagers'
import type { Tile } from '@padhang/terrain/grid'
import type { Person } from './layout'
import { personHit } from './people'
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
    expect(region.standingLevel(person.at)).toBeNull() // nobody walks through them
    const beside = ({ x, z }: Tile) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => personHit([person], { x, z }, dx, dz))
    expect(Math.min(...queue.filter(beside).map((t) => steps.get(`${t.x},${t.z}`)!))).toBeLessThanOrEqual(7)
    expect(VILLAGERS[person.model]).toBeDefined()
  }
})

test('he hits whoever stands where he steps, and nobody he only passes', () => {
  const person: Person = { name: 'a', model: 'a', at: { x: 5, z: 5 }, facing: 'S' }
  expect(personHit([person], { x: 4, z: 5 }, 1, 0)).toBe(person)
  expect(personHit([person], { x: 4, z: 4 }, 1, 1)).toBe(person)
  expect(personHit([person], { x: 4, z: 5 }, 0, 1)).toBeNull()
  expect(personHit([person], { x: 3, z: 5 }, 1, 0)).toBeNull()
  expect(personHit(undefined, { x: 4, z: 5 }, 1, 0)).toBeNull()
  // flush with their tile, which is as near as he gets
  expect(personHit([person], { x: 4.25, z: 5 }, 1, 0)).toBe(person)
})
