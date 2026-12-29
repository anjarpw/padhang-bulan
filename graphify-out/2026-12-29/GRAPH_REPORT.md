# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 173 files · ~178,217 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .glb 16, .css 2, (none) 1)

## Summary
- 1456 nodes · 3520 edges · 70 communities (62 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 67 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `31a5c5b6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- files.ts
- areas.ts
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- game/src/main.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.ts
- compilerOptions
- make-bagus.mjs
- blocks.test.ts
- World.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- vitest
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
- shapes.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- map.test.ts
- house-items.mjs
- Houses built from `HouseModel` when the game loads
- WorldView
- scatter.test.ts
- src/App.tsx
- make-plans.mjs
- map.ts
- drawn.ts
- clipper-lib.d.ts
- blankMask
- make-fences.mjs
- Region
- box
- vectorize.ts
- fences.test.ts
- paint.ts
- zones.ts
- plans.test.ts
- puddles.ts
- svgMap.ts
- groundMap.test.ts
- pathMask.ts
- svgMap.test.ts
- reshape.ts
- MiniMap.tsx
- Region
- characterDefinition.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 35 edges
2. `Region` - 30 edges
3. `Rect` - 29 edges
4. `Tile` - 27 edges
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
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `zonesFrom()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (70 total, 8 thin omitted)

### Community 0 - "files.ts"
Cohesion: 0.09
Nodes (45): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+37 more)

### Community 1 - "areas.ts"
Cohesion: 0.11
Nodes (23): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+15 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (15): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+7 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.13
Nodes (26): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+18 more)

### Community 5 - "blocks.ts"
Cohesion: 0.11
Nodes (25): Area, saveBlocks(), DEFAULTS, Props, useBlocks(), AUTO, BLOCK_TILES, BlockIndex (+17 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (21): Mirror, Chunk, chunkLines(), GHOST, INSET, Item, line(), Mode (+13 more)

### Community 7 - "game/src/main.tsx"
Cohesion: 0.05
Nodes (48): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, ChatMessage (+40 more)

### Community 8 - "package.json"
Cohesion: 0.04
Nodes (47): bevels, file, { map, own }, root, devDependencies, jsdom, oxlint, @testing-library/jest-dom (+39 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.08
Nodes (24): dependencies, @padhang/terrain, react, react-dom, three, @padhang/terrain, react, react-dom (+16 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "bevel.ts"
Cohesion: 0.14
Nodes (27): bareFrom(), distanceTo(), landOf(), Layer, makeBevels(), middleOf(), raiseFrom(), Side (+19 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.13
Nodes (13): body, COLORS, eyes, head, hips, idle(), limbs, materials (+5 more)

### Community 15 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 16 - "World.test.tsx"
Cohesion: 0.25
Nodes (4): setMode, setSettings, setVertices, @testing-library/user-event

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

### Community 22 - "vitest"
Cohesion: 0.19
Nodes (9): asked, fetchModel(), loadModel(), loadModels(), Model, MODELED, Character, addSilhouette() (+1 more)

### Community 24 - "models.ts"
Cohesion: 0.08
Nodes (28): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+20 more)

### Community 25 - "terrainMesh.ts"
Cohesion: 0.14
Nodes (20): walls(), land, square, LEVEL_HEIGHT, buildFaces(), buildGround(), buildWater(), facesWithin() (+12 more)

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
Nodes (31): randomAt(), randomFrom(), AROUND, bearing, bears(), buildDetail(), byTile(), COBBLES (+23 more)

### Community 33 - "build.ts"
Cohesion: 0.17
Nodes (20): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+12 more)

### Community 34 - "shapes.ts"
Cohesion: 0.23
Nodes (15): isolines(), fromPictures(), outline(), simplify(), smoothLine(), offset(), Op, OPS (+7 more)

### Community 35 - "heights.ts"
Cohesion: 0.05
Nodes (60): BlocksView(), border(), shape(), BOX_COLOUR, darker(), draw(), drawBox(), drawContours() (+52 more)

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
Cohesion: 0.11
Nodes (26): GROUND, HOUSE, SHOWN, footprints, info, CHUNK, Rect, VISIBLE (+18 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), table(), TURN, board() (+6 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (8): CameraSettings, showRoof(), setLine(), WorldView, Facing, overlaps(), view, visibleArea()

### Community 46 - "scatter.test.ts"
Cohesion: 0.21
Nodes (12): boulders(), scatterDetail(), area, boulders(), drawnMap, fields, kinds(), painted (+4 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.12
Nodes (18): App(), AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking (+10 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "map.ts"
Cohesion: 0.15
Nodes (19): deckObject(), across(), bridge, diagonal, height(), river(), archAt(), deckLevel() (+11 more)

### Community 50 - "drawn.ts"
Cohesion: 0.15
Nodes (18): imagesOf(), best(), crossings(), cuts(), Found, mainGround(), settler(), stretches() (+10 more)

### Community 52 - "blankMask"
Cohesion: 0.19
Nodes (12): blankMask(), Mesh, allWhite(), disc(), options, outline(), painted(), radii() (+4 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "Region"
Cohesion: 0.26
Nodes (5): Region, FACINGS, Step, contains(), Tile

### Community 55 - "box"
Cohesion: 0.20
Nodes (25): Layers, gapsAndOverlaps(), land, layers(), square, areaOf(), box(), contains() (+17 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.31
Nodes (12): between(), blurred(), field(), kinds(), noise(), Point, randomAt(), scatteredAt() (+4 more)

### Community 58 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 59 - "zones.ts"
Cohesion: 0.13
Nodes (19): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+11 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "puddles.ts"
Cohesion: 0.22
Nodes (11): Ground, Face, buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside() (+3 more)

### Community 62 - "svgMap.ts"
Cohesion: 0.33
Nodes (10): Frame, attribute(), escaped(), hex(), needed(), number(), readSvg(), subpaths() (+2 more)

### Community 63 - "groundMap.test.ts"
Cohesion: 0.24
Nodes (10): BLACK, elevation, grey(), ground, heights(), image(), land, shade() (+2 more)

### Community 64 - "pathMask.ts"
Cohesion: 0.31
Nodes (7): clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept()

### Community 65 - "svgMap.test.ts"
Cohesion: 0.11
Nodes (21): Bevel, Contours, Crossing, Line, rounded(), STEP, stepOf(), traceContours() (+13 more)

### Community 66 - "reshape.ts"
Cohesion: 0.40
Nodes (12): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+4 more)

### Community 67 - "MiniMap.tsx"
Cohesion: 0.29
Nodes (5): bounds(), paintLand(), shownArea(), land, MiniMap()

### Community 68 - "Region"
Cohesion: 0.33
Nodes (4): frame, holed, triangle, Region

## Knowledge Gaps
- **515 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+510 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 599 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `box()` connect `box` to `files.ts`, `svgMap.test.ts`, `shapes.ts`, `Region`, `make-houses.mjs`, `bevel.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `step()` connect `house-items.mjs` to `terrainMesh.ts`, `map.test.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `tree()` connect `make-trees.mjs` to `map.test.ts`, `Parts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _515 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08953418027828192 - nodes in this community are weakly interconnected._
- **Should `areas.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10582010582010581 - nodes in this community are weakly interconnected._