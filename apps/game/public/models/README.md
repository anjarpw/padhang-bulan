# 3D models

Put `.glb` files here, named after the object they replace:

| File | Object | Size in tiles (west-east x north-south) |
|---|---|---|
| `bagus.glb` | Bagus, about 1.2 tall, in a blangkon and a surjan, with animations `Idle` and `Walk`. His head is `tools/heads/bagus.glb`. He blinks with the joint `Eyes`, and a talk shows either the joint `Smile` or `Talk` | 1x1 |
| `darto.glb` | Pak Darto, the fisherman, built like Bagus by `npm run make:darto`. His head is `tools/heads/darto.glb`. He blinks with the joint `Lids`, and a talk shows either the joint `Smile` or `Talk`, the open mouth | 1x1 |
| `dodo.glb` | Dodo, made after Bagus by `npm run make:dodo`, in a T-shirt and shorts. His head is `tools/heads/dodo.glb`, Bagus's face with his hair uncovered. He is not in the village yet | 1x1 |
| `ajeng.glb` | Ajeng, made by `npm run make:ajeng`. Her body is built in that script, and her painted head is `tools/heads/ajeng.glb`, put on by `tools/painted-head.mjs`. It has the shape keys `Talk` and `Blink` | 1x1 |
| `gembul.glb` | A chubby man in a batik shirt, made by `npm run make:gembul` in the same way, with the head `tools/heads/gembul.glb`. He is not in the village yet: to add him, put him in `PEOPLE` in `src/render/assets.ts` and among the `people` of `desa.ts` | 1x1 |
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
| `bagus.glb` | Made for this game by `tools/make-bagus.mjs`, with the head from `tools/heads/bagus.glb` | Your own |
| `tools/heads/ajeng.glb` | Shaped and painted after a picture supplied for this game, on the base mesh of MakeHuman | Mesh: CC0. Picture: check that you may use it, and the face in it |
| `tools/heads/gembul.glb` | Shaped and painted after a picture supplied for this game, on the base mesh of MakeHuman | Mesh: CC0. Picture: check that you may use it, and the face in it |
| Houses | Built by the game from `src/render/house-construction` | Your own |

## Houses

Houses have no files: the game builds each one as it loads, from its plan in `src/world/plans.json` and the floors,
walls, roofs and items in `src/render/house-construction`. A change to a plan needs only a reload. What a plan holds is
written at the top of `house-construction/index.ts`. `house-kopdes-besar` is the
village cooperative, 12x8 tiles.

A MapConfig still names a house as `models/<plan>.glb`; only the name of the plan is read from it. A house with `to` is
entered behind its double door, which must face south. To put a new plan in the village, add its name to `MODELS` in
`tools/make-houses.mjs`.

| Plan | Shape | Size in tiles |
|---|---|---|
| `house` | Joglo with a front terrace | 6x8 |
| `house-kecil` | Small cottage | 5x7 |
| `house-lebar` | Wide Joglo | 8x8 |
| `house-sayap-kanan` | Extra room on the right | 8x8 |
| `house-sayap-kiri` | Extra room on the left | 8x8 |
| `house-serambi` | Deep terrace with a bench | 6x10 |
| `house-tinggi` | Taller roof and a longer terrace | 6x9 |
| `house-plan-veranda` | Two rooms, one long room in front | 7x9 |
| `house-plan-cross` | Cross-shaped roof | 9x9 |
| `house-plan-wings` | Three wings | 10x8 |
| `house-mini-bata`, `-watu`, `-kayu` | Small houses: brick, stone and wood walls | 6x6 |
| `house-kopdes` | Small plastered house with a KOPDES sign | 6x6 |

## Trees

`trees.glb` (made by `tools/make-trees.mjs`, run `npm run make:trees`) holds the trees as nodes named
`<kind>_NxN`, N tiles wide, laid side by side:

| Kind | Tree | Sizes |
|------|------|-------|
| `trembesi` | Broad rain tree | 3 to 7 |
| `beringin` | Banyan with hanging roots | 5, 7 |
| `moringa` | Kelor: thin, airy, with long pods | 3 |
| `cemara` | Pointed tiers of needles | 3, 4 |
| `bamboo` | A clump of 12 (3x3) or 18 (4x4) canes | 3, 4 |
| `palm` | Bent trunk, fronds and coconuts | 3, 4 |

A source's `nodes` say what may grow. A kind alone (`"palm"`) means all its sizes, a name with a size
(`"palm_3x3"`) means that one, and several names grow a random mix, each kind as often as another.

One tree, in `Objects`, at `x` and `z` in tiles (it stands on the ground while the height is 0):

```json
{"types":"determined-single","source":{"path":"models/trees.glb","type":"glb","nodes":["beringin_7x7"]},"transform":[[1,0,0,45],[0,1,0,0],[0,0,1,60],[0,0,0,1]]}
```

Many trees from a black and white gif of the area, 2 pixels to a tile: `determined-many` grows one at every white
dot, and `random-many` seeds white patches by chance.

```json
{"types":"determined-many","source":{"path":"models/trees.glb","type":"glb","nodes":["palm"]},"area":{"path":"maps/desa/palms.gif","type":"gif"}}
{"types":"random-many","sources":[{"path":"models/trees.glb","type":"glb","nodes":["bamboo","moringa"]}],"probabilityOfSeeding":0.01,"area":{"path":"maps/desa/foot-trees.gif","type":"gif"}}
```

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
