# Padhang Bulan

A casual village life game where the villagers are played by an LLM.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the game with live reload |
| `npm run dev:editor` | Starts the terrain editor |
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks types |
| `npm run make:bagus`, `npm run make:plans`, `npm run make:trees` | Build the models in `apps/game/public/models` again from the scripts in `apps/game/tools` |
| `npm run build` | Builds for the web into `apps/game/dist/` |

## Controls

- **Arrow keys:** walk, two together for diagonals. ↑ walks away from the camera, or north in debug
- **Areas:** follow a path to the edge of the map, or walk into a door or the cave. In debug, pick any area from the list
- **F2:** switch between the game camera and the debug camera, which looks straight down
- **Debug panel:** type or drag the camera values. They are kept after a refresh; Reset brings back the game's own camera
- **Mouse wheel, in debug:** zoom. Zoom in to see the height of every tile

## Maps

Each area is drawn by the images in `apps/game/public/maps/<area>`. Edit them in a paint program and reload. The ground is a grid of cells 0.5 x 0.5 tiles. An image covers the area and the land drawn around it, so keep its size. In the two height images a pixel is a **corner** of a cell, so land N tiles wide is 2N + 1 pixels. In the others a pixel is a whole cell, so it is 2N pixels. Each cell is drawn as four triangles that meet in its middle, at the average height of its four corners. The ground is drawn exactly as the elevation says, so paint slopes smoothly. Its color shows its steepness, and scrub, brushwood and stones are scattered on the slopes, the same ones every time.

| File | What the pixels mean |
|---|---|
| `elevation.gif` | One grey is 0.1 units of height. Grey 64 is 0 (12 units on the hill, set by `base` in `areas.ts`), and 134 is the village, 7 units up |
| `zoning.gif` | Grass `#4c9a2a`, sand `#f2e2b6`, water `#2f6fd6`. Other colors count as the nearest |
| `water-level.gif` | Height of the water surface, in the same greys as the elevation |
| `trees.gif` | One tree from `apps/game/public/models/trees.glb` on every white pixel |
| `random-trees.gif` | Each white pixel may seed a tree where there is room, the same ones every time |

Which images an area uses, and where the houses, bridges and the dermaga stand, is in `apps/game/src/world/areas.ts`, as a `MapConfig` from `apps/game/src/render/mapConfig.ts`. Doors and paths between areas are still in `apps/game/src/world/regions`.

## Terrain editor

`npm run dev:editor` opens it at http://localhost:5180. It only works through this dev server, which reads and writes the game's map folders.

It works in five steps, one tab each, all saved in the area's map folder:

1. **Draw** where you can walk, in white on black, and save it to `path.gif`.
2. **Zoning** paints the kind of ground over that picture: grass, sand, gravel, rock or water. `auto` leaves it to the steepness chart. It starts with the sand and water of `zoning.gif`, and is saved to `terrain.gif`. The bucket fills the piece of path you click, or of the ground around it.
3. **Vectorize** turns the two saved pictures into triangles, each walkable or not and each with its kind of ground, and writes them to `path.json`. Triangles are fitted to the edge of the path and to the edges between kinds of ground. Those edges are smoothed first and then made rugged, so they are jagged without following every wobble of the brush. With more smoothing, narrow paths and patches can vanish.
4. **Elevation** shapes the ground in a tilted 3D view. It starts with the heights of `elevation.gif`, and is saved to `height.gif` and into `path.json`.
   - Brushes: **raise** and **lower** (soft), **flatten** (gradual, or strict with a hard edge) to the height in the middle of the brush where the stroke starts or to a reference height you type or pick off the ground, and **smooth**, which keeps smoothing for as long as the button is held.
   - Selection by zoning: choose one or more kinds of ground, by button or with the colour picker on the ground. Brushes then touch only those, and the whole selection can be raised, lowered, flattened or smoothed at once, with a soft edge of your choosing.
5. **Blocks** makes the finished terrain the game is to load, previews it, and saves it to `blocks/`.

The wheel zooms, the middle button drags the map and the right button paints the opposite. In the 3D view, Shift with the middle button turns and tilts, as do Q and E.

The game doesn't use any of this yet: it still reads `zoning.gif` and `elevation.gif`, which the editor leaves alone. A water surface's height is not editable yet.

### Terrain blocks

The blocks are made from the saved paint and heights, not from the triangles of step 3. The map is cut into squares of 10 × 10 tiles. Within each, the ground is a grid of half tiles, cut where the blurred paint changes, so outlines are smooth; a kerb of even width runs wherever gravel meets other ground; the heights are lightly blurred; and `auto` ground shades smoothly with its steepness. All colour is in the data: there are no textures.

`blocks/index.json` gives `size` (tiles to a side), `tiles`, `columns`, `rows` and `kinds`. Each `blocks/<column>_<row>.json` holds:

| Field | What it is |
|---|---|
| `positions`, `normals` | x, y, z for each vertex, in tiles from the map's north-west corner (y in height units) |
| `colors` | `0xRRGGBB` for each vertex |
| `polygons` | convex polygons as vertex numbers, facing up: draw each as a fan from its first |
| `kinds` | for each polygon, its place in the index's `kinds` |
| `walkable` | rows of half tiles, `1` where you can walk |

## Structure

The repository is a set of npm workspaces. Run the commands above from its root.

- `packages/terrain`: what the game and the terrain editor share: the map images, the ground built from them, its colors, and the scatter on its slopes
- `apps/editor`: the terrain editor
- `apps/game`: the game. The folders below are in it
- `src/game`: game rules in plain TypeScript, with no React, Three.js or model code
- `src/world`: walking rules, ground height, and the 56x56 visible area
- `src/world/regions`: one file per area, with its colors and exits
- `src/render`: the Three.js world and both cameras
- `src/ui`: React screens
- `docs/superpowers/plans`: build plans
