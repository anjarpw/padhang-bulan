import { STAGES, type Progress } from '../world/loading'

/** What is on screen until the world is ready, with what is being prepared right now. */
export default function Loading({ stage, detail, share = 0 }: Progress) {
  const at = STAGES.findIndex((s) => s.id === stage)
  return (
    <main className="loading">
      <h1>Padhang Bulan</h1>
      <p role="status">{STAGES[at].title}…</p>
      <progress aria-label="Persiapan" max={STAGES.length} value={at + share} />
      <ol>
        {STAGES.map((s, i) => (
          <li key={s.id} className={i < at ? 'done' : i === at ? 'now' : undefined} aria-current={i === at ? 'step' : undefined}>
            <strong>{s.title}</strong>
            <span>{s.about}</span>
            <progress aria-label={s.title} max={1} value={i < at ? 1 : i === at ? share : 0} />
            {i === at && (
              <span className="detail">
                <span>{detail}</span>
                <span>{Math.round(share * 100)}%</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </main>
  )
}
