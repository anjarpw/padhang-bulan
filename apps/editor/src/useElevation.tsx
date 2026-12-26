/** The tools of step 5: the brushes, the selection by kind of ground, and the 3D view they work in. */
import type { Rect } from '@padhang/terrain/grid'
import { heightAt, reshape, selectionCover, type Change, type Heights } from '@padhang/terrain/heights'
import { faceAt, type Mesh } from '@padhang/terrain/vectorize'
import { KINDS, palette, type Zone } from '@padhang/terrain/zones'
import { useMemo, useState } from 'react'
import { ElevationView } from './ElevationView'
import { KindSwatch } from './KindSwatch'

type Tool = 'raise' | 'lower' | 'flatten' | 'smooth'
const TOOLS: Tool[] = ['raise', 'lower', 'flatten', 'smooth']
const EVERY = 100 // milliseconds between the passes while Smooth all is held

type Props = {
  area: string
  /** The map's own kinds of ground. */
  own: Zone[] | undefined
  /** The explorable rectangle in tiles, to outline. */
  within: Rect | null
  mesh: Mesh | null
  heights: Heights | null
  /** Goes up whenever the heights have changed. */
  version: number
  /** The heights have changed; `before` is how they were. */
  onChange: (before: Float32Array) => void
}

const tenths = (n: number) => Math.round(n * 10) / 10

