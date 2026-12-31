/**
 * Options conclude what was agreed in the conversation: the player has it done, or calls it off. They never lead the
 * talk, so there are none before both sides have agreed.
 */
import { billed, confirm, decline, type Offer } from '../../game/items'
import type { GameState } from '../../game/types'

/** What changes hands, as Bagus sees it: he gives, he takes, or both. `nothing` when he calls it off. */
export type Consequence = Pick<Offer, 'gives' | 'gets'> & { kind: 'give' | 'take' | 'exchange' | 'nothing' }
export type Option = {
  /** The deal itself: "Beli batik 1 helai 120 kepeng". */
  text: string
  consequence: Consequence
  /** Makes it so. */
  choose(state: GameState): GameState
}

const inShort = ({ gives, gets }: Offer): string => {
  if (gives && gets) {
    if (gives.item === 'uang') return `Beli ${billed(gets)} ${billed(gives)}`
    if (gets.item === 'uang') return `Jual ${billed(gives)} ${billed(gets)}`
    return `Tukar ${billed(gives)} dengan ${billed(gets)}`
  }
  return gives ? `Beri ${billed(gives)}` : `Terima ${billed(gets!)}`
}

/** The options with a villager. There are none unless an offer of theirs waits. */
export function optionsWith(who: string, { offer }: GameState): Option[] {
  if (offer?.who !== who) return []
  const { gives, gets } = offer
  const kind = gives && gets ? 'exchange' : gives ? 'give' : 'take'
  return [
    { text: inShort(offer), consequence: { kind, ...(gives && { gives }), ...(gets && { gets }) }, choose: confirm },
    { text: 'Tidak jadi', consequence: { kind: 'nothing' }, choose: decline },
  ]
}
