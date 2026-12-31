import { useEffect, useRef, useState } from 'react'
import { told } from '../game/items'
import type { ChatMessage, GameState } from '../game/types'
import { LEAVES } from '../llm/character/bye'
import { talk, type Villager } from '../llm/character/conversation'
import type { Consequence, Option } from '../llm/character/options'
import { createPersonaModel } from '../llm/create'
import { ModelError } from '../llm/model'
import { Duet } from '../render/Duet'
import { DEFAULT_SETTINGS, loadSettings } from '../storage/settings'
import type { Person } from '../world/layout'
import { TROUBLE } from './trouble'

type Props = {
  person: Person
  villager: Villager
  game: GameState
  said: ChatMessage[]
  create?: typeof createPersonaModel
  onTurn(game: GameState, said: ChatMessage[]): void
  /** The conversation is over. */
  onBye(): void
}

const LONGEST = 300 // letters in one message
const SPEAKS_MS = 2500
const FAREWELL_MS = 1800 // to read their goodbye before it closes
// a whole message that answers the question whether he agrees
const YES = /^\W*(?:ya|iya|oke|ok|setuju|deal|sepakat|jadi)\W*$/i
const NO = /^\W*(?:tidak|nggak|enggak|gak|batal|(?:tidak|nggak|enggak|gak) jadi)\W*$/i

const inWords = ({ gives, gets }: Consequence) =>
  [gives && `memberi ${told(gives)}`, gets && `menerima ${told(gets)}`].filter(Boolean).join(' dan ')

/**
 * Bagus and a villager side by side before the game, with what was said last and a box to type in.
 * It closes only when he says goodbye, or types /bye.
 */
export default function Chat({ person, villager, game, said, create = createPersonaModel, onTurn, onBye }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const duet = useRef<Duet | null>(null)
  const box = useRef<HTMLInputElement>(null)
  const here = useRef(false)
  const [text, setText] = useState('')
  const [asked, setAsked] = useState<string | null>(null) // while the answer is awaited
  const [handed, setHanded] = useState('') // what changed hands just now
  const [trouble, setTrouble] = useState<string | null>(null)
  const [over, setOver] = useState(false) // goodbye was said

  useEffect(() => {
    here.current = true
    try {
      duet.current = new Duet(stage.current!, person.model)
    } catch {
      // no WebGL: the names and the words do
    }
    box.current?.focus()
    // Escape leaves the box, and Enter goes back to it
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.target === document.body || e.target === null)) {
        e.preventDefault()
        box.current?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      here.current = false
      window.removeEventListener('keydown', key)
      duet.current?.dispose()
      duet.current = null
    }
  }, [person.model])

  const last = said.at(-1)
  useEffect(() => {
    if (!duet.current) return
    duet.current.speaking = asked ? 0 : last?.role === 'assistant' ? 1 : null
    const quiet = setTimeout(() => { if (duet.current) duet.current.speaking = null }, SPEAKS_MS)
    return () => clearTimeout(quiet)
  }, [last, asked])

  useEffect(() => {
    if (!over) return
    const closes = setTimeout(onBye, FAREWELL_MS)
    return () => clearTimeout(closes)
    // oxlint-disable-next-line react/exhaustive-deps -- the wait starts once, whatever is drawn meanwhile
  }, [over])

  const options = asked || over ? [] : villager.showOptions(game)
  const choose = ({ consequence, choose: makeSo }: Option) => {
    const yes = consequence.kind !== 'nothing'
    setText('')
    setTrouble(null)
    setHanded(yes ? `Bagus ${inWords(consequence)}.` : '')
    onTurn(makeSo(game), [
      ...said,
      { role: 'user', content: yes ? 'Setuju.' : 'Tidak jadi.' },
      { role: 'assistant', content: yes ? villager.confirmed : villager.declined },
    ])
  }

  const send = async () => {
    const words = text.trim()
    if (LEAVES.test(words)) return onBye() // at once, even while they are thinking
    if (!words || asked || over) return
    const answer = options.find(({ consequence }) => (consequence.kind === 'nothing' ? NO : YES).test(words))
    if (answer) return choose(answer)
    const settings = loadSettings() ?? DEFAULT_SETTINGS
    setAsked(words)
    setText('')
    setTrouble(null)
    setHanded('')
    try {
      const { state, reply, ended } = await talk(villager, create(settings), game, said, words)
      if (!here.current) return // he left before the answer, so nothing was said
      onTurn(state, [...said, { role: 'user', content: words }, { role: 'assistant', content: reply }])
      if (ended) setOver(true)
    } catch (error) {
      if (!here.current) return
      setText(words) // to try again
      setTrouble(TROUBLE[error instanceof ModelError ? error.kind : 'bad_response'](settings.model))
    }
    setAsked(null)
  }

  return (
    <section className="chat" aria-label={`Mengobrol dengan ${person.name}`}>
      <div className="stage" ref={stage} aria-hidden="true" />
      <div className="speech">
        <h2>{asked || last?.role === 'user' ? 'Bagus' : person.name}</h2>
        <p aria-live="polite">{asked ?? last?.content}</p>
        {asked && <p className="waiting" role="status">{person.name} sedang berpikir…</p>}
        {options.length > 0 && (
          <div className="offer" role="group" aria-label="Konfirmasi">
            {options.map((option) => (
              <button key={option.text} type="button" className={option.consequence.kind === 'nothing' ? 'no' : undefined} onClick={() => choose(option)}>{option.text}</button>
            ))}
          </div>
        )}
        {handed && <p className="handed" role="status">{handed}</p>}
        {trouble && <p className="bad" role="alert">{trouble}</p>}
        <form onSubmit={(e) => { e.preventDefault(); send() }}>
        <input
          ref={box}
          aria-label={`Pesan untuk ${person.name}`}
          placeholder={`Tulis ke ${person.name}… (/bye untuk pamit)`}
          disabled={over}
          value={text}
          maxLength={LONGEST}
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
        />
        <button type="submit" disabled={over || !text.trim() || (!!asked && !LEAVES.test(text))}>Kirim</button>
        </form>
      </div>
    </section>
  )
}
