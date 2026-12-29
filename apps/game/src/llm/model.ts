/** What the game asks of a language model, whichever one plays the villagers. */
export type ModelMessage = { role: 'system' | 'user' | 'assistant'; content: string }
export type ModelRequest = { messages: ModelMessage[]; schema?: object; temperature: number; maxTokens: number; signal?: AbortSignal }

export interface VillagerModel {
  listModels(): Promise<string[]>
  complete(request: ModelRequest): Promise<string>
}

export type ModelErrorKind = 'unreachable' | 'forbidden' | 'model_missing' | 'bad_key' | 'timeout' | 'bad_response'

export class ModelError extends Error {
  readonly kind: ModelErrorKind

  constructor(kind: ModelErrorKind) {
    super(kind)
    this.name = 'ModelError'
    this.kind = kind
  }
}
