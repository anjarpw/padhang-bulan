import type { Color } from '@padhang/terrain/gif'
import { PIXELS } from '@padhang/terrain/groundMap'
import { pick, reshape, type How, type Layers, type Stretch } from '@padhang/terrain/reshape'
import { capsule, intersect, subtract, type Point } from '@padhang/terrain/shapes'
import { PADDING, STEP } from '@padhang/terrain/size'
import { meshOf } from '@padhang/terrain/svgMesh'
import { fill, paint as paintShape, VOID, type Paint } from '@padhang/terrain/vectorPaint'
import { KINDS, palette, zonesFrom } from '@padhang/terrain/zones'
import { lookOf } from '@padhang/terrain/zoning'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BOX_COLOUR } from './colours'
import { draw, type View } from './draw'
import { listAreas, loadArea, resizeArea, saveMap, type Area } from './files'
import { takesKeys } from './keys'
import { KindSwatch } from './KindSwatch'
import { MapView, type Spot } from './MapView'
import { useBlocks } from './useBlocks'
import { useElevation } from './useElevation'
import { useMapSize } from './useMapSize'

const UNDOS = 30
const STEPS = ['Set size', 'Explorable zoning', 'Unexplorable zoning', 'Elevation', 'Blocks']
const [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] = [1, 2, 3, 4, 5]

/** What is painted: the ground in steps 2 and 3, the heights in step 4. */
type Layer = 'ground' | 'heights'
type Counts = Record<Layer, number>
const NONE: Counts = { ground: 0, heights: 0 }
const LAYERS: (Layer | null)[] = [null, 'ground', 'ground', 'heights', null] // by step

const VOID_COLOUR: Color = [0, 0, 0]

/** What the next step adds, offered as an overlay in the steps that have one. */
const OVERLAYS = ['explorable ground', 'unexplorable ground', 'elevation lines']

/** The outline picked with the shape tool, with the map as it was before reshaping it. */
type Picking = {
  base: Layers
  ring: Point[]
  stretch: Stretch | null
  how: How
  /** The outline as it is now, and whether the map has changed yet. */
  now: Point[]
  ends: Point[]
  changed: boolean
}
const AS_IT_IS: How = { smooth: 0, chamfer: 0 }

function Slider({ label, value, set, min, max, by }: { label: string; value: number; set: (v: number) => void; min: number; max: number; by: number }) {
  return (
    <label>
      {label}
      <input type="range" min={min} max={max} step={by} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  )
}

