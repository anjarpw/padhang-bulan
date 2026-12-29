# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 188 files · ~185,168 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: .glb 18, .css 2, (none) 1)

## Summary
- 1549 nodes · 3763 edges · 75 communities (67 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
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
- model.ts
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
- house-items.mjs
- Houses built from `HouseModel` when the game loads
- terrain/src/grid.ts
- scatter.test.ts
- src/App.tsx
- make-plans.mjs
- map.ts
- drawn.ts
- clipper-lib.d.ts
- blankMask
- make-fences.mjs
- darto.ts
- shapes.ts
- vectorize.ts
- fences.test.ts
- paint.ts
- keys.ts
- plans.test.ts
- decks.test.ts
- maps.ts
- ui/App.tsx
- pathMask.ts
- svgMap.test.ts
- scripts
- mapDrawing.ts
- devDependencies
- game/src/main.tsx
- world/size.ts
- conversation.ts
- make-bevel.mjs
- people.test.ts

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

## Communities (75 total, 8 thin omitted)

### Community 0 - "files.ts"
Cohesion: 0.13
Nodes (38): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+30 more)

### Community 1 - "areas.ts"
Cohesion: 0.18
Nodes (15): areaConfigs(), BLOCKING, bridge(), DERMAGA, Footprint, gif(), ground(), placed() (+7 more)

### Community 2 - "index.ts"
Cohesion: 0.15
Nodes (14): AreaInfo, bukit, desa, gua, hutan, built, CLOSED, { configs, footprints } (+6 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.13
Nodes (27): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+19 more)

### Community 5 - "blocks.ts"
Cohesion: 0.14
Nodes (20): DEFAULTS, Props, useBlocks(), AUTO, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions (+12 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.11
Nodes (20): Mirror, Chunk, chunkLines(), GHOST, INSET, Item, line(), Mode (+12 more)

### Community 7 - "model.ts"
Cohesion: 0.10
Nodes (18): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+10 more)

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
Cohesion: 0.09
Nodes (40): bareFrom(), distanceTo(), landOf(), Layer, makeBevels(), middleOf(), raiseFrom(), Side (+32 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-ajeng.mjs"
Cohesion: 0.06
Nodes (49): ball(), joint(), limb(), materialsOf(), move(), putter(), save(), turn() (+41 more)

### Community 15 - "blocks.test.ts"
Cohesion: 0.18
Nodes (13): at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options, painted() (+5 more)

### Community 16 - "Chat.test.tsx"
Cohesion: 0.14
Nodes (10): newGame(), villager(), VILLAGERS, ajeng, open(), setMode, setSettings, setVertices (+2 more)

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
Cohesion: 0.12
Nodes (29): Rect, Ground, GROUND_COLORS, PIXELS, Corner, Face, land, square (+21 more)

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
Cohesion: 0.07
Nodes (40): contains(), found, GRAVEL, inCell(), inPuddle(), inside(), Puddle, puddlesIn() (+32 more)

### Community 33 - "build.ts"
Cohesion: 0.12
Nodes (26): MapConfig, buildSpec(), deckObject(), Door, doorsOf(), fileOf(), houseObject(), landOf() (+18 more)

### Community 34 - "importMap.ts"
Cohesion: 0.19
Nodes (16): Bevel, Crossing, isolines(), Line, rounded(), stepOf(), traceContours(), Heights (+8 more)

### Community 35 - "heights.ts"
Cohesion: 0.05
Nodes (69): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+61 more)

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
Cohesion: 0.33
Nodes (9): blend(), clamp(), GroundImages, GroundType, nearest(), Point, shoresOf(), surface() (+1 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), table(), TURN, board() (+6 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "terrain/src/grid.ts"
Cohesion: 0.12
Nodes (12): CameraSettings, disposeObject(), onPlane(), setLine(), turnTo(), WorldView, Facing, CHUNK (+4 more)

### Community 46 - "scatter.test.ts"
Cohesion: 0.23
Nodes (11): scatterDetail(), area, boulders(), drawnMap, fields, kinds(), painted, share() (+3 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.12
Nodes (27): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+19 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "map.ts"
Cohesion: 0.16
Nodes (17): deckLevel(), deckPlace(), deckProfile(), Exit, Kind, MapObject, RegionId, covers() (+9 more)

### Community 50 - "drawn.ts"
Cohesion: 0.18
Nodes (17): imagesOf(), best(), crossings(), cuts(), Found, mainGround(), settler(), stretches() (+9 more)

### Community 52 - "blankMask"
Cohesion: 0.19
Nodes (12): fresh(), blankMask(), allWhite(), disc(), options, outline(), painted(), radii() (+4 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "darto.ts"
Cohesion: 0.12
Nodes (18): Argument, hearArgument(), analysis(), feelingOf(), today(), Analysis, FeelingKind, GameState (+10 more)

### Community 55 - "shapes.ts"
Cohesion: 0.14
Nodes (36): layers(), frame, holed, triangle, gapsAndOverlaps(), land, layers(), square (+28 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.16
Nodes (18): edgeOf(), edgeOfTunnel(), flatten(), mix(), smoothstep(), between(), blurred(), field() (+10 more)

### Community 58 - "paint.ts"
Cohesion: 0.24
Nodes (14): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+6 more)

### Community 59 - "keys.ts"
Cohesion: 0.15
Nodes (18): BlocksView(), border(), shape(), View, Key, onViewKeys(), PANS, takesKeys() (+10 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "decks.test.ts"
Cohesion: 0.15
Nodes (14): Deck, Func, HouseModel, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan, SourceFile (+6 more)

### Community 62 - "maps.ts"
Cohesion: 0.28
Nodes (10): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+2 more)

### Community 63 - "ui/App.tsx"
Cohesion: 0.25
Nodes (11): minuteOfDay(), ChatMessage, runnerOf(), talk(), loadSettings(), saveSettings(), settings, App() (+3 more)

### Community 64 - "pathMask.ts"
Cohesion: 0.31
Nodes (7): clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept()

### Community 65 - "svgMap.test.ts"
Cohesion: 0.17
Nodes (11): STEP, capsule(), blank, bumpy, frame, gravel, map(), size (+3 more)

### Community 66 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:editor, lint, make:ajeng, make:bagus, make:bevel (+7 more)

### Community 67 - "mapDrawing.ts"
Cohesion: 0.24
Nodes (7): GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap()

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "game/src/main.tsx"
Cohesion: 0.29
Nodes (9): prepare(), read(), report(), root, Loading(), Progress, Report, Stage (+1 more)

### Community 71 - "world/size.ts"
Cohesion: 0.22
Nodes (6): SPECS, applySizes(), mover(), Read, resized(), savedSize()

### Community 72 - "conversation.ts"
Cohesion: 0.36
Nodes (5): ajeng, persona, Turn, Villager, @anjarpw/agentic-persona

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "people.test.ts"
Cohesion: 0.70
Nodes (3): Person, personNear(), TALKING

## Knowledge Gaps
- **551 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+546 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 640 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `Rect` connect `zones.ts` to `files.ts`, `areas.ts`, `build.ts`, `mapDrawing.ts`, `heights.ts`, `importMap.ts`, `WorldView.ts`, `fence.ts`, `world/size.ts`, `groundMap.ts`, `pathMask.ts`, `scatter.ts`, `terrain/src/grid.ts`, `map.ts`, `drawn.ts`, `shapes.ts`, `vectorize.ts`, `paint.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `conversation.ts` to `Chat.test.tsx`, `scripts`, `darto.ts`, `model.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _551 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13002114164904863 - nodes in this community are weakly interconnected._
- **Should `make-trees.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._