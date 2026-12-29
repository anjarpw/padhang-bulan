# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 157 files · ~157,252 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .glb 16, .css 2, (none) 1)

## Summary
- 1345 nodes · 3159 edges · 67 communities (60 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `257b47c9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- files.ts
- areas.ts
- index.ts
- make-trees.mjs
- World.tsx
- zones.ts
- WorldView.ts
- ui/App.tsx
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
- terrainMesh.ts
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
- groundMap.ts
- map.test.ts
- house-items.mjs
- Houses built from `HouseModel` when the game loads
- WorldView
- world/size.ts
- src/App.tsx
- make-plans.mjs
- map.ts
- drawn.ts
- clipper-lib.d.ts
- pathMask.ts
- make-fences.mjs
- Region
- svgMesh.ts
- bagus.test.ts
- fences.test.ts
- paint.ts
- gif.ts
- draw.ts
- terrain/src/grid.ts
- svgMap.ts
- shapes.ts
- box
- svgMap.test.ts
- reshape.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 35 edges
2. `Region` - 30 edges
3. `Rect` - 28 edges
4. `Tile` - 27 edges
5. `box()` - 21 edges
6. `App()` - 20 edges
7. `importArea()` - 20 edges
8. `subtract()` - 20 edges
9. `compilerOptions` - 19 edges
10. `buildSpec()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `zonesFrom()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (67 total, 7 thin omitted)

### Community 0 - "files.ts"
Cohesion: 0.14
Nodes (33): boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf() (+25 more)

### Community 1 - "areas.ts"
Cohesion: 0.11
Nodes (22): Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan, SourceFile (+14 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (15): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+7 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (28): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+20 more)

### Community 5 - "zones.ts"
Cohesion: 0.25
Nodes (11): Image, KIND_COLORS, KINDS, Zone, zonesFrom(), faceColor(), hex(), rgb() (+3 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.11
Nodes (18): loadModel(), Model, MODELED, Character, addSilhouette(), Chunk, chunkLines(), GHOST (+10 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.06
Nodes (38): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, ChatMessage (+30 more)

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
Cohesion: 0.22
Nodes (8): Controls, Maps, Padhang Bulan, Run it, Structure, Terrain editor, The village, Villagers' model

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
Cohesion: 0.10
Nodes (24): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+16 more)

### Community 25 - "terrainMesh.ts"
Cohesion: 0.11
Nodes (21): levelAt(), Ground, land, plots, square, buildFaces(), buildGround(), buildWater() (+13 more)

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
Nodes (40): AROUND, bearing, bears(), boulders(), buildDetail(), byTile(), COBBLES, COLOURS (+32 more)

### Community 33 - "build.ts"
Cohesion: 0.16
Nodes (21): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+13 more)

### Community 34 - "tin.ts"
Cohesion: 0.20
Nodes (17): Contours, Crossing, isolines(), Line, rounded(), fromPictures(), outline(), simplify() (+9 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (34): BOX_COLOUR, darker(), ElevationView(), LIT, Props, KindSwatch(), Props, tenths() (+26 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (55): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+47 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.15
Nodes (15): bend, cells, EAVE, FLOOR_TILES, GRAIN, mat(), palette(), PROFILE (+7 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.08
Nodes (41): blend(), clamp(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType, nearest() (+33 more)

### Community 42 - "map.test.ts"
Cohesion: 0.07
Nodes (30): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+22 more)

### Community 43 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), table(), TURN, board() (+6 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.12
Nodes (13): disposeObject(), showRoof(), line(), modelsIn(), onPlane(), overlayMaterial(), setLine(), WorldView (+5 more)

### Community 46 - "world/size.ts"
Cohesion: 0.26
Nodes (8): root, SPECS, applySizes(), mover(), Read, resized(), savedSize(), sizeFrom()

### Community 47 - "src/App.tsx"
Cohesion: 0.09
Nodes (25): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION] (+17 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "map.ts"
Cohesion: 0.16
Nodes (18): Deck, deckObject(), across(), bridge, diagonal, height(), river(), archAt() (+10 more)

### Community 50 - "drawn.ts"
Cohesion: 0.17
Nodes (18): imagesOf(), best(), crossings(), cuts(), Found, mainGround(), settler(), stretches() (+10 more)

### Community 52 - "pathMask.ts"
Cohesion: 0.14
Nodes (18): blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept() (+10 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "Region"
Cohesion: 0.23
Nodes (6): Region, FACINGS, Step, walk(), contains(), Tile

### Community 55 - "svgMesh.ts"
Cohesion: 0.26
Nodes (17): App(), intersect(), Region, regionOfPiece(), rings(), subtract(), union(), VectorMap (+9 more)

### Community 56 - "bagus.test.ts"
Cohesion: 0.40
Nodes (4): file, Gltf, jsonLength, moved()

### Community 58 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 59 - "gif.ts"
Cohesion: 0.20
Nodes (11): greys, BASE, greys, decodeGif(), encodeGif(), pack(), rowOrder(), greys (+3 more)

### Community 60 - "draw.ts"
Cohesion: 0.26
Nodes (12): draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked(), drawRuler(), outlineOf() (+4 more)

### Community 61 - "terrain/src/grid.ts"
Cohesion: 0.17
Nodes (11): Rect, VISIBLE, Corner, Edge, fromSide(), kerbsOf(), Face, polygonFrom() (+3 more)

### Community 62 - "svgMap.ts"
Cohesion: 0.27
Nodes (13): palette(), polygonFromSvg(), attribute(), escaped(), gridOf(), hex(), needed(), number() (+5 more)

### Community 63 - "shapes.ts"
Cohesion: 0.25
Nodes (11): contains(), offset(), Op, OPS, Path, Piece, pieces(), piecesOf() (+3 more)

### Community 64 - "box"
Cohesion: 0.23
Nodes (10): layers(), Layers, gapsAndOverlaps(), land, layers(), square, areaOf(), box() (+2 more)

### Community 65 - "svgMap.test.ts"
Cohesion: 0.17
Nodes (11): STEP, capsule(), blank, bumpy, frame, gravel, map(), size (+3 more)

### Community 66 - "reshape.ts"
Cohesion: 0.40
Nodes (12): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+4 more)

## Knowledge Gaps
- **482 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+477 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 563 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `step()` connect `house-items.mjs` to `terrainMesh.ts`, `map.test.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Why does `vitest` connect `src/App.tsx` to `box`, `WorldView.ts`, `ui/App.tsx`, `package.json`, `map.test.ts`, `World.test.tsx`, `draw.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Why does `box()` connect `box` to `files.ts`, `svgMap.test.ts`, `tin.ts`, `make-houses.mjs`, `svgMesh.ts`, `shapes.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _482 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14082503556187767 - nodes in this community are weakly interconnected._
- **Should `areas.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10826210826210826 - nodes in this community are weakly interconnected._