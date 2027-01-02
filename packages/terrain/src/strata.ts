/** The layers of the ground, seen where it is cut: each of its own colour and lying level, so that they tell how high a place is. */

export const BAND = 0.5 // levels each layer is thick
/** Earth shades near one another, so that the layers are told apart without striping the ground. */
export const SHADES = ['#8c6d50', '#9b7c5c', '#88745f', '#a48764', '#7e6652']

export const layerOf = (level: number) => SHADES[((Math.floor(level / BAND) % SHADES.length) + SHADES.length) % SHADES.length]

/** From 0 to 1, how much of the rock shows: none on ground up to as steep as it runs, all from twice that. */
export const outcrop = (steepness: number) => Math.max(0, Math.min(1, steepness - 1))
