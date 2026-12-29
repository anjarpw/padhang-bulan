import { useState } from 'react'
import { createModel } from '../llm/create'
import { ModelError, type ModelErrorKind } from '../llm/model'
import { DEFAULT_SETTINGS, type ModelSettings } from '../storage/settings'

type Props = { initial: ModelSettings | null; create?: typeof createModel; onReady(settings: ModelSettings): void; onClose(): void }
type Message = { text: string; bad?: boolean }

const TROUBLE: Record<ModelErrorKind, (model: string) => string> = {
  unreachable: () => 'Ollama tidak ditemukan di alamat ini. Pastikan Ollama sudah berjalan, dan izinkan akses jika browser memintanya.',
  forbidden: () => `Ollama berjalan, tetapi menolak situs ini. Tambahkan ${window.location.origin} ke OLLAMA_ORIGINS, lalu mulai ulang Ollama.`,
  model_missing: (model) => `Model ini belum terpasang. Jalankan: ollama pull ${model}`,
  bad_key: () => 'Kunci API tidak diterima. Periksa lagi kuncinya.',
  timeout: () => 'Model terlalu lama menjawab. Coba lagi, atau pilih model yang lebih kecil.',
  bad_response: () => 'Jawaban model tidak bisa dibaca. Coba model lain.',
}

/** The settings menu: finds the models on this computer, and keeps the one that answers a trial message. */
export default function Setup({ initial, create = createModel, onReady, onClose }: Props) {
  const [address, setAddress] = useState(initial?.address ?? DEFAULT_SETTINGS.address)
  const [model, setModel] = useState(initial?.model ?? '')
  const [models, setModels] = useState(initial ? [initial.model] : [])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  const attempt = async (working: string, work: () => Promise<Message>) => {
    setBusy(true)
    setMessage({ text: working })
    try {
      setMessage(await work())
    } catch (error) {
      setMessage({ text: TROUBLE[error instanceof ModelError ? error.kind : 'bad_response'](model || DEFAULT_SETTINGS.model), bad: true })
    }
    setBusy(false)
  }

  const find = () =>
    attempt('Mencari model…', async () => {
      const found = await create({ provider: 'ollama', address, model }).listModels()
      setModels(found)
      setModel([model, DEFAULT_SETTINGS.model].find((m) => found.includes(m)) ?? found[0] ?? '')
      return found.length > 0
        ? { text: `Ketemu ${found.length} model.` }
        : { text: `Belum ada model terpasang. Jalankan: ollama pull ${DEFAULT_SETTINGS.model}`, bad: true }
    })

  const trial = () =>
    attempt('Menunggu jawaban…', async () => {
      const settings: ModelSettings = { provider: 'ollama', address, model }
      const reply = await create(settings).complete({
        messages: [{ role: 'user', content: 'Greet the player in one short sentence of casual Indonesian.' }],
        temperature: 0.7,
        maxTokens: 60,
      })
      if (!reply.trim()) throw new ModelError('bad_response')
      onReady(settings)
      return { text: `Tersambung. Warga akan memakai ${model}. Katanya: “${reply.trim()}”` }
    })

  return (
    <section className="setup" role="dialog" aria-label="Model untuk warga" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <h2>Model untuk warga</h2>
      <p>Warga desa mengobrol dengan model di komputermu sendiri, lewat Ollama.</p>
      <form onSubmit={(e) => { e.preventDefault(); find() }}>
        <label>
          Alamat Ollama
          <input value={address} disabled={busy} onChange={(e) => { setAddress(e.target.value); setModels([]); setModel(''); setMessage(null) }} />
        </label>
        <button type="submit" disabled={busy || !address.trim()}>Cari model</button>
      </form>
      <label>
        Model
        <select value={model} disabled={busy || models.length === 0} onChange={(e) => setModel(e.target.value)}>
          {models.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      <p role="status" className={message?.bad ? 'bad' : undefined}>{message?.text}</p>
      <div className="buttons">
        <button type="button" disabled={busy || !model} onClick={trial}>Tes & simpan</button>
        <button type="button" onClick={onClose}>Tutup</button>
      </div>
    </section>
  )
}
