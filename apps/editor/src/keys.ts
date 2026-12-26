/** Moving the view with the keyboard. */

/** `pan` is in steps, east and south. `zoom` multiplies how large things are. */
export type ViewMove = { pan: [number, number] } | { zoom: number } | { fit: true }

const PANS: Record<string, [number, number]> = {
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
}
const ZOOMS: Record<string, number> = { z: 1.25, '+': 1.25, '=': 1.25, x: 0.8, '-': 0.8, _: 0.8 }
const FASTER = 4 // with Shift

type Key = Pick<KeyboardEvent, 'key' | 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey'>

export function viewKey({ key, shiftKey, ctrlKey, metaKey, altKey }: Key): ViewMove | null {
  if (ctrlKey || metaKey || altKey) return null
  const pan = PANS[key.toLowerCase()]
  if (pan) {
    const by = shiftKey ? FASTER : 1
    return { pan: [pan[0] * by || 0, pan[1] * by || 0] }
  }
  if (key === '0') return { fit: true }
  const zoom = ZOOMS[key.toLowerCase()]
  return zoom ? { zoom } : null
}

/** Whether a key pressed here belongs to what has the focus, such as a name being typed or a slider. */
export function takesKeys(target: EventTarget | null, key: string): boolean {
  const { tagName, type } = (target ?? {}) as { tagName?: string; type?: string }
  if (tagName === 'SELECT' || tagName === 'TEXTAREA') return true
  if (tagName !== 'INPUT') return false
  if (type === 'range' || type === 'radio') return key.startsWith('Arrow')
  return type !== 'checkbox' && type !== 'button'
}

/** Passes the keys that move a view to it. Gives back the way to stop. */
export function onViewKeys(move: (move: ViewMove) => void): () => void {
  const down = (event: KeyboardEvent) => {
    const found = viewKey(event)
    if (!found || takesKeys(event.target, event.key)) return
    event.preventDefault()
    move(found)
  }
  window.addEventListener('keydown', down)
  return () => window.removeEventListener('keydown', down)
}
