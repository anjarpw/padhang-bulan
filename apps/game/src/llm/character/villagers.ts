import { ajeng } from './ajeng'
import type { Villager } from './conversation'
import { darto } from './darto'
import { penjaga } from './penjaga'

/** Who can be talked with, by the name of their model. */
export const VILLAGERS: Record<string, Villager | undefined> = { ajeng, darto, penjaga }
