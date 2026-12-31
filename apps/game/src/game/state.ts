import { newBags } from './items'
import type { Analysis, FeelingKind, GameState, Villager, VillagerId } from './types'

const DAY = 24 * 60
const MORNING = 6 * 60

function villager(id: VillagerId, hearts: number): Villager {
  return { id, hearts, kindDay: null, feeling: { kind: 'calm', untilDay: 0 }, recent: [], facts: [], knows: [] }
}

export function newGame(): GameState {
  return {
    version: 1,
    clock: MORNING,
    villagers: { darto: villager('darto', 2), desi: villager('desi', 1), ratna: villager('ratna', 1) },
    bridge: { stance: 'against', protects: false, benefit: false, status: 'planned' },
    bags: newBags(),
    offer: null,
    haggles: {},
    outings: [],
    plannedWith: null,
  }
}

/** A day runs from 06:00 to 06:00. */
export function today(s: GameState): number {
  return Math.floor((s.clock - MORNING) / DAY) + 1
}

export function minuteOfDay(s: GameState): number {
  return Math.floor(s.clock) % DAY
}

export function feelingOf(s: GameState, id: VillagerId): FeelingKind {
  const { kind, untilDay } = s.villagers[id].feeling
  return today(s) < untilDay ? kind : 'calm'
}

export function analysis(over: Partial<Analysis> = {}): Analysis {
  return {
    tone: 'neutral',
    aboutBridge: false,
    protectsFish: false,
    bridgeBenefit: false,
    pressures: false,
    invitesToGarden: false,
    asksAboutDesi: false,
    apologizes: false,
    outingAnswer: 'none',
    ...over,
  }
}
