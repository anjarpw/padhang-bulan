/** Ground you can't walk on is drawn darker. */
export const darker = (colour: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(colour.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('')}`

/** The outline of the explorable rectangle. */
export const BOX_COLOUR = '#4cc9f0'
