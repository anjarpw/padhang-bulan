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
| `npm run make:bagus`, `npm run make:trees` | Build the models in `apps/game/public/models` again from the scripts in `apps/game/tools` |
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

The village's ground is the terrain editor's `maps/desa/map.svg`. The game reads it when it starts and makes triangles from it: the outlines of the zones and the contour lines are the sides of the triangles, so flat ground between them takes very few (see `tin.ts`). Bagus walks only on explorable ground. Its houses are in `maps/desa/config.json`, a `MapConfig` the game reads beside the map: one object for each house, with its model and `transform`, and `to` on a house one can walk into. `npm run make:houses` writes it, with one house in each grass box, facing one of its roads and slanted where the box is, on the flattest spot it finds there; It also puts a fence (wood, bamboo or hedge, in turn) just inside every box, with round corners and a way in facing the house's door, and one to three trees in each yard; the forest gets many more, as two pictures of white dots, `yard-trees.gif` and `forest-trees.gif`. Run it again after repainting, and note that it replaces the houses, fences and trees, edits made by hand included. The ground is left as it is drawn: a house on a slope has its floor no lower than the highest ground under it, and stands on a stone base that reaches down to the low side. No scrub or stones are scattered on its slopes (`clean` in `regions/desa.ts`). Green ground grows tufts of grass and gravel is strewn with pebbles, small 3D shapes drawn many at a time (`scatter.ts`). On a slope of rise over run `s`, the colour of the ground is mixed with `s / 2` of dark brown soil, or of dark rock on rocky ground, so that from 200% up only that shows; the grass thins out as much (`onSlope` in `zones.ts`). Puddles lie where the street is level, and damp patches with only a faint sheen on gentle slopes too (`puddles.ts`). They reflect the scene, which is drawn a second time while one is in sight (`Mirror.ts`).

