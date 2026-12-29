# Houses built from `HouseModel` when the game loads

Status: waiting for approval. Size: a project.

## Intent

A house is described by a config, a `HouseModel`: typed foundations, rooms and roofs, with optional doors.
The game builds the house from it. A new house, or a change to one, needs only a config edit and a reload.

## Today

- `apps/game/src/world/plans.json` describes 13 houses. `apps/game/tools/make-plans.mjs` (with `house-parts.mjs` and
  `house-items.mjs`) turns each into `apps/game/public/models/<name>.glb`.
- `apps/game/public/maps/desa/config.json` places houses by `.glb` path. It uses 7 of the 10; the three `house-plan-*`
  are not placed.
- `HouseModel` and `RectFloorPlan` exist in `apps/game/src/render/mapConfig.ts`. Nothing uses them.
- Footprints (what blocks Bagus) come from `plans.json` in `world/areas.ts`. Entrances come from the `double-door`
  item in `doorsOf` (`world/build.ts`).

## Goals

- The game builds every house from a `HouseModel`.
- Every type in the lists below can be built.
- The houses in the village look and walk as they do now.
- No house `.glb` files and no `make:plans` step.

## Non-goals

- A house editor.
- Interiors: `rumah-bagus`, `rumah-desi` and `rumah-ratna` keep their bare floor.
- Trees and Bagus stay as `.glb` files.
- New support for turned or raised houses. The village placement already turns houses and stands those on a slope on a
  stone base; this design has to keep both working.

## Anti-goals

- Two ways of building a house side by side.
- A visible pause or stutter when walking into the village.

## Constraints

- Build on the **working tree**, not `HEAD`. `config.json`, `make-houses.mjs` and much of the game code this touches
  are not committed yet, so a fresh worktree from `HEAD` would not have them.
- `config.json` is JSON, so it cannot hold a function.

## Approaches

| | How | Trade-off |
|---|---|---|
| **A (chosen)** | The game builds houses when it loads | Edit and reload, and the model files go away. The building code and textures must move into the game |
| B | The generator reads `HouseModel` and writes `.glb` files | Much less work, but `make:plans` after every edit |
| A and B | Both | Dropped: two paths for one thing |

A was picked because a config edit should be enough to change a house.

## The config

Houses live in `apps/game/src/world/houses.json`, by name. It replaces `plans.json`.

```ts
type Rectangle = { x1: number; x2: number; y1: number; y2: number }
type Point = [x: number, y: number]
type Compass = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'

type HouseModel = {
    foundations: { type: 'wood' | 'stones' | 'tiles'; rectangle: Rectangle }[]
    rooms: { type: 'veranda' | 'stonewall' | 'woodwall' | 'brickwall'; rectangle: Rectangle; props?: { priority?: number } }[]
    roofs: RoofPlan[]
    doors?: { at: Point; facing: 'N' | 'E' | 'S' | 'W' }[]
    items?: { item: 'step' | 'chair' | 'table' | 'pot' | 'bench'; at: Point; facing: Compass; size?: number }[]
}

type RoofPlan = { rectangle: Rectangle } & (
    | { type: 'joglo' | 'pyramid' | 'prism-middle-X'; props?: { pitch?: number } }
    | { type: 'side'; props: { side: 'N' | 'E' | 'S' | 'W' | 'NE' | 'SE' | 'SW' | 'NW'; pitch?: number } }
    | { type: 'prism'; props: { side: 'EW' | 'NS' } }
    | { type: 'prism-L'; props: { side: 'NE' | 'SE' | 'SW' | 'NW' } }
    | { type: 'prism-T'; props: { side: 'N' | 'E' | 'S' | 'W' } }
)
```

- Rectangles are whole tiles with both ends included. `y` runs north to south, from the north-west corner at 0, 0.
- `at` is a point in tiles, so `[0.5, 0.5]` is the middle of the first tile.
- A house's size is the box around its foundations, and that box starts at 0, 0. Foundations may not overlap, nor may
  rooms, nor roofs. Rooms and roofs lie on foundations; items such as steps and pots may stand just outside. A config
  that breaks a rule is an error that names the house and the rectangle.

A house in `config.json` either names a preset or carries its own `HouseModel`, so that any house can differ:

