/** Numbers from 0 to 1 that look random, and are the same every time for the same seed. */
export function randomFrom(seed: number): () => number {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