export function useElevation({ area, own, within, mesh, heights, version, onChange }: Props) {
  const [tool, setTool] = useState<Tool>('raise')
  const [diameter, setDiameter] = useState(10) // tiles
  const [amount, setAmount] = useState(1) // units of height
  const [share, setShare] = useState(50) // how much of the way one gradual stroke goes, in percent
  const [strict, setStrict] = useState(false)
  const [toReference, setToReference] = useState(false)
  const [reference, setReference] = useState(0)
  const [picking, setPicking] = useState<'kind' | 'height' | null>(null)
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [fade, setFade] = useState(1) // tiles
  const [passes, setPasses] = useState(0) // goes up while a held button keeps changing the heights

  const present = useMemo(() => [...new Set(mesh?.zones)].sort((a, b) => a - b), [mesh])
  const colors = useMemo(() => palette(own ?? []), [own])
  const titles = [...KINDS, ...(own ?? []).map((zone) => zone.name)]
  const only = useMemo(
    () => (mesh && heights && selected.size ? selectionCover(heights, mesh, selected, fade) : null),
    [mesh, heights, selected, fade],
  )

  const chooseTool = (next: Tool) => {
    setTool(next)
    setPicking(null)
  }
  const toggle = (kind: number) =>
    setSelected((old) => {
      const next = new Set(old)
      if (!next.delete(kind)) next.add(kind)
      return next
    })
  const pick = ([x, z]: [number, number]) => {
    if (!mesh || !heights) return
    if (picking === 'height') {
      setReference(tenths(heightAt(heights, x, z)))
      setToReference(true)
      setPicking(null)
    } else {
      const face = faceAt(mesh, x, z)
      if (face >= 0) toggle(mesh.zones[face])
    }
  }
  const change = (height: number, right: boolean): Change => {
    if (tool === 'raise' || tool === 'lower') return { raise: (tool === 'raise') === !right ? amount : -amount }
    return tool === 'flatten' ? { flatten: toReference ? reference : height } : { smooth: true }
  }

  /** Smooths the selection again and again until the button is let go. */
  const holdSmooth = () => {
    if (!heights || !only) return
    const before = heights.units.slice()
    const pass = () => {
      reshape(heights, heights.units.slice(), only, { smooth: true })
      setPasses((n) => n + 1)
    }
    pass()
    const timer = window.setInterval(pass, EVERY)
    const ends = ['pointerup', 'pointercancel', 'blur']
    const stop = () => {
      window.clearInterval(timer)
      ends.forEach((end) => window.removeEventListener(end, stop))
      if (heights.units.some((u, i) => u !== before[i])) onChange(before)
    }
    ends.forEach((end) => window.addEventListener(end, stop))
  }

  /** Does one thing to the whole selection. */
  const applyAll = (what: Tool) => {
    if (!heights || !only) return
    const before = heights.units.slice()
    let total = 0
    let weight = 0
    only.forEach((c, i) => {
      total += before[i] * c
      weight += c
    })
    if (!weight) return
    const to: Change =
      what === 'raise' ? { raise: amount } : what === 'lower' ? { raise: -amount } : what === 'smooth' ? { smooth: true } : { flatten: toReference ? reference : total / weight }
    reshape(heights, before, only, to)
    if (heights.units.some((u, i) => u !== before[i])) onChange(before)
  }

  const toggled = (label: string, on: boolean, set: () => void) => (
    <button key={label} aria-pressed={on} onClick={set}>
      {label}
    </button>
  )
  const slider = (label: string, value: number, set: (v: number) => void, min: number, max: number, by: number) => (
    <label>
      {label}
      <input type="range" min={min} max={max} step={by} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  )
  const number = (label: string, value: number, set: (v: number) => void, min: number, max: number) => (
    <label className="number">
      {label}
      <input type="number" min={min} max={max} step={0.1} value={value} onChange={(e) => set(Math.min(max, Math.max(min, Number(e.target.value))))} />
    </label>
  )

  const byAmount = tool === 'raise' || tool === 'lower'
  const controls = (
    <>
      <h2>Brush</h2>
      <div className="grid">{TOOLS.map((t) => toggled(t[0].toUpperCase() + t.slice(1), tool === t, () => chooseTool(t)))}</div>
      {slider(`Diameter: ${diameter} tiles`, diameter, setDiameter, 2, 30, 1)}
      {tool === 'flatten' && (
        <div className="row">
          {toggled('Gradual', !strict, () => setStrict(false))}
          {toggled('Strict', strict, () => setStrict(true))}
        </div>
      )}
      {tool === 'smooth' && slider(`Strength: ${share}%`, share, setShare, 10, 100, 10)}
      {tool === 'flatten' && !strict && slider(`Each stroke: ${share}% of the way`, share, setShare, 10, 100, 10)}

      <h2>Amount and level</h2>
      {number('Raise or lower by', amount, setAmount, 0.1, 10)}
      <div className="row">
        {toggled('Middle', !toReference, () => setToReference(false))}
        {toggled('Reference', toReference, () => setToReference(true))}
      </div>
      {toReference && (
        <>
          {number('Reference height', reference, setReference, -6.4, 19.1)}
          {toggled('Pick height off the ground', picking === 'height', () => setPicking(picking === 'height' ? null : 'height'))}
        </>
      )}

      <h2>Selection by zoning</h2>
      <div className="kinds">
        {present.map((kind) => (
          <button key={kind} aria-pressed={selected.has(kind)} onClick={() => toggle(kind)}>
            <KindSwatch color={kind ? colors[kind] : null} />
            {titles[kind]}
          </button>
        ))}
      </div>
      <div className="row">
        {toggled('Colour picker', picking === 'kind', () => setPicking(picking === 'kind' ? null : 'kind'))}
        <button onClick={() => setSelected(new Set())} disabled={!selected.size}>Clear</button>
      </div>
      {selected.size > 0 && (
        <>
          {slider(`Soft edge: ${fade} tiles`, fade, setFade, 0, 6, 0.5)}
          <small>Brushes only touch the lit ground. Or change all of it at once; hold Smooth all to keep smoothing:</small>
          <div className="grid">
            {TOOLS.map((t) => (
              <button
                key={t}
                onPointerDown={(e) => t === 'smooth' && e.button === 0 && holdSmooth()}
                // a smoothing click from the keyboard has no pointer to hold, and does one pass
                onClick={(e) => (t !== 'smooth' || e.detail === 0) && applyAll(t)}
              >
                {t[0].toUpperCase() + t.slice(1)} all
              </button>
            ))}
          </div>
        </>
      )}
      <small>
        {picking
          ? `Click the ground to pick ${picking === 'kind' ? 'kinds of ground; press the button again when done' : 'its height'}.`
          : byAmount
            ? 'The right button does the opposite.'
            : tool === 'flatten'
              ? `Flattens to ${toReference ? 'the reference height' : 'the height in the middle of the brush where the stroke starts'}.`
              : 'Evens out bumps and edges for as long as you hold the button.'}
      </small>
    </>
  )

  const view = mesh && heights && (
    <ElevationView
      key={`${area} ${heights.width} x ${heights.height}`}
      mesh={mesh}
      colors={colors}
      heights={heights}
      within={within}
      version={version + passes}
      diameter={picking ? null : diameter}
      hard={tool === 'flatten' && strict}
      peak={tool === 'smooth' || (tool === 'flatten' && !strict) ? share / 100 : 1}
      change={change}
      only={only}
      selected={selected}
      onPick={pick}
      onStroke={onChange}
    />
  )

  return { controls, view, resize: (by: number) => setDiameter((d) => Math.min(30, Math.max(2, d + by))) }
}
