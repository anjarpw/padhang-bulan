/** Step 5: the terrain cut into blocks for the game, previewed and then saved. */
import { BLOCK_TILES, makeBlocks, type BlockOptions, type Blocks } from '@padhang/terrain/blocks'
import { pixelsOf } from '@padhang/terrain/raster'
import { useEffect, useState } from 'react'
import { BlocksView } from './BlocksView'
import { saveBlocks, type Area } from './files'

const DEFAULTS: BlockOptions = { smooth: 1, separator: 0.5 }

type Props = {
  name: string
  area: Area | null
  /** Whether this step is on screen. */
  active: boolean
  /** Whether everything the blocks are made from has been saved. */
  ready: boolean
  /** Goes up whenever the outlines or the heights have changed. */
  version: number
}

export function useBlocks({ name, area, active, ready, version }: Props) {
  const [chosen, setChosen] = useState<{ area: Area; options: BlockOptions } | null>(null) // by the sliders
  const [borders, setBorders] = useState(true)
  const [made, setMade] = useState<{ area: Area; from: string; blocks: Blocks } | null>(null)
  const [status, setStatus] = useState('')
  const options = chosen?.area === area ? chosen.options : { ...DEFAULTS, ...area?.blockOptions }
  const { smooth, separator } = options
  const from = `${name} ${version} ${smooth} ${separator}`
  const stale = made?.area !== area || made?.from !== from

  useEffect(() => {
    if (!active || !ready || !area || !stale) return
    // a moment's wait, so that a dragged slider doesn't make them over and over
    const timer = setTimeout(() => {
      const { mask, zones } = pixelsOf(area.map)
      setMade({ area, from, blocks: makeBlocks(mask, zones, area.heights, { smooth, separator }, area.own) })
      setStatus('')
    }, 300)
    return () => clearTimeout(timer)
  }, [active, ready, area, stale, from, smooth, separator])

  const save = async () => {
    if (!made) return
    setStatus('Saving…')
    try {
      await saveBlocks(name, made.blocks)
      setStatus(`Saved ${made.blocks.blocks.length} blocks to ${name}/blocks/`)
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : error}`)
    }
  }

  const slider = (label: string, key: keyof BlockOptions, min: number, max: number, by: number) => (
    <label>
      {label}
      <input type="range" min={min} max={max} step={by} value={options[key]} onChange={(e) => area && setChosen({ area, options: { ...options, [key]: Number(e.target.value) } })} />
    </label>
  )
  const controls = (
    <>
      {slider(`Outline smoothing: ${smooth} tiles`, 'smooth', 0.5, 2.5, 0.25)}
      {slider(`Kerb width: ${separator} tiles`, 'separator', 0.2, 1.5, 0.1)}
      <label className="check">
        <input type="checkbox" checked={borders} onChange={(e) => setBorders(e.target.checked)} />
        Show block borders
      </label>
      <button onClick={save} disabled={!ready || stale}>Save blocks</button>
      <small role="status">
        {!ready
          ? 'Save the map first.'
          : stale
            ? 'Making the blocks…'
            : status || `${made.blocks.index.columns} × ${made.blocks.index.rows} blocks of ${BLOCK_TILES} × ${BLOCK_TILES} tiles, ${made.blocks.blocks.reduce((n, b) => n + b.polygons.length, 0)} polygons`}
      </small>
      <small>Drag or arrows or WASD move, the wheel or Z and X zoom, 0 shows all. Shift or right drag turns and tilts, as do Q and E.</small>
    </>
  )
  const view = ready && made && made.from.startsWith(`${name} `) && <BlocksView key={name} made={made.blocks} borders={borders} />

  return { controls, view }
}
