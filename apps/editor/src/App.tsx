import type { Color } from '@padhang/terrain/gif'
import { contains } from '@padhang/terrain/grid'
import { PIXELS } from '@padhang/terrain/groundMap'
import { steepnessAt } from '@padhang/terrain/heights'
import { dab, fill, VOID, type Paint } from '@padhang/terrain/paint'
import { clipped } from '@padhang/terrain/pathMask'
import { PADDING, STEP } from '@padhang/terrain/size'
import { faceColor, KINDS, palette, zonesFrom } from '@padhang/terrain/zones'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BOX_COLOUR, darker } from './colours'
import { draw, groundColours, slopesOf, type View } from './draw'
import { listAreas, loadArea, resizeArea, saveBitmap, saveHeights, saveVector, saveZoneList, saveZones, type Area, type Vector } from './files'
import { takesKeys } from './keys'
import { KindSwatch } from './KindSwatch'
import { MapView, type Spot } from './MapView'
import { useElevation } from './useElevation'
import { useMapSize } from './useMapSize'

const UNDOS = 30
const STEPS = ['Set size', 'Explorable zoning', 'Unexplorable zoning', 'Vectorize', 'Elevation']
const [SIZE, EXPLORE, DECORATE, VECTORIZE, ELEVATION] = [1, 2, 3, 4, 5]

/** What is painted: the ground in steps 2 and 3, the heights in step 5. */
type Layer = 'ground' | 'heights'
type Counts = Record<Layer, number>
const NONE: Counts = { ground: 0, heights: 0 }
const LAYERS: (Layer | null)[] = [null, 'ground', 'ground', null, 'heights'] // by step

const VOID_COLOUR: Color = [0, 0, 0]
const PADDING_COLOUR: Color = [36, 40, 52] // void in step 2 where it can't be walked on

