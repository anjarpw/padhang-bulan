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
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks types |
| `npm run make:bagus`, `npm run make:plans`, `npm run make:trees` | Build the models in `public/models` again from the scripts in `tools` |
| `npm run build` | Builds for the web into `dist/` |

## Controls

- **Arrow keys:** walk, two together for diagonals. ↑ walks away from the camera, or north in debug
- **Areas:** follow a path to the edge of the map, or walk into a door or the cave. In debug, pick any area from the list
- **F2:** switch between the game camera and the debug camera, which looks straight down
- **Debug panel:** type or drag the camera values. They are kept after a refresh; Reset brings back the game's own camera
- **Mouse wheel, in debug:** zoom. Zoom in to see the height of every tile

## Structure

- `src/game`: game rules in plain TypeScript, with no React, Three.js or model code
- `src/world`: walking rules, ground height, and the 56x56 visible area
- `src/world/regions`: one file per area, with its shape, colors, objects and exits
- `src/render`: the Three.js world and both cameras
- `src/ui`: React screens
- `docs/superpowers/plans`: build plans