Ajeng and Pak Darto stand near the start: `people` in `regions/desa.ts` says who is where. Within 2.5 tiles of one a talk opens, with the two of them drawn large before the blurred game (`Chat.tsx`, `Duet.ts`). Enter goes to the box, Escape leaves it, and walking away ends the talk. The model of the settings plays them, by default `qwen3.5:2b` on your own Ollama. Each is a persona of [`@anjarpw/agentic-persona`](https://www.npmjs.com/package/@anjarpw/agentic-persona) in `src/llm/character`; to add one, write its file, name it in `villagers.ts` and place it in `people`. Pak Darto has a second persona, a listener that sorts what Bagus says about the bridge. The rules in `src/game/bridge.ts` decide whether he is won over, never the model.

Every villager can hand things over, with the default tools `give(itemArg)`, `take(itemArg)` and `exchange(itemInArg, itemOutArg)` of `defaultTools.ts`, seen from the villager's side; an `itemArg` is an item and its quantity. A tool only makes an offer: the chat shows it, and nothing changes hands before the player presses "Setuju" or types "ya". `src/game/items.ts` lists all items with their units and prices, says who starts with what, and holds the rules: nobody hands over what they don't have, and a villager refuses a bad bargain. In a villager's file, `gifts` are what they give for nothing, and `haggles` what they sell for a profit. So Ajeng asks 200% of what a batik is worth at first, and Bagus can haggle her down to 120%.

A bridge in `areas.ts` has a `length`, a `width` and a `transform` that places its middle and turns it in steps of 45° (`turned(x, level, z, degrees)`). With `onBanks` each end rests on the ground there, and its arch rises as far as it must to clear it. A small `ramp` keeps the deck level between short climbs at its ends, which clears high banks with a much lower arch than a round one. He gets on and off only past its ends.

The village's bridges aren't listed there: the game builds one wherever water cuts a road of its drawing, along the road, with its ends on the road. A road is ground he can walk on that isn't water, so a road painted through a river gets a bridge too. Each cut needs road on both sides, in line, and water no more than 30 tiles across. The village's four ways out move to where that ground reaches their edge of the area: onto the road nearest to where each is listed, as wide as the road, or nowhere if no road gets within 2 tiles of the edge. The other areas' paths bring him in just inside them. Where he starts in the village moves to the nearest walkable tile of its largest connected ground if it isn't on it.

## Villagers' model

**Pengaturan**, at the bottom of the game, connects it to a model on your own computer through [Ollama](https://ollama.com). **Cari model** lists what is installed, and **Tes & simpan** keeps the chosen one once it has answered a short message. The choice is saved in the browser; `loadSettings` and `createModel` give it to whatever speaks for a villager.

## Terrain editor

`npm run dev:editor` opens it at http://localhost:5180. It only works through this dev server, which reads and writes the game's map folders.

It is a wizard of five steps, shown one at a time. **Next** saves the map and goes to the following one, and the list of steps jumps to any of them.

The whole map is one file, `map.svg`, in three layers, with places in tiles from the north-west corner of the walkable box:

| Layer | What it holds |
|---|---|
| `zoning` | An outline of each kind of ground, in its colour |
| `explorable` | White where one can walk, black everywhere else |
| `contour` | Lines of equal height, 0.2 units apart, each a shade of grey, and the raised edges around the plots |

Two rules of the contour layer are written by hand or by a script, not yet with the editor, which keeps them when it saves but doesn't show them:

- `data-elevation-strict="true"` on a line makes its rise an upright step, not a slope. Such a line has to be closed or run from border to border. More than two of them within a tile are too steep for Bagus.
- `data-bevel="yard"` or `"wild"` marks a raised edge. Its `data-height` is over the ground that is there, not over the sea, so that the edge follows a sloping street. It can be strict too.

`npm run make:bevel` draws the bevels again from the zones: 0.1 units straight up and then 0.5 more at 50% around explorable ground other than the street, and 1.5 units at 100% around forest and rock where nobody walks. Over that rim it draws random hills on the forest, up to 4 units, and crags on the rock, up to 5.5 units; these climb at most 1 up for 2 along from the rim, so strips too narrow for them keep the rim alone. The hills are the same every time (`wild.ts`). Run it after repainting, and note that it replaces the bevels, edits made by hand included.

A map that has only the old pictures (`zoning.gif` and the rest) is made from them when opened, and is written to `map.svg` when saved.

1. **Set size** of the area you can walk in, in tens of tiles such as 90 x 90, with a preview. The map gets 20 more tiles of padding on every side, so that it is 130 x 130. The size is saved to `size.json` as `{"N": 9, "M": 9}`, the width and depth in tens. The north-west corner of the box stays put, and what is drawn past the new ground is cut off. The game follows the size of the village only.
2. **Explorable zoning**: paint the kinds of ground you can walk on. Whatever you paint inside the dashed box can be walked on, water too. What you paint past it turns into unexplorable ground.
3. **Unexplorable zoning**: paint ground that is only to look at, such as a river you can't cross. It goes anywhere, over paths too.

In both steps the kinds are grass, sand, gravel, rock and water, and `auto`, which leaves the colour to the steepness chart. Darker ground can't be walked on, and black is void, where nothing is painted. **Add** makes a kind of your own from a name and a colour, kept for that area in `zones.json`. **Paint over** holds the brush and bucket to the ground you choose, such as void or water, and leaves the rest as it is. The bucket fills the patch you click, which by default stops where the ground changes. The right button rubs out what the step drew.
Steps 1 to 3 can lay the next step over the one you are working on: the unexplorable ground, or the contour lines, coloured from blue (low) to red (high).

**Shape** (V) in steps 2 and 3 reshapes an outline you have drawn. Click it, then set how much to smooth it and how far to chamfer its corners. Shift and click a second place to change only the stretch between. Zones that share the outline follow it, and Esc lets it go.

4. **Elevation** shapes the ground in a tilted 3D view. The brushes work on full heights, and saving traces the contour lines again; the ground is then drawn from those lines, so it can shift by less than one step.
   - Brushes: **raise** and **lower** (soft), **flatten** (gradual, or strict with a hard edge) to the height in the middle of the brush where the stroke starts or to a reference height you type or pick off the ground, and **smooth**, which keeps smoothing for as long as the button is held.
   - Selection by zoning: choose one or more kinds of ground, by button or with the colour picker on the ground. Brushes then touch only those, and the whole selection can be raised, lowered, flattened or smoothed at once, with a soft edge of your choosing.
5. **Blocks** makes the finished terrain the game is to load from the saved map, previews it, and saves it to `blocks/`. **Next** from step 4 saves the map first.

A grid line runs every 10 tiles, numbered along the top and left from the north-west corner of the dashed box, so the padding has numbers below 0. The arrows or WASD move the view, further with Shift, **Z** and **X** zoom in and out, and **0** shows the whole map. The wheel zooms too, and the middle button drags the map. In the 3D view, Shift with the middle button turns and tilts, as do Q and E.

The game uses this for the village only; the other areas still read `zoning.gif` and `elevation.gif`, which the editor leaves alone. The game draws the land in blocks of 10 x 10 tiles, only those near Bagus, so a 240 x 240 land is 24 x 24 blocks. The village's triangles are split into those blocks once, when it is first drawn, by where their middles are. A water surface's height is not editable: in the village it follows the river's banks.

### Terrain blocks

The blocks are made from the outlines and heights of the saved map, not from the triangles of the 3D view. The whole land, padding included, is cut into squares of 10 × 10 tiles. The game doesn't load them yet: it still makes its own triangles from `map.svg`. Within each, the ground is a grid of half tiles, cut where the blurred paint changes, so outlines are smooth; a kerb of even width runs wherever gravel meets other ground, the zones you added included; the heights are lightly blurred; and `auto` ground shades smoothly with its steepness. All colour is in the data: there are no textures.

`blocks/index.json` gives `size` (tiles to a side), `tiles`, `columns`, `rows` and `kinds`. Each `blocks/<column>_<row>.json` holds:

| Field | What it is |
|---|---|
| `positions`, `normals` | x, y, z for each vertex, in tiles from the north-west corner of the land, which is the padding's corner and not the walkable box's (y in height units) |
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
- `src/world`: walking rules, ground height. What is drawn is the blocks of 10 x 10 tiles and the objects that the camera's view of the ground, with a margin, touches
- `src/world/regions`: one file per area, with its colors and exits
- `src/render`: the Three.js world and both cameras
- `src/ui`: React screens
- `docs/superpowers/plans`: build plans
