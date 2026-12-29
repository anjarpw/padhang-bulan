/** The flat view of steps 1 to 4: a canvas that zooms and pans, and passes the brush on. */
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import type { View } from './draw'
import { onViewKeys } from './keys'

const MOST_ZOOM = 30
const STEP = 60 // how far an arrow moves the map, in pixels of the screen

/** A place, in map pixels unless said otherwise. */
export type Spot = { x: number; y: number }

type Props = {
  width: number
  height: number
  /** Draws the picture. It is drawn again when this or `version` changes. */
  paint: (canvas: HTMLCanvasElement, view: View) => void
  version: number
  /** The width of the brush ring in map pixels, or null for none. */
  ring: number | null
  /** Left and right buttons paint. Otherwise the left one drags the map. */
  paints: boolean
  /** `reach` is how many map pixels count as touching something. */
  onDown: (at: Spot, right: boolean, shift: boolean, reach: number) => void
  onDrag: (from: Spot, to: Spot) => void
  onUp: () => void
}

export function MapView({ width, height, paint, version, ring, paints, onDown, onDrag, onUp }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const panned = useRef<Spot | null>(null) // where the dragged map was last, on the canvas
  const painted = useRef<Spot | null>(null) // where the brush was last, on the map
  const [room, setRoom] = useState({ width: 0, height: 0 })
  const [pointer, setPointer] = useState<Spot | null>(null) // on the canvas
  const [zoomed, setZoomed] = useState({ x: 0, y: 0, zoom: 1 }) // x and y are how far the middle has moved

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])

  const fit = Math.min(room.width / width, room.height / height)
  const view = useMemo(() => ({ x: width / 2 + zoomed.x, y: height / 2 + zoomed.y, scale: fit * zoomed.zoom }), [width, height, fit, zoomed])

  const redraw = useCallback(() => {
    if (canvas.current && view.scale) paint(canvas.current, view)
  }, [paint, view])
  useEffect(redraw, [redraw, room, version])

  useEffect(
    () =>
      onViewKeys((move) => {
        if ('fit' in move) return setZoomed({ x: 0, y: 0, zoom: 1 })
        setZoomed((old) => {
          if ('pan' in move) {
            const by = STEP / (fit * old.zoom)
            return { ...old, x: old.x + move.pan[0] * by, y: old.y + move.pan[1] * by }
          }
          const zoom = Math.min(MOST_ZOOM, Math.max(1, old.zoom * move.zoom))
          return zoom === 1 ? { x: 0, y: 0, zoom } : { ...old, zoom }
        })
      }),
    [fit],
  )

  const spot = (event: { clientX: number; clientY: number }): Spot => {
    const box = canvas.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const onMap = ({ x, y }: Spot): Spot => ({ x: view.x + (x - room.width / 2) / view.scale, y: view.y + (y - room.height / 2) / view.scale })

  const down = (event: PointerEvent) => {
    event.preventDefault() // no autoscroll on the middle button
    event.currentTarget.setPointerCapture(event.pointerId)
    if (event.button === 1 || (event.button === 0 && !paints)) {
      panned.current = spot(event)
    } else if (paints && (event.button === 0 || event.button === 2)) {
      painted.current = onMap(spot(event))
      onDown(painted.current, event.button === 2, event.shiftKey, 10 / view.scale)
      redraw()
    }
  }
  const move = (event: PointerEvent) => {
    const at = spot(event)
    setPointer(at)
    if (panned.current) {
      const [dx, dy] = [at.x - panned.current.x, at.y - panned.current.y]
      panned.current = at
      setZoomed((z) => ({ ...z, x: z.x - dx / view.scale, y: z.y - dy / view.scale }))
    } else if (painted.current) {
      const to = onMap(at)
      onDrag(painted.current, to)
      painted.current = to
      redraw()
    }
  }
  const up = () => {
    panned.current = null
    if (!painted.current) return
    painted.current = null
    onUp()
  }
  /** Zooms so that what is under the pointer stays there. */
  const wheel = (event: WheelEvent) => {
    const at = spot(event)
    const under = onMap(at)
    const zoom = Math.min(MOST_ZOOM, Math.max(1, zoomed.zoom * (event.deltaY < 0 ? 1.25 : 0.8)))
    const x = under.x - (at.x - room.width / 2) / (fit * zoom) - width / 2
    const y = under.y - (at.y - room.height / 2) / (fit * zoom) - height / 2
    setZoomed(zoom === 1 ? { x: 0, y: 0, zoom } : { x, y, zoom })
  }

  return (
    <div className="view" ref={stage}>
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
      {pointer && ring !== null && <div className="brush" style={{ left: pointer.x, top: pointer.y, width: ring * view.scale, height: ring * view.scale }} />}
    </div>
  )
}
