/** Numbers from 0 to 1 that look random, and are the same every time for the same seed. */
export function randomFrom(seed: number): () => number {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** The same tile always gives the same numbers, whichever piece of ground it is built with. */
export function randomAt(x: number, z: number): () => number {
  const random = randomFrom(((((x * 73856093) ^ (z * 19349663)) >>> 0) % 2147483646) + 1)
  random()
  random()
  return random
}
