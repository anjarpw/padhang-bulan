/**
 * The set of edges that the constraint library still has to look at. Its own is gone through from end to end,
 * every edge of the mesh, after each side it puts in, which on a large map was most of the time that loading
 * took. This one skips the empty stretches, and is gone through in the same order, so the triangles are the same.
 */
import type Constrainautor from '@kninnug/constrainautor'
import type Delaunator from 'delaunator'

const SHORT = 6 // bits of a number within a short stretch: 64 numbers
const LONG = 12 // and within a long one: 64 short stretches

export class Marks {
  private held: Uint8Array
  /** How many are held in each stretch. */
  private short: Uint8Array
  private long: Uint16Array

  constructor(length: number) {
    this.held = new Uint8Array(length)
    this.short = new Uint8Array((length >> SHORT) + 1)
    this.long = new Uint16Array((length >> LONG) + 1)
  }

  has(n: number) {
    return this.held[n] === 1
  }

  add(n: number) {
    this.set(n, true)
    return this
  }

  delete(n: number) {
    this.set(n, false)
    return this
  }

  set(n: number, value: boolean) {
    if (this.has(n) !== value) {
      const by = value ? 1 : -1
      this.held[n] = value ? 1 : 0
      this.short[n >> SHORT] += by
      this.long[n >> LONG] += by
    }
    return value
  }

  /** What is added ahead of the one in hand is come to as well, and what is taken out is not. */
  forEach(fn: (n: number) => void) {
    const { held, short, long } = this
    for (let l = 0; l < long.length; l++) {
      for (let s = l << (LONG - SHORT); long[l] && s < (l + 1) << (LONG - SHORT); s++) {
        for (let n = s << SHORT; short[s] && n < (s + 1) << SHORT; n++) if (held[n]) fn(n)
      }
    }
    return this
  }
}

/** Gives a new constraint library, before its first side, the quicker set. */
export function quicken(constrained: Constrainautor, { triangles }: Delaunator<ArrayLike<number>>): void {
  constrained.flips = new Marks(triangles.length) as unknown as Constrainautor['flips']
}
