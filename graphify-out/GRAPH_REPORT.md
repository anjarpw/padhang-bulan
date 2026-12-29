# Graph Report - padhang-bulan  (2026-12-30)

## Corpus Check
- 200 files · ~196,703 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .glb 25, .css 2, (none) 1)

## Summary
- 1654 nodes · 4056 edges · 83 communities (75 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87c25aa1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bounds.ts
- files.ts
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- model.ts
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.test.ts
- compilerOptions
- make-ajeng.mjs
- polygonGround.ts
- Chat.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- zones.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- build.ts
- importMap.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- map.test.ts
- gif.ts
- Houses built from `HouseModel` when the game loads
- terrain/src/grid.ts
- types.ts
- src/App.tsx
- make-plans.mjs
- reshape.ts
- Region
- clipper-lib.d.ts
- draw.ts
- make-fences.mjs
- defaultTools.ts
- box
- vectorize.ts
- bevel.ts
- pathMask.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- maps.ts
- defaultTools.test.ts
- puddles.ts
- svgMap.ts
- scripts
- ui/App.tsx
- devDependencies
- game/src/main.tsx
- Chat.tsx
- house.test.ts
- make-bevel.mjs
- svgMap.test.ts
- map.ts
- house-items.mjs
- decks.test.ts
- MusicButton.tsx
- scatter.test.ts
- shapes.ts
- keys.ts
- editor/vite.config.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 36 edges
2. `Region` - 30 edges
3. `Rect` - 29 edges
4. `Tile` - 28 edges
5. `box()` - 26 edges
6. `subtract()` - 23 edges
7. `App()` - 21 edges
8. `importArea()` - 21 edges
9. `blankMask()` - 21 edges
10. `intersect()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (83 total, 8 thin omitted)

### Community 0 - "bounds.ts"
Cohesion: 0.16
Nodes (23): frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf(), layers() (+15 more)

### Community 1 - "files.ts"
Cohesion: 0.17
Nodes (26): App(), boxOf(), ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea() (+18 more)

### Community 2 - "index.ts"
Cohesion: 0.11
Nodes (16): AreaInfo, RegionId, RegionSpec, bukit, desa, gua, hutan, built (+8 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.09
Nodes (32): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+24 more)

### Community 5 - "blocks.ts"
Cohesion: 0.09
Nodes (29): Area, DEFAULTS, Props, AUTO, Block, BLOCK_TILES, BlockIndex, blockKinds() (+21 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (21): Mirror, Chunk, chunkLines(), GHOST, INSET, Item, line(), modelsIn() (+13 more)

### Community 7 - "model.ts"
Cohesion: 0.10
Nodes (17): createModel(), createPersonaModel(), ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama(), ask() (+9 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.07
Nodes (28): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+20 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "bevel.test.ts"
Cohesion: 0.18
Nodes (11): file, json, landOf(), makeBevels(), beveled(), frame, groundOf(), kind() (+3 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-ajeng.mjs"
Cohesion: 0.06
Nodes (66): around(), blink(), face(), hand(), lock(), shapeOf(), surface(), through() (+58 more)

### Community 15 - "polygonGround.ts"
Cohesion: 0.18
Nodes (13): footprints, info, Corner, Polygon, polygonFrom(), land, square, edgeOf() (+5 more)

### Community 16 - "Chat.test.tsx"
Cohesion: 0.17
Nodes (9): BAGUS, ajeng, offered, context, source, Person, @testing-library/react, @testing-library/user-event (+1 more)

### Community 17 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 18 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "Padhang Bulan"
Cohesion: 0.20
Nodes (9): Controls, Maps, Padhang Bulan, Run it, Structure, Terrain blocks, Terrain editor, The village (+1 more)

### Community 20 - "terrain/package.json"
Cohesion: 0.12
Nodes (16): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+8 more)

### Community 21 - "3D models"
Cohesion: 0.29
Nodes (6): 3D models, Exporting from Blender, Fences, Houses, Houses from plans, Trees

### Community 22 - "assets.ts"
Cohesion: 0.12
Nodes (14): asked, fetchModel(), loadModel(), loadModels(), Model, MODELED, PEOPLE, Character (+6 more)

### Community 24 - "models.ts"
Cohesion: 0.07
Nodes (29): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+21 more)

### Community 25 - "zones.ts"
Cohesion: 0.14
Nodes (21): Ground, GROUND_COLORS, walls(), buildFaces(), buildWater(), facesWithin(), NEIGHBOURS, RIVERBED (+13 more)

### Community 27 - "GIF area maps: design"
Cohesion: 0.29
Nodes (6): Approaches, Design, Done, GIF area maps: design, Intent, Left to do

### Community 29 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 30 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 31 - "editor/package.json"
Cohesion: 0.12
Nodes (16): dependencies, @padhang/terrain, react, react-dom, three, @padhang/terrain, react, react-dom (+8 more)

### Community 32 - "scatter.ts"
Cohesion: 0.08
Nodes (28): AROUND, bearing, bears(), buildDetail(), byTile(), COBBLES, COLOURS, COVER (+20 more)

### Community 33 - "build.ts"
Cohesion: 0.19
Nodes (18): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+10 more)

### Community 34 - "importMap.ts"
Cohesion: 0.20
Nodes (17): Crossing, heightsFromContours(), isolines(), Line, rounded(), stepOf(), traceContours(), Heights (+9 more)

### Community 35 - "heights.ts"
Cohesion: 0.13
Nodes (31): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+23 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.15
Nodes (15): bend, cells, EAVE, FLOOR_TILES, GRAIN, mat(), palette(), PROFILE (+7 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.13
Nodes (22): Image, blend(), clamp(), groundFrom(), GroundImages, GroundType, nearest(), Point (+14 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "gif.ts"
Cohesion: 0.12
Nodes (17): KindSwatch(), greys, BASE, greys, Color, decodeGif(), encodeGif(), pack() (+9 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "terrain/src/grid.ts"
Cohesion: 0.13
Nodes (11): CameraSettings, disposeObject(), setLine(), turnTo(), WorldView, Facing, CHUNK, overlaps() (+3 more)

### Community 46 - "types.ts"
Cohesion: 0.09
Nodes (19): Argument, hearArgument(), Analysis, FeelingKind, GameState, Girl, KnownOuting, Outing (+11 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.11
Nodes (17): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+9 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "reshape.ts"
Cohesion: 0.36
Nodes (13): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+5 more)

### Community 50 - "Region"
Cohesion: 0.15
Nodes (16): best(), crossings(), cuts(), Found, stretches(), bridges(), drawn(), field (+8 more)

### Community 52 - "draw.ts"
Cohesion: 0.20
Nodes (15): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+7 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.17
Nodes (30): AMOUNT, amountsIn(), Bag, Bags, CATALOGUE, handOver(), HandoverError, inBag() (+22 more)

### Community 55 - "box"
Cohesion: 0.23
Nodes (23): gapsAndOverlaps(), land, layers(), square, box(), contains(), intersect(), pieces() (+15 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.27
Nodes (13): randomFrom(), between(), blurred(), field(), kinds(), noise(), Point, randomAt() (+5 more)

### Community 57 - "bevel.ts"
Cohesion: 0.18
Nodes (18): bareFrom(), Bevel, distanceTo(), Layer, middleOf(), raiseFrom(), Side, WILD (+10 more)

### Community 58 - "pathMask.ts"
Cohesion: 0.09
Nodes (31): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+23 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "areas.ts"
Cohesion: 0.11
Nodes (23): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+15 more)

### Community 62 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 63 - "defaultTools.test.ts"
Cohesion: 0.22
Nodes (8): confirm(), buy, Call, playing(), rich, say(), start, worth

### Community 64 - "puddles.ts"
Cohesion: 0.17
Nodes (15): KINDS, Face, buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside() (+7 more)

### Community 65 - "svgMap.ts"
Cohesion: 0.18
Nodes (14): frame, holed, triangle, Region, attribute(), escaped(), hex(), needed() (+6 more)

### Community 66 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:editor, lint, make:ajeng, make:bagus, make:bevel (+7 more)

### Community 67 - "ui/App.tsx"
Cohesion: 0.24
Nodes (13): newBags(), analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), VillagerId (+5 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "game/src/main.tsx"
Cohesion: 0.17
Nodes (14): prepare(), read(), report(), root, Loading(), imagesOf(), mainGround(), settler() (+6 more)

### Community 71 - "Chat.tsx"
Cohesion: 0.22
Nodes (13): decline(), ChatMessage, runnerOf(), talk(), Turn, Villager, AGREED, Haggles (+5 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "svgMap.test.ts"
Cohesion: 0.17
Nodes (10): STEP, blank, bumpy, frame, gravel, size, within, polygonOf() (+2 more)

### Community 75 - "map.ts"
Cohesion: 0.12
Nodes (22): GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap(), archAt() (+14 more)

### Community 76 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), table(), TURN, board() (+6 more)

### Community 77 - "decks.test.ts"
Cohesion: 0.39
Nodes (6): deckObject(), across(), bridge, diagonal, height(), river()

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "scatter.test.ts"
Cohesion: 0.20
Nodes (13): randomAt(), boulders(), scatterDetail(), area, boulders(), drawnMap, fields, kinds() (+5 more)

### Community 80 - "shapes.ts"
Cohesion: 0.25
Nodes (9): capsule(), offset(), Op, OPS, Path, Piece, toPaths(), toRing() (+1 more)

### Community 82 - "keys.ts"
Cohesion: 0.21
Nodes (13): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+5 more)

## Knowledge Gaps
- **578 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+573 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 674 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Chat.test.tsx` to `bounds.ts`, `importMap.ts`, `World.tsx`, `model.ts`, `package.json`, `map.ts`, `keys.ts`, `draw.ts`, `assets.ts`, `box`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `types.ts` to `model.ts`, `Chat.tsx`, `scripts`, `Chat.test.tsx`, `defaultTools.ts`, `defaultTools.test.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `Rect` connect `map.ts` to `bounds.ts`, `files.ts`, `WorldView.ts`, `polygonGround.ts`, `zones.ts`, `scatter.ts`, `build.ts`, `importMap.ts`, `heights.ts`, `fence.ts`, `groundMap.ts`, `terrain/src/grid.ts`, `Region`, `draw.ts`, `box`, `vectorize.ts`, `pathMask.ts`, `areas.ts`, `puddles.ts`, `shapes.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _578 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11330049261083744 - nodes in this community are weakly interconnected._
- **Should `make-trees.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._