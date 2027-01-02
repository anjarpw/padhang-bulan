import { useCallback, useEffect, useRef, useState } from 'react'
import { anglesOf, directionOf, GAME_CAMERA, GAME_DIRECTION, keyQuarters, MARGIN, type CameraSettings, type Direction } from '../render/camera'
import { WorldView, type Mode, type Stats } from '../render/WorldView'
import { loadCamera, saveCamera } from './cameraStore'
import MiniMap from './MiniMap'
import NumberField from './NumberField'
import { cellAt } from '@padhang/terrain/cells'
import type { Tile } from '@padhang/terrain/grid'
import type { Spot } from '../render/spot'
import type { Exit, Person, RegionId } from '../world/layout'
import { personHit } from '../world/people'
import { regionOf, SPECS } from '../world/regions'
import { walk } from '../world/walk'


const KEYS = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft']
const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const STEP_MS = 180 // to walk one tile
const RELEASE_MS = 60 // two keys are never let go at exactly the same time
const SLIDERS: { key: keyof CameraSettings; label: string; min: number; max: number }[] = [
  { key: 'tilt', label: 'Tilt °', min: 15, max: 89 },
  { key: 'turn', label: 'Turn °', min: -180, max: 180 },
  { key: 'viewHeight', label: 'View height at 16:9, tiles', min: 6, max: 40 },
  { key: 'fov', label: 'Lens (FOV) °', min: 4, max: 70 },
]
const FADE_MS = 250
const FIRST = SPECS.desa
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const AXES = ['x', 'y', 'z'] as const
const round = (n: number) => Math.round(n * 10) / 10 + 0 // + 0 turns -0 into 0

type Props = {
  /** Told whom Bagus wants to talk with: he walked into them, and then the button was pressed. */
  onTalk?: (person: Person) => void
  /** He stands still, as he is talking. */
  still?: boolean
}

