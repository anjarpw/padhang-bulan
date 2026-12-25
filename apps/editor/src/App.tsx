import { PIXELS } from '@padhang/terrain/groundMap'
import { floodFill, stroke, type Mask } from '@padhang/terrain/pathMask'
import { bucket, faceAt, faceColor, faceSteepness, faceZones, KIND_COLORS, KINDS, paintFaces, ZONE_SCALE } from '@padhang/terrain/zones'
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { draw, drawFaces, type Faces } from './draw'
import { listAreas, loadArea, saveBitmap, saveVector, saveZones, type Area, type Vector } from './files'

const UNDOS = 30
const MOST_ZOOM = 30
const STEPS = ['Draw', 'Vectorize', 'Zoning', 'Elevation']

type Spot = { x: number; y: number }
/** The two things that are painted: the path in step 1, the kinds of ground in step 3. */
type Layer = 'mask' | 'zones'
type Counts = Record<Layer, number>
const NONE: Counts = { mask: 0, zones: 0 }

/** Ground you can't walk on is drawn darker. */
const darker = (colour: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(colour.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('')}`

export default function App() {
  const [areas, setAreas] = useState<string[]>([])
  const [name, setName] = useState('')
  const [area, setArea] = useState<Area | null>(null)
  const [step, setStep] = useState(1)
  const [white, setWhite] = useState(true)
  const [kind, setKind] = useState(KINDS.indexOf('rock'))
  const [diameter, setDiameter] = useState(4) // tiles
  const [tool, setTool] = useState<'brush' | 'bucket'>('brush')
  const [stopAtKinds, setStopAtKinds] = useState(false)
  const [showGround, setShowGround] = useState(false)
  const [bitmap, setBitmap] = useState<string | null>(null) // step 1, as on disk
  const [vector, setVector] = useState<Vector | null>(null) // step 2, as on disk
  const [edge, setEdge] = useState(1)
  const [rugged, setRugged] = useState(0.7)
  const [smooth, setSmooth] = useState(0.75)
  const [busy, setBusy] = useState(false)
  const [changes, setChanges] = useState(NONE) // goes up when a stroke or an undo has changed a layer
  const [saved, setSaved] = useState(NONE) // the count that is on disk
  const [undoCount, setUndoCount] = useState(NONE)
  const [status, setStatus] = useState('')
  const [room, setRoom] = useState({ width: 0, height: 0 })
  const stage = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const savedZones = useRef<Mask | null>(null) // step 3, as on disk
  const undos = useRef<Record<Layer, Uint8Array[]>>({ mask: [], zones: [] })
  const last = useRef<{ x: number; y: number; value: number } | null>(null)
  const drag = useRef<Spot | null>(null) // where the dragged map was last
  const [pointer, setPointer] = useState<Spot | null>(null) // on the canvas
  const [zoomed, setZoomed] = useState({ x: 0, y: 0, zoom: 1 }) // x and y are how far the middle has moved

  const dirty = { mask: changes.mask !== saved.mask, zones: changes.zones !== saved.zones }
  const layer: Layer = step === 3 ? 'zones' : 'mask'
  /** Step 2 only looks, and step 3 needs triangles to paint on. */
  const paints = step === 1 || (step === 3 && vector !== null)

  const open = useCallback(async (next: string) => {
    try {
      const loaded = await loadArea(next)
      undos.current = { mask: [], zones: [] }
      setName(next)
      setArea(loaded)
      savedZones.current = loaded.savedZones
      setBitmap(loaded.bitmap)
      setVector(loaded.vector)
      setEdge((old) => loaded.options.edge ?? old)
      setRugged((old) => loaded.options.rugged ?? old)
      setSmooth((old) => loaded.options.smooth ?? old)
      setUndoCount(NONE)
      setChanges(NONE)
      setSaved(NONE)
      setZoomed({ x: 0, y: 0, zoom: 1 })
      setStatus('')
    } catch (error) {
      setStatus(`Could not open ${next}: ${error instanceof Error ? error.message : error}`)
    }
  }, [])

  useEffect(() => {
    listAreas().then((found) => {
      setAreas(found)
      open(found.includes('desa') ? 'desa' : found[0])
    }, (error) => setStatus(`Could not list the areas: ${error.message}`))
  }, [open])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])

  const fit = area ? Math.min(room.width / area.mask.width, room.height / area.mask.height) : 0
  const view = useMemo(
    () => ({ x: (area?.mask.width ?? 0) / 2 + zoomed.x, y: (area?.mask.height ?? 0) / 2 + zoomed.y, scale: fit * zoomed.zoom }),
    [area, fit, zoomed],
  )

  /** What doesn't change with the brush: each face's steepness, and its middle in map pixels. */
  const shape = useMemo(() => {
    if (!vector || !area) return null
    const middle = (k: number) => vector.triangles.map((t) => ((vector.vertices[t[0]][k] + vector.vertices[t[1]][k] + vector.vertices[t[2]][k]) / 3) * PIXELS)
    return { steepness: faceSteepness(vector, area.elevation), x: middle(0), y: middle(1) }
  }, [vector, area])

  /** The triangles as this step shows them. */
  const faces = useCallback((): Faces | null => {
    if (!vector || !shape || !area || step === 1) return null
    if (step === 2) return { mesh: vector, fill: (n) => (vector.walkable[n] ? '#ffffff' : '#000000') }
    const kinds = faceZones(vector, area.zones)
    return {
      mesh: vector,
      fill: (n) => {
        const colour = faceColor(kinds[n], shape.steepness[n])
        return vector.walkable[n] ? colour : darker(colour)
      },
    }
  }, [vector, shape, area, step])

  const redraw = useCallback(() => {
    if (!area || !canvas.current || !view.scale) return
    draw(canvas.current, view, { mask: area.mask, ground: showGround ? area.zoning : null, faces: faces() })
  }, [area, view, showGround, faces])

  useEffect(redraw, [redraw, room, changes])

  const undo = useCallback(() => {
    const before = undos.current[layer].pop()
    if (!area || !before) return
    area[layer].pixels.set(before)
    setUndoCount((c) => ({ ...c, [layer]: undos.current[layer].length }))
    setChanges((c) => ({ ...c, [layer]: c[layer] + 1 }))
  }, [area, layer])

  /** Saves what this step made. */
  const save = useCallback(async () => {
    if (!area || busy || step === 2) return
    setBusy(true)
    setStatus('Saving…')
    try {
      if (layer === 'mask') {
        setBitmap(await saveBitmap(name, area.mask))
        setStatus(`Saved ${name}/path.gif`)
      } else {
        const done = await saveZones(name, area.zones, vector)
        savedZones.current = done.savedZones
        setVector(done.vector)
        setStatus(`Saved ${name}/terrain.gif${done.vector ? ' and path.json' : ''}`)
      }
      setSaved((s) => ({ ...s, [layer]: changes[layer] }))
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : error}`)
    }
    setBusy(false)
  }, [area, busy, step, layer, name, vector, changes])

  const vectorizeSaved = async () => {
    if (!bitmap) return
    setBusy(true)
    setStatus('Vectorizing…')
    await new Promise((done) => setTimeout(done, 30)) // lets the screen say so first
    try {
      setVector(await saveVector(name, bitmap, { edge, rugged, smooth }, savedZones.current!))
      setStatus(`Saved ${name}/path.json`)
    } catch (error) {
      setStatus(`Not vectorized: ${error instanceof Error ? error.message : error}`)
    }
    setBusy(false)
  }

  /** Whether the triangles on disk come from the bitmap and the settings on screen. */
  const current = vector && !dirty.mask && vector.from === bitmap && vector.edge === edge && vector.rugged === rugged && vector.smooth === smooth

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const command = event.ctrlKey || event.metaKey
      if (command && event.key === 'z') undo()
      else if (command && event.key === 's') save()
      else if (command) return
      else if (event.key === 'b') setTool('brush')
      else if (event.key === 'g') setTool('bucket')
      else if (event.key === '[') setDiameter((d) => Math.max(1, d - 0.5))
      else if (event.key === ']') setDiameter((d) => Math.min(20, d + 0.5))
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [undo, save])

  const unsaved = dirty.mask || dirty.zones
  useEffect(() => {
    if (!unsaved) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  /** Where the pointer is on the canvas. */
  const spot = (event: { clientX: number; clientY: number }): Spot => {
    const box = canvas.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const onMap = ({ x, y }: Spot): Spot => ({ x: view.x + (x - room.width / 2) / view.scale, y: view.y + (y - room.height / 2) / view.scale })

  const paint = (to: Spot) => {
    const from = last.current!
    const fine = layer === 'zones' ? ZONE_SCALE : 1 // the zoning is painted finer than the path
    stroke(area![layer], [from.x * fine, from.y * fine], [to.x * fine, to.y * fine], diameter * PIXELS * fine, from.value)
    last.current = { ...to, value: from.value }
    if (layer === 'mask') return redraw()
    // only the faces under this bit of the stroke are drawn again, as there are a great many
    const reach = (diameter * PIXELS) / 2 + 2
    const [left, right, top, bottom] = [Math.min(from.x, to.x) - reach, Math.max(from.x, to.x) + reach, Math.min(from.y, to.y) - reach, Math.max(from.y, to.y) + reach]
    const near: number[] = []
    for (let n = 0; n < shape!.x.length; n++) if (shape!.x[n] > left && shape!.x[n] < right && shape!.y[n] > top && shape!.y[n] < bottom) near.push(n)
    drawFaces(canvas.current!, view, faces()!, near)
  }
  /** The bucket: all of the patch that is clicked, at once. */
  const pour = ({ x, y }: Spot, value: number) => {
    if (layer === 'mask') return floodFill(area!.mask, x, y, value)
    const faces = bucket(vector!, faceZones(vector!, area!.zones), faceAt(vector!, x / PIXELS, y / PIXELS), stopAtKinds)
    paintFaces(area!.zones, vector!, faces, value)
  }
  /** Keeps a layer as it was before a change, to go back to. */
  const remember = (before: Uint8Array) => {
    undos.current[layer] = [...undos.current[layer].slice(1 - UNDOS), before]
    setUndoCount((c) => ({ ...c, [layer]: undos.current[layer].length }))
  }
  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!area) return
    event.preventDefault() // no autoscroll on the middle button
    event.currentTarget.setPointerCapture(event.pointerId)
    if (event.button === 1 || (event.button === 0 && !paints)) {
      drag.current = spot(event)
      return
    }
    if (!paints || (event.button !== 0 && event.button !== 2)) return
    const before = area[layer].pixels.slice()
    const at = onMap(spot(event))
    // the right button rubs out: black on the path, auto on the ground
    const value = event.button === 2 ? 0 : layer === 'mask' ? Number(white) : kind
    if (tool === 'bucket') {
      pour(at, value)
      if (before.every((pixel, i) => pixel === area[layer].pixels[i])) return
      remember(before)
      setChanges((c) => ({ ...c, [layer]: c[layer] + 1 }))
      return
    }
    remember(before)
    last.current = { ...at, value }
    paint(at)
  }
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!area) return
    const at = spot(event)
    setPointer(at)
    if (drag.current) {
      const [dx, dy] = [at.x - drag.current.x, at.y - drag.current.y]
      drag.current = at
      setZoomed((z) => ({ ...z, x: z.x - dx / view.scale, y: z.y - dy / view.scale }))
    } else if (last.current) paint(onMap(at))
  }
  const up = () => {
    drag.current = null
    if (!last.current) return
    last.current = null
    setChanges((c) => ({ ...c, [layer]: c[layer] + 1 }))
  }
  /** Zooms so that what is under the pointer stays there. */
  const wheel = (event: WheelEvent<HTMLCanvasElement>) => {
    if (!area) return
    const at = spot(event)
    const under = onMap(at)
    const zoom = Math.min(MOST_ZOOM, Math.max(1, zoomed.zoom * (event.deltaY < 0 ? 1.25 : 0.8)))
    const x = under.x - (at.x - room.width / 2) / (fit * zoom) - area.mask.width / 2
    const y = under.y - (at.y - room.height / 2) / (fit * zoom) - area.mask.height / 2
    setZoomed(zoom === 1 ? { x: 0, y: 0, zoom } : { x, y, zoom })
  }

  const brush = (
    <>
      <div className="row">
        <button aria-pressed={tool === 'brush'} onClick={() => setTool('brush')}>Brush</button>
        <button aria-pressed={tool === 'bucket'} onClick={() => setTool('bucket')}>Bucket</button>
      </div>
      {tool === 'brush' ? (
        <label>
          Brush diameter: {diameter} tiles
          <input type="range" min={1} max={20} step={0.5} value={diameter} onChange={(e) => setDiameter(Number(e.target.value))} />
        </label>
      ) : (
        step === 3 && (
          <label className="check">
            <input type="checkbox" checked={stopAtKinds} onChange={(e) => setStopAtKinds(e.target.checked)} />
            Stop at other ground
          </label>
        )
      )}
      <button onClick={undo} disabled={undoCount[layer] === 0}>Undo</button>
    </>
  )

  return (
    <>
      <aside>
        <h1>Terrain editor</h1>
        <label>
          Area
          <select
            value={name}
            onChange={(event) => {
              if (!unsaved || window.confirm(`Leave ${name} without saving?`)) open(event.target.value)
            }}
          >
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>

        <nav>
          {STEPS.map((title, i) => (
            <button key={title} aria-pressed={step === i + 1} disabled={i === 3} title={i === 3 ? 'Not built yet' : undefined} onClick={() => setStep(i + 1)}>
              {i + 1}. {title}
              {(i === 0 && dirty.mask) || (i === 2 && dirty.zones) ? ' *' : ''}
            </button>
          ))}
        </nav>

        {step === 1 && (
          <>
            <div className="row">
              <button aria-pressed={white} onClick={() => setWhite(true)}>White</button>
              <button aria-pressed={!white} onClick={() => setWhite(false)}>Black</button>
            </div>
            {brush}
            <label className="check">
              <input type="checkbox" checked={showGround} onChange={(e) => setShowGround(e.target.checked)} />
              Show water and sand
            </label>
            <button onClick={save} disabled={!area || busy}>Save bitmap</button>
            <small>White is where you can walk. The right button paints black. The bucket fills the patch you click.</small>
          </>
        )}

        {step === 2 && (
          <>
            <label>
              Smoothing: {smooth} tiles
              <input type="range" min={0} max={2} step={0.25} value={smooth} onChange={(e) => setSmooth(Number(e.target.value))} />
            </label>
            <label>
              Ruggedness: {Math.round(rugged * 100)}%
              <input type="range" min={0} max={1} step={0.05} value={rugged} onChange={(e) => setRugged(Number(e.target.value))} />
            </label>
            <label>
              Triangle size: {edge} tiles
              <input type="range" min={0.5} max={3} step={0.25} value={edge} onChange={(e) => setEdge(Number(e.target.value))} />
            </label>
            <button onClick={vectorizeSaved} disabled={!bitmap || dirty.mask || busy}>Vectorize</button>
            <small>
              {!bitmap || dirty.mask
                ? 'Save the bitmap first, in step 1.'
                : current
                  ? `${vector.triangles.length} triangles, ${vector.walkable.filter(Boolean).length} walkable`
                  : vector
                    ? 'Out of date: vectorize again.'
                    : 'Not vectorized yet.'}
            </small>
          </>
        )}

        {step === 3 && (
          <>
            {!vector && <small>Vectorize first, in step 2.</small>}
            <div className="kinds">
              {KINDS.map((title, i) => (
                <button key={title} aria-pressed={kind === i} onClick={() => setKind(i)}>
                  <i style={{ background: i ? `rgb(${KIND_COLORS[i]})` : 'linear-gradient(135deg, #7eac4c, #c49a5a, #5c3d24, #8d8d92)' }} />
                  {title}
                </button>
              ))}
            </div>
            {brush}
            <button onClick={save} disabled={!area || busy}>Save zoning</button>
            <small>Auto colours a face by its steepness, and the right button paints it back. Darker faces can't be walked on. The bucket fills the piece of path you click, or of the darker ground, over what was there.</small>
            {vector && !current && <small>The path has changed since these faces were made: vectorize again. What you paint here is kept.</small>}
          </>
        )}

        <small role="status">{status}</small>
        <small>Wheel zooms, middle button drags the map. [ and ] change the brush, B and G pick brush or bucket, Ctrl+Z undoes, Ctrl+S saves.</small>
      </aside>
      <main ref={stage}>
        {area && (
          <canvas
            ref={canvas}
            className={paints ? '' : 'looking'}
            width={Math.floor(room.width)}
            height={Math.floor(room.height)}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerLeave={() => setPointer(null)}
            onWheel={wheel}
            onContextMenu={(event) => event.preventDefault()}
          />
        )}
        {pointer && paints && tool === 'brush' && (
          <div
            className="brush"
            style={{ left: pointer.x, top: pointer.y, width: diameter * PIXELS * view.scale, height: diameter * PIXELS * view.scale }}
          />
        )}
      </main>
    </>
  )
}
