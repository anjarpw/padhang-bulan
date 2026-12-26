import { contains } from '@padhang/terrain/grid'
import { PIXELS } from '@padhang/terrain/groundMap'
import { steepnessAt } from '@padhang/terrain/heights'
import { clipped, floodFill, stroke } from '@padhang/terrain/pathMask'
import { PADDING, STEP } from '@padhang/terrain/size'
import { faceColor, KINDS } from '@padhang/terrain/zones'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BOX_COLOUR, darker } from './colours'
import { draw, groundColours, slopesOf, type View } from './draw'
import { listAreas, loadArea, resizeArea, saveBitmap, saveHeights, saveVector, saveZones, type Area, type Vector } from './files'
import { KindSwatch } from './KindSwatch'
import { MapView, type Spot } from './MapView'
import { useElevation } from './useElevation'
import { useMapSize } from './useMapSize'

const UNDOS = 30
const STEPS = ['Set size', 'Explorable area', 'Zoning', 'Vectorize', 'Elevation']
const [SIZE, DRAW, ZONING, VECTORIZE, ELEVATION] = [1, 2, 3, 4, 5]

/** What is painted: the path in step 2, the kinds of ground in step 3, the heights in step 5. */
type Layer = 'mask' | 'zones' | 'heights'
type Counts = Record<Layer, number>
const NONE: Counts = { mask: 0, zones: 0, heights: 0 }
const LAYERS: (Layer | null)[] = [null, 'mask', 'zones', null, 'heights'] // by step

// step 2 outside the explorable rectangle: the padding, and white painted there before, which is ignored
const PADDING_COLOUR: [number, number, number] = [36, 40, 52]
const IGNORED_COLOUR: [number, number, number] = [110, 112, 118]

