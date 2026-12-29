const KEY = 'padhang-bulan/music'

/** Whether the player wants music, kept in this browser. It is on until turned off. */
export function loadMusicOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function saveMusicOn(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // storage is blocked: it is on again next time
  }
}
