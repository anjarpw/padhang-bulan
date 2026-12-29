import { useEffect, useRef, useState } from 'react'
import { confirm, decline, told, type Offer } from '../game/items'
import type { ChatMessage, GameState } from '../game/types'
import { talk, type Villager } from '../llm/character/conversation'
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
}

const LONGEST = 300 // letters in one message
const SPEAKS_MS = 2500
// a whole message that answers the question whether he agrees
const YES = /^\W*(?:ya|iya|oke|ok|setuju|deal|sepakat|jadi)\W*$/i
const NO = /^\W*(?:tidak|nggak|enggak|gak|batal|(?:tidak|nggak|enggak|gak) jadi)\W*$/i

const inWords = ({ gives, gets }: Offer) =>
  [gives && `memberi ${told(gives)}`, gets && `menerima ${told(gets)}`].filter(Boolean).join(' dan ')

/** Bagus and a villager side by side before the game, with what was said last and a box to type in. It closes when he walks away. */
export default function Chat({ person, villager, game, said, create = createPersonaModel, onTurn }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const duet = useRef<Duet | null>(null)
  const box = useRef<HTMLInputElement>(null)
  const here = useRef(false)
  const [text, setText] = useState('')
  const [asked, setAsked] = useState<string | null>(null) // while the answer is awaited
  const [handed, setHanded] = useState('') // what changed hands just now
  const [trouble, setTrouble] = useState<string | null>(null)

  useEffect(() => {
    here.current = true
    try {
      duet.current = new Duet(stage.current!, person.model)
    } catch {
      // no WebGL: the names and the words do
    }
    // Enter goes to the box and Escape leaves it, because the arrow keys walk only outside of it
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

  const offer = game.offer?.who === villager.persona.name ? game.offer : null
  const answerOffer = (yes: boolean) => {
    if (!offer) return
    setText('')
    setTrouble(null)
    setHanded(yes ? `Bagus ${inWords(offer)}.` : '')
    onTurn(yes ? confirm(game) : decline(game), [
      ...said,
      { role: 'user', content: yes ? 'Setuju.' : 'Tidak jadi.' },
      { role: 'assistant', content: yes ? villager.confirmed : villager.declined },
    ])
  }

  const send = async () => {
    const words = text.trim()
    if (!words || asked) return
    if (offer && (YES.test(words) || NO.test(words))) return answerOffer(YES.test(words))
    const settings = loadSettings() ?? DEFAULT_SETTINGS
    setAsked(words)
    setText('')
    setTrouble(null)
    setHanded('')
    try {
      const { state, reply } = await talk(villager, create(settings), game, said, words)
      if (!here.current) return // he walked away before the answer, so nothing was said
      onTurn(state, [...said, { role: 'user', content: words }, { role: 'assistant', content: reply }])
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
        {offer && !asked && (
          <div className="offer" role="group" aria-label="Konfirmasi">
            <p role="status">Bagus akan {inWords(offer)}. Setuju?</p>
            <button type="button" onClick={() => answerOffer(true)}>Setuju</button>
            <button type="button" className="no" onClick={() => answerOffer(false)}>Batal</button>
          </div>
        )}
        {handed && <p className="handed" role="status">{handed}</p>}
        {trouble && <p className="bad" role="alert">{trouble}</p>}
        <form onSubmit={(e) => { e.preventDefault(); send() }}>
        <input
          ref={box}
          aria-label={`Pesan untuk ${person.name}`}
          placeholder={`Tekan Enter, lalu tulis ke ${person.name}…`}
          value={text}
          maxLength={LONGEST}
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
        />
        <button type="submit" disabled={!!asked || !text.trim()}>Kirim</button>
        </form>
      </div>
    </section>
  )
}
