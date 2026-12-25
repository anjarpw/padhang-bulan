# Graph Report - padhang-bulan  (2026-12-25)

## Corpus Check
- 100 files · ~62,212 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .glb 12, .css 2, (none) 1)

## Summary
- 859 nodes · 1762 edges · 42 communities (39 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32cf4df0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scatter.ts
- build.ts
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
- vectorize.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- terrainMesh.ts
- groundMap.ts
- src/App.tsx
- heights.ts
- decks.test.ts
- files.ts
- gif.ts
- zones.ts
- terrain.ts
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

## Communities (42 total, 3 thin omitted)

### Community 0 - "scatter.ts"
Cohesion: 0.16
Nodes (12): COLOURS, Item, Kind, MATERIAL, randomAt(), scatterDetail(), SHAPES, area (+4 more)

### Community 1 - "build.ts"
Cohesion: 0.14
Nodes (22): Deck, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+14 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (19): HOUSES, AreaInfo, imagesOf(), RegionSpec, bukit, desa, doors, gua (+11 more)

### Community 3 - "house-parts.mjs"
Cohesion: 0.05
Nodes (71): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), addItem(), bench() (+63 more)

### Community 4 - "World.tsx"
Cohesion: 0.06
Nodes (41): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+33 more)

### Community 5 - "vectorize.test.ts"
Cohesion: 0.17
Nodes (13): blankMask(), floodFill(), Mask, maskToGif(), stroke(), disc(), options, outline() (+5 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.06
Nodes (37): loadModel(), Model, MODELED, CameraSettings, Character, addSilhouette(), disposeObject(), Chunk (+29 more)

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

### Community 25 - "vectorize.ts"
Cohesion: 0.28
Nodes (14): mix(), smoothstep(), between(), blurred(), field(), kinds(), noise(), Point (+6 more)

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
Cohesion: 0.19
Nodes (12): Ground, GroundSpec, Face, buildFaces(), buildGround(), DETAIL, NEIGHBOURS, RIVERBED (+4 more)

### Community 33 - "groundMap.ts"
Cohesion: 0.11
Nodes (30): buildSpec(), fileOf(), landOf(), single(), blend(), clamp(), dots(), GROUND_COLORS (+22 more)

### Community 34 - "src/App.tsx"
Cohesion: 0.12
Nodes (19): Counts, Layer, LAYERS, NONE, rgb(), STEPS, draw(), drawFaces() (+11 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (33): darker(), ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS (+25 more)

### Community 36 - "decks.test.ts"
Cohesion: 0.39
Nodes (6): deckObject(), across(), bridge, diagonal, height(), river()

### Community 37 - "files.ts"
Cohesion: 0.29
Nodes (18): App(), ask(), base64(), image(), listAreas(), loadArea(), post(), round() (+10 more)

### Community 38 - "gif.ts"
Cohesion: 0.23
Nodes (10): greys, BASE, greys, Color, decodeGif(), encodeGif(), pack(), rowOrder() (+2 more)

### Community 39 - "zones.ts"
Cohesion: 0.32
Nodes (9): Image, faceColor(), hex(), KIND_COLORS, KINDS, rgb(), SLOPE_SHADES, [sand, rock] (+1 more)

### Community 41 - "terrain.ts"
Cohesion: 0.18
Nodes (7): Polygon, land, square, edgeOf(), edgeOfTunnel(), flatten(), SEA_LEVEL

### Community 42 - "map.ts"
Cohesion: 0.23
Nodes (13): deckLevel(), deckPlace(), deckProfile(), Exit, Kind, MapObject, RegionId, covers() (+5 more)

## Knowledge Gaps
- **336 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+331 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 379 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `house-parts.mjs` to `World.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `step()` connect `house-parts.mjs` to `terrainMesh.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _336 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `build.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.050980392156862744 - nodes in this community are weakly interconnected._
- **Should `World.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06397306397306397 - nodes in this community are weakly interconnected._