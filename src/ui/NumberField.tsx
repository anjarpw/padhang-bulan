import { useState } from 'react'

type Props = { label: string; value: number; valid?: (n: number) => boolean; onValue: (n: number) => void }

/** A number box that lets you type freely and only passes on values that make sense. */
export default function NumberField({ label, value, valid = () => true, onValue }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const ok = (text: string) => text.trim() !== '' && Number.isFinite(Number(text)) && valid(Number(text))
  return (
    <input
      type="number"
      step="any"
      aria-label={label}
      aria-invalid={draft !== null && !ok(draft)}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value)
        if (ok(e.target.value)) onValue(Number(e.target.value))
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}