```json
"source": {"type": "house", "path": "house-kecil"}
"source": {"type": "house", "model": {"foundations": [], "rooms": [], "roofs": []}}
```

Both go through the same checks and builder. A preset is built once and cloned; a house with its own model is built for
itself.

## How each part is built

**Foundations.** One slab per rectangle: `stones` as today, `wood` as planks, `tiles` as square floor tiles. Tiles take
`props.textureType`: `white`, `gray`, `checker`, `terracotta` or `motif`. The slight
overhang is on outer edges only, so touching slabs don't flicker.

**Rooms.** `woodwall` is today's wall. `stonewall` and `brickwall` use the same layout of doors, posts and windows with
a stone or brick face. Where two rooms of different types share a wall, the higher `props.priority` wins (default 0). On a tie, stone wins
over brick, and brick over wood.
`veranda` has no walls and can be walked on. Columns stand along the outer edge of roofed veranda only.

**Doors.** When `doors` is given, those are the only doors, each a double door 2 tiles wide. Left out, each walled room
gets one single door, placed as now: onto open floor if possible, preferably facing south. A house with `to` is entered
behind its first south-facing door (2 tiles wide for a listed door, 1 for a placed one); if it has none, that is an
error. The door placement is one function, used both to
draw the door and to find the entrance.

**Roofs.** `type` is the shape and `props.side` the direction. `props.pitch` (default 1) makes it steeper or flatter.
`props.textureType` is the look of the tiles: `terracotta` (default), `mossy`, `dark`, `glazed-red`, `old` or `patched`, as the generator
paints them today. Every roof type takes it. `props['y-shift']` (default 0) raises or lowers a roof and `props['y-scale']`
(default 1) stretches its height about the eave, so that neighbouring roofs fit. A wall reaches up to the higher of the
roofs over it, and columns up to the lowest.

- `joglo`, `pyramid`: as today.
- `side` with `N`, `E`, `S` or `W`: one slope, low on that side, as `side-*` today.
- `side` with a corner such as `SE`: two slopes falling south and east, with a ridge running diagonally from the outer to
  the inner corner, joining a `side` S to its west and a `side` E to its north. The rectangle need not be square: the
  corner is stretched along x and z to fit it. Its inner corner is 0.35 x `pitch` x the shorter side high, so give a
  neighbour a matching `pitch` if it would otherwise leave a step.
- `prism`: a ridge running `EW` or `NS`.
- `prism-L`: the two sides with an arm (`NW`: north and west).
- `prism-T`: the side of the single arm; the bar runs across it (`N`: east, west and north).
- `prism-middle-X`: arms on all four sides.

Today's code guesses a prism's arms from the neighbours; it no longer does. An arm with no roof beyond it ends in a gable.

**Items.** As today. Chairs block their tile.

## Code layout

- `world/house.ts`: the types, checks, footprint and door placement. No three.js, so the walking rules can use it.
- `render/house/`: `buildHouse(model)`, which returns a three.js object, split into textures, walls, roofs and items.
  Roof meshes keep "roof" in their names so they still fade.
- Textures are painted into `THREE.DataTexture`, which also works in tests. Repeating, with mipmaps, sRGB.
- Each preset is built once, when first seen, then cloned. A fixed seed per design keeps it looking the same.

## Moving over

- Convert all 13 plans. `joglo` and `pyramid` stay; `side-s` and the like become `side` with that direction;
  `prism-n|s` become `prism` NS, `prism-e|w` become `prism` EW, `prism-center` becomes `prism-middle-X`. One stone foundation each, `woodwall` rooms, `double-door` items
  become `doors`, and every roofed tile with no room becomes `veranda`.
- Point `config.json` and `make-houses.mjs` at the design names.
- Remove `make-plans.mjs`, `house-parts.mjs`, `house-items.mjs`, `plans.json`, `house*.glb` and the `make:plans` script.
  `glb.mjs` stays for the trees.
- Update both READMEs.

## Done when

- Tests cover each foundation, room and roof type, the config checks, footprints and entrances.
- `plans.test.ts` is replaced by tests on the built objects, and all tests and the build pass.
- Screenshots of the 13 designs before and after look the same.
- In the running game the three homes can be entered and left.
- The time to build the designs is measured and reported.

## Left to the builder

File names inside `render/house/`, the look of the brick and floor tile textures, and the order of the work.
