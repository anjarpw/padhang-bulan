// @vitest-environment node
import { ModelError } from './model'
import { createOllama } from './ollama'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const hello = { messages: [{ role: 'user' as const, content: 'hai' }], temperature: 0.5, maxTokens: 40 }

/** An Ollama that answers as told, and keeps what it was asked. */
function server(answer: (url: string, init?: RequestInit) => Promise<Response>, address = 'http://localhost:11434') {
  const asked: { url: string; init?: RequestInit }[] = []
  const send = ((url: string, init?: RequestInit) => {
    asked.push({ url, init })
    return answer(url, init)
  }) as typeof fetch
  return { asked, model: createOllama({ address, model: 'qwen3.5:2b', timeoutMs: 50, fetch: send }) }
}

const kindOf = (promise: Promise<unknown>) => promise.then(() => 'none', (e) => (e instanceof ModelError ? e.kind : e.name))

test('lists the installed models', async () => {
  const { model } = server(async () => json({ models: [{ name: 'qwen3.5:2b' }, { name: 'llama3:8b' }] }))
  expect(await model.listModels()).toEqual(['qwen3.5:2b', 'llama3:8b'])
})

test('sends roles and turns thinking off', async () => {
  const { model, asked } = server(async () => json({ message: { content: 'Halo, Gus.' } }))
  expect(await model.complete(hello)).toBe('Halo, Gus.')
  expect(asked[0].url).toBe('http://localhost:11434/api/chat')
  expect(JSON.parse(asked[0].init!.body as string)).toEqual({
    model: 'qwen3.5:2b', messages: hello.messages, stream: false, think: false, options: { temperature: 0.5, num_predict: 40 },
  })
})

test('trims spaces and a trailing slash from the address', async () => {
  const { model, asked } = server(async () => json({ models: [] }), ' http://localhost:11434/ ')
  await model.listModels()
  expect(asked[0].url).toBe('http://localhost:11434/api/tags')
})

test('a server that answers only a request that asks for nothing back refuses this site', async () => {
  const { model } = server(async (_, init) => (init?.mode === 'no-cors' ? new Response() : Promise.reject(new TypeError('Failed to fetch'))))
  expect(await kindOf(model.listModels())).toBe('forbidden')
})

test('no answer at all is unreachable', async () => {
  const { model } = server(() => Promise.reject(new TypeError('Failed to fetch')))
  expect(await kindOf(model.listModels())).toBe('unreachable')
})

test('a model that is not installed is named so', async () => {
  const { model } = server(async () => json({ error: 'model not found' }, 404))
  expect(await kindOf(model.complete(hello))).toBe('model_missing')
})

test('too slow is a timeout', async () => {
  const { model } = server((_, init) => new Promise((_, reject) => init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason))))
  expect(await kindOf(model.complete(hello))).toBe('timeout')
})

test.each([['not json', new Response('<html>')], ['no reply', json({})], ['a fault', json({}, 500)]])('%s is a bad response', async (_, response) => {
  const { model } = server(async () => response)
  expect(await kindOf(model.complete(hello))).toBe('bad_response')
})

test('a cancelled request is not a model error', async () => {
  const { model } = server((_, init) => Promise.reject(init!.signal!.reason))
  const cancel = new AbortController()
  cancel.abort()
  expect(await kindOf(model.complete({ ...hello, signal: cancel.signal }))).toBe('AbortError')
})
