import type { ModelSettings } from '../storage/settings'
import type { VillagerModel } from './model'
import { createOllama } from './ollama'

/** The model the villagers speak with. With `loadSettings`, this is all an NPC needs. */
export const createModel = ({ address, model }: ModelSettings): VillagerModel => createOllama({ address, model })
