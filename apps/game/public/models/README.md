# 3D models

Put `.glb` files here, named after the object they replace:

| File | Object | Size in tiles (west-east x north-south) |
|---|---|---|
| `bagus.glb` | Bagus, about 1.2 tall, with animations `Idle` and `Walk` | 1x1 |
| `darto.glb` | Pak Darto, made like Bagus by `npm run make:darto`. The men's heads come from `tools/anime.mjs`, built on the outline `MAN` traced in `tools/guides.mjs`. A talk shows either the joint `Smile` or `Talk`, the open mouth | 1x1 |
| `ajeng.glb` | Ajeng, made by `npm run make:ajeng`. Her body is built in that script, and her painted head is `tools/heads/ajeng.glb`, put on by `tools/painted-head.mjs`. It has the shape keys `Talk` and `Blink` | 1x1 |
| `gembul.glb` | A chubby man in a batik shirt, made by `npm run make:gembul` in the same way, with the head `tools/heads/gembul.glb`. He is not in the village yet: to add him, put him in `PEOPLE` in `src/render/assets.ts` and among the `people` of `desa.ts` | 1x1 |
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
| `tools/heads/ajeng.glb` | Shaped and painted after a picture supplied for this game, on the base mesh of MakeHuman | Mesh: CC0. Picture: check that you may use it, and the face in it |
| `tools/heads/gembul.glb` | Shaped and painted after a picture supplied for this game, on the base mesh of MakeHuman | Mesh: CC0. Picture: check that you may use it, and the face in it |
| `house*.glb` | Made for this game by `tools/make-plans.mjs` | Your own |

## Houses

Every village house is built from `src/world/plans.json` by `tools/make-plans.mjs`. After a change, run
`npm run make:plans`. A plan is counted in tiles, with z = 0 at the back:

- `foundation`: [width, depth]
- `floor`: `stones`, `wood` or `tiles`. Tiles take `floorProps.textureType`: `white`, `gray`, `checker`, `terracotta`
  or `motif`
- `rooms`: [x1, z1, x2, z2] per room, both ends included. Rooms may not overlap
- `walls`: `woodwall`, `brickwall` or `stonewall`, for all the rooms of the house
- `roofs`: { type, area, pitch }. Types: `pyramid`, `joglo`, `prism-n|e|s|w`, `prism-center` (joins the prisms touching
  it in an L, T or +) and `side-n|e|s|w` (one slope, low on that side). Roofs may not overlap. `pitch` is optional.
  `props.textureType` is the look of its tiles: `terracotta`, `mossy` (grey, with lichen and moss), `dark`, `glazed-red` (even
  and glossy), `old` (weathered, over orange channels) or `patched` (a mix of them). The roofs of one house share a look. `props['y-shift']` raises or lowers a roof and `props['y-scale']` stretches its height about the
  eave, so that neighbouring roofs fit; walls and columns reach up to it
- `items`: { item, at: [x, z], facing } for add-ons: `double-door`, `step`, `chair`, `table`, `pot` (takes `size`)
  and `bench`. `at` is measured from the back left corner, so [0.5, 0.5] is the middle of the first tile. `facing` is a
  compass way, and a door takes only N, E, S or W. A plan with a double door gets no automatic doors. Chairs block
  their tile. New items go in `tools/house-items.mjs`

To put a new plan in the village, add it to `HOUSES` in `src/world/regions/desa.ts`. A house with `to` is entered
behind its double door, which must face south.

| File | Shape | Size in tiles |
|---|---|---|
| `house.glb` | Joglo with a front terrace | 6x8 |
| `house-kecil.glb` | Small cottage | 5x7 |
| `house-lebar.glb` | Wide Joglo | 8x8 |
| `house-sayap-kanan.glb` | Extra room on the right | 8x8 |
| `house-sayap-kiri.glb` | Extra room on the left | 8x8 |
| `house-serambi.glb` | Deep terrace with a bench | 6x10 |
| `house-tinggi.glb` | Taller roof and a longer terrace | 6x9 |
| `house-plan-veranda.glb` | Two rooms, one long room in front | 7x9 |
| `house-plan-cross.glb` | Cross-shaped roof | 9x9 |
| `house-plan-wings.glb` | Three wings | 10x8 |
| `house-mini-bata.glb`, `-watu`, `-kayu` | Small houses: brick, stone and wood walls | 6x6 |

## Trees

`trees.glb` (made by `tools/make-trees.mjs`, run `npm run make:trees`) holds five big trees as the nodes
`tree_3x3` to `tree_7x7`, laid side by side. The game seeds them from the maps of the village and the forest; see `src/world/areas.ts`.

## Houses from plans

`src/world/plans.json` describes a house in three layers, counted in tiles with z = 0 at the back:
`foundation` [width, depth], `rooms` [x1, z1, x2, z2] with both ends included, and `roofs` { type, area }.
Roof types: `pyramid`, `joglo`, `prism-n|e|s|w`, `prism-center` (joins the prisms touching it in an L, T or +),
and `side-n|e|s|w` (one slope, low on that side). Rooms may not overlap, and neither may roofs.
After a change, run `npm run make:plans`. To put a new plan in the village, add it to `HOUSES` in `src/world/areas.ts`.

## Fences

`npm run make:fences` builds `fences.glb`: `wood`, `bamboo` and `grass` fences, each as `fence_<kind>_1` and `_2` (units
long) and `_0` (the end that closes a path). A piece runs along x around its middle, with its post at the near end.

To put one in an area, add this to the `Objects` of its MapConfig, with the path in tiles as `[x, z]`:

```json
{"types":"follow-path","source":{"path":"models/fences.glb","type":"glb","nodes":["fence_wood_1","fence_wood_2"]},"path":[[45.8,39],[45.8,45.3],[58,45.3]]}
```

The game cuts the path into pieces, each stretched to 1 to 1.5 times its length and sheared to the ground's slope. Turns
sharper than 30 degrees stay corners. The tiles a fence passes through can't be walked on.

## Animals

`npm run make:animals` builds `cow`, `horse`, `chicken`, `duck`, `pig` and `lamb`, each a `.glb` with the animations `Idle`
(it grazes or pecks) and `Walk`. They face south and are made for this game.

To put a herd in an area, add this to the `Objects` of its MapConfig. `at` is the middle in tiles, and `radius` how far
the open grass reaches from there; the animals stay within it:

```json
{"types":"pasture","animal":"duck","count":5,"around":"pond","at":[94.5,38.5],"radius":6}
```

`around` is `soil`, `hay` (three big stacks from radius 7), `pond`, `mud` or `grass`. Ducks and pigs go into their pond, and
the others walk around what stands there. Each is a cluster of 1x1 and
2x2 tiles with a rounded edge, and all but the soil block just those tiles. How fast each kind walks and how long it rests is in `src/world/herd.ts`.
