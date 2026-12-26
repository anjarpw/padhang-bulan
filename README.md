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
- **Areas:** only the village and the three houses are in the game for now. The forest, valley, hill, beach and cave are closed (`CLOSED` in `regions/index.ts`): their maps are kept, and the terrain editor still opens them. In debug, pick any area from the list
- **F2:** switch between the game camera and the debug camera, which looks straight down
- **Debug panel:** type or drag the camera values. They are kept after a refresh; Reset brings back the game's own camera
- **Mouse wheel, in debug:** zoom. Zoom in to see the height of every tile

## Maps

Each area but the village is drawn by the images in `apps/game/public/maps/<area>`. Edit them in a paint program and reload. The ground is a grid of cells 0.5 x 0.5 tiles. An image covers the area and the land drawn around it, so keep its size. In the two height images a pixel is a **corner** of a cell, so land N tiles wide is 2N + 1 pixels. In the others a pixel is a whole cell, so it is 2N pixels. Each cell is drawn as four triangles that meet in its middle, at the average height of its four corners. The ground is drawn exactly as the elevation says, so paint slopes smoothly. Its color shows its steepness, and scrub, brushwood and stones are scattered on the slopes, the same ones every time.

| File | What the pixels mean |
|---|---|
| `elevation.gif` | One grey is 0.1 units of height. Grey 64 is 0 (12 units on the hill, set by `base` in `areas.ts`), and 134 is the village, 7 units up |
| `zoning.gif` | Grass `#4c9a2a`, sand `#f2e2b6`, water `#2f6fd6`. Other colors count as the nearest |
| `water-level.gif` | Height of the water surface, in the same greys as the elevation |
| `trees.gif` | One tree from `apps/game/public/models/trees.glb` on every white pixel |
| `random-trees.gif` | Each white pixel may seed a tree where there is room, the same ones every time |

Which images an area uses, and where the houses, bridges and the dermaga stand, is in `apps/game/src/world/areas.ts`, as a `MapConfig` from `apps/game/src/render/mapConfig.ts`. Doors and paths between areas are still in `apps/game/src/world/regions`.

### The village

The village's ground is the terrain editor's `maps/desa/path.json`: its triangles are drawn as they are, with their heights and kinds of ground, and Bagus walks only on the walkable ones. No houses or trees stand there now, so nothing else is read, and no scrub or stones are scattered on its slopes (`clean` in `regions/desa.ts`). A house added to `HOUSES` in `areas.ts` has the ground flattened under it, with a longer way back where it is steep.

A bridge in `areas.ts` has a `length`, a `width` and a `transform` that places its middle and turns it in steps of 45° (`turned(x, level, z, degrees)`). With `onBanks` each end rests on the ground there, and its arch rises as far as it must to clear it. A small `ramp` keeps the deck level between short climbs at its ends, which clears high banks with a much lower arch than a round one. He gets on and off only past its ends.

The village's bridges aren't listed there: the game builds one wherever water cuts a road of its drawing, along the road, with its ends on the road. A road is ground he can walk on that isn't water, so a road painted through a river gets a bridge too. Each cut needs road on both sides, in line, and water no more than 30 tiles across. The village's four ways out move to where that ground reaches their edge of the area: onto the road nearest to where each is listed, as wide as the road, or nowhere if no road gets within 2 tiles of the edge. The other areas' paths bring him in just inside them. Where he starts in the village moves to the nearest walkable tile of its largest connected ground if it isn't on it.

## Terrain editor

`npm run dev:editor` opens it at http://localhost:5180. It only works through this dev server, which reads and writes the game's map folders.

It is a wizard of five steps, shown one at a time, all saved in the area's map folder. **Next** saves the step you are on and goes to the following one, and the list of steps jumps to any of them.

1. **Set size** of the area you can walk in, in tens of tiles such as 90 x 90, with a preview. The map gets 20 more tiles of padding on every side, so that it is 130 x 130. The size is saved to `size.json` as `{"N": 9, "M": 9}`, the width and depth in tens. The north-west corner of the box stays put, and what is drawn past the new ground is cut off. The game follows the size of the village only.
2. **Explorable zoning**: paint the kinds of ground you can walk on. Whatever you paint inside the dashed box can be walked on, water too. What you paint past it turns into unexplorable ground. Where one can walk is saved to `path.gif`, and the kind of ground to `terrain.gif`.
3. **Unexplorable zoning**: paint ground that is only to look at, such as a river you can't cross. It goes anywhere, over paths too.

In both steps the kinds are grass, sand, gravel, rock and water, and `auto`, which leaves the colour to the steepness chart. Darker ground can't be walked on, and black is void, where nothing is painted. **Add** makes a kind of your own from a name and a colour, kept for that area in `zones.json`. **Paint over** holds the brush and bucket to the ground you choose, such as void or water, and leaves the rest as it is. The bucket fills the patch you click, which by default stops where the ground changes. The right button rubs out what the step drew. A map saved before starts with its path as explorable and the rest of its zoning as unexplorable.
4. **Vectorize** turns the two saved pictures into triangles, each walkable or not and each with its kind of ground, and writes them to `path.json`. Triangles are fitted to the edge of the path and to the edges between kinds of ground. Those edges are smoothed first and then made rugged, so they are jagged without following every wobble of the brush. With more smoothing, narrow paths and patches can vanish.
5. **Elevation** shapes the ground in a tilted 3D view. It starts with the heights of `elevation.gif`, and is saved to `height.gif` and into `path.json`.
   - Brushes: **raise** and **lower** (soft), **flatten** (gradual, or strict with a hard edge) to the height in the middle of the brush where the stroke starts or to a reference height you type or pick off the ground, and **smooth**, which keeps smoothing for as long as the button is held.
   - Selection by zoning: choose one or more kinds of ground, by button or with the colour picker on the ground. Brushes then touch only those, and the whole selection can be raised, lowered, flattened or smoothed at once, with a soft edge of your choosing.

A grid line runs every 10 tiles, numbered along the top and left from the north-west corner of the dashed box, so the padding has numbers below 0. The arrows or WASD move the view, further with Shift, **Z** and **X** zoom in and out, and **0** shows the whole map. The wheel zooms too, and the middle button drags the map. In the 3D view, Shift with the middle button turns and tilts, as do Q and E.

The game uses this for the village only; the other areas still read `zoning.gif` and `elevation.gif`, which the editor leaves alone. The game draws the land in blocks of 10 x 10 tiles, only those near Bagus, so a 240 x 240 land is 24 x 24 blocks. The village's triangles are split into those blocks once, when it is first drawn, by where their middles are. A water surface's height is not editable: in the village it follows the river's banks.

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
