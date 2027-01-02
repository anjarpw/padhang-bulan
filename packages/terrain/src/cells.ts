/**
 * The helping grid of a map: cells of 10 by 10 tiles named as in a spreadsheet, letters for the columns and numbers
 * for the rows, so that A1 is in the north-west corner of the whole map, margin included.
 */
export const CELL = 10

/** A, B … Z, AA, AB … for the column 0, 1 … */
export function columnName(column: number): string {
  let name = ''
  for (let n = column; n >= 0; n = Math.floor(n / 26) - 1) name = String.fromCharCode(65 + (n % 26)) + name
  return name
}

/** The name of the cell a place is in, such as M17. The place is in tiles from the north-west corner of the map. */
export const cellAt = (x: number, z: number): string => `${columnName(Math.floor(x / CELL))}${Math.floor(z / CELL) + 1}`

/** Where the lines fall along a side `length` tiles long, in tiles from its edge. */
export const linesAlong = (length: number): number[] => Array.from({ length: Math.floor(length / CELL) + 1 }, (_, i) => i * CELL)

/** The cells along such a side, each with its middle. */
export const cellsAlong = (length: number): { index: number; middle: number }[] =>
  Array.from({ length: Math.ceil(length / CELL) }, (_, index) => ({ index, middle: (index * CELL + Math.min(length, (index + 1) * CELL)) / 2 }))