export default function World({ onTalk, still = false }: Props) {
  const stands = useRef(still)
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<WorldView | null>(null)
  const [failed, setFailed] = useState(false)
  const [mode, setMode] = useState<Mode>('game')
  const [camera, setCamera] = useState(loadCamera)
  const [vertices, setVertices] = useState(false)
  const [typed, setTyped] = useState<Direction | null>(null) // exactly as typed, until tilt or turn changes
  const [bagus, setBagus] = useState<Tile>(FIRST.start)
  const [region, setRegion] = useState<RegionId>(FIRST.id)
  const [dark, setDark] = useState(false)
  const [hit, setHit] = useState<Person | null>(null) // until he steps away
  const travel = useRef<(to: Pick<Exit, 'to' | 'at' | 'facing'>) => void>(undefined)
  const [hover, setHover] = useState<Tile | null>(null)
  const [clicked, setClicked] = useState<(Spot & { region: RegionId }) | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let v: WorldView
    try {
      v = new WorldView(host.current!, regionOf(FIRST.id), FIRST.start, 'S')
    } catch {
      // oxlint-disable-next-line react/set-state-in-effect -- only known after trying WebGL
      setFailed(true)
      return
    }
    view.current = v
    v.onStats = setStats
    v.setMode('game')

    let here = regionOf(FIRST.id)
    let at = FIRST.start
    let moving = false // between two regions
    let closed = false
    let held: string[] = []
    let next = 0
    const go: typeof travel.current = async ({ to, at: arrival, facing }) => {
      if (moving) return
      moving = true
      setDark(true)
      setHit(null)
      await wait(FADE_MS)
      if (closed) return
      here = regionOf(to)
      at = arrival
      v.load(here, at, facing)
      setRegion(to)
      setBagus(at)
      setDark(false)
      moving = false
    }
    travel.current = go
    const tick = () => {
      const now = performance.now() // the clock that `up` uses, too
      if (stands.current) held = []
      if (held.length > 0 && !moving && now >= next) {
        const quarters = v.mode === 'game' ? keyQuarters(v.settings.turn) : 0 // on the debug map, up is north
        const ways = held.map((k) => WAYS[(KEYS.indexOf(k) + quarters) % 4])
        const [dx, dz] = [0, 1].map((axis) => Math.sign(ways.reduce((sum, w) => sum + w[axis], 0)))
        const step = walk(here, at, dx, dz)
        if (step) {
          const into = personHit(here.spec.people, at, dx, dz)
          if (into || step.to.x !== at.x || step.to.z !== at.z) setHit(into)
          const gone = Math.hypot(step.to.x - at.x, step.to.z - at.z)
          at = step.to
          setBagus(at)
          v.setCenter(at, step.facing)
          if (step.exit) go(step.exit)
          // counted from when the step was due, so that short steps don't add up the wait for each picture
          next = Math.max(next, now - 20) + STEP_MS * (gone || 0.5)
        }
      }
      loop = requestAnimationFrame(tick)
    }
    let loop = requestAnimationFrame(tick)
    const down = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault()
        if (!e.repeat && !stands.current) setMode((m) => (m === 'game' ? 'debug' : 'game'))
      } else if (KEYS.includes(e.key) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault()
        if (!held.includes(e.key)) held.push(e.key)
      }
    }
    const up = (e: KeyboardEvent) => {
      held = held.filter((k) => k !== e.key)
      next = Math.max(next, performance.now() + RELEASE_MS)
    }
    const blur = () => (held = [])
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      closed = true
      cancelAnimationFrame(loop)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      v.dispose()
      view.current = null
    }
  }, [])

  useEffect(() => view.current?.setMode(mode), [mode])
  useEffect(() => view.current?.setVertices(vertices), [vertices])
  useEffect(() => {
    view.current?.setSettings(camera)
    saveCamera(camera)
  }, [camera])

  useEffect(() => { stands.current = still }, [still])

  const ahead = mode === 'game' && !dark && !still ? hit : null
  useEffect(() => {
    if (!ahead || !onTalk) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || (e.target !== document.body && e.target !== null)) return
      e.preventDefault()
      onTalk(ahead)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [ahead, onTalk])

  const zoom = useCallback((e: React.WheelEvent) => {
    const v = view.current
    if (v?.mode === 'debug') v.span = Math.min(120, Math.max(16, v.span * (e.deltaY > 0 ? 1.1 : 1 / 1.1)))
  }, [])

  const unit = directionOf(camera)
  const scale = GAME_DIRECTION.y / unit.y
  const direction = typed ?? { x: round(unit.x * scale), y: GAME_DIRECTION.y, z: round(unit.z * scale) }

  const change = (key: keyof CameraSettings, value: number) => {
    if (key === 'tilt' || key === 'turn') setTyped(null)
    setCamera({ ...camera, [key]: value })
  }
  const setDirection = (axis: keyof Direction, value: number) => {
    const next = { ...direction, [axis]: value }
    const { tilt, turn } = anglesOf(next)
    const straightDown = next.x === 0 && next.z === 0
    setTyped(next)
    setCamera({ ...camera, tilt: Math.min(89, tilt), turn: straightDown ? camera.turn : turn })
  }

  const click = (e: React.MouseEvent) => {
    if (mode !== 'debug') return
    const spot = view.current?.spotAt(e.clientX, e.clientY)
    setClicked(spot ? { ...spot, region } : null)
  }
  const place = (p: { x: number; z: number }) => `${p.x.toFixed(2)}, ${p.z.toFixed(2)}`
  /** The clicked place from the north-west corner of the area's land, which its grid is counted from. */
  const onLand = () => {
    if (clicked?.region !== region) return null
    const { bounds, margin } = regionOf(region).spec
    return { drawn: { x: clicked.x - bounds.x, z: clicked.z - bounds.z }, cell: cellAt(clicked.x - bounds.x + margin, clicked.z - bounds.z + margin) }
  }
  const at = mode === 'debug' ? onLand() : null

  const copy = async () => {
    await navigator.clipboard.writeText(`Direction (${direction.x}, ${direction.y}, ${direction.z}), view height ${camera.viewHeight}, FOV ${camera.fov}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (failed) return <p className="world-error">Dunia 3D tidak bisa ditampilkan karena browser ini tidak mendukung WebGL.</p>

  return (
    <>
      <div
        ref={host}
        className="world"
        onPointerMove={(e) => setHover(view.current?.tileAt(e.clientX, e.clientY) ?? null)}
        onWheel={zoom}
        onClick={click}
      />
      <MiniMap region={regionOf(region)} at={bagus} />
      <p className="region" key={region} role="status">{SPECS[region].name}</p>
      <div className={dark ? 'fade dark' : 'fade'} />
      {ahead && onTalk && (
        <button className="action" type="button" onClick={() => onTalk(ahead)}>
          Bicara dengan {ahead.name} <kbd>Enter</kbd>
        </button>
      )}
      <button className="mode" type="button" disabled={still} onClick={(e) => { e.currentTarget.blur(); setMode(mode === 'game' ? 'debug' : 'game') }}>
        {mode === 'game' ? 'Mode debug' : 'Mode game'} <kbd>F2</kbd>
      </button>
      {mode === 'debug' && (
        <section className="debug" aria-label="Debug">
          <label className="setting">
            Area
            <select value={region} onChange={(e) => { const to = e.target.value as RegionId; e.target.blur(); travel.current?.({ to, at: SPECS[to].start, facing: 'S' }) }}>
              {Object.values(SPECS).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>Camera direction</legend>
            {AXES.map((axis) => (
              <label key={axis}>
                {axis}
                <NumberField label={`Direction ${axis}`} value={direction[axis]} valid={axis === 'y' ? (n) => n < 0 : undefined} onValue={(n) => setDirection(axis, n)} />
              </label>
            ))}
          </fieldset>
          {SLIDERS.map(({ key, label, min, max }) => (
            <div className="setting" key={key}>
              <span>{label}</span>
              <NumberField label={label} value={camera[key]} valid={(n) => n >= min && n <= max} onValue={(n) => change(key, n)} />
              <input type="range" aria-label={`${label} slider`} min={min} max={max} step={key === 'tilt' ? 0.1 : 1} value={camera[key]} onChange={(e) => change(key, Number(e.target.value))} />
            </div>
          ))}
          <div className="buttons">
            <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy values'}</button>
            <button type="button" onClick={() => { setCamera(GAME_CAMERA); setTyped(null) }}>Reset</button>
          </div>
          <div className="buttons">
            <button type="button" aria-pressed={vertices} onClick={(e) => { e.currentTarget.blur(); setVertices(!vertices) }}>Terrain vertices</button>
          </div>
          <dl>
            <dt>Bagus</dt><dd>{bagus.x},{bagus.z} level {regionOf(region).surfaceAt(bagus.x + 0.5, bagus.z + 0.5).toFixed(1)}</dd>
            <dt>Mouse</dt><dd>{hover ? `${hover.x},${hover.z} level ${regionOf(region).surfaceAt(hover.x + 0.5, hover.z + 0.5).toFixed(1)}` : '-'}</dd>
            <dt>Clicked</dt><dd>{at && clicked ? `${place(clicked)} · ${at.cell}` : 'click the map'}</dd>
            {at && region === FIRST.id && <><dt>In map.svg</dt><dd>{place(at.drawn)}</dd></>}
            {at && clicked?.object && <><dt>Object</dt><dd>{clicked.object.name} at {place(clicked.object)}</dd></>}
            <dt>Chunks drawn</dt><dd>{stats?.chunks}</dd>
            <dt>Objects drawn</dt><dd>{stats?.objects}</dd>
          </dl>
          {stats && !stats.cameraFits && <p className="warning">The game camera sees past the visible area.</p>}
          <ul>
            <li className="white">Visible area, the camera view and {MARGIN} tiles around</li>
            <li className="yellow">Game camera view</li>
            <li className="ghost">Hidden object</li>
            <li className="exit">Way to another area</li>
            <li className="cliff">Too steep to climb</li>
          </ul>
        </section>
      )}
    </>
  )
}
