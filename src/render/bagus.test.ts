/// <reference types="node" />
import { readFileSync } from 'node:fs'

type Gltf = {
  animations: { name: string; channels: { target: { node: number; path: string }; sampler: number }[]; samplers: { output: number }[] }[]
  nodes: { name: string }[]
  accessors: { bufferView: number; byteOffset?: number; count: number; type: string }[]
  bufferViews: { byteOffset?: number }[]
}

const file = readFileSync('public/models/bagus.glb')
const jsonLength = file.readUInt32LE(12)
const gltf = JSON.parse(file.toString('utf8', 20, 20 + jsonLength)) as Gltf
const data = 20 + jsonLength + 8

test('bagus.glb has the two animations the game plays', () =>
  expect(gltf.animations.map((a) => a.name).sort()).toEqual(['Idle', 'Walk']))

test('Walk moves the arms and legs', () => {
  const walk = gltf.animations.find((a) => a.name === 'Walk')!
  const moved = new Set(walk.channels.map((c) => gltf.nodes[c.target.node].name))
  for (const part of ['LegL', 'LegR', 'ShinL', 'ShinR', 'ArmL', 'ArmR']) expect(moved).toContain(part)
})

test.each(['Idle', 'Walk'])('%s ends in the pose it starts with, so it loops without a jump', (name) => {
  const clip = gltf.animations.find((a) => a.name === name)!
  for (const { sampler } of clip.channels) {
    const out = gltf.accessors[clip.samplers[sampler].output]
    const size = out.type === 'VEC4' ? 4 : 3
    const start = data + (gltf.bufferViews[out.bufferView].byteOffset ?? 0) + (out.byteOffset ?? 0)
    const pose = (i: number) => Array.from({ length: size }, (_, k) => file.readFloatLE(start + (i * size + k) * 4))
    pose(out.count - 1).forEach((v, k) => expect(v).toBeCloseTo(pose(0)[k], 4))
  }
})
