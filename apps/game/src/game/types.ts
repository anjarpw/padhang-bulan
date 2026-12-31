import type { Haggle } from './haggle'
import type { Bags, Offer } from './items'

export type VillagerId = 'darto' | 'desi' | 'ratna'
export type Girl = 'desi' | 'ratna'
export type FeelingKind = 'calm' | 'curious' | 'uneasy' | 'jealous' | 'hurt'
export type Stance = 'against' | 'unsure' | 'supports'
export type ChatMessage = { role: 'user' | 'assistant'; content: string }

/** What one villager has heard about an outing, and what Bagus told her about it. */
export type KnownOuting = {
  outingId: number
  heardDay: number
  answer: 'none' | 'admitted' | 'denied'
  answeredDay: number | null
  lieExposed: boolean
  confronted: boolean
}

export type Villager = {
  id: VillagerId
  hearts: number
  /** The last day kind words added a heart. */
  kindDay: number | null
  /** Active while today < untilDay. */
  feeling: { kind: FeelingKind; untilDay: number }
  recent: ChatMessage[]
  facts: string[]
  knows: KnownOuting[]
}

export type Outing = { id: number; day: number; companion: Girl; witnessed: boolean }

export type GameState = {
  version: 1
  /** Minutes since day 1, 00:00. */
  clock: number
  villagers: Record<VillagerId, Villager>
  bridge: {
    stance: Stance
    protects: boolean
    benefit: boolean
    status: 'planned' | 'building' | 'built'
  }
  /** What Bagus and the villagers have with them. */
  bags: Bags
  /** What a villager agreed to hand over or take, until Bagus confirms it. */
  offer: Offer | null
  /** The bargaining that goes on with each villager. */
  haggles: Record<string, Haggle>
  outings: Outing[]
  plannedWith: Girl | null
}

/** What the model understood from one message. It never decides the result. */
export type Analysis = {
  tone: 'kind' | 'neutral' | 'rude'
  aboutBridge: boolean
  protectsFish: boolean
  bridgeBenefit: boolean
  pressures: boolean
  invitesToGarden: boolean
  asksAboutDesi: boolean
  apologizes: boolean
  outingAnswer: 'admits' | 'denies' | 'avoids' | 'none'
}
