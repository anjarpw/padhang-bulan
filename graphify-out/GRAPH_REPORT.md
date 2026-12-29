# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 191 files · ~190,121 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .glb 25, .css 2, (none) 1)

## Summary
- 1581 nodes · 3837 edges · 74 communities (66 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 70 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2f606fef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- files.ts
- zones.ts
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
- svgMap.ts
- compilerOptions
- make-ajeng.mjs
- blocks.test.ts
- vitest
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- world/size.ts
- tsconfig.json
- models.ts
- terrainMesh.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- build.ts
- heights.ts
- draw.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- map.test.ts
- polygonGround.ts
- Houses built from `HouseModel` when the game loads
- terrain/src/grid.ts
- state.ts
- src/App.tsx
- make-plans.mjs
- map.ts
- Region
- clipper-lib.d.ts
- blankMask
- make-fences.mjs
- darto.ts
- shapes.ts
- vectorize.ts
- fences.test.ts
- paint.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- maps.ts
- ui/App.tsx
- pathMask.ts
- svgMap.test.ts
- scripts
- mapDrawing.ts
- devDependencies
- raster.ts
- Chat.test.tsx
- house.test.ts
- make-bevel.mjs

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

## Communities (74 total, 8 thin omitted)

### Community 0 - "files.ts"
Cohesion: 0.12
Nodes (41): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+33 more)

### Community 1 - "zones.ts"
Cohesion: 0.14
Nodes (18): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+10 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (20): AreaInfo, imagesOf(), mainGround(), settler(), RegionId, RegionSpec, bukit, desa (+12 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (30): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+22 more)

### Community 5 - "blocks.ts"
Cohesion: 0.14
Nodes (19): Area, DEFAULTS, Props, AUTO, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions (+11 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.12
Nodes (18): Mirror, Chunk, chunkLines(), GHOST, INSET, Item, line(), modelsIn() (+10 more)

### Community 7 - "model.ts"
Cohesion: 0.11
Nodes (17): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+9 more)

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
Cohesion: 0.12
Nodes (27): bareFrom(), landOf(), makeBevels(), beveled(), frame, groundOf(), kind(), land (+19 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-ajeng.mjs"
Cohesion: 0.06
Nodes (63): around(), blink(), face(), hand(), lock(), shapeOf(), surface(), together() (+55 more)

### Community 15 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 16 - "vitest"
Cohesion: 0.22
Nodes (6): setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event, vitest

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
Cohesion: 0.06
Nodes (29): prepare(), read(), report(), root, asked, fetchModel(), loadModel(), loadModels() (+21 more)

### Community 24 - "models.ts"
Cohesion: 0.08
Nodes (28): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+20 more)

### Community 25 - "terrainMesh.ts"
Cohesion: 0.14
Nodes (19): step(), levelAt(), Rect, Ground, GroundSpec, Face, buildFaces(), buildGround() (+11 more)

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
Cohesion: 0.05
Nodes (54): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+46 more)

### Community 33 - "build.ts"
Cohesion: 0.14
Nodes (23): Footprint, TREES, turned(), buildSpec(), deckObject(), Door, doorsOf(), fileOf() (+15 more)

### Community 34 - "heights.ts"
Cohesion: 0.12
Nodes (30): Bevel, distanceTo(), Layer, middleOf(), raiseFrom(), Side, WILD, YARD (+22 more)

### Community 35 - "draw.ts"
Cohesion: 0.06
Nodes (56): BlocksView(), border(), shape(), BOX_COLOUR, darker(), draw(), drawBox(), drawContours() (+48 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (55): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+47 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.11
Nodes (23): ITEMS, table(), TURN, bend, cells, clay, DARK, FLOOR (+15 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.12
Nodes (26): blend(), clamp(), dots(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType (+18 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "polygonGround.ts"
Cohesion: 0.19
Nodes (13): Corner, Polygon, polygonFrom(), walls(), land, square, edgeOf(), edgeOfTunnel() (+5 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "terrain/src/grid.ts"
Cohesion: 0.13
Nodes (10): disposeObject(), setLine(), turnTo(), WorldView, Facing, CHUNK, overlaps(), view (+2 more)

### Community 46 - "state.ts"
Cohesion: 0.20
Nodes (15): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, FeelingKind (+7 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.13
Nodes (25): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+17 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.10
Nodes (35): addItem(), bench(), chair(), doubleDoor(), board(), BRICK, column(), EAVE (+27 more)

### Community 49 - "map.ts"
Cohesion: 0.20
Nodes (14): deckLevel(), deckPlace(), deckProfile(), Exit, Kind, Person, covers(), onDeck() (+6 more)

### Community 50 - "Region"
Cohesion: 0.15
Nodes (16): best(), crossings(), cuts(), Found, stretches(), bridges(), drawn(), field (+8 more)

### Community 52 - "blankMask"
Cohesion: 0.19
Nodes (12): fresh(), blankMask(), allWhite(), disc(), options, outline(), painted(), radii() (+4 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "darto.ts"
Cohesion: 0.15
Nodes (14): Argument, hearArgument(), GameState, ajeng, persona, runnerOf(), talk(), Turn (+6 more)

### Community 55 - "shapes.ts"
Cohesion: 0.15
Nodes (36): layers(), fromPictures(), gapsAndOverlaps(), land, layers(), square, areaOf(), box() (+28 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.31
Nodes (12): between(), blurred(), field(), kinds(), noise(), Point, randomAt(), scatteredAt() (+4 more)

### Community 58 - "paint.ts"
Cohesion: 0.24
Nodes (14): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+6 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "areas.ts"
Cohesion: 0.10
Nodes (26): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+18 more)

### Community 62 - "maps.ts"
Cohesion: 0.28
Nodes (10): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+2 more)

### Community 63 - "ui/App.tsx"
Cohesion: 0.32
Nodes (8): ChatMessage, DEFAULT_SETTINGS, loadSettings(), saveSettings(), settings, NAMES, Chat(), Props

### Community 64 - "pathMask.ts"
Cohesion: 0.31
Nodes (7): clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept()

### Community 65 - "svgMap.test.ts"
Cohesion: 0.18
Nodes (10): capsule(), blank, bumpy, frame, gravel, map(), size, within (+2 more)

### Community 66 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:editor, lint, make:ajeng, make:bagus, make:bevel (+7 more)

### Community 67 - "mapDrawing.ts"
Cohesion: 0.20
Nodes (9): bounds(), GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap() (+1 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "raster.ts"
Cohesion: 0.28
Nodes (6): eachCell(), pixelsOf(), frame, holed, triangle, VectorMap

### Community 71 - "Chat.test.tsx"
Cohesion: 0.40
Nodes (3): VILLAGERS, ajeng, open()

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

## Knowledge Gaps
- **562 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+557 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 651 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `scripts`, `Chat.test.tsx`, `model.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `start()` connect `Parts` to `make-trees.mjs`, `house-parts.mjs`, `make-plans.mjs`, `map.ts`, `make-fences.mjs`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `step()` connect `terrainMesh.ts` to `make-plans.mjs`, `map.test.ts`, `house-parts.mjs`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _562 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Should `zones.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13768115942028986 - nodes in this community are weakly interconnected._