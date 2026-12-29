/** Which model plays the villagers, kept in this browser. */
export type ModelSettings = { provider: 'ollama'; address: string; model: string }

export const DEFAULT_SETTINGS: ModelSettings = { provider: 'ollama', address: 'http://localhost:11434', model: 'qwen3.5:2b' }

const KEY = 'padhang-bulan/model'

export function loadSettings(): ModelSettings | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved?.provider === 'ollama' && typeof saved.address === 'string' && typeof saved.model === 'string' ? saved : null
  } catch {
    return null
  }
}

export function saveSettings(settings: ModelSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // storage is blocked: the choice is asked for again next time
  }
}
