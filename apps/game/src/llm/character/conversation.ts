/** Lets Bagus talk with a villager, whose persona the model plays. */
import { generateUUID, NativeRunner, type LLModelWrapper, type Message, type Persona } from '@anjarpw/agentic-persona'
import type { ChatMessage, GameState } from '../../game/types'
import { ModelError } from '../model'

const REMEMBERED = 10 // of the last things said, which the villager is shown

export type Villager = {
  /** Plays the villager. */
  persona: Persona<GameState>
  /** Sorts what Bagus says first, with a tool that changes the state. It sees that one message and nothing else. */
  listener?: Persona<GameState>
  /** What they say when Bagus comes near for the first time. */
  greeting: string
  /** Gives a prepared line instead of a reply that says something the rules did not decide. */
  check?: (reply: string, state: GameState) => string
}

export type Turn = { state: GameState; reply: string }

function runnerOf(persona: Persona<GameState>, model: LLModelWrapper, said: ChatMessage[], onceIsEnough: boolean) {
  const stamp = () => ({ id: generateUUID(), persona: persona.name, loop: 0 })
  return new NativeRunner<GameState>({
    personas: [persona],
    llModelsByPersona: { [persona.name]: model },
    isTerminatingCondition: () => onceIsEnough,
    flowControl: {
      composeMessages: async ({ firstUserQuery, history, persona: speaker, state }) => [
        { ...stamp(), role: 'system', content: await speaker.longDescription(state) },
        ...said.map(({ role, content }): Message => (role === 'user' ? { ...stamp(), role, content } : { ...stamp(), role, content, toolCalls: [] })),
        firstUserQuery,
        ...history,
      ],
      guardrail: async ({ toolCalls }) => (onceIsEnough ? toolCalls.slice(0, 1) : [...toolCalls]), // one message is one thing
      updateHistory: ({ history, generatedMessagesForThisSingleLoop }) => [...history, ...generatedMessagesForThisSingleLoop],
    },
  })
}

/**
 * Says something to a villager, after what was said before. The rules in `src/game` make the state it gives back;
 * nothing is changed when it fails.
 */
export async function talk({ persona, listener, check }: Villager, model: LLModelWrapper, state: GameState, said: ChatMessage[], text: string): Promise<Turn> {
  const ask = (who: Persona<GameState>, from: GameState, before: ChatMessage[], once: boolean) =>
    runnerOf(who, model, before, once).run({ personaName: who.name, initialState: from, firstUserQuery: text, maxLoop: 3 })
  const heard = listener ? (await ask(listener, state, [], true)).state : state
  const answer = await ask(persona, heard, said.slice(-REMEMBERED), false)
  const reply = answer.reply.trim().replace(/^["“]([^"“”]*)["”]$/, '$1') // small models like to quote themselves
  if (!reply) throw new ModelError('bad_response')
  return { state: answer.state, reply: check?.(reply, answer.state) ?? reply }
}
