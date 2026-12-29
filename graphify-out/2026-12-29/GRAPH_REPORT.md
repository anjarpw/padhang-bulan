# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 143 files · ~146,588 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .glb 16, .css 2, (none) 1)

## Summary
- 1250 nodes · 2948 edges · 59 communities (54 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ad3d15b7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- keys.ts
- areas.ts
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
- files.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- terrainMesh.ts
- build.ts
- src/App.tsx
- groundMap.ts
- paint.ts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- drawn.ts
- groundMap.test.ts
- Region
- map.test.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- bounds.ts
- gif.ts
- make-plans.mjs
- plans.test.ts
- terrain/src/grid.ts
- clipper-lib.d.ts
- pathMask.ts
- make-fences.mjs
- house-items.mjs
- world/size.ts
- bagus.test.ts
- fences.test.ts
- svgMap.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 32 edges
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
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `zonesFrom()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts

## Import Cycles
- None detected.

## Communities (59 total, 5 thin omitted)

### Community 0 - "keys.ts"
Cohesion: 0.20
Nodes (12): View, Key, onViewKeys(), PANS, takesKeys(), key(), viewKey(), ViewMove (+4 more)

### Community 1 - "areas.ts"
Cohesion: 0.09
Nodes (27): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+19 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (15): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+7 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.11
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), Parts (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.13
Nodes (25): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+17 more)

### Community 5 - "zones.ts"
Cohesion: 0.21
Nodes (14): Color, Image, GROUND_COLORS, KIND_COLORS, KINDS, Zone, zonesFrom(), faceColor() (+6 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (22): loadModel(), Model, MODELED, Character, addSilhouette(), Chunk, chunkLines(), GHOST (+14 more)

### Community 7 - "state.ts"
Cohesion: 0.17
Nodes (18): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, ChatMessage (+10 more)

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
Cohesion: 0.09
Nodes (26): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+18 more)

### Community 25 - "files.ts"
Cohesion: 0.25
Nodes (16): boxOf(), ask(), image(), importArea(), listAreas(), loadArea(), post(), resizeArea() (+8 more)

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

### Community 32 - "terrainMesh.ts"
Cohesion: 0.07
Nodes (33): levelAt(), Ground, GroundSpec, Face, buildDetail(), COLOURS, Item, Kind (+25 more)

### Community 33 - "build.ts"
Cohesion: 0.13
Nodes (26): turned(), buildSpec(), deckObject(), Door, doorsOf(), fileOf(), houseObject(), landOf() (+18 more)

### Community 34 - "src/App.tsx"
Cohesion: 0.06
Nodes (93): App(), AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking (+85 more)

### Community 35 - "groundMap.ts"
Cohesion: 0.05
Nodes (76): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+68 more)

### Community 36 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (55): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+47 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.12
Nodes (24): png(), BRICK, chalk, clay, fibre, FLOOR_TILES, grain, grit (+16 more)

### Community 40 - "drawn.ts"
Cohesion: 0.17
Nodes (18): imagesOf(), best(), Crossing, crossings(), cuts(), Found, mainGround(), settler() (+10 more)

### Community 41 - "groundMap.test.ts"
Cohesion: 0.24
Nodes (10): BLACK, elevation, grey(), ground, heights(), image(), land, shade() (+2 more)

### Community 42 - "Region"
Cohesion: 0.34
Nodes (3): Region, contains(), Tile

### Community 43 - "map.test.ts"
Cohesion: 0.15
Nodes (13): MapObject, CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits() (+5 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (8): disposeObject(), modelsIn(), setLine(), WorldView, Facing, overlaps(), view, visibleArea()

### Community 46 - "bounds.ts"
Cohesion: 0.20
Nodes (17): frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf(), layers() (+9 more)

### Community 47 - "gif.ts"
Cohesion: 0.22
Nodes (10): greys, BASE, greys, decodeGif(), encodeGif(), pack(), rowOrder(), greys (+2 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), column(), EAVE, finial(), FLOOR_WOOD, ridge(), roofing, shutters() (+22 more)

### Community 49 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 50 - "terrain/src/grid.ts"
Cohesion: 0.23
Nodes (12): deckLevel(), deckPlace(), Exit, Kind, covers(), onDeck(), pastEnd(), RegionSpec (+4 more)

### Community 52 - "pathMask.ts"
Cohesion: 0.15
Nodes (17): blankMask(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept(), allWhite() (+9 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.17
Nodes (19): cells, parts, random, vary(), BAMBOO, bambooFence(), block(), CORD (+11 more)

### Community 54 - "house-items.mjs"
Cohesion: 0.18
Nodes (15): bench(), chair(), doubleDoor(), ITEMS, pot(), step(), table(), TURN (+7 more)

### Community 55 - "world/size.ts"
Cohesion: 0.23
Nodes (9): root, SPECS, applySizes(), mover(), Read, resized(), savedSize(), MapSize (+1 more)

### Community 56 - "bagus.test.ts"
Cohesion: 0.50
Nodes (3): file, Gltf, jsonLength

### Community 58 - "svgMap.ts"
Cohesion: 0.29
Nodes (11): Frame, attribute(), escaped(), hex(), needed(), number(), readSvg(), subpaths() (+3 more)

## Knowledge Gaps
- **449 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+444 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 514 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `make-trees.mjs` to `map.test.ts`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Why does `box()` connect `src/App.tsx` to `make-houses.mjs`, `bounds.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Why does `step()` connect `house-items.mjs` to `terrainMesh.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _449 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `areas.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._