export default function App() {
  const [areas, setAreas] = useState<string[]>([])
  const [name, setName] = useState('')
  const [area, setArea] = useState<Area | null>(null)
  const [step, setStep] = useState(SIZE)
  // what the brush paints, and what it may paint over, in each of the two zoning steps; null rubs out
  const [kinds, setKinds] = useState<Record<number, number | null>>({ [EXPLORE]: KINDS.indexOf('gravel'), [DECORATE]: KINDS.indexOf('water') })
  const [onlys, setOnlys] = useState<Record<number, ReadonlySet<number>>>({ [EXPLORE]: new Set(), [DECORATE]: new Set() })
  const [diameter, setDiameter] = useState(4) // tiles
  const [tool, setTool] = useState<'brush' | 'bucket'>('brush')
  const [stopAtKinds, setStopAtKinds] = useState(true)
  const [zoneName, setZoneName] = useState('')
  const [zoneColour, setZoneColour] = useState('#b03a6e')
  const [bitmap, setBitmap] = useState<string | null>(null) // where one can walk, as on disk
  const [zonesFile, setZonesFile] = useState('') // the kinds of ground, as on disk
  const [vector, setVector] = useState<Vector | null>(null) // step 4, as on disk
  const [edge, setEdge] = useState(1)
  const [rugged, setRugged] = useState(0.7)
  const [smooth, setSmooth] = useState(0.75)
  const [busy, setBusy] = useState(false)
  const [changes, setChanges] = useState(NONE) // goes up when a stroke or an undo has changed a layer
  const [saved, setSaved] = useState(NONE) // the count that is on disk
  const [undoCount, setUndoCount] = useState(NONE)
  const [status, setStatus] = useState('')
  const undos = useRef<Record<Layer, (() => void)[]>>({ ground: [], heights: [] }) // each takes one change back
  const savedHeights = useRef<Float32Array | null>(null)
  const brush = useRef<Paint | null>(null) // what the stroke under way paints
  const before = useRef<{ mask: Uint8Array; zones: Uint8Array } | null>(null)

  const dirty = { ground: changes.ground !== saved.ground, heights: changes.heights !== saved.heights }
  const unsaved = dirty.ground || dirty.heights
  const layer = LAYERS[step - 1]
  /** The explorable rectangle in map pixels, or null when everywhere is. */
  const box = useMemo(() => {
    const t = area?.within
    return t ? { x: t.x * PIXELS, z: t.z * PIXELS, w: t.w * PIXELS, d: t.d * PIXELS } : null
  }, [area])
  const colors = useMemo(() => palette(area?.own ?? []), [area?.own])
  const titles = [...KINDS, ...(area?.own ?? []).map((zone) => zone.name)]
  const mapSize = useMapSize({ area, version: changes.ground + changes.heights })
  const loadSize = mapSize.load

  const open = useCallback(async (next: string) => {
    try {
      const loaded = await loadArea(next)
      undos.current = { ground: [], heights: [] }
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
      const ground = groundColours(path, area.zones, slopes, colors)
      const pixel = (i: number): Color => {
        if (path[i] || area.zones.pixels[i]) return ground(i)
        const padding = step === EXPLORE && box && !contains(box, { x: i % area.mask.width, z: Math.floor(i / area.mask.width) })
        return padding ? PADDING_COLOUR : VOID_COLOUR
      }
      const faces =
        step === VECTORIZE && vector
          ? {
              mesh: vector,
              fill: (n: number) => {
                const [a, b, c] = vector.triangles[n].map((v) => vector.vertices[v])
                const steepness = vector.zones[n] ? 0 : steepnessAt(area.heights, (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3)
                const plain = faceColor(vector.zones[n], steepness, colors)
                return vector.walkable[n] ? plain : darker(plain)
              },
            }
          : null
      draw(canvas, view, {
        width: area.mask.width,
        height: area.mask.height,
        pixel,
        faces,
        box,
      })
    },
    [area, slopes, step, vector, box, colors],
  )

  /** Notes a change to a layer, with the way to take it back. */
  const remember = useCallback((which: Layer, back: () => void) => {
    undos.current[which] = [...undos.current[which].slice(1 - UNDOS), back]
    setUndoCount((c) => ({ ...c, [which]: undos.current[which].length }))
    setChanges((c) => ({ ...c, [which]: c[which] + 1 }))
  }, [])

  const changedHeights = useCallback((was: Float32Array) => remember('heights', () => area?.heights.units.set(was)), [remember, area])
  const elevation = useElevation({ area: name, own: area?.own, within: area?.within ?? null, mesh: vector, heights: area?.heights ?? null, version: changes.heights, onChange: changedHeights })

  const brushStroke = (from: Spot, to: Spot) => dab(area!, [from.x, from.y], [to.x, to.y], diameter * PIXELS, brush.current!)

  const down = (at: Spot, right: boolean) => {
    before.current = { mask: area!.mask.pixels.slice(), zones: area!.zones.pixels.slice() }
    // the right button rubs out what this step drew
    brush.current = { explorable: step === EXPLORE, kind: right ? null : kinds[step], box, only: onlys[step] }
    if (tool === 'brush') return brushStroke(at, at)
    fill(area!, at.x, at.y, brush.current, stopAtKinds)
  }
  const up = () => {
    const { mask, zones } = area!
    const was = before.current!
    if (was.mask.every((pixel, i) => pixel === mask.pixels[i]) && was.zones.every((pixel, i) => pixel === zones.pixels[i])) return
    remember('ground', () => {
      mask.pixels.set(was.mask)
      zones.pixels.set(was.zones)
    })
  }

  const undo = useCallback(() => {
    if (!layer) return
    const back = undos.current[layer].pop()
    if (!back) return
    back()
    setUndoCount((c) => ({ ...c, [layer]: undos.current[layer].length }))
    setChanges((c) => ({ ...c, [layer]: c[layer] + 1 }))
  }, [layer])

  /** Saves what this step painted. */
  const save = useCallback(async () => {
    if (!area || busy || !layer) return false
    let done = false
    setBusy(true)
    setStatus('Saving…')
    try {
      if (layer === 'ground') {
        setBitmap(await saveBitmap(name, area.mask))
        setZonesFile(await saveZones(name, area.zones, area.own))
        setStatus(`Saved ${name}/path.gif and terrain.gif`)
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
      setVector(await saveVector(name, bitmap, zonesFile, area.own, { edge, rugged, smooth }, heights, area.within))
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

  const addZone = async () => {
    if (!area) return
    try {
      const color = [1, 3, 5].map((i) => parseInt(zoneColour.slice(i, i + 2), 16)) as Color
      const own = zonesFrom([...area.own, { name: zoneName, color }])
      await saveZoneList(name, own)
      setArea({ ...area, own })
      setKinds((old) => ({ ...old, [step]: KINDS.length + own.length - 1 }))
      setStatus(`Added the zone ${zoneName.trim()}`)
      setZoneName('')
    } catch (error) {
      setStatus(`Not added: ${error instanceof Error ? error.message : error}`)
    }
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
    !dirty.ground &&
    vector.from === bitmap &&
    vector.zonesFrom === zonesFile &&
    JSON.stringify(vector.within ?? null) === JSON.stringify(area?.within ?? null) &&
    vector.edge === edge &&
    vector.rugged === rugged &&
    vector.smooth === smooth

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const command = event.ctrlKey || event.metaKey
      // saving works from anywhere; other keys are left to a box being typed in
      if (!(command && event.key === 's') && takesKeys(event.target, event.key)) return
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
      {tool === 'bucket' && (
        <label className="check">
          <input type="checkbox" checked={stopAtKinds} onChange={(e) => setStopAtKinds(e.target.checked)} />
          Stop at other ground
        </label>
      )}
      {undoButton}
    </>
  )
  const stale = vector && !current && <small>The zoning, the box or the settings have changed: vectorize again. Your heights are kept.</small>

  const zoning = step === EXPLORE || step === DECORATE
  const only = onlys[step] ?? new Set<number>()
  const nameOf = (kind: number) => (kind === VOID ? 'void' : titles[kind])
  const swatch = (kind: number) => <KindSwatch color={kind === VOID ? VOID_COLOUR : kind ? colors[kind] : null} />
  const paintOnlyOver = (kind: number) =>
    setOnlys((old) => {
      const next = new Set(old[step])
      if (!next.delete(kind)) next.add(kind)
      return { ...old, [step]: next }
    })
  const palettePicker = zoning && (
    <>
      <div className="kinds">
        {titles.map((title, i) =>
          // unexplorable ground of the auto kind is the same as void
          step === DECORATE && i === 0 ? null : (
            <button key={title} aria-pressed={kinds[step] === i} onClick={() => setKinds((old) => ({ ...old, [step]: i }))}>
              {swatch(i)}
              {title}
            </button>
          ),
        )}
        <button aria-pressed={kinds[step] === null} onClick={() => setKinds((old) => ({ ...old, [step]: null }))}>
          {swatch(VOID)}
          rub out
        </button>
      </div>
      <form
        className="new-zone"
        onSubmit={(event) => {
          event.preventDefault()
          addZone()
        }}
      >
        <input type="color" aria-label="Colour of the new zone" value={zoneColour} onChange={(e) => setZoneColour(e.target.value)} />
        <input type="text" aria-label="Name of the new zone" placeholder="New zone name" value={zoneName} onChange={(e) => setZoneName(e.target.value)} />
        <button type="submit" disabled={!area || !zoneName.trim()}>Add</button>
      </form>
      <details>
        <summary>Paint over: {only.size ? [...only].map(nameOf).join(', ') : 'everything'}</summary>
        <div className="kinds">
          {[VOID, ...titles.keys()].map((i) => (
            <button key={i} aria-pressed={only.has(i)} onClick={() => paintOnlyOver(i)}>
              {swatch(i)}
              {nameOf(i)}
            </button>
          ))}
        </div>
        <button onClick={() => setOnlys((old) => ({ ...old, [step]: new Set() }))} disabled={!only.size}>Paint over everything</button>
        <small>Choose some, and only that ground changes.</small>
      </details>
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
              event.target.blur() // so that the arrows move the map afterwards, not the choice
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

        {zoning && (
          <>
            {palettePicker}
            {tools}
            <button onClick={save} disabled={!area || busy}>Save zoning</button>
            {step === EXPLORE ? (
              <small>
                What you paint here can be walked on, water too. The right button rubs it out.
                {box && <> Past the <b style={{ color: BOX_COLOUR }}>dashed box</b> it turns into unexplorable ground.</>}
              </small>
            ) : (
              <small>Ground to look at only, such as a river you can't cross. Paint anywhere, over paths too. Darker ground can't be walked on. The right button rubs it out.</small>
            )}
          </>
        )}

        {step === VECTORIZE && (
          <>
            {slider(`Smoothing: ${smooth} tiles`, smooth, setSmooth, 0, 2, 0.25)}
            {slider(`Ruggedness: ${Math.round(rugged * 100)}%`, rugged, setRugged, 0, 1, 0.05)}
            {slider(`Triangle size: ${edge} tiles`, edge, setEdge, 0.5, 3, 0.25)}
            <button onClick={vectorizeSaved} disabled={!bitmap || dirty.ground || busy}>Vectorize</button>
            <small>
              {!bitmap || dirty.ground
                ? 'Save the zoning first, in step 2 or 3.'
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
            <small>Arrows or WASD move, Z and X zoom, 0 shows all. Wheel zooms, middle button moves, Shift and middle button turns and tilts, as do Q and E. [ and ] change the brush.</small>
            {stale}
          </>
        )}

        <small role="status">{status}</small>
        {step < ELEVATION && <small>Arrows or WASD move the map (Shift: faster), Z and X zoom, 0 shows all. So do the wheel and the middle button.</small>}
        {zoning && <small>[ and ] change the brush, B and G pick brush or bucket, Ctrl+Z undoes, Ctrl+S saves.</small>}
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
            version={changes.ground}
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
