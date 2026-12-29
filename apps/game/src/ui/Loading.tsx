import { STAGES, type Progress } from '../world/loading'

/** What is on screen until the world is ready, with what is being prepared right now. */
export default function Loading({ stage, done = 0, total = 0 }: Progress) {
  const at = STAGES.findIndex((s) => s.id === stage)
  const share = total ? done / total : 0
  return (
    <main className="loading">
      <h1>Padhang Bulan</h1>
      <p role="status">{STAGES[at].title}…{total ? ` ${done} dari ${total}` : ''}</p>
      <progress aria-label="Persiapan" max={STAGES.length} value={at + share} />
      <ol>
        {STAGES.map((s, i) => (
          <li key={s.id} className={i < at ? 'done' : i === at ? 'now' : undefined} aria-current={i === at ? 'step' : undefined}>
            <strong>{s.title}</strong>
            <span>{s.about}</span>
          </li>
        ))}
      </ol>
    </main>
  )
}
