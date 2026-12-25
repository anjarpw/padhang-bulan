import { KIND_COLORS } from '@padhang/terrain/zones'

/** The colour of a kind of ground on its button; auto shows the colours of the steepness chart. */
export function KindSwatch({ kind }: { kind: number }) {
  return <i style={{ background: kind ? `rgb(${KIND_COLORS[kind]})` : 'linear-gradient(135deg, #7eac4c, #c49a5a, #5c3d24, #8d8d92)' }} />
}
