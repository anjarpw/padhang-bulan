import { useEffect, useState } from 'react'
import { Music } from '../audio/music'
import { loadMusicOn, saveMusicOn } from '../storage/music'

const music = new Music(`${import.meta.env.BASE_URL}music/padhang-bulan.ogg`, 0.35)

/** Plays the village music from the first key or click on, and not while the page is hidden. */
export default function MusicButton() {
  const [on, setOn] = useState(loadMusicOn)

  useEffect(() => {
    if (!on) return
    const start = () => { if (!document.hidden) music.play() }
    const seen = () => { if (document.hidden) music.pause(); else if (navigator.userActivation?.hasBeenActive) start() }
    seen()
    window.addEventListener('keydown', start)
    window.addEventListener('pointerdown', start)
    document.addEventListener('visibilitychange', seen)
    return () => {
      window.removeEventListener('keydown', start)
      window.removeEventListener('pointerdown', start)
      document.removeEventListener('visibilitychange', seen)
      music.pause()
    }
  }, [on])

  return (
    <button
      className="music"
      type="button"
      onClick={(e) => { e.currentTarget.blur(); saveMusicOn(!on); setOn(!on) }}
    >
      {on ? 'Musik: nyala' : 'Musik: mati'}
    </button>
  )
}
