/** Lets Bagus talk with a villager, whose persona the model plays. */
import { generateUUID, NativeRunner, type LLModelWrapper, type Message, type Persona } from '@anjarpw/agentic-persona'
import { decline, HandoverError, type Item } from '../../game/items'
import type { ChatMessage, GameState } from '../../game/types'
import { ModelError } from '../model'
import { AGREED, aboutThings, goodsIn, handsOf, mayHandOver, plainBid, sellersWords, type Haggles, type Hands } from './defaultTools'

const REMEMBERED = 10 // of the last things said, which the villager is shown

const ALIKE = 40 // letters at the start that make two answers the same

export type Villager = {
  /** Plays the villager. The default tools, to hand things over, come on top of its own. */
  persona: Persona<GameState>
  /** Sorts what Bagus says first, with a tool that changes the state. It sees that one message and nothing else. */
  listener?: Persona<GameState>
  /** What they give away for nothing. They sell or swap the rest. */
  gifts?: Item[]
  /** What they sell at a price of their own, to make a profit. */
  haggles?: Haggles
  /** How they name their price for that. */
  quote?: (price: string) => string
  /** What they say when Bagus comes near for the first time. */
  greeting: string
  /**
   * What they say when they agree to a handover, when Bagus confirms it, and when he does not. The model would promise
   * more than was agreed.
   */
  agreed: string
  confirmed: string
  declined: string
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
      guardrail: async ({ toolCalls }) => toolCalls.slice(0, 1), // one message is one thing
      updateHistory: ({ history, generatedMessagesForThisSingleLoop }) => [...history, ...generatedMessagesForThisSingleLoop],
    },
  })
}

/**
 * Says something to a villager, after what was said before. First they decide what to hand over, with the default tools,
 * and then they speak, knowing why it can't be done if so. The rules in `src/game` make the state it gives back, where an
 * agreed handover is an offer that the player still has to confirm. Nothing is changed when it fails.
 */
export async function talk({ persona, listener, agreed, gifts = [], haggles = {}, quote, check }: Villager, model: LLModelWrapper, state: GameState, said: ChatMessage[], text: string): Promise<Turn> {
  const ask = (who: Persona<GameState>, from: GameState, before: ChatMessage[], once: boolean) =>
    runnerOf(who, model, before, once).run({ personaName: who.name, initialState: from, firstUserQuery: text, maxLoop: 3 })
  const open = decline(state) // whoever talks on has not confirmed what was offered
  let now = listener ? (await ask(listener, open, [], true)).state : open
  let happened = ''
  // "ya, boleh" is about what was said just before it
  const heard = AGREED.test(text) ? [...said.slice(-2).map((m) => m.content), text].join('\n') : text
  const bids = [...said.filter((m) => m.role === 'user').map((m) => m.content), text]
  // what he spoke of himself comes first: a villager likes to bring up other things, too
  const topic = bids.map(goodsIn).findLast(Boolean) ?? said.map((m) => goodsIn(m.content)).findLast(Boolean)
  const hands: Hands = { topic, who: persona.name, gifts, haggles, bids, heard, text }
  if (mayHandOver(text)) {
    const deciding = handsOf(hands, (why) => { happened = why })
    const bid = plainBid(hands, now)
    if (bid) now = (await deciding.tools.find(({ name }) => name === 'exchange')!.run(bid, now).catch((error) => {
      if (error instanceof HandoverError) return { state: now } // the villager says why
      throw error
    })).state
    else now = (await ask(deciding, now, said.slice(-2), true)).state
  }
  if (now.offer) return { state: now, reply: agreed }
  const speaker: Persona<GameState> = {
    ...persona,
    longDescription: async (from) => `${await persona.longDescription(from)}\n${aboutThings(hands, from, happened)}`,
  }
  let answer = await ask(speaker, now, said.slice(-REMEMBERED), false)
  // a small model copies its own words. Without them before it, it can't.
  if (said.some((m) => m.role === 'assistant' && m.content.slice(0, ALIKE) === answer.reply.trim().slice(0, ALIKE))) answer = await ask(speaker, now, [], false)
  const words = answer.reply.trim().replace(/^["“]([^"“”]*)["”]$/, '$1') // small models like to quote themselves
  if (!words) throw new ModelError('bad_response')
  const reply = quote ? sellersWords(words, hands, quote) : words
  return { state: answer.state, reply: check?.(reply, answer.state) ?? reply }
}
