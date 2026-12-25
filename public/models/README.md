# 3D models

Put `.glb` files here, named after the object they replace:

| File | Object | Size in tiles (west-east x north-south) |
|---|---|---|
| `bagus.glb` | Bagus, about 1.2 tall, with animations `Idle` and `Walk` | 1x1 |
| `house.glb` | House facing south: rooms in the back 5 rows, terrace in the front 3, a double door in the middle of the front wall. Name roof meshes with "roof" so they can fade | 6x8 |
| `tree.glb` | Tree, about 2.5 tall | 1x1 |
| `palm.glb` | Palm tree, about 3.5 tall | 1x1 |
| `rock.glb` | Rock | 1x1 |
| `flower.glb` | Flowers | 1x1 |
| `cave.glb` | Cave mouth, opening to the south, 2 to 3 tiles from the west edge | 5x4 |
| `crystal.glb` | Cave crystal | 1x1 |
| `bed.glb` | Bed | 2x3 |
| `table.glb` | Table | 2x1 |
| `stove.glb` | Stove | 3x1 |
| `rug.glb` | Rug | 3x3 |

The bridge, pier, walls and ground are made in code, because their shape follows the map.

## Exporting from Blender

- 1 meter = 1 tile
- Origin in the middle of the footprint, at ground level
- Front facing -Y, which becomes south in the game
- Apply rotation and scale first (Ctrl+A)
- File > Export > glTF 2.0, format **glTF Binary (.glb)**

Note where each downloaded model came from and its license here:

| File | Source | License |
|---|---|---|
| `bagus.glb` | Made for this game by `tools/make-bagus.mjs` | Your own |
| `house.glb` | Made for this game by `tools/make-house.mjs` | Your own |

## House shapes

All made by `tools/make-house.mjs` (our own). Change the `HOUSES` list there, then run `npm run make:house`.
The village uses all of them; see `HOUSES` in `src/world/regions/desa.ts`.

| File | Shape | Size in tiles |
|---|---|---|
| `house-kecil.glb` | Small cottage with a shallow terrace | 5x7 |
| `house-lebar.glb` | Wide Joglo | 8x8 |
| `house-sayap-kanan.glb` | Extra room on the right | 8x8 |
| `house-sayap-kiri.glb` | Extra room on the left | 8x8 |
| `house-serambi.glb` | Deep terrace with a daybed | 6x10 |
| `house-tinggi.glb` | Taller roof and a longer terrace | 6x9 |

`trees.glb` (made by `tools/make-trees.mjs`, run `npm run make:trees`) holds five big trees as the nodes
`tree_3x3` to `tree_7x7`, laid side by side. The game seeds them from the maps of the village and the forest; see `src/world/areas.ts`.

## Houses from plans

`src/world/plans.json` describes a house in three layers, counted in tiles with z = 0 at the back:
`foundation` [width, depth], `rooms` [x1, z1, x2, z2] with both ends included, and `roofs` { type, area }.
Roof types: `pyramid`, `joglo`, `prism-n|e|s|w`, `prism-center` (joins the prisms touching it in an L, T or +),
and `side-n|e|s|w` (one slope, low on that side). Rooms may not overlap, and neither may roofs.
After a change, run `npm run make:plans`. To put a new plan in the village, add it to `PLANNED` in `desa.ts`.
