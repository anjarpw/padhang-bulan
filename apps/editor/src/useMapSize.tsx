/** Step 1: choosing how big the map is, with a preview of the ground it gets. */
import { PIXELS } from '@padhang/terrain/groundMap'
import { clipped } from '@padhang/terrain/pathMask'
import { frameOf, PADDING, STEP } from '@padhang/terrain/size'
import { palette } from '@padhang/terrain/zones'
import { useCallback, useMemo, useState } from 'react'
import { boxOf, reframed } from './bounds'
import { BOX_COLOUR } from './colours'
import { draw, groundColours, slopesOf, type View } from './draw'
import type { Area } from './files'

const LARGEST = 30 * STEP // tiles across a map, not counting its padding
/** The nearest size a map can have. */
const stepped = (tiles: number) => Math.min(LARGEST, Math.max(STEP, Math.round(tiles / STEP) * STEP))

type Props = {
  area: Area | null
  /** Goes up whenever a layer has changed. */
  version: number
}

export function useMapSize({ area, version }: Props) {
  const [width, setWidth] = useState(90) // in tiles, as typed
  const [depth, setDepth] = useState(90)
  const [w, d] = [stepped(width), stepped(depth)]

  /** Starts from the size an area has. */
  const load = useCallback(({ frame }: Area) => {
    if (!frame) return
    setWidth(stepped(frame.w))
    setDepth(stepped(frame.d))
  }, [])

  /** The ground as it would be at the chosen size. */
  const preview = useMemo(() => {
    if (!area?.frame) return null
    const to = frameOf({ N: w / STEP, M: d / STEP })
    const layers = reframed(area, area.frame, to)
    const within = boxOf(to)
    const box = { x: within.x * PIXELS, z: within.z * PIXELS, w: within.w * PIXELS, d: within.d * PIXELS }
    return { ...layers, box, slopes: slopesOf(layers.mask, layers.heights) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the layers are changed in place, so the version says when
  }, [area, w, d, version])

  const paint = useCallback(
    (canvas: HTMLCanvasElement, view: View) => {
      if (!preview) return
      const { mask, zones, slopes, box } = preview
      draw(canvas, view, {
        width: mask.width,
        height: mask.height,
        pixel: groundColours(clipped(mask, box).pixels, zones, slopes, palette(area?.own ?? [])),
        faces: null,
        box,
      })
    },
    [preview, area?.own],
  )

  const measure = (label: string, value: number, set: (v: number) => void) => (
    <label className="number">
      {label}
      <input type="number" min={STEP} max={LARGEST} step={STEP} value={value} onChange={(e) => set(Number(e.target.value))} onBlur={(e) => set(stepped(Number(e.target.value)))} />
    </label>
  )

  const controls = area?.frame ? (
    <>
      {measure('Width in tiles', width, setWidth)}
      {measure('Depth in tiles', depth, setDepth)}
      <small>
        {area.sized
          ? `Now ${area.frame.w} x ${area.frame.d}, with ${area.frame.margin} tiles of padding on every side.`
          : `Not set yet: this is the game's ${area.frame.w} x ${area.frame.d}, with ${area.frame.margin} tiles of padding.`}
      </small>
      <small>
        The preview shows the ground you get: the <b style={{ color: BOX_COLOUR }}>dashed box</b> is where one can walk, and around it is padding. The north-west corner of the box stays put.
      </small>
    </>
  ) : (
    <small>The size of this area is not known, so it can't be set.</small>
  )

  return {
    controls,
    paint,
    load,
    /** Of the previewed ground, in map pixels. */
    ground: preview && { width: preview.mask.width, height: preview.mask.height },
    chosen: { w, d },
    /** Whether the area already has the chosen size saved with it, and its padding. */
    same: area?.sized === true && area.frame?.w === w && area.frame.d === d && area.frame.margin === PADDING,
  }
}
