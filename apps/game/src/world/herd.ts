/** How the animals of a pasture move about: they stroll, stop to graze, and step aside for Bagus. */
import { randomAt } from '@padhang/terrain/random'
import type { MapObject } from './layout'
import { within, type Animal, type Pasture } from './pasture'

/**
 * `half` is from the middle of its body to its nose, in tiles. `speed` is in tiles a second, `stride` the seconds
 * that two steps take, and `rest` the least and most seconds it stands still.
 */
export const HABITS: Record<Animal, { half: number; speed: number; stride: number; rest: [number, number]; wades?: boolean }> = {
  cow: { half: 1, speed: 0.5, stride: 1.5, rest: [5, 14] },
  horse: { half: 1, speed: 0.85, stride: 1.2, rest: [4, 11] },
  pig: { half: 0.5, speed: 0.5, stride: 0.75, rest: [3, 9], wades: true },
  lamb: { half: 0.4, speed: 0.6, stride: 0.7, rest: [2, 8] },
  chicken: { half: 0.2, speed: 0.7, stride: 0.4, rest: [1, 5] },
  duck: { half: 0.22, speed: 0.45, stride: 0.6, rest: [1, 6], wades: true },
}

type Point = { x: number; z: number }
/** `angle` is where it faces, about the upright: 0 is south. */
export type Beast = Point & { angle: number; moving: boolean; goal: Point | null; rest: number; hurried: boolean }

const SHY = 1 // tiles between Bagus and an animal's nose at which it steps aside
const HURRY = 2.4 // times as fast as it strolls
const TURNING = 3 // radians a second
const TRIES = 24
const EDGE = 0.75 // tiles between the open grass as measured and what stands around it
const SWIM = 0.55 // the chance that one that wades goes to the water next
/** How near the middles of two animals may come, in halves of their length: strolling, and stepping aside. */
const ROOM = 1.7
const CLOSE = 1.3
const STEP = 0.05 // seconds: a longer pause is made up in steps of this

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

/** How near the straight way from a to b gets to a place. */
function passing(a: Point, b: Point, p: Point): number {
  const [dx, dz] = [b.x - a.x, b.z - a.z]
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)))
  return apart(p, { x: a.x + t * dx, z: a.z + t * dz })
}

export class Herd {
  readonly pasture: Pasture
  readonly animals: Beast[] = []
  private readonly middles: MapObject[]
  /** What they walk around: every tile that is taken. */
  private readonly blocks: (Point & { r: number })[]
  private readonly random: () => number
  private readonly middle: Point
  private readonly roam: number

  constructor(pasture: Pasture, middles: MapObject[]) {
    this.pasture = pasture
    this.middles = middles
    const { half, wades } = HABITS[pasture.animal]
    const [x, z] = pasture.at
    this.middle = { x, z }
    this.roam = pasture.radius - EDGE - half
    this.random = randomAt(Math.floor(x) - 1873, Math.floor(z) + 659)
    this.blocks = wades ? [] : middles.flatMap((m) => m.solid ?? []).map((t) => ({ x: t.x + 0.5, z: t.z + 0.5, r: 0.6 + half * 0.7 }))
    for (let n = 0; n < pasture.count; n++) {
      const at = this.pick(null, null)
      this.animals.push({ ...at, angle: this.random() * Math.PI * 2, moving: false, goal: null, rest: this.random() * 4, hurried: false })
    }
  }

  /** The pond or mud pond that an animal is in, if it is in one. */
  wades({ x, z }: Point): MapObject | undefined {
    return this.middles.find((m) => !m.walkable && within(m.rim!, x, z))
  }

  update(seconds: number, bagus: Point | null) {
    const steps = Math.max(1, Math.ceil(seconds / STEP - 1e-9))
    for (let i = 0; i < steps; i++) for (const a of this.animals) this.move(a, seconds / steps, bagus)
  }

  private move(a: Beast, seconds: number, bagus: Point | null) {
    const { half, speed, rest: [least, most] } = HABITS[this.pasture.animal]
    const shied = bagus !== null && apart(a, bagus) < SHY + half
    if (shied && !a.hurried) {
      a.goal = this.pick(a, bagus)
      a.hurried = true
    }
    if (!a.goal) {
      a.moving = false
      a.hurried = false
      a.rest -= seconds
      if (a.rest <= 0) a.goal = this.pick(a, null)
      return
    }
    const stop = (rest: number) => {
      a.goal = null
      a.moving = false
      a.rest = rest
    }
    const away = apart(a, a.goal)
    if (away < 0.03) return stop(least + (most - least) * this.random())
    const wanted = Math.atan2(a.goal.x - a.x, a.goal.z - a.z)
    const off = Math.atan2(Math.sin(wanted - a.angle), Math.cos(wanted - a.angle))
    const pace = a.hurried ? HURRY : 1
    a.angle += Math.sign(off) * Math.min(Math.abs(off), TURNING * pace * seconds)
    a.moving = true
    // it turns first, and sets off as it comes to face the way
    const far = Math.min(away, speed * pace * seconds * Math.max(0, Math.cos(off)) ** 2)
    const next = { x: a.x + ((a.goal.x - a.x) / away) * far, z: a.z + ((a.goal.z - a.z) / away) * far }
    const bumps = this.animals.some((o) => o !== a && apart(next, o) < half * (a.hurried ? CLOSE : ROOM) && apart(next, o) < apart(a, o))
    if (bumps) return stop(0.5 + this.random())
    Object.assign(a, next)
  }

  /** Somewhere it can go in a straight line from where it is, away from `from` if that is given. */
  private pick(a: Beast | null, from: Point | null): Point {
    const { half, wades } = HABITS[this.pasture.animal]
    const water = wades ? this.middles.find((m) => !m.walkable) : undefined
    const swims = this.random() < SWIM
    let best: Point | null = null
    let most = -Infinity
    for (let n = 0; n < TRIES; n++) {
      const [far, round] = [this.roam * Math.sqrt(this.random()), this.random() * Math.PI * 2]
      const p = { x: this.middle.x + far * Math.cos(round), z: this.middle.z + far * Math.sin(round) }
      if (this.blocks.some((b) => (a ? passing(a, p, b) : apart(p, b)) < b.r)) continue
      const room = Math.min(half * 4, ...this.animals.filter((o) => o !== a).flatMap((o) => [apart(p, o), ...(o.goal ? [apart(p, o.goal)] : [])]))
      let good = room / (half * 4) - (room < half * ROOM ? 10 : 0) // on top of another only if there is nowhere else
      if (from && a) good += apart(p, from) + 2 * passing(a, p, from)
      else if (water) good += within(water.rim!, p.x, p.z) === swims ? 1 : 0
      else good += 0.5 * (1 - apart(p, this.middle) / this.roam) // they like what is in the middle
      if (good > most) [best, most] = [p, good]
    }
    return best ?? (a ? { x: a.x, z: a.z } : { x: this.middle.x + this.roam, z: this.middle.z })
  }
}
