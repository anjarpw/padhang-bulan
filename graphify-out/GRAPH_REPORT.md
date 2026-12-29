# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 195 files · ~191,063 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .glb 25, .css 2, (none) 1)

## Summary
- 1601 nodes · 3870 edges · 84 communities (75 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `35e39ba4`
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
- Chat.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.ts
- compilerOptions
- make-ajeng.mjs
- blocks.test.ts
- Chat.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- world/size.ts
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
- tin.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.test.ts
- map.test.ts
- groundMap.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- ui/App.tsx
- src/App.tsx
- make-plans.mjs
- reshape.ts
- drawn.ts
- clipper-lib.d.ts
- draw.ts
- make-fences.mjs
- darto.ts
- box
- vectorize.ts
- fences.test.ts
- gif.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- maps.ts
- Duet.ts
- puddles.ts
- svgMap.test.ts
- scripts
- MiniMap.tsx
- devDependencies
- Region
- Region
- house.test.ts
- make-bevel.mjs
- assets.ts
- camera.ts
- house-items.mjs
- terrain/src/grid.ts
- MusicButton.tsx
- scatter.test.ts
- shapes.ts
- svgMap.ts
- BlocksView.tsx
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
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `reshape()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `capsule()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/shapes.ts

## Import Cycles
- None detected.

## Communities (84 total, 9 thin omitted)

### Community 0 - "bounds.ts"
Cohesion: 0.20
Nodes (19): boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf() (+11 more)

### Community 1 - "files.ts"
Cohesion: 0.18
Nodes (23): App(), ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea(), post() (+15 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (14): AreaInfo, bukit, desa, gua, hutan, built, CLOSED, { configs, footprints } (+6 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.12
Nodes (18): Direction, Mode, Stats, DEFAULTS, loadCamera(), saveCamera(), NumberField(), Props (+10 more)

### Community 5 - "blocks.ts"
Cohesion: 0.12
Nodes (22): Area, DEFAULTS, Props, useBlocks(), AUTO, BLOCK_TILES, BlockIndex, blockKinds() (+14 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.11
Nodes (19): Mirror, showRoof(), Chunk, chunkLines(), GHOST, INSET, Item, line() (+11 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.10
Nodes (22): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+14 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.07
Nodes (29): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+21 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "bevel.ts"
Cohesion: 0.16
Nodes (20): bareFrom(), landOf(), Layer, makeBevels(), middleOf(), raiseFrom(), Side, beveled() (+12 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-ajeng.mjs"
Cohesion: 0.05
Nodes (66): around(), blink(), DEEP, face(), hand(), lock(), MIDDLE, shapeOf() (+58 more)

### Community 15 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 16 - "Chat.test.tsx"
Cohesion: 0.13
Nodes (9): ajeng, open(), context, source, setMode, setSettings, setVertices, @testing-library/react (+1 more)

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

### Community 22 - "world/size.ts"
Cohesion: 0.16
Nodes (17): prepare(), read(), report(), root, loadModels(), Loading(), Progress, Report (+9 more)

### Community 24 - "models.ts"
Cohesion: 0.09
Nodes (27): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+19 more)

### Community 25 - "zones.ts"
Cohesion: 0.14
Nodes (21): Color, PIXELS, KIND_COLORS, KINDS, buildFaces(), buildGround(), buildWater(), facesWithin() (+13 more)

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
Nodes (30): contains(), AROUND, bearing, bears(), boulders(), buildDetail(), byTile(), COBBLES (+22 more)

### Community 33 - "build.ts"
Cohesion: 0.15
Nodes (23): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+15 more)

### Community 34 - "tin.ts"
Cohesion: 0.15
Nodes (24): Bevel, distanceTo(), Contours, Crossing, isolines(), rounded(), STEP, stepOf() (+16 more)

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

### Community 41 - "groundMap.test.ts"
Cohesion: 0.24
Nodes (10): BLACK, elevation, grey(), ground, heights(), image(), land, shade() (+2 more)

### Community 42 - "map.test.ts"
Cohesion: 0.10
Nodes (28): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, MapObject, RegionId (+20 more)

### Community 43 - "groundMap.ts"
Cohesion: 0.14
Nodes (21): blend(), clamp(), GROUND_COLORS, GroundImages, GroundType, nearest(), Point, shoresOf() (+13 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.16
Nodes (8): CameraSettings, onPlane(), setLine(), WorldView, Facing, overlaps(), Tile, visibleArea()

### Community 46 - "ui/App.tsx"
Cohesion: 0.20
Nodes (16): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, FeelingKind (+8 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.08
Nodes (27): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+19 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "reshape.ts"
Cohesion: 0.27
Nodes (17): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+9 more)

### Community 50 - "drawn.ts"
Cohesion: 0.18
Nodes (17): imagesOf(), best(), crossings(), cuts(), Found, mainGround(), settler(), stretches() (+9 more)

### Community 52 - "draw.ts"
Cohesion: 0.22
Nodes (14): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+6 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "darto.ts"
Cohesion: 0.14
Nodes (14): Argument, hearArgument(), ChatMessage, GameState, ajeng, persona, Turn, Villager (+6 more)

### Community 55 - "box"
Cohesion: 0.34
Nodes (14): layers(), layers(), box(), intersect(), regionOfPiece(), rings(), subtract(), classes() (+6 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.24
Nodes (15): clipped(), randomAt(), randomFrom(), between(), blurred(), field(), kinds(), noise() (+7 more)

### Community 58 - "gif.ts"
Cohesion: 0.07
Nodes (40): greys, BASE, greys, decodeGif(), encodeGif(), pack(), rowOrder(), greys (+32 more)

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

### Community 63 - "Duet.ts"
Cohesion: 0.19
Nodes (8): runnerOf(), talk(), cartoon(), Duet, INK, mouthOf(), STEPS, Chat()

### Community 64 - "puddles.ts"
Cohesion: 0.19
Nodes (14): Ground, buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET (+6 more)

### Community 65 - "svgMap.test.ts"
Cohesion: 0.14
Nodes (14): capsule(), blank, bumpy, frame, gravel, map(), size, within (+6 more)

### Community 66 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:editor, lint, make:ajeng, make:bagus, make:bevel (+7 more)

### Community 67 - "MiniMap.tsx"
Cohesion: 0.29
Nodes (5): bounds(), paintLand(), shownArea(), land, MiniMap()

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "Region"
Cohesion: 0.33
Nodes (4): frame, holed, triangle, Region

### Community 71 - "Region"
Cohesion: 0.24
Nodes (7): deckObject(), across(), bridge, diagonal, height(), river(), Region

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "assets.ts"
Cohesion: 0.15
Nodes (10): asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character, addSilhouette() (+2 more)

### Community 75 - "camera.ts"
Cohesion: 0.30
Nodes (13): anglesOf(), cameraDistance(), cameraOffset(), deg(), directionOf(), GAME_CAMERA, GAME_DIRECTION, keyQuarters() (+5 more)

### Community 76 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), table(), TURN, board() (+6 more)

### Community 77 - "terrain/src/grid.ts"
Cohesion: 0.21
Nodes (9): GROUND, HOUSE, SHOWN, CHUNK, Rect, view, VISIBLE, GroundSpec (+1 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "scatter.test.ts"
Cohesion: 0.23
Nodes (11): scatterDetail(), area, boulders(), drawnMap, fields, kinds(), painted, share() (+3 more)

### Community 80 - "shapes.ts"
Cohesion: 0.27
Nodes (10): offset(), Op, OPS, Path, Piece, pieces(), piecesOf(), run() (+2 more)

### Community 81 - "svgMap.ts"
Cohesion: 0.33
Nodes (10): Line, attribute(), escaped(), hex(), needed(), number(), readSvg(), subpaths() (+2 more)

### Community 82 - "BlocksView.tsx"
Cohesion: 0.57
Nodes (5): BlocksView(), border(), shape(), litScene(), orbitCamera()

## Knowledge Gaps
- **565 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+560 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 658 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `start()` connect `Parts` to `make-trees.mjs`, `World.tsx`, `house-parts.mjs`, `make-plans.mjs`, `make-fences.mjs`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Why does `vitest` connect `src/App.tsx` to `bounds.ts`, `tin.ts`, `MiniMap.tsx`, `Chat.tsx`, `package.json`, `assets.ts`, `Chat.test.tsx`, `reshape.ts`, `draw.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `Chat.test.tsx`, `scripts`, `Chat.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _565 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1225071225071225 - nodes in this community are weakly interconnected._
- **Should `make-trees.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._