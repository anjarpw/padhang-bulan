# Graph Report - padhang-bulan  (2026-12-25)

## Corpus Check
- 100 files · ~62,445 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .glb 12, .css 2, (none) 1)

## Summary
- 860 nodes · 1767 edges · 41 communities (38 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32cf4df0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scatter.test.ts
- areas.ts
- index.ts
- house-parts.mjs
- World.tsx
- vectorize.test.ts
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
- build.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- terrain.ts
- groundMap.ts
- src/App.tsx
- heights.ts
- decks.test.ts
- files.ts
- gif.ts
- zones.ts
- map.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 32 edges
2. `Region` - 22 edges
3. `Tile` - 22 edges
4. `compilerOptions` - 19 edges
5. `compilerOptions` - 19 edges
6. `compilerOptions` - 18 edges
7. `compilerOptions` - 18 edges
8. `App()` - 16 edges
9. `compilerOptions` - 16 edges
10. `loadArea()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `App()` --calls--> `steepnessAt()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/heights.ts
- `App()` --calls--> `floodFill()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/pathMask.ts
- `App()` --calls--> `stroke()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/pathMask.ts
- `App()` --calls--> `faceColor()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/zones.ts

## Import Cycles
- None detected.

## Communities (41 total, 3 thin omitted)

### Community 0 - "scatter.test.ts"
Cohesion: 0.24
Nodes (9): house(), Polygon, land, square, scatterDetail(), area, kinds(), share() (+1 more)

### Community 1 - "areas.ts"
Cohesion: 0.14
Nodes (19): Deck, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+11 more)

### Community 2 - "index.ts"
Cohesion: 0.13
Nodes (17): HOUSES, AreaInfo, imagesOf(), bukit, desa, doors, gua, hutan (+9 more)

### Community 3 - "house-parts.mjs"
Cohesion: 0.05
Nodes (71): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), addItem(), bench() (+63 more)

### Community 4 - "World.tsx"
Cohesion: 0.07
Nodes (39): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+31 more)

### Community 5 - "vectorize.test.ts"
Cohesion: 0.17
Nodes (13): blankMask(), floodFill(), Mask, maskToGif(), stroke(), disc(), options, outline() (+5 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.06
Nodes (39): loadModel(), Model, MODELED, CameraSettings, Character, addSilhouette(), disposeObject(), Chunk (+31 more)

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
Cohesion: 0.09
Nodes (21): dependencies, @padhang/terrain, react, react-dom, three, @padhang/terrain, react, react-dom (+13 more)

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
Cohesion: 0.18
Nodes (11): scripts, build, dev, dev:editor, lint, make:bagus, make:plans, make:trees (+3 more)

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
Cohesion: 0.18
Nodes (10): dependencies, three, exports, three, name, private, scripts, test (+2 more)

### Community 21 - "3D models"
Cohesion: 0.33
Nodes (5): 3D models, Exporting from Blender, Houses, Houses from plans, Trees

### Community 22 - "maps.ts"
Cohesion: 0.26
Nodes (11): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBitmap(), writeHeights(), writeTerrain() (+3 more)

### Community 24 - "models.ts"
Cohesion: 0.09
Nodes (24): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+16 more)

### Community 25 - "build.ts"
Cohesion: 0.35
Nodes (11): buildSpec(), fileOf(), landOf(), planter(), single(), treeAt(), vary(), covers() (+3 more)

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

### Community 32 - "terrain.ts"
Cohesion: 0.10
Nodes (24): Rect, VISIBLE, Ground, GroundSpec, Face, COLOURS, Item, Kind (+16 more)

### Community 33 - "groundMap.ts"
Cohesion: 0.08
Nodes (40): blend(), clamp(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType, nearest() (+32 more)

### Community 34 - "src/App.tsx"
Cohesion: 0.12
Nodes (19): Counts, Layer, LAYERS, NONE, rgb(), STEPS, draw(), drawFaces() (+11 more)

### Community 35 - "heights.ts"
Cohesion: 0.13
Nodes (31): darker(), ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS (+23 more)

### Community 36 - "decks.test.ts"
Cohesion: 0.39
Nodes (6): deckObject(), across(), bridge, diagonal, height(), river()

### Community 37 - "files.ts"
Cohesion: 0.27
Nodes (19): App(), ask(), base64(), image(), listAreas(), loadArea(), post(), round() (+11 more)

### Community 38 - "gif.ts"
Cohesion: 0.23
Nodes (10): greys, BASE, greys, Color, decodeGif(), encodeGif(), pack(), rowOrder() (+2 more)

### Community 39 - "zones.ts"
Cohesion: 0.33
Nodes (7): KindSwatch(), faceColor(), hex(), KIND_COLORS, KINDS, rgb(), [sand, rock]

### Community 42 - "map.ts"
Cohesion: 0.23
Nodes (13): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, MapObject, RegionId (+5 more)

## Knowledge Gaps
- **336 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+331 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 379 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `house-parts.mjs` to `World.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `step()` connect `house-parts.mjs` to `terrain.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _336 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `areas.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1380952380952381 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13230769230769232 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.050980392156862744 - nodes in this community are weakly interconnected._
- **Should `World.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06787330316742081 - nodes in this community are weakly interconnected._