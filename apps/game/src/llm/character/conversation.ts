/** Lets Bagus talk with a villager, whose persona the model plays. */
import { generateUUID, NativeRunner, type LLModelWrapper, type Message, type Persona, type ToolCall } from '@anjarpw/agentic-persona'
import { cool, request, type Judgement } from '../../game/haggle'
import { decline, HandoverError, type Item } from '../../game/items'
import type { ChatMessage, GameState } from '../../game/types'
import { ModelError } from '../model'
import { AGREED, aboutThings, friendsWords, handsOf, manyIn, mayHandOver, plainBid, topicOf, type Hands } from './defaultTools'
import type { Option } from './options'
import { byeTool, doorOf, leaving } from './bye'
import { aboutBargain, bargains, bidIn, counter, inDigits, sellerSays, stageOf, WEIGH, type Seller } from './seller'

const REMEMBERED = 10 // of the last things said, which the villager is shown

const ALIKE = 40 // letters at the start that make two answers the same

export type Villager = {
  /** Plays the villager. The default tools, to hand things over, come on top of its own. */
  persona: Persona<GameState>
  /** Sorts what Bagus says first, with a tool that changes the state. It sees that one message and nothing else. */
  listener?: Persona<GameState>
  /** What they give away for nothing. They sell or swap the rest. */
  gifts?: Item[]
  /** Another side of them, which comes out when Bagus wants to buy what they sell for a profit. */
  seller?: Seller
  /** To confirm a handover or to call it off, with the consequences. Empty when none waits. */
  showOptions(state: GameState): Option[]
  /** What they say when a talk begins. */
  greeting: string
  /**
   * What they say when they agree to a handover, when Bagus confirms it, and when he does not. The model would promise
   * more than was agreed.
   */
  agreed: string
  confirmed: string
  declined: string
  /** What they say when he leaves. */
  farewell: string
  /** Gives a prepared line instead of a reply that says something the rules did not decide. */
  check?: (reply: string, state: GameState) => string
}

/** `ended` when he said goodbye, and the conversation closes. */
export type Turn = { state: GameState; reply: string; ended?: true }

type Guardrail = (toolCalls: ToolCall[], state: GameState) => ToolCall[]

function runnerOf(persona: Persona<GameState>, model: LLModelWrapper, said: ChatMessage[], onceIsEnough: boolean, guardrail: Guardrail = (toolCalls) => toolCalls.slice(0, 1)) {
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
      guardrail: async ({ toolCalls, state }) => guardrail([...toolCalls], state),
      updateHistory: ({ history, generatedMessagesForThisSingleLoop }) => [...history, ...generatedMessagesForThisSingleLoop],
    },
  })
}

/** What was said, tidied. Small models like to quote themselves. */
const wordsOf = (reply: string) => {
  const words = reply.trim().replace(/^["“]([^"“”]*)["”]$/, '$1')
  if (!words) throw new ModelError('bad_response')
  return words
}

/** Lets someone speak. A small model copies its own words. Without them before it, it can't. */
async function speak(who: Persona<GameState>, facts: (state: GameState) => string, model: LLModelWrapper, state: GameState, said: ChatMessage[], text: string) {
  const speaker: Persona<GameState> = { ...who, longDescription: async (from) => `${await who.longDescription(from)}\n${facts(from)}` }
  const ask = (before: ChatMessage[]) => runnerOf(speaker, model, before, false).run({ personaName: who.name, initialState: state, firstUserQuery: text, maxLoop: 3 })
  let answer = await ask(said.slice(-REMEMBERED))
  if (said.some((m) => m.role === 'assistant' && m.content.slice(0, ALIKE) === answer.reply.trim().slice(0, ALIKE))) answer = await ask([])
  return { state: answer.state, words: wordsOf(answer.reply) }
}

/**
 * The seller answers. A bid goes through the guardrail and the tool as Bagus said it: a small model gets numbers wrong.
 * The rules in `src/game/haggle.ts` make the price, and the model puts it into words.
 */
async function bargain({ persona: { name: who }, agreed, check }: Villager, seller: Seller, model: LLModelWrapper, state: GameState, said: ChatMessage[], text: string): Promise<Turn> {
  const { terms } = seller
  const before = state.haggles[who]
  if (before?.cooling) return { state, reply: seller.notYet }
  let judged: Judgement | undefined
  const { weigh, guardrail } = counter(who, terms, (judgement) => { judged = judgement })
  let now = state
  const offer = bidIn(text, state, who, terms)
  if (offer) {
    for (const call of guardrail([{ id: generateUUID(), role: 'assistant', name: WEIGH, args: offer }], state)) now = (await weigh.run(call.args, state)).state
  }
  if (now.offer) return { state: now, reply: agreed }
  if (!judged) {
    const wanted = manyIn(text)
    now = request(now, who, terms, wanted)
    if (wanted && wanted > now.haggles[who].requested) judged = { quantity: wanted, total: 0, available: now.haggles[who].requested, baseline: 0, profit: 0, verdict: 'too_many' }
  } else if (judged.verdict === 'too_many') now = request(now, who, terms)
  if (now.haggles[who].cooling) return { state: now, reply: seller.enough }
  const stage = stageOf(before, now.haggles[who], judged)
  const { words } = await speak(seller.persona, () => aboutBargain(now, who, stage, text), model, now, said, text)
  return { state: now, reply: sellerSays(check?.(words, now) ?? words, seller, now, who, stage, text) }
}

/**
 * Says something to a villager, after what was said before. If he says goodbye, that ends it. When he wants to buy what they
 * sell for a profit, the seller in them answers. Otherwise they first decide what to hand over, with the default tools,
 * and then they speak, knowing why it can't be done if so. The rules in `src/game` make the state it gives back, where an
 * agreed handover is an offer that the player still has to confirm. Nothing is changed when it fails.
 */
export async function talk(villager: Villager, model: LLModelWrapper, state: GameState, said: ChatMessage[], text: string): Promise<Turn> {
  const { persona, listener, agreed, gifts = [], seller, check } = villager
  const ask = (who: Persona<GameState>, from: GameState, before: ChatMessage[], once: boolean) =>
    runnerOf(who, model, before, once).run({ personaName: who.name, initialState: from, firstUserQuery: text, maxLoop: 3 })
  const open = decline(state) // whoever talks on has not confirmed what was offered
  let gone = false
  const bye = byeTool(() => { gone = true })
  const leaves = leaving(text)
  if (leaves === 'yes') await bye.run({ reason: 'goodbye' }, open)
  else if (leaves === 'maybe') await ask(doorOf(persona.name, bye), open, [], true)
  if (gone) return { state: open, reply: villager.farewell, ended: true }
  let now = listener ? (await ask(listener, open, [], true)).state : open
  let happened = ''
  // "ya, boleh" is about what was said just before it
  const heard = AGREED.test(text) ? [...said.slice(-2).map((m) => m.content), text].join('\n') : text
  const topic = topicOf(said, text)
  if (seller && (now.bags[persona.name]?.[seller.terms.item] ?? 0) > 0) {
    const counted = inDigits(text)
    if (bargains(counted, topic, now, persona.name, seller.terms)) return bargain(villager, seller, model, now, said, counted)
    now = cool(now, persona.name)
  }
  const hands: Hands = { topic, who: persona.name, gifts, terms: seller?.terms, heard, text }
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
  const { state: after, words } = await speak(persona, (from) => aboutThings(hands, from, happened), model, now, said, text)
  const reply = seller ? friendsWords(words, hands) : words
  return { state: after, reply: check?.(reply, after) ?? reply }
}