export default function App() {
  const [areas, setAreas] = useState<string[]>([])
  const [name, setName] = useState('')
  const [area, setArea] = useState<Area | null>(null)
  const [step, setStep] = useState(SIZE)
  // what the brush paints, and what it may paint over, in each of the two zoning steps; null rubs out
  const [kinds, setKinds] = useState<Record<number, number | null>>({ [EXPLORE]: KINDS.indexOf('gravel'), [DECORATE]: KINDS.indexOf('water') })
  const [onlys, setOnlys] = useState<Record<number, ReadonlySet<number>>>({ [EXPLORE]: new Set(), [DECORATE]: new Set() })
  const [diameter, setDiameter] = useState(4) // tiles
  const [tool, setTool] = useState<'brush' | 'bucket' | 'shape'>('brush')
  const [picking, setPicking] = useState<Picking | null>(null)
  // the size step is nothing but a box without its overlay, so there it starts on
  const [overlays, setOverlays] = useState([true, false, false])
  const overlay = overlays[step - 1] ?? false
  const [stopAtKinds, setStopAtKinds] = useState(true)
  const [zoneName, setZoneName] = useState('')
  const [zoneColour, setZoneColour] = useState('#b03a6e')
  const [busy, setBusy] = useState(false)
  const [changes, setChanges] = useState(NONE) // goes up when a stroke or an undo has changed a layer
  const [saved, setSaved] = useState(NONE) // the count that is on disk
  const [undoCount, setUndoCount] = useState(NONE)
  const [status, setStatus] = useState('')
  const undos = useRef<Record<Layer, (() => void)[]>>({ ground: [], heights: [] }) // each takes one change back
  const brush = useRef<Paint | null>(null) // what the stroke under way paints
  const before = useRef<Pick<Area['map'], 'zones' | 'explorable'> | null>(null)

  const dirty = { ground: changes.ground !== saved.ground, heights: changes.heights !== saved.heights }
  const unsaved = dirty.ground || dirty.heights
  const layer = LAYERS[step - 1]
  /** The explorable rectangle in map pixels. */
  const box = useMemo(() => {
    const t = area?.within
    return t ? { x: t.x * PIXELS, z: t.z * PIXELS, w: t.w * PIXELS, d: t.d * PIXELS } : null
  }, [area])
  const colors = useMemo(() => palette(area?.own ?? []), [area?.own])
  const titles = [...KINDS, ...(area?.own ?? []).map((zone) => zone.name)]
  /** The marker zones, by number. */
  const markers = useMemo(() => new Set([...KINDS, ...(area?.own ?? []).map((zone) => zone.name)].flatMap((title, kind) => (lookOf(title).hidden ? [kind] : []))), [area?.own])
  const mapSize = useMapSize({ area, version: changes.ground + changes.heights, overlay })
  const loadSize = mapSize.load

  const open = useCallback(async (next: string) => {
    try {
      const loaded = await loadArea(next)
      undos.current = { ground: [], heights: [] }
      setName(next)
      setArea(loaded)
      loadSize(loaded)
      setPicking(null)
      setUndoCount(NONE)
      setChanges(NONE)
      // a map made from the old pictures has yet to be saved
      setSaved(loaded.imported ? { ground: -1, heights: -1 } : NONE)
      setStatus(loaded.imported ? 'Made from the old pictures: save to write map.svg.' : '')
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

  /** Draws the flat view of this step. */
  const paint = useCallback(
    (canvas: HTMLCanvasElement, view: View) => {
      if (!area || !box) return
      const { width, height } = area.heights
      const explore = step === EXPLORE
      const show = {
        explorable: explore ? 'full' : 'faint',
        unexplorable: !explore ? 'full' : overlay ? 'faint' : 'none',
        contours: !explore && overlay,
      } as const
      const picked = picking ? { ring: picking.now, ends: picking.ends } : undefined
      draw(canvas, view, { width: width - 1, height: height - 1, map: area.map, colors, markers, box, padding: explore, show, picked })
    },
    [area, step, box, colors, markers, overlay, picking],
  )

  /** Notes a change to a layer, with the way to take it back. */
  const remember = useCallback((which: Layer, back: () => void) => {
    undos.current[which] = [...undos.current[which].slice(1 - UNDOS), back]
    setUndoCount((c) => ({ ...c, [which]: undos.current[which].length }))
    setChanges((c) => ({ ...c, [which]: c[which] + 1 }))
  }, [])

  const changedHeights = useCallback((was: Float32Array) => remember('heights', () => area?.heights.units.set(was)), [remember, area])
  const shaping = step === ELEVATION
  /** A tile-fine mesh of the ground, for the 3D view. Its outlines change only in the zoning steps. */
  const mesh = useMemo(
    () => (area && shaping ? meshOf(area.map, area.heights, 1, markers) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the outlines are changed in place, so the count says when
    [area, shaping, changes.ground],
  )
  const elevation = useElevation({ area: name, own: area?.own, within: area?.within ?? null, mesh, heights: area?.heights ?? null, version: changes.heights, onChange: changedHeights })

  const version = changes.ground + changes.heights
  const blocks = useBlocks({ name, area, active: step === BLOCKS, ready: area !== null && !unsaved, version })

  const spot = (at: Spot): Point => [at.x / PIXELS, at.y / PIXELS]
  const painting = () => ({ frame: area!.map.frame, zones: area!.map.zones, explorable: area!.map.explorable })
  const keep = ({ zones, explorable }: Pick<Area['map'], 'zones' | 'explorable'>) => Object.assign(area!.map, { zones, explorable })
  const brushStroke = (from: Spot, to: Spot) => keep(paintShape(painting(), capsule(spot(from), spot(to), diameter), brush.current!))

  /** Picks the outline under the pointer. With Shift, the part of it between two places. */
  const choose = (at: Point, shift: boolean, reach: number) => {
    const { zones, explorable } = area!.map
    // only what is seen in this step can be picked
    const seen = step === EXPLORE ? [explorable, ...[...zones.values()].map((r) => intersect(r, explorable))] : [...zones.values()].map((r) => subtract(r, explorable))
    if (shift && picking) {
      const found = pick([picking.now], ...at, reach)
      // a stretch is picked on the outline before it is reshaped
      if (!found || picking.changed) return setStatus(found ? 'Pick the outline again to choose a stretch of it.' : 'Shift and click on the yellow outline.')
      const ends = [...picking.ends.slice(-1), at]
      const [a, b] = ends.map((end) => pick([picking.ring], ...end, reach * 2)?.at)
      return setPicking({ ...picking, ends, stretch: a !== undefined && b !== undefined ? [a, b] : null })
    }
    const found = pick(seen.flat(), ...at, reach)
    setPicking(found && { base: { zones, explorable }, ring: found.ring, stretch: null, how: AS_IT_IS, now: found.ring, ends: [at], changed: false })
  }

  const shapeBy = (part: Partial<How>) => {
    if (!picking || !area) return
    const how = { ...picking.how, ...part }
    const { base, ring, stretch } = picking
    const made = reshape(base, ring, stretch, how, { w: (area.heights.width - 1) / PIXELS, d: (area.heights.height - 1) / PIXELS })
    keep(made.layers)
    // the whole reshaping of one pick is one thing to undo
    if (!picking.changed) remember('ground', () => keep(base))
    else setChanges((c) => ({ ...c, ground: c.ground + 1 }))
    setPicking({ ...picking, how, now: made.ring, changed: true })
  }

  const down = (at: Spot, right: boolean, shift: boolean, reach: number) => {
    before.current = painting()
    if (tool === 'shape') return choose(spot(at), shift, reach / PIXELS)
    // the right button rubs out what this step drew
    brush.current = { explorable: step === EXPLORE, kind: right ? null : kinds[step], box: area!.within, only: onlys[step], markers }
    if (tool === 'brush') return brushStroke(at, at)
    keep(fill(painting(), ...spot(at), brush.current, stopAtKinds))
  }
  const up = () => {
    const was = before.current!
    const same = (m: typeof was) => JSON.stringify([[...m.zones].filter(([, r]) => r.length), m.explorable])
    if (same(was) === same(painting())) return
    remember('ground', () => keep(was))
  }

  const undo = useCallback(() => {
    if (!layer) return
    const back = undos.current[layer].pop()
    if (!back) return
    setPicking(null)
    back()
    setUndoCount((c) => ({ ...c, [layer]: undos.current[layer].length }))
    setChanges((c) => ({ ...c, [layer]: c[layer] + 1 }))
  }, [layer])

  /** Saves the whole map: zoning, explorable ground and contour lines. */
  const save = useCallback(async () => {
    if (!area || busy) return false
    let done = false
    setBusy(true)
    setStatus('Saving…')
    await new Promise((next) => setTimeout(next, 30)) // lets the screen say so first
    try {
      await saveMap(name, area, dirty.heights)
      // the heights are now what the lines say, so the view is drawn again, and older undos would bring back less
      if (dirty.heights) {
        undos.current.heights = []
        setUndoCount((c) => ({ ...c, heights: 0 }))
      }
      const now = { ground: changes.ground, heights: changes.heights + Number(dirty.heights) }
      setChanges(now)
      setSaved(now)
      setStatus(`Saved ${name}/map.svg`)
      done = true
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : error}`)
    }
    setBusy(false)
    return done
  }, [area, busy, name, changes, dirty.heights])

  /** Leaves the picked outline behind, as it now is. */
  const goTo = (to: number) => {
    setPicking(null)
    setStep(to)
  }

  const resize = async () => {
    if (!area || busy) return false
    const { w, d } = mapSize.chosen
    let done = false
    const sure = window.confirm(
      `Set ${name} to ${w} x ${d} tiles, with ${PADDING} tiles of padding on every side?\n\n` +
        'The north-west corner of the box stays put. What is drawn past the new ground is cut off for good. Unsaved changes are saved too.',
    )
    if (!sure) return false
    setBusy(true)
    setStatus('Resizing…')
    await new Promise((done) => setTimeout(done, 30)) // lets the screen say so first
    try {
      await resizeArea(name, area, { N: w / STEP, M: d / STEP })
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
      setArea({ ...area, own }) // saved with the map
      setKinds((old) => ({ ...old, [step]: KINDS.length + own.length - 1 }))
      setStatus(`Added the zone ${zoneName.trim()}`)
      setZoneName('')
    } catch (error) {
      setStatus(`Not added: ${error instanceof Error ? error.message : error}`)
    }
  }

  const newSize = Boolean(area) && !mapSize.same
  const unsavedHere = layer !== null && dirty[layer]
  /** The blocks are made from the saved map, so all of it has to be saved before them. */
  const unsavedNext = step === ELEVATION ? unsaved : unsavedHere
  /** Keeps what this step made, and goes on to the next one if that worked. */
  const next = async () => {
    const kept = step === SIZE && newSize ? await resize() : unsavedNext ? await save() : true
    if (kept) goTo(step + 1)
  }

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
      else if (event.key === 'v') setTool('shape')
      else if (event.key === 'Escape') setPicking(null)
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
  const choosing = (next: typeof tool) => {
    setPicking(null)
    setTool(next)
  }
  const tools = (
    <>
      <div className="row">
        <button aria-pressed={tool === 'brush'} onClick={() => choosing('brush')}>Brush</button>
        <button aria-pressed={tool === 'bucket'} onClick={() => choosing('bucket')}>Bucket</button>
        <button aria-pressed={tool === 'shape'} onClick={() => choosing('shape')}>Shape</button>
      </div>
      {tool === 'brush' && <Slider label={`Brush diameter: ${diameter} tiles`} value={diameter} set={setDiameter} min={1} max={20} by={0.5} />}
      {tool === 'bucket' && (
        <label className="check">
          <input type="checkbox" checked={stopAtKinds} onChange={(e) => setStopAtKinds(e.target.checked)} />
          Stop at other ground
        </label>
      )}
      {tool === 'shape' && (
        <>
          <small>Click an outline to pick it. Shift and click a second place on it to change only the stretch between.</small>
          {picking && (
            <>
              <Slider label={`Smooth: ${picking.how.smooth} tiles`} value={picking.how.smooth} set={(smooth) => shapeBy({ smooth })} min={0} max={5} by={0.25} />
              <Slider label={`Chamfer corners: ${picking.how.chamfer} tiles`} value={picking.how.chamfer} set={(chamfer) => shapeBy({ chamfer })} min={0} max={8} by={0.5} />
              <button onClick={() => setPicking(null)}>Done</button>
            </>
          )}
        </>
      )}
      {undoButton}
    </>
  )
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
              goTo(SIZE)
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
            <button key={title} aria-pressed={step === i + 1} onClick={() => goTo(i + 1)}>
              {i + 1}. {title}
              {LAYERS[i] && dirty[LAYERS[i]] ? ' *' : ''}
            </button>
          ))}
        </nav>

        <div className="row">
          <button onClick={() => goTo(step - 1)} disabled={step === SIZE}>
            Back
          </button>
          {step < BLOCKS && (
            <button className="next" onClick={next} disabled={!area || busy}>
              {step === SIZE && newSize ? 'Set size & next' : unsavedNext ? 'Save & next' : 'Next'}
            </button>
          )}
        </div>
        <h2>
          Step {step} of {STEPS.length}: {STEPS[step - 1]}
        </h2>

        {step < ELEVATION && (
          <label className="check">
            <input type="checkbox" checked={overlay} onChange={(e) => setOverlays((old) => old.map((on, i) => (i === step - 1 ? e.target.checked : on)))} />
            Overlay the next step: {OVERLAYS[step - 1]}
          </label>
        )}

        {step === SIZE && mapSize.controls}

        {zoning && (
          <>
            {tool !== 'shape' && palettePicker}
            {tools}
            <button onClick={save} disabled={!area || busy}>Save map</button>
            {step === EXPLORE ? (
              <small>
                What you paint here can be walked on, water too. The right button rubs it out.
                {box && <> Past the <b style={{ color: BOX_COLOUR }}>dashed box</b> it turns into unexplorable ground.</>}
              </small>
            ) : (
              <small>Ground to look at only, such as a river you can't cross. Paint anywhere, over paths too. The explorable ground is the faint grey shape. The right button rubs it out.</small>
            )}
          </>
        )}

        {step === ELEVATION && (
          <>
            <div className="row">
              {undoButton}
              <button onClick={save} disabled={!area || busy}>Save map</button>
            </div>
            {elevation.controls}
            <small>Arrows or WASD move, Z and X zoom, 0 shows all. Wheel zooms, middle button moves, Shift and middle button turns and tilts, as do Q and E. [ and ] change the brush.</small>
          </>
        )}

        {step === BLOCKS && blocks.controls}

        <small role="status">{status}</small>
        {step < ELEVATION && <small>Arrows or WASD move the map (Shift: faster), Z and X zoom, 0 shows all. So do the wheel and the middle button.</small>}
        {zoning && <small>[ and ] change the brush, B, G and V pick brush, bucket or shape, Ctrl+Z undoes, Ctrl+S saves.</small>}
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
            key={`${name} ${area.heights.width} x ${area.heights.height}`}
            width={area.heights.width - 1}
            height={area.heights.height - 1}
            paint={paint}
            version={changes.ground}
            ring={tool === 'brush' ? diameter * PIXELS : null}
            paints
            onDown={down}
            onDrag={(from, to) => tool === 'brush' && brushStroke(from, to)}
            onUp={up}
          />
        )}
        {area && step === ELEVATION && elevation.view}
        {area && step === BLOCKS && blocks.view}
      </main>
    </>
  )
}
