import type { ModelSettings } from '../storage/settings'
import { OllamaModel, type LLModelWrapper } from '@anjarpw/agentic-persona'
import { ModelError, type VillagerModel } from './model'
import { createOllama } from './ollama'

/** Finds the models and tries them out. */
export const createModel = ({ address, model }: ModelSettings): VillagerModel => createOllama({ address, model })

/** The model that plays the villagers' personas. */
export function createPersonaModel(settings: ModelSettings): LLModelWrapper {
  const model = new OllamaModel(settings.model, settings.address.trim().replace(/\/+$/, ''))
  return {
    async invoke(messages, tools) {
      try {
        return await model.invoke([...messages], [...tools])
      } catch (cause) {
        // it doesn't say why it failed: asking for the list of models tells whether it is the server or the model
        const models = await createModel(settings).listModels()
        throw Object.assign(new ModelError(models.includes(settings.model) ? 'bad_response' : 'model_missing'), { cause })
      }
    },
  }
}
