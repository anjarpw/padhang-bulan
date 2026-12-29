/** The rules of the bridge quest. They alone decide when Pak Darto changes his mind. */
import type { GameState } from './types'

/** What can win him over: the fish stay safe, or the village gains from the bridge. */
export type Argument = 'protects_fish' | 'benefits_village'

const CLOSE = 2 // hearts he needs for Bagus before he agrees

/** Pak Darto takes in a good argument. It takes both, from someone he likes, to win his support. */
export function hearArgument(s: GameState, argument: Argument): GameState {
  if (s.bridge.stance === 'supports') return s
  const protects = s.bridge.protects || argument === 'protects_fish'
  const benefit = s.bridge.benefit || argument === 'benefits_village'
  const won = protects && benefit && s.villagers.darto.hearts >= CLOSE
  return { ...s, bridge: { ...s.bridge, protects, benefit, stance: won ? 'supports' : protects ? 'unsure' : s.bridge.stance } }
}
