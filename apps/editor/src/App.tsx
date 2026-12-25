import { PIXELS } from '@padhang/terrain/groundMap'
import { stroke } from '@padhang/terrain/pathMask'
import { vectorize } from '@padhang/terrain/vectorize'
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { draw } from './draw'
import { listAreas, loadArea, saveArea, type Area } from './files'

const UNDOS = 50
const MOST_ZOOM = 30

type Spot = { x: number; y: number }

export default function App() {
  const [areas, setAreas] = useState<string[]>([])
  const [name, setName] = useState('')
  const [area, setArea] = useState<Area | null>(null)
  const [white, setWhite] = useState(true)
  const [diameter, setDiameter] = useState(4) // tiles
  const [showGround, setShowGround] = useState(false)
  const [showTriangles, setShowTriangles] = useState(false)
  const [edge, setEdge] = useState(1)
  const [rugged, setRugged] = useState(0.6)
  const [version, setVersion] = useState(0) // goes up when a stroke or an undo has changed the mask
  const [saved, setSaved] = useState(0) // the version on disk
  const [painting, setPainting] = useState(false)
  const [status, setStatus] = useState('')
  const [room, setRoom] = useState({ width: 0, height: 0 })
  const stage = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const undos = useRef<Uint8Array[]>([])
  const [undoCount, setUndoCount] = useState(0)
  const last = useRef<{ x: number; y: number; value: 0 | 1 } | null>(null)
  const drag = useRef<Spot | null>(null) // where the middle button was last
  const [pointer, setPointer] = useState<Spot | null>(null) // on the canvas
  const [zoomed, setZoomed] = useState({ x: 0, y: 0, zoom: 1 }) // x and y are how far the middle has moved
  const dirty = version !== saved

  const open = useCallback(async (next: string) => {
    try {
      const loaded = await loadArea(next)
      undos.current = []
      setUndoCount(0)
      setName(next)
      setArea(loaded)
      setZoomed({ x: 0, y: 0, zoom: 1 })
      if (loaded.options) {
        setEdge(loaded.options.edge)
        setRugged(loaded.options.rugged)
      }
      setVersion(0)
      setSaved(0)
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

  // eslint-disable-next-line react-hooks/exhaustive-deps -- the mask is changed in place, so `version` says when it has
  const mesh = useMemo(() => (area && showTriangles ? vectorize(area.mask, { edge, rugged }) : null), [area, showTriangles, edge, rugged, version])

  const fit = area ? Math.min(room.width / area.mask.width, room.height / area.mask.height) : 0
  const view = useMemo(
    () => ({ x: (area?.mask.width ?? 0) / 2 + zoomed.x, y: (area?.mask.height ?? 0) / 2 + zoomed.y, scale: fit * zoomed.zoom }),
    [area, fit, zoomed],
  )

  const redraw = useCallback(() => {
    if (!area || !canvas.current || !view.scale) return
    // the triangles are made again when the brush is lifted
    draw(canvas.current, view, { mask: area.mask, ground: showGround ? area.zoning : null, mesh: painting ? null : mesh })
  }, [area, view, showGround, mesh, painting])

  useEffect(redraw, [redraw, room, version])

  const undo = useCallback(() => {
    const before = undos.current.pop()
    if (!area || !before) return
    area.mask.pixels.set(before)
    setUndoCount(undos.current.length)
    setVersion((v) => v + 1)
  }, [area])

  const save = useCallback(async () => {
    if (!area) return
    setStatus('Saving…')
    try {
      await saveArea(name, area.mask, { edge, rugged })
      setSaved(version)
      setStatus(`Saved ${name}/path.gif and path.json`)
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : error}`)
    }
  }, [area, name, edge, rugged, version])

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const command = event.ctrlKey || event.metaKey
      if (command && event.key === 'z') undo()
      else if (command && event.key === 's') save()
      else if (event.key === '[') setDiameter((d) => Math.max(1, d - 0.5))
      else if (event.key === ']') setDiameter((d) => Math.min(20, d + 0.5))
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [undo, save])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  /** Where the pointer is on the canvas. */
  const spot = (event: { clientX: number; clientY: number }): Spot => {
    const box = canvas.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const onMap = ({ x, y }: Spot): Spot => ({ x: view.x + (x - room.width / 2) / view.scale, y: view.y + (y - room.height / 2) / view.scale })

  const paint = (to: Spot) => {
    const from = last.current!
    stroke(area!.mask, [from.x, from.y], [to.x, to.y], diameter * PIXELS, from.value)
    last.current = { ...to, value: from.value }
  }
  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!area) return
    event.preventDefault() // no autoscroll on the middle button
    event.currentTarget.setPointerCapture(event.pointerId)
    if (event.button === 1) {
      drag.current = spot(event)
      return
    }
    if (event.button !== 0 && event.button !== 2) return
    undos.current = [...undos.current.slice(1 - UNDOS), area.mask.pixels.slice()]
    setUndoCount(undos.current.length)
    const at = onMap(spot(event))
    // the right button always paints black
    last.current = { ...at, value: event.button === 2 || !white ? 0 : 1 }
    paint(at)
    setPainting(true)
    redraw()
  }
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!area) return
    const at = spot(event)
    setPointer(at)
    if (drag.current) {
      const [dx, dy] = [at.x - drag.current.x, at.y - drag.current.y]
      drag.current = at
      setZoomed((z) => ({ ...z, x: z.x - dx / view.scale, y: z.y - dy / view.scale }))
    } else if (last.current) {
      paint(onMap(at))
      redraw()
    }
  }
  const up = () => {
    drag.current = null
    if (!last.current) return
    last.current = null
    setPainting(false)
    setVersion((v) => v + 1)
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

  return (
    <>
      <aside>
        <h1>Terrain editor</h1>
        <label>
          Area
          <select
            value={name}
            onChange={(event) => {
              if (!dirty || window.confirm(`Leave ${name} without saving the path?`)) open(event.target.value)
            }}
          >
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>

        <h2>Path</h2>
        <div className="row">
          <button aria-pressed={white} onClick={() => setWhite(true)}>White</button>
          <button aria-pressed={!white} onClick={() => setWhite(false)}>Black</button>
        </div>
        <label>
          Brush diameter: {diameter} tiles
          <input type="range" min={1} max={20} step={0.5} value={diameter} onChange={(e) => setDiameter(Number(e.target.value))} />
        </label>
        <button onClick={undo} disabled={undoCount === 0}>Undo</button>
        <label className="check">
          <input type="checkbox" checked={showGround} onChange={(e) => setShowGround(e.target.checked)} />
          Show water and sand
        </label>

        <h2>Triangles</h2>
        <label className="check">
          <input type="checkbox" checked={showTriangles} onChange={(e) => setShowTriangles(e.target.checked)} />
          Show triangles
        </label>
        <label>
          Triangle size: {edge} tiles
          <input type="range" min={0.5} max={3} step={0.25} value={edge} onChange={(e) => (setEdge(Number(e.target.value)), setSaved(-1))} />
        </label>
        <label>
          Ruggedness: {Math.round(rugged * 100)}%
          <input type="range" min={0} max={1} step={0.05} value={rugged} onChange={(e) => (setRugged(Number(e.target.value)), setSaved(-1))} />
        </label>
        {mesh && <small>{mesh.triangles.length} triangles, {mesh.walkable.filter(Boolean).length} walkable</small>}

        <button onClick={save} disabled={!area}>Save{dirty ? ' *' : ''}</button>
        <small role="status">{status}</small>
        <small>Wheel zooms, middle button drags the map, right button paints black. [ and ] change the brush, Ctrl+Z undoes, Ctrl+S saves.</small>
      </aside>
      <main ref={stage}>
        {area && (
          <canvas
            ref={canvas}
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
        {pointer && (
          <div
            className="brush"
            style={{ left: pointer.x, top: pointer.y, width: diameter * PIXELS * view.scale, height: diameter * PIXELS * view.scale }}
          />
        )}
      </main>
    </>
  )
}
