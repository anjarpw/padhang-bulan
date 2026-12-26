import type { Color } from '@padhang/terrain/gif'

/** The colour of a kind of ground on its button; auto shows the colours of the steepness chart. */
export function KindSwatch({ color }: { color: Color | null }) {
  return <i style={{ background: color ? `rgb(${color})` : 'linear-gradient(135deg, #7eac4c, #c49a5a, #5c3d24, #8d8d92)' }} />
}
