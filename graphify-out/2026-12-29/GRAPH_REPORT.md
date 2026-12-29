# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 144 files · ~148,222 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .glb 16, .css 2, (none) 1)

## Summary
- 1261 nodes · 2964 edges · 54 communities (47 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d7ed08a7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/App.tsx
- build.ts
- index.ts
- make-trees.mjs
- World.tsx
- zones.ts
- WorldView.ts
- state.ts
- package.json
- File Structure
- game/package.json
- compilerOptions
- devDependencies
- compilerOptions
- make-bagus.mjs
- scripts
- World.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- maps.ts
- tsconfig.json
- models.ts
- paint.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- fence.test.ts
- shapes.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- Houses built from `HouseModel` when the game loads
- terrain/src/grid.ts
- make-plans.mjs
- map.test.ts
- clipper-lib.d.ts
- pathMask.ts
- make-fences.mjs
- bagus.test.ts
- fences.test.ts
- vectorize.ts
- polygonGround.ts
- vitest

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 33 edges
2. `Region` - 28 edges
3. `Rect` - 27 edges
4. `Tile` - 25 edges
5. `box()` - 21 edges
6. `App()` - 20 edges
7. `importArea()` - 20 edges
8. `subtract()` - 20 edges
9. `compilerOptions` - 19 edges
10. `buildSpec()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `reshape()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (54 total, 7 thin omitted)

### Community 0 - "src/App.tsx"
Cohesion: 0.05
Nodes (80): App(), AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking (+72 more)

### Community 1 - "build.ts"
Cohesion: 0.13
Nodes (24): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+16 more)

### Community 2 - "index.ts"
Cohesion: 0.09
Nodes (20): doorsOf(), imagesOf(), mainGround(), settler(), RegionId, bukit, desa, gua (+12 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.14
Nodes (23): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+15 more)

### Community 5 - "zones.ts"
Cohesion: 0.14
Nodes (21): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+13 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.14
Nodes (18): Chunk, chunkLines(), GHOST, INSET, Item, line(), Mode, NAMED (+10 more)

### Community 7 - "state.ts"
Cohesion: 0.14
Nodes (19): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, ChatMessage (+11 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (16): engines, node, name, private, type, version, workspaces, jsdom (+8 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "game/package.json"
Cohesion: 0.08
Nodes (23): dependencies, @padhang/terrain, react, react-dom, three, @padhang/terrain, react, react-dom (+15 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.13
Nodes (13): body, COLORS, eyes, head, hips, idle(), limbs, materials (+5 more)

### Community 15 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, dev, dev:editor, lint, make:bagus, make:houses, make:plans (+4 more)

### Community 16 - "World.test.tsx"
Cohesion: 0.22
Nodes (5): setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event

### Community 17 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 18 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "Padhang Bulan"
Cohesion: 0.25
Nodes (7): Controls, Maps, Padhang Bulan, Run it, Structure, Terrain editor, The village

### Community 20 - "terrain/package.json"
Cohesion: 0.12
Nodes (16): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+8 more)

### Community 21 - "3D models"
Cohesion: 0.29
Nodes (6): 3D models, Exporting from Blender, Fences, Houses, Houses from plans, Trees

### Community 22 - "maps.ts"
Cohesion: 0.28
Nodes (9): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeMap(), writeSize(), MAPS (+1 more)

### Community 24 - "models.ts"
Cohesion: 0.08
Nodes (27): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+19 more)

### Community 25 - "paint.ts"
Cohesion: 0.24
Nodes (14): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+6 more)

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
Cohesion: 0.06
Nodes (40): step(), Ground, GroundSpec, Face, BLADES, buildDetail(), byTile(), colorFor() (+32 more)

### Community 33 - "fence.test.ts"
Cohesion: 0.14
Nodes (17): turned(), AreaInfo, buildSpec(), fileOf(), houseObject(), landOf(), stood(), fenced (+9 more)

### Community 34 - "shapes.ts"
Cohesion: 0.06
Nodes (92): Contours, Crossing, isolines(), Line, rounded(), STEP, stepOf(), traceContours() (+84 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (31): ElevationView(), LIT, Props, KindSwatch(), Props, tenths(), Tool, TOOLS (+23 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.11
Nodes (23): ITEMS, table(), TURN, bend, cells, clay, DARK, FLOOR (+15 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.12
Nodes (26): blend(), clamp(), dots(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType (+18 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "terrain/src/grid.ts"
Cohesion: 0.15
Nodes (7): setLine(), WorldView, Facing, overlaps(), view, VISIBLE, visibleArea()

### Community 48 - "make-plans.mjs"
Cohesion: 0.10
Nodes (35): addItem(), bench(), chair(), doubleDoor(), board(), BRICK, column(), EAVE (+27 more)

### Community 50 - "map.test.ts"
Cohesion: 0.05
Nodes (58): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+50 more)

### Community 52 - "pathMask.ts"
Cohesion: 0.12
Nodes (21): fresh(), blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke() (+13 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 56 - "bagus.test.ts"
Cohesion: 0.50
Nodes (3): file, Gltf, jsonLength

### Community 59 - "vectorize.ts"
Cohesion: 0.27
Nodes (13): randomFrom(), between(), blurred(), field(), kinds(), noise(), Point, randomAt() (+5 more)

### Community 61 - "polygonGround.ts"
Cohesion: 0.21
Nodes (10): Rect, polygonFrom(), land, square, edgeOf(), edgeOfTunnel(), flatten(), LEVEL_HEIGHT (+2 more)

### Community 62 - "vitest"
Cohesion: 0.23
Nodes (6): loadModel(), Model, MODELED, Character, addSilhouette(), vitest

## Knowledge Gaps
- **456 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+451 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 525 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `make-trees.mjs` to `map.test.ts`, `Parts`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Why does `vitest` connect `vitest` to `src/App.tsx`, `shapes.ts`, `state.ts`, `package.json`, `World.test.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `box()` connect `shapes.ts` to `src/App.tsx`, `make-houses.mjs`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _456 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0509020618556701 - nodes in this community are weakly interconnected._
- **Should `build.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._