# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 196 files · ~191,989 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .glb 25, .css 2, (none) 1)

## Summary
- 1601 nodes · 3876 edges · 84 communities (75 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cd69082f`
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
- svgMap.ts
- compilerOptions
- make-ajeng.mjs
- blocks.test.ts
- Setup.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- game/src/main.tsx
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
- bevel.ts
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
- conversation.ts
- puddles.ts
- svgMap.test.ts
- scripts
- MiniMap.tsx
- devDependencies
- world/size.ts
- Region
- house.test.ts
- make-bevel.mjs
- Region
- people.test.ts
- house-items.mjs
- terrain/src/grid.ts
- MusicButton.tsx
- scatter.test.ts
- shapes.ts
- bagus.test.ts
- vitest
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
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `reshape()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (84 total, 9 thin omitted)

### Community 0 - "bounds.ts"
Cohesion: 0.20
Nodes (19): boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf() (+11 more)

### Community 1 - "files.ts"
Cohesion: 0.16
Nodes (26): App(), ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea(), post() (+18 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (14): AreaInfo, bukit, desa, gua, hutan, built, CLOSED, { configs, footprints } (+6 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.12
Nodes (27): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+19 more)

### Community 5 - "blocks.ts"
Cohesion: 0.12
Nodes (23): Area, DEFAULTS, Props, useBlocks(), AUTO, Block, BLOCK_TILES, BlockIndex (+15 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (21): Mirror, Chunk, chunkLines(), GHOST, INSET, Item, line(), Mode (+13 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.19
Nodes (13): createModel(), createPersonaModel(), ModelErrorKind, DEFAULT_SETTINGS, loadSettings(), ModelSettings, saveSettings(), settings (+5 more)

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

### Community 12 - "svgMap.ts"
Cohesion: 0.17
Nodes (21): bareFrom(), raiseFrom(), frame, groundOf(), kind(), land, plain(), units() (+13 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-ajeng.mjs"
Cohesion: 0.06
Nodes (66): around(), blink(), face(), hand(), lock(), shapeOf(), surface(), through() (+58 more)

### Community 15 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options, painted() (+6 more)

### Community 16 - "Setup.test.tsx"
Cohesion: 0.12
Nodes (8): context, source, Setup(), setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event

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

### Community 22 - "game/src/main.tsx"
Cohesion: 0.09
Nodes (23): prepare(), read(), report(), root, asked, fetchModel(), loadModel(), loadModels() (+15 more)

### Community 24 - "models.ts"
Cohesion: 0.10
Nodes (26): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+18 more)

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
Cohesion: 0.13
Nodes (25): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+17 more)

### Community 34 - "bevel.ts"
Cohesion: 0.18
Nodes (19): Bevel, distanceTo(), Layer, Side, WILD, YARD, Contours, Crossing (+11 more)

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
Cohesion: 0.11
Nodes (26): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, MapObject, RegionId (+18 more)

### Community 43 - "groundMap.ts"
Cohesion: 0.14
Nodes (21): blend(), clamp(), GROUND_COLORS, GroundImages, GroundType, nearest(), Point, shoresOf() (+13 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.16
Nodes (7): onPlane(), setLine(), WorldView, Facing, overlaps(), Tile, visibleArea()

### Community 46 - "ui/App.tsx"
Cohesion: 0.17
Nodes (17): Argument, analysis(), feelingOf(), minuteOfDay(), today(), Analysis, ChatMessage, FeelingKind (+9 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.10
Nodes (17): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+9 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "reshape.ts"
Cohesion: 0.40
Nodes (12): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+4 more)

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
Cohesion: 0.12
Nodes (14): hearArgument(), newGame(), villager(), ajeng, persona, Villager, darto, listener (+6 more)

### Community 55 - "box"
Cohesion: 0.22
Nodes (23): layers(), landOf(), makeBevels(), beveled(), fromPictures(), gapsAndOverlaps(), land, layers() (+15 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.24
Nodes (15): clipped(), randomAt(), randomFrom(), between(), blurred(), field(), kinds(), noise() (+7 more)

### Community 58 - "gif.ts"
Cohesion: 0.07
Nodes (41): greys, BASE, greys, decodeGif(), encodeGif(), pack(), rowOrder(), greys (+33 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "areas.ts"
Cohesion: 0.11
Nodes (22): Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan, SourceFile (+14 more)

### Community 62 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 63 - "conversation.ts"
Cohesion: 0.14
Nodes (12): runnerOf(), talk(), Turn, ModelError, ModelMessage, ModelRequest, VillagerModel, createOllama() (+4 more)

### Community 64 - "puddles.ts"
Cohesion: 0.19
Nodes (14): Ground, buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET (+6 more)

### Community 65 - "svgMap.test.ts"
Cohesion: 0.14
Nodes (14): middleOf(), contains(), blank, bumpy, frame, gravel, size, within (+6 more)

### Community 66 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:editor, lint, make:ajeng, make:bagus, make:bevel (+7 more)

### Community 67 - "MiniMap.tsx"
Cohesion: 0.29
Nodes (5): bounds(), paintLand(), shownArea(), land, MiniMap()

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "world/size.ts"
Cohesion: 0.33
Nodes (7): SPECS, applySizes(), mover(), Read, resized(), savedSize(), sizeFrom()

### Community 71 - "Region"
Cohesion: 0.22
Nodes (8): Deck, deckObject(), across(), bridge, diagonal, height(), river(), Region

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "Region"
Cohesion: 0.33
Nodes (4): frame, holed, triangle, Region

### Community 75 - "people.test.ts"
Cohesion: 0.70
Nodes (3): Person, personNear(), TALKING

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
Cohesion: 0.18
Nodes (15): rounded(), areaOf(), capsule(), offset(), Op, OPS, Path, Piece (+7 more)

### Community 81 - "bagus.test.ts"
Cohesion: 0.50
Nodes (3): file, Gltf, jsonLength

### Community 82 - "vitest"
Cohesion: 0.18
Nodes (15): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+7 more)

## Knowledge Gaps
- **565 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+560 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 657 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `start()` connect `Parts` to `make-trees.mjs`, `house-parts.mjs`, `people.test.ts`, `make-plans.mjs`, `make-fences.mjs`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `bounds.ts`, `MiniMap.tsx`, `package.json`, `Setup.test.tsx`, `shapes.ts`, `draw.ts`, `box`, `game/src/main.tsx`, `darto.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `scripts`, `Chat.tsx`, `conversation.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _565 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1225071225071225 - nodes in this community are weakly interconnected._
- **Should `make-trees.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._