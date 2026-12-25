# Graph Report - terrain-vertices  (2026-12-25)

## Corpus Check
- 87 files · ~46,961 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .glb 12, (none) 2, .css 2)

## Summary
- 754 nodes · 1397 edges · 36 communities (33 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c80acc06`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- terrain.ts
- WorldView.ts
- index.ts
- house-parts.mjs
- World.tsx
- files.ts
- make-trees.mjs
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
- plans.test.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- areas.ts
- groundMap.ts
- build.ts
- groundMap.test.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 32 edges
2. `Tile` - 22 edges
3. `compilerOptions` - 19 edges
4. `Region` - 19 edges
5. `compilerOptions` - 19 edges
6. `compilerOptions` - 18 edges
7. `compilerOptions` - 18 edges
8. `compilerOptions` - 16 edges
9. `World()` - 14 edges
10. `board()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `buildSpec()` --calls--> `dots()`  [EXTRACTED]
  apps/game/src/world/build.ts → packages/terrain/src/groundMap.ts
- `buildSpec()` --calls--> `groundFrom()`  [EXTRACTED]
  apps/game/src/world/build.ts → packages/terrain/src/groundMap.ts
- `buildSpec()` --calls--> `scattered()`  [EXTRACTED]
  apps/game/src/world/build.ts → packages/terrain/src/groundMap.ts
- `Region` --references--> `Rect`  [EXTRACTED]
  apps/game/src/world/map.ts → packages/terrain/src/grid.ts
- `loadMaps()` --calls--> `decodeGif()`  [EXTRACTED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts

## Import Cycles
- None detected.

## Communities (36 total, 3 thin omitted)

### Community 0 - "terrain.ts"
Cohesion: 0.08
Nodes (29): Ground, GroundSpec, painted(), buildDetail(), COLOURS, Item, Kind, MATERIAL (+21 more)

### Community 1 - "WorldView.ts"
Cohesion: 0.07
Nodes (31): CameraSettings, disposeObject(), Chunk, chunkLines(), GHOST, INSET, Item, line() (+23 more)

### Community 2 - "index.ts"
Cohesion: 0.13
Nodes (17): HOUSES, AreaInfo, imagesOf(), bukit, desa, doors, gua, hutan (+9 more)

### Community 3 - "house-parts.mjs"
Cohesion: 0.08
Nodes (51): addItem(), bench(), chair(), doubleDoor(), ITEMS, pot(), step(), table() (+43 more)

### Community 4 - "World.tsx"
Cohesion: 0.08
Nodes (37): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+29 more)

### Community 5 - "files.ts"
Cohesion: 0.08
Nodes (47): App(), Spot, draw(), picture(), Scene, View, Area, ask() (+39 more)

### Community 6 - "make-trees.mjs"
Cohesion: 0.12
Nodes (20): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), bark, clusters (+12 more)

### Community 7 - "state.ts"
Cohesion: 0.15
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
Cohesion: 0.20
Nodes (6): setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event, vitest

### Community 17 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 18 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "Padhang Bulan"
Cohesion: 0.29
Nodes (6): Controls, Maps, Padhang Bulan, Run it, Structure, Terrain editor

### Community 20 - "terrain/package.json"
Cohesion: 0.18
Nodes (10): dependencies, three, exports, three, name, private, scripts, test (+2 more)

### Community 21 - "3D models"
Cohesion: 0.33
Nodes (5): 3D models, Exporting from Blender, Houses, Houses from plans, Trees

### Community 22 - "maps.ts"
Cohesion: 0.27
Nodes (9): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBitmap(), writeVector(), MAPS (+1 more)

### Community 24 - "models.ts"
Cohesion: 0.07
Nodes (29): loadModel(), Model, MODELED, file, Gltf, jsonLength, Character, addSilhouette() (+21 more)

### Community 25 - "plans.test.ts"
Cohesion: 0.33
Nodes (3): FACINGS, ITEMS, TYPES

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
Cohesion: 0.13
Nodes (14): dependencies, @padhang/terrain, react, react-dom, @padhang/terrain, react, react-dom, name (+6 more)

### Community 32 - "areas.ts"
Cohesion: 0.14
Nodes (17): Deck, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+9 more)

### Community 33 - "groundMap.ts"
Cohesion: 0.19
Nodes (16): blend(), clamp(), dots(), GREY_STEP, groundFrom(), GroundImages, GroundType, nearest() (+8 more)

### Community 34 - "build.ts"
Cohesion: 0.23
Nodes (14): buildSpec(), fileOf(), landOf(), planter(), single(), treeAt(), vary(), Kind (+6 more)

### Community 35 - "groundMap.test.ts"
Cohesion: 0.19
Nodes (12): Image, GROUND_COLORS, BLACK, elevation, grey(), ground, heights(), image() (+4 more)

## Knowledge Gaps
- **317 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+312 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 358 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `make-trees.mjs` to `World.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `inside()` connect `house-parts.mjs` to `World.tsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `vitest` connect `World.test.tsx` to `models.ts`, `package.json`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _317 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `terrain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07641196013289037 - nodes in this community are weakly interconnected._
- **Should `WorldView.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07287093942054433 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12535612535612536 - nodes in this community are weakly interconnected._