export default function App() {
  const [areas, setAreas] = useState<string[]>([])
  const [name, setName] = useState('')
  const [area, setArea] = useState<Area | null>(null)
  const [step, setStep] = useState(SIZE)
  const [white, setWhite] = useState(true)
  const [kind, setKind] = useState(KINDS.indexOf('gravel'))
  const [diameter, setDiameter] = useState(4) // tiles
  const [tool, setTool] = useState<'brush' | 'bucket'>('brush')
  const [stopAtKinds, setStopAtKinds] = useState(false)
  const [showGround, setShowGround] = useState(false)
  const [bitmap, setBitmap] = useState<string | null>(null) // step 2, as on disk
  const [zonesFile, setZonesFile] = useState('') // step 3, as on disk
  const [vector, setVector] = useState<Vector | null>(null) // step 4, as on disk
  const [edge, setEdge] = useState(1)
  const [rugged, setRugged] = useState(0.7)
  const [smooth, setSmooth] = useState(0.75)
  const [busy, setBusy] = useState(false)
  const [changes, setChanges] = useState(NONE) // goes up when a stroke or an undo has changed a layer
  const [saved, setSaved] = useState(NONE) // the count that is on disk
  const [undoCount, setUndoCount] = useState(NONE)
  const [status, setStatus] = useState('')
  const undos = useRef<Record<Layer, (Uint8Array | Float32Array)[]>>({ mask: [], zones: [], heights: [] })
  const savedHeights = useRef<Float32Array | null>(null)
  const value = useRef(0) // what the brush or bucket paints
  const before = useRef<Uint8Array | null>(null)

  const dirty = { mask: changes.mask !== saved.mask, zones: changes.zones !== saved.zones, heights: changes.heights !== saved.heights }
  const unsaved = dirty.mask || dirty.zones || dirty.heights
  const layer = LAYERS[step - 1]
  /** The explorable rectangle in map pixels, or null when everywhere is. */
  const box = useMemo(() => {
    const t = area?.within
    return t ? { x: t.x * PIXELS, z: t.z * PIXELS, w: t.w * PIXELS, d: t.d * PIXELS } : null
  }, [area])
  const mapSize = useMapSize({ area, version: changes.mask + changes.zones + changes.heights })
  const loadSize = mapSize.load

  const open = useCallback(async (next: string) => {
    try {
      const loaded = await loadArea(next)
      undos.current = { mask: [], zones: [], heights: [] }
      savedHeights.current = loaded.heights.units.slice()
      setName(next)
      setArea(loaded)
      loadSize(loaded)
      setBitmap(loaded.bitmap)
      setZonesFile(loaded.zonesFile)
      setVector(loaded.vector)
      setEdge((old) => loaded.options.edge ?? old)
      setRugged((old) => loaded.options.rugged ?? old)
      setSmooth((old) => loaded.options.smooth ?? old)
      setUndoCount(NONE)
      setChanges(NONE)
      setSaved(NONE)
      setStatus('')
    } catch (error) {
      setStatus(`Could not open ${next}: ${error instanceof Error ? error.message : error}`)
    }
  }, [loadSize])

  useEffect(() => {
    listAreas().then((found) => {
      setAreas(found)
      open(found.includes('desa') ? 'desa' : found[0])
    }, (error) => setStatus(`Could not list the areas: ${error.message}`))
  }, [open])

  /** The steepness of the ground at each map pixel, for the colour of unpainted ground. */
  const slopes = useMemo(() => {
    if (!area) return null
    return slopesOf(area.mask, area.heights)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the heights are changed in place, so the count says when
  }, [area, changes.heights])

  /** Draws the flat view of this step. */
  const paint = useCallback(
    (canvas: HTMLCanvasElement, view: View) => {
      if (!area || !slopes) return
      const path = clipped(area.mask, box).pixels
      const pathPixel = (i: number): [number, number, number] => {
        if (box && !contains(box, { x: i % area.mask.width, z: Math.floor(i / area.mask.width) })) return area.mask.pixels[i] ? IGNORED_COLOUR : PADDING_COLOUR
        return path[i] ? [255, 255, 255] : [0, 0, 0]
      }
      const faces =
        step === VECTORIZE && vector
          ? {
              mesh: vector,
              fill: (n: number) => {
                const [a, b, c] = vector.triangles[n].map((v) => vector.vertices[v])
                const plain = faceColor(vector.zones[n], vector.zones[n] ? 0 : steepnessAt(area.heights, (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3))
                return vector.walkable[n] ? plain : darker(plain)
              },
            }
          : null
      draw(canvas, view, {
        width: area.mask.width,
        height: area.mask.height,
        pixel: step === DRAW ? pathPixel : groundColours(path, area.zones, slopes),
        ground: step === DRAW && showGround ? area.zoning : null,
        faces,
        box,
      })
    },
    [area, slopes, step, vector, showGround, box],
  )

  /** Keeps a layer as it was before a change, to go back to. */
  const remember = useCallback((which: Layer, was: Uint8Array | Float32Array) => {
    undos.current[which] = [...undos.current[which].slice(1 - UNDOS), was]
    setUndoCount((c) => ({ ...c, [which]: undos.current[which].length }))
    setChanges((c) => ({ ...c, [which]: c[which] + 1 }))
  }, [])

  const changedHeights = useCallback((was: Float32Array) => remember('heights', was), [remember])
  const elevation = useElevation({ area: name, within: area?.within ?? null, mesh: vector, heights: area?.heights ?? null, version: changes.heights, onChange: changedHeights })

  /** White goes only in the explorable rectangle. Black and the kinds of ground go anywhere. */
  const limit = () => (layer === 'mask' && value.current ? box : null)
  const brushStroke = (from: Spot, to: Spot) => stroke(area![layer as 'mask' | 'zones'], [from.x, from.y], [to.x, to.y], diameter * PIXELS, value.current, limit())

  const down = (at: Spot, right: boolean) => {
    const which = layer as 'mask' | 'zones'
    const target = area![which]
    before.current = target.pixels.slice()
    // the right button rubs out: black on the path, auto on the ground
    value.current = right ? 0 : which === 'mask' ? Number(white) : kind
    if (tool === 'brush') return brushStroke(at, at)
    if (which === 'mask') return floodFill(target, at.x, at.y, value.current, undefined, limit())
    // the zoning stays on the side of the path that is clicked
    const path = clipped(area!.mask, box).pixels
    floodFill(target, at.x, at.y, value.current, (i, start) => path[i] === path[start] && (!stopAtKinds || target.pixels[i] === target.pixels[start]))
  }
  const up = () => {
    const which = layer as 'mask' | 'zones'
    const was = before.current!
    if (was.some((pixel, i) => pixel !== area![which].pixels[i])) remember(which, was)
  }

  const undo = useCallback(() => {
    if (!area || !layer) return
    const was = undos.current[layer].pop()
    if (!was) return
    if (layer === 'heights') area.heights.units.set(was)
    else area[layer].pixels.set(was)
    setUndoCount((c) => ({ ...c, [layer]: undos.current[layer].length }))
    setChanges((c) => ({ ...c, [layer]: c[layer] + 1 }))
  }, [area, layer])

  /** Saves what this step painted. */
  const save = useCallback(async () => {
    if (!area || busy || !layer) return false
    let done = false
    setBusy(true)
    setStatus('Saving…')
    try {
      if (layer === 'mask') {
        setBitmap(await saveBitmap(name, area.mask))
        setStatus(`Saved ${name}/path.gif`)
      } else if (layer === 'zones') {
        setZonesFile(await saveZones(name, area.zones))
        setStatus(`Saved ${name}/terrain.gif`)
      } else {
        const updated = await saveHeights(name, area.heights, vector)
        savedHeights.current = area.heights.units.slice()
        setVector((old) => (old && updated ? { ...old, heights: updated.heights } : old))
        setStatus(`Saved ${name}/height.gif${updated ? ' and path.json' : ''}`)
      }
      setSaved((s) => ({ ...s, [layer]: changes[layer] }))
      done = true
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : error}`)
    }
    setBusy(false)
    return done
  }, [area, busy, layer, name, vector, changes])

  const vectorizeSaved = async () => {
    if (!bitmap || !area) return
    setBusy(true)
    setStatus('Vectorizing…')
    await new Promise((done) => setTimeout(done, 30)) // lets the screen say so first
    try {
      const heights = { ...area.heights, units: savedHeights.current! }
      setVector(await saveVector(name, bitmap, zonesFile, { edge, rugged, smooth }, heights, area.within))
      setStatus(`Saved ${name}/path.json`)
    } catch (error) {
      setStatus(`Not vectorized: ${error instanceof Error ? error.message : error}`)
    }
    setBusy(false)
  }

  const resize = async () => {
    if (!area?.frame || busy) return false
    const { w, d } = mapSize.chosen
    let done = false
    const sure = window.confirm(
      `Set ${name} to ${w} x ${d} tiles, with ${PADDING} tiles of padding on every side?\n\n` +
        'The north-west corner of the box stays put. What is drawn past the new ground is cut off for good. Unsaved changes are saved too, and the triangles made again.',
    )
    if (!sure) return false
    setBusy(true)
    setStatus('Resizing…')
    await new Promise((done) => setTimeout(done, 30)) // lets the screen say so first
    try {
      await resizeArea(name, area, { N: w / STEP, M: d / STEP }, { edge, rugged, smooth })
      await open(name)
      setStatus(`Saved ${name} as ${w} x ${d}`)
      done = true
    } catch (error) {
      setStatus(`Not resized: ${error instanceof Error ? error.message : error}`)
    }
    setBusy(false)
    return done
  }

  const newSize = Boolean(area?.frame) && !mapSize.same
  const unsavedHere = layer !== null && dirty[layer]
  /** Keeps what this step made, and goes on to the next one if that worked. */
  const next = async () => {
    const kept = step === SIZE && newSize ? await resize() : unsavedHere ? await save() : true
    if (kept) setStep(step + 1)
  }

  /** Whether the triangles on disk come from the pictures and settings on screen. */
  const current =
    vector &&
    !dirty.mask &&
    !dirty.zones &&
    vector.from === bitmap &&
    vector.zonesFrom === zonesFile &&
    JSON.stringify(vector.within ?? null) === JSON.stringify(area?.within ?? null) &&
    vector.edge === edge &&
    vector.rugged === rugged &&
    vector.smooth === smooth

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const command = event.ctrlKey || event.metaKey
      const resize = (by: number) => (step === ELEVATION ? elevation.resize(by) : setDiameter((d) => Math.min(20, Math.max(1, d + by / 2))))
      if (command && event.key === 'z') undo()
      else if (command && event.key === 's') save()
      else if (command) return
      else if (event.key === 'b') setTool('brush')
      else if (event.key === 'g') setTool('bucket')
      else if (event.key === '[') resize(-1)
      else if (event.key === ']') resize(1)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [undo, save, step, elevation])

  useEffect(() => {
    if (!unsaved) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const undoButton = layer && <button onClick={undo} disabled={undoCount[layer] === 0}>Undo</button>
  const slider = (label: string, value: number, set: (v: number) => void, min: number, max: number, by: number) => (
    <label>
      {label}
      <input type="range" min={min} max={max} step={by} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  )
  const tools = (
    <>
      <div className="row">
        <button aria-pressed={tool === 'brush'} onClick={() => setTool('brush')}>Brush</button>
        <button aria-pressed={tool === 'bucket'} onClick={() => setTool('bucket')}>Bucket</button>
      </div>
      {tool === 'brush' && slider(`Brush diameter: ${diameter} tiles`, diameter, setDiameter, 1, 20, 0.5)}
      {tool === 'bucket' && step === ZONING && (
        <label className="check">
          <input type="checkbox" checked={stopAtKinds} onChange={(e) => setStopAtKinds(e.target.checked)} />
          Stop at other ground
        </label>
      )}
      {undoButton}
    </>
  )
  const stale = vector && !current && <small>The path, the zoning, the box or the settings have changed: vectorize again. Your heights are kept.</small>

  return (
    <>
      <aside>
        <h1>Terrain editor</h1>
        <label>
          Area
          <select
            value={name}
            onChange={(event) => {
              if (unsaved && !window.confirm(`Leave ${name} without saving?`)) return
              setStep(SIZE)
              open(event.target.value)
            }}
          >
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>

        <nav>
          {STEPS.map((title, i) => (
            <button key={title} aria-pressed={step === i + 1} onClick={() => setStep(i + 1)}>
              {i + 1}. {title}
              {LAYERS[i] && dirty[LAYERS[i]] ? ' *' : ''}
            </button>
          ))}
        </nav>

        <div className="row">
          <button onClick={() => setStep(step - 1)} disabled={step === SIZE}>
            Back
          </button>
          {step < ELEVATION && (
            <button className="next" onClick={next} disabled={!area || busy || (step === VECTORIZE && !vector)}>
              {step === SIZE && newSize ? 'Set size & next' : unsavedHere ? 'Save & next' : 'Next'}
            </button>
          )}
        </div>
        <h2>
          Step {step} of {STEPS.length}: {STEPS[step - 1]}
        </h2>

        {step === SIZE && mapSize.controls}

        {step === DRAW && (
          <>
            <div className="row">
              <button aria-pressed={white} onClick={() => setWhite(true)}>White</button>
              <button aria-pressed={!white} onClick={() => setWhite(false)}>Black</button>
            </div>
            {tools}
            <label className="check">
              <input type="checkbox" checked={showGround} onChange={(e) => setShowGround(e.target.checked)} />
              Show water and sand
            </label>
            <button onClick={save} disabled={!area || busy}>Save bitmap</button>
            <small>White is where you can walk. The right button paints black. The bucket fills the patch you click.</small>
            {box && <small>White goes only inside the <b style={{ color: BOX_COLOUR }}>dashed box</b>. Outside is padding, which you can zone and shape but not explore. Grey there is old white, and is ignored.</small>}
          </>
        )}

        {step === ZONING && (
          <>
            <div className="kinds">
              {KINDS.map((title, i) => (
                <button key={title} aria-pressed={kind === i} onClick={() => setKind(i)}>
                  <KindSwatch kind={i} />
                  {title}
                </button>
              ))}
            </div>
            {tools}
            <button onClick={save} disabled={!area || busy}>Save zoning</button>
            <small>Darker ground can't be walked on. The bucket fills the piece of path you click, or of the darker ground. Auto is coloured by steepness, and the right button paints it back.</small>
            {box && <small>Zone anywhere. Only inside the <b style={{ color: BOX_COLOUR }}>dashed box</b> can be explored.</small>}
          </>
        )}

        {step === VECTORIZE && (
          <>
            {slider(`Smoothing: ${smooth} tiles`, smooth, setSmooth, 0, 2, 0.25)}
            {slider(`Ruggedness: ${Math.round(rugged * 100)}%`, rugged, setRugged, 0, 1, 0.05)}
            {slider(`Triangle size: ${edge} tiles`, edge, setEdge, 0.5, 3, 0.25)}
            <button onClick={vectorizeSaved} disabled={!bitmap || dirty.mask || dirty.zones || busy}>Vectorize</button>
            <small>
              {!bitmap || dirty.mask || dirty.zones
                ? 'Save the explorable area and the zoning first, in steps 2 and 3.'
                : current
                  ? `${vector.triangles.length} triangles, ${vector.walkable.filter(Boolean).length} walkable`
                  : vector
                    ? 'Out of date: vectorize again.'
                    : 'Not vectorized yet.'}
            </small>
          </>
        )}

        {step === ELEVATION && (
          <>
            <div className="row">
              {undoButton}
              <button onClick={save} disabled={!area || busy}>Save elevation</button>
            </div>
            {vector ? elevation.controls : <small>Vectorize first, in step 4.</small>}
            <small>Wheel zooms, middle button moves, Shift and middle button turns and tilts, as do Q and E. [ and ] change the brush.</small>
            {stale}
          </>
        )}

        <small role="status">{status}</small>
        {layer !== null && step < ELEVATION && <small>Wheel zooms, middle button drags the map. [ and ] change the brush, B and G pick brush or bucket, Ctrl+Z undoes, Ctrl+S saves.</small>}
      </aside>
      <main>
        {area && step === SIZE && mapSize.ground && (
          <MapView
            key={`size ${name} ${mapSize.ground.width} x ${mapSize.ground.height}`}
            width={mapSize.ground.width}
            height={mapSize.ground.height}
            paint={mapSize.paint}
            version={0}
            ring={null}
            paints={false}
            onDown={down}
            onDrag={() => {}}
            onUp={up}
          />
        )}
        {area && step > SIZE && step < ELEVATION && (
          <MapView
            key={`${name} ${area.mask.width} x ${area.mask.height}`}
            width={area.mask.width}
            height={area.mask.height}
            paint={paint}
            version={changes.mask + changes.zones}
            ring={step !== VECTORIZE && tool === 'brush' ? diameter * PIXELS : null}
            paints={step !== VECTORIZE}
            onDown={down}
            onDrag={(from, to) => tool === 'brush' && brushStroke(from, to)}
            onUp={up}
          />
        )}
        {area && step === ELEVATION && elevation.view}
      </main>
    </>
  )
}
