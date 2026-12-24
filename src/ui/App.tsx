import { useState } from 'react'
import { minuteOfDay, newGame, today } from '../game/state'
import type { VillagerId } from '../game/types'
import World from './World'

const NAMES: Record<VillagerId, string> = { darto: 'Pak Darto', desi: 'Desi', ratna: 'Ratna' }

export default function App() {
  const [game] = useState(newGame)
  const minutes = minuteOfDay(game)
  const time = [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':')

  return (
    <main>
      <World />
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
      </header>
    </main>
  )
}
