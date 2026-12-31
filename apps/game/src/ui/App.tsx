import { useState } from 'react'
import { BAGUS, decline, inBag, told } from '../game/items'
import { minuteOfDay, newGame, today } from '../game/state'
import type { ChatMessage, VillagerId } from '../game/types'
import { VILLAGERS } from '../llm/character/villagers'
import { loadSettings, saveSettings } from '../storage/settings'
import type { Person } from '../world/layout'
import Chat from './Chat'
import MusicButton from './MusicButton'
import Setup from './Setup'
import World from './World'

const NAMES: Record<VillagerId, string> = { darto: 'Pak Darto', desi: 'Desi', ratna: 'Ratna' }

export default function App() {
  const [game, setGame] = useState(newGame)
  const [person, setPerson] = useState<Person | null>(null) // who he is talking with
  const [said, setSaid] = useState<Record<string, ChatMessage[]>>({}) // by villager
  const [settings, setSettings] = useState(false)
  const villager = person && VILLAGERS[person.model]
  const minutes = minuteOfDay(game)
  const time = [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':')

  const start = (who: Person) => {
    const greeting = VILLAGERS[who.model]?.greeting
    if (!greeting) return
    setSaid((all) => ({ ...all, [who.model]: [...(all[who.model] ?? []), { role: 'assistant', content: greeting }] }))
    setPerson(who)
  }

  return (
    <main className={person && villager && !settings ? 'talking' : undefined}>
      <World onTalk={start} still={person !== null} />
      <header>
        <h1>Padhang Bulan</h1>
        <p>{`Hari ${today(game)}, ${time}`}</p>
        <ul>
          {Object.values(game.villagers).map((v) => (
            <li key={v.id}>
              <span>{NAMES[v.id]}</span>
              <span role="img" aria-label={`${v.hearts} dari 5 hati`}>
                {'♥'.repeat(v.hearts) + '♡'.repeat(5 - v.hearts)}
              </span>
            </li>
          ))}
        </ul>
        <h2 id="bag">Tas Bagus</h2>
        <ul aria-labelledby="bag">
          {inBag(game.bags[BAGUS]).map((thing) => <li key={thing.item}>{told(thing)}</li>)}
        </ul>
      </header>
      {person && villager && !settings && (
        <Chat
          key={person.model}
          person={person}
          villager={villager}
          game={game}
          said={said[person.model] ?? []}
          onTurn={(state, messages) => { setGame(state); setSaid({ ...said, [person.model]: messages }) }}
          onBye={() => { setGame(decline); setPerson(null) }}
        />
      )}
      <button className="settings" type="button" aria-expanded={settings} onClick={(e) => { e.currentTarget.blur(); setSettings(!settings) }}>
        Pengaturan
      </button>
      <MusicButton />
      {settings && <Setup initial={loadSettings()} onReady={saveSettings} onClose={() => setSettings(false)} />}
    </main>
  )
}
