import { Herd, HABITS } from './herd'
import { middlesOf, within, type Pasture } from './pasture'

const flat = () => 0
const kinds: Pasture[] = [
  { animal: 'cow', count: 4, around: 'soil', at: [0.5, 0.5], radius: 5 },
  { animal: 'horse', count: 3, around: 'hay', at: [0.5, 0.5], radius: 8 },
  { animal: 'chicken', count: 6, around: 'hay', at: [0.5, 0.5], radius: 5 },
  { animal: 'duck', count: 5, around: 'pond', at: [0.5, 0.5], radius: 5 },
  { animal: 'pig', count: 4, around: 'mud', at: [0.5, 0.5], radius: 5 },
  { animal: 'lamb', count: 5, around: 'grass', at: [0.5, 0.5], radius: 5 },
]
const from = ({ at }: Pasture, a: { x: number; z: number }) => Math.hypot(a.x - at[0], a.z - at[1])

test.each(kinds)('$animal: they roam, rest, and never leave the pasture', (pasture) => {
  const herd = new Herd(pasture, middlesOf(pasture, flat))
  expect(herd.animals).toHaveLength(pasture.count)
  const start = herd.animals.map(({ x, z }) => ({ x, z }))
  const strayed = herd.animals.map(() => 0)
  let [moving, resting] = [0, 0]
  for (let i = 0; i < 60 * 120; i++) {
    herd.update(1 / 60, null)
    herd.animals.forEach((a, n) => {
      expect(from(pasture, a)).toBeLessThanOrEqual(pasture.radius - 0.7)
      strayed[n] = Math.max(strayed[n], Math.hypot(a.x - start[n].x, a.z - start[n].z))
      if (a.moving) moving++
      else resting++
    })
  }
  for (const far of strayed) expect(far).toBeGreaterThan(1)
  expect(moving).toBeGreaterThan(0)
  expect(resting).toBeGreaterThan(0)
})

test.each(kinds.filter((k) => k.around === 'hay'))('$animal: they walk around the haystacks, even after a long pause', (pasture) => {
  const stacks = middlesOf(pasture, flat)
  const herd = new Herd(pasture, stacks)
  for (let i = 0; i < 4000; i++) {
    herd.update(i % 5 ? 1 / 30 : 0.25, null)
    for (const a of herd.animals) for (const s of stacks) {
      expect(within(s.rim!, a.x, a.z)).toBe(false)
    }
  }
})

test.each(['duck', 'pig'])('a %s spends time in its pond, and out of it', (name) => {
  const pasture = kinds.find((k) => k.animal === name)!
  const [pond] = middlesOf(pasture, flat)
  const herd = new Herd(pasture, [pond])
  let [wet, dry] = [0, 0]
  for (let i = 0; i < 60 * 120; i++) {
    herd.update(1 / 60, null)
    for (const a of herd.animals) if (herd.wades(a)) wet++; else dry++
  }
  expect(wet / (wet + dry)).toBeGreaterThan(0.2)
  expect(dry / (wet + dry)).toBeGreaterThan(0.2)
})

test.each(kinds)('$animal: one steps aside when Bagus stands next to it', (pasture) => {
  const herd = new Herd(pasture, middlesOf(pasture, flat))
  const [a] = herd.animals
  const bagus = { x: a.x + 0.4, z: a.z }
  for (let i = 0; i < 60 * 6; i++) {
    herd.update(1 / 60, bagus)
    expect(from(pasture, a)).toBeLessThanOrEqual(pasture.radius - 0.7)
  }
  expect(Math.hypot(a.x - bagus.x, a.z - bagus.z)).toBeGreaterThan(HABITS[pasture.animal].half + 0.5)
})

test.each(kinds)('$animal: no two stand in each other', (pasture) => {
  const herd = new Herd(pasture, middlesOf(pasture, flat))
  const least = HABITS[pasture.animal].half * 1.2
  for (let i = 0; i < 30 * 120; i++) {
    // Bagus walks round and round through them for the first half
    herd.update(1 / 30, i < 1800 ? { x: 0.5 + 2.5 * Math.cos(i / 40), z: 0.5 + 2.5 * Math.sin(i / 40) } : null)
    herd.animals.forEach((a, n) => herd.animals.slice(n + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(least)))
  }
})
