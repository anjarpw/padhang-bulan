import type { Tile } from '@padhang/terrain/grid'
import { useEffect, useMemo, useRef } from 'react'
import type { Region } from '../world/map'
import { paintLand, shownArea } from './mapDrawing'

const PIXELS = 360 // to a side; shown at half that, so that it stays sharp on a dense screen

export default function MiniMap({ region, at }: { region: Region; at: Tile }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scale = PIXELS / shownArea(region.land, at).w
  // the land is painted once for each region; a step only moves the piece of it that shows
  const painted = useMemo(() => {
    const whole = document.createElement('canvas')
    whole.width = region.land.w * scale
    whole.height = region.land.d * scale
    const g = whole.getContext('2d')
    if (g) paintLand(g, region, scale)
    return whole
  }, [region, scale])

  useEffect(() => {
    const g = canvas.current!.getContext('2d')
    if (!g) return
    const area = shownArea(region.land, at)
    g.fillStyle = '#9c865a' // past the edge of a small area
    g.fillRect(0, 0, PIXELS, PIXELS)
    g.drawImage(painted, (area.x - region.land.x) * scale, (area.z - region.land.z) * scale, PIXELS, PIXELS, 0, 0, PIXELS, PIXELS)
    g.beginPath()
    g.arc((at.x + 0.5 - area.x) * scale, (at.z + 0.5 - area.z) * scale, 7, 0, Math.PI * 2)
    g.fillStyle = '#3b2a14'
    g.fill()
    g.lineWidth = 3
    g.strokeStyle = '#fff3d1'
    g.stroke()
  }, [region, at, scale, painted])

  return <canvas ref={canvas} className="minimap" width={PIXELS} height={PIXELS} role="img" aria-label="Peta" />
}
