import { ajeng } from './ajeng'
import type { Villager } from './conversation'
import { darto } from './darto'

/** Who can be talked with, by the name of their model. */
export const VILLAGERS: Record<string, Villager | undefined> = { ajeng, darto }
