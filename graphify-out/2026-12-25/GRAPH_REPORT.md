# Graph Report - terrain-vertices  (2026-12-25)

## Corpus Check
- 94 files · ~53,112 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .glb 12, (none) 2, .css 2)

## Summary
- 809 nodes · 1595 edges · 40 communities (37 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e1234ab3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- vectorize.ts
- WorldView.ts
- index.ts
- house-parts.mjs
- World.tsx
- pathMask.ts
- WorldView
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
- Tile
- groundMap.ts
- src/App.tsx
- heights.ts
- grid.ts
- files.ts
- gif.ts
- zones.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 32 edges
2. `Tile` - 22 edges
3. `compilerOptions` - 19 edges
4. `Region` - 19 edges
5. `compilerOptions` - 19 edges
6. `compilerOptions` - 18 edges
7. `compilerOptions` - 18 edges
8. `compilerOptions` - 16 edges
9. `App()` - 15 edges
10. `loadArea()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `steepnessAt()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/heights.ts
- `App()` --calls--> `floodFill()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/pathMask.ts
- `App()` --calls--> `stroke()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/pathMask.ts
- `App()` --calls--> `faceColor()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/zones.ts
- `ElevationView()` --calls--> `faceColor()`  [EXTRACTED]
  apps/editor/src/ElevationView.tsx → packages/terrain/src/zones.ts

## Import Cycles
- None detected.

## Communities (40 total, 3 thin omitted)

### Community 0 - "vectorize.ts"
Cohesion: 0.07
Nodes (40): Ground, painted(), randomFrom(), buildDetail(), COLOURS, Item, Kind, MATERIAL (+32 more)

### Community 1 - "WorldView.ts"
Cohesion: 0.16
Nodes (16): Chunk, chunkLines(), GHOST, INSET, Item, line(), modelsIn(), NAMED (+8 more)

### Community 2 - "index.ts"
Cohesion: 0.06
Nodes (52): Deck, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+44 more)

### Community 3 - "house-parts.mjs"
Cohesion: 0.05
Nodes (71): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), addItem(), bench() (+63 more)

### Community 4 - "World.tsx"
Cohesion: 0.12
Nodes (24): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+16 more)

### Community 5 - "pathMask.ts"
Cohesion: 0.21
Nodes (13): blankMask(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), disc(), options (+5 more)

### Community 6 - "WorldView"
Cohesion: 0.13
Nodes (10): CameraSettings, disposeObject(), onPlane(), setLine(), WorldView, Facing, PlacedObject, overlaps() (+2 more)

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
Cohesion: 0.29
Nodes (6): Controls, Maps, Padhang Bulan, Run it, Structure, Terrain editor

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
Cohesion: 0.07
Nodes (30): loadModel(), Model, MODELED, file, Gltf, jsonLength, Character, addSilhouette() (+22 more)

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
Cohesion: 0.12
Nodes (16): dependencies, @padhang/terrain, react, react-dom, three, @padhang/terrain, react, react-dom (+8 more)

### Community 32 - "Tile"
Cohesion: 0.40
Nodes (3): deckLevel(), Region, Tile

### Community 33 - "groundMap.ts"
Cohesion: 0.12
Nodes (25): blend(), clamp(), dots(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType (+17 more)

### Community 34 - "src/App.tsx"
Cohesion: 0.12
Nodes (20): Counts, Layer, LAYERS, NONE, rgb(), STEPS, draw(), drawFaces() (+12 more)

### Community 35 - "heights.ts"
Cohesion: 0.25
Nodes (14): darker(), ElevationView(), Props, flatHeights(), heightAt(), Heights, heightsToGif(), HIGHEST (+6 more)

### Community 36 - "grid.ts"
Cohesion: 0.23
Nodes (11): Exit, Kind, MapObject, RegionId, FACINGS, Step, CHUNK, contains() (+3 more)

### Community 37 - "files.ts"
Cohesion: 0.33
Nodes (16): App(), ask(), base64(), image(), listAreas(), loadArea(), post(), round() (+8 more)

### Community 38 - "gif.ts"
Cohesion: 0.23
Nodes (10): greys, BASE, greys, Color, decodeGif(), encodeGif(), pack(), rowOrder() (+2 more)

### Community 39 - "zones.ts"
Cohesion: 0.32
Nodes (9): Image, faceColor(), hex(), KIND_COLORS, KINDS, rgb(), SLOPE_SHADES, [sand, rock] (+1 more)

## Knowledge Gaps
- **324 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+319 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 366 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `house-parts.mjs` to `index.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Why does `inside()` connect `house-parts.mjs` to `index.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Why does `vitest` connect `models.ts` to `World.test.tsx`, `package.json`, `state.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _324 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `vectorize.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06599326599326599 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05706760316066725 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.050980392156862744 - nodes in this community are weakly interconnected._