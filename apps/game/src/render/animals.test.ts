/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { HABITS } from '../world/herd'
import type { Animal } from '../world/pasture'

const read = (name: string) => {
  const file = readFileSync(`public/models/${name}.glb`)
  return JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
}

test.each(Object.keys(HABITS) as Animal[])('%s.glb stands on the ground, walks on its legs and moves its head', (name) => {
  const { animations, nodes, meshes, accessors } = read(name)
  expect(animations.map((a: any) => a.name).sort()).toEqual(['Idle', 'Walk'])
  for (const clip of animations) {
    const moved = clip.channels.map((c: any) => nodes[c.target.node].name)
    expect(moved).toContain('Head')
    expect(moved.filter((n: string) => n.startsWith('Leg'))).toHaveLength(name === 'chicken' || name === 'duck' ? 2 : 4)
  }
  let [low, long] = [Infinity, 0]
  const visit = (n: number, y: number, z: number) => {
    const { translation: t = [0, 0, 0], mesh, children = [] } = nodes[n]
    if (mesh !== undefined) for (const p of meshes[mesh].primitives) {
      const { min, max } = accessors[p.attributes.POSITION]
      low = Math.min(low, y + t[1] + min[1])
      long = Math.max(long, z + t[2] + max[2])
    }
    for (const c of children) visit(c, y + t[1], z + t[2])
  }
  visit(nodes.findIndex((n: any) => n.name.toLowerCase() === name), 0, 0)
  expect(Math.abs(low)).toBeLessThan(0.03)
  expect(Math.abs(long - HABITS[name].half)).toBeLessThan(0.3) // the herd keeps them clear by this
})
