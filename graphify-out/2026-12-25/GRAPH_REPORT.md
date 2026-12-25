# Graph Report - padhang-bulan  (2026-12-25)

## Corpus Check
- 50 files · ~27,172 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .glb 9, (none) 1, .css 1)

## Summary
- 488 nodes · 981 edges · 24 communities (21 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de2619f1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desa.ts
- WorldView
- make-house.mjs
- World.tsx
- state.ts
- compilerOptions
- make-bagus.mjs
- compilerOptions
- package.json
- File Structure
- WorldView.ts
- map.test.ts
- devDependencies
- make-trees.mjs
- trees.test.ts
- scripts
- World.test.tsx
- .oxlintrc.json
- Padhang Bulan
- dependencies
- 3D models
- house.test.ts
- tsconfig.json

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 31 edges
2. `Tile` - 22 edges
3. `Region` - 20 edges
4. `compilerOptions` - 19 edges
5. `smoothstep()` - 16 edges
6. `compilerOptions` - 16 edges
7. `buildHouse()` - 14 edges
8. `World()` - 13 edges
9. `three` - 11 edges
10. `edgeOfCircle()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `App()` --indirect_call--> `newGame()`  [INFERRED]
  src/ui/App.tsx → src/game/state.ts
- `World()` --calls--> `WorldView`  [EXTRACTED]
  src/ui/World.tsx → src/render/WorldView.ts
- `buildDeck()` --calls--> `deckLevel()`  [EXTRACTED]
  src/render/models.ts → src/world/layout.ts
- `buildGround()` --calls--> `smoothstep()`  [EXTRACTED]
  src/render/terrainMesh.ts → src/world/terrain.ts
- `World()` --indirect_call--> `loadCamera()`  [INFERRED]
  src/ui/World.tsx → src/ui/cameraStore.ts

## Import Cycles
- None detected.

## Communities (24 total, 3 thin omitted)

### Community 0 - "desa.ts"
Cohesion: 0.06
Nodes (75): buildWater(), contourPoints(), RICE, RIVERBED, SAND, CHUNK, contains(), Rect (+67 more)

### Community 1 - "WorldView"
Cohesion: 0.10
Nodes (17): CameraSettings, disposeObject(), buildGround(), setLine(), steepEdges(), WorldView, overlaps(), view (+9 more)

### Community 2 - "make-house.mjs"
Cohesion: 0.12
Nodes (34): board(), buildHouse(), cells, chair(), clay, column(), DARK, daybed() (+26 more)

### Community 3 - "World.tsx"
Cohesion: 0.14
Nodes (23): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+15 more)

### Community 4 - "state.ts"
Cohesion: 0.16
Nodes (19): react, analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis (+11 more)

### Community 5 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 6 - "make-bagus.mjs"
Cohesion: 0.13
Nodes (13): body, COLORS, eyes, head, hips, idle(), limbs, materials (+5 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (17): engines, node, name, private, type, version, jsdom, oxlint (+9 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "WorldView.ts"
Cohesion: 0.06
Nodes (41): three, loadModel(), Model, MODELED, Character, addSilhouette(), BALL, BODY (+33 more)

### Community 11 - "map.test.ts"
Cohesion: 0.23
Nodes (10): desa, houses, ids, levels(), neighbours(), reachableExits(), SHAPES, walkable() (+2 more)

### Community 12 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 13 - "make-trees.mjs"
Cohesion: 0.10
Nodes (23): file, Gltf, jsonLength, noise(), pad(), Parts, png(), randomFrom() (+15 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, make:bagus, make:house, make:trees, preview (+2 more)

### Community 16 - "World.test.tsx"
Cohesion: 0.22
Nodes (5): @testing-library/react, @testing-library/user-event, vitest, setMode, setSettings

### Community 18 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "Padhang Bulan"
Cohesion: 0.40
Nodes (4): Controls, Padhang Bulan, Run it, Structure

### Community 20 - "dependencies"
Cohesion: 0.50
Nodes (4): dependencies, react, react-dom, three

### Community 21 - "3D models"
Cohesion: 0.50
Nodes (3): 3D models, Exporting from Blender, House shapes

### Community 22 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

## Knowledge Gaps
- **190 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+185 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 218 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `WorldView.ts` to `desa.ts`, `make-house.mjs`, `make-bagus.mjs`, `package.json`, `make-trees.mjs`?**
  _High betweenness centrality (0.300) - this node is a cross-community bridge._
- **Why does `react` connect `state.ts` to `package.json`, `World.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `WorldView` connect `WorldView` to `WorldView.ts`, `World.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _190 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desa.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056856187290969896 - nodes in this community are weakly interconnected._
- **Should `WorldView` be split into smaller, more focused modules?**
  _Cohesion score 0.0957372466806429 - nodes in this community are weakly interconnected._
- **Should `make-house.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11711711711711711 - nodes in this community are weakly interconnected._