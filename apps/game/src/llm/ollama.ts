/** Talks to an Ollama server on the player's own computer. */
import { ModelError, type VillagerModel } from './model'

type Options = { address: string; model: string; timeoutMs?: number; fetch?: typeof fetch }

export function createOllama({ address, model, timeoutMs = 60_000, fetch: send = (...args) => fetch(...args) }: Options): VillagerModel {
  const base = address.trim().replace(/\/+$/, '')

  /** One request, with every way it can fail named. */
  async function ask(path: '/api/tags' | '/api/chat', init: RequestInit, signal?: AbortSignal): Promise<unknown> {
    const timeout = AbortSignal.timeout(timeoutMs)
    let response: Response
    try {
      response = await send(base + path, { ...init, signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
    } catch (error) {
      if (signal?.aborted) throw error
      if (timeout.aborted) throw new ModelError('timeout')
      // a browser hides why: a server that refuses this site still answers a request that asks for nothing back
      const answers = await send(base, { mode: 'no-cors', signal: timeout }).then(() => true, () => false)
      throw new ModelError(answers ? 'forbidden' : 'unreachable')
    }
    if (response.status === 403) throw new ModelError('forbidden')
    if (response.status === 404 && path === '/api/chat') throw new ModelError('model_missing')
    if (!response.ok) throw new ModelError('bad_response')
    try {
      return await response.json()
    } catch (error) {
      if (signal?.aborted) throw error
      throw new ModelError(timeout.aborted ? 'timeout' : 'bad_response')
    }
  }

  return {
    async listModels() {
      const found = (await ask('/api/tags', {})) as { models?: { name?: unknown }[] } | null
      if (!Array.isArray(found?.models)) throw new ModelError('bad_response')
      return found.models.flatMap((m) => (typeof m?.name === 'string' ? [m.name] : []))
    },
    async complete({ messages, schema, temperature, maxTokens, signal }) {
      const body = { model, messages, stream: false, think: false, format: schema, options: { temperature, num_predict: maxTokens } }
      const answer = (await ask('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, signal)) as {
        message?: { content?: unknown }
      } | null
      if (typeof answer?.message?.content !== 'string') throw new ModelError('bad_response')
      return answer.message.content
    },
  }
}
