# GIF area maps: design

## Intent
Start over with the ground, and place objects from a `MapConfig` per area (`src/render/mapConfig.ts`).

## Approaches
- **GIFs are the map (chosen).** The game loads them and they are edited by hand.
- **GIFs are a picture of the map.** Formulas stay in charge and a command exports GIFs.

## Design
- Resolution is 0.5 unit in x, y and z. An image covers the area's drawn land, 2 pixels per unit.
- `elevation`: grey minus 64 is the height in levels (1 level = 0.5 unit).
- `zoning`: grass `#4c9a2a`, sand `#f2e2b6`, water `#2f6fd6`.
- `waterLevel` (proposed addition to `MapConfig`): the river slopes, so ground height can't describe its surface.
- Village: houses are `determined-single`, trees `determined-many` (one white pixel each).
- Forest: trees are `determined-many` plus `random-many`, with a fixed seed.
- No rocks or bridges. A sand ford replaces the village bridge, so the beach stays reachable.
- `MapConfigTransition` replaces the exits written into each region.
- `ObjectDescription` in `mapConfig.ts` should be a union (`|`), not an intersection (`&`).

## Done
`src/world/gif.ts` (read and write GIF) and `src/world/groundMap.ts` (ground and object places from images).

## Left to do
1. Generate the first images for all 9 areas from the current formulas and tree positions.
2. Make regions and the renderer use `MapConfig`, and load the images before the game starts.
3. Remove the old rock, bridge and pier placements and update the map tests.
4. Check every area by eye and update the README.
