# Graph Report - terrain-vertices  (2026-12-25)

## Corpus Check
- 63 files · ~36,409 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .glb 12, (none) 2, .css 1)

## Summary
- 561 nodes · 1088 edges · 27 communities (24 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0be4934f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- WorldView
- house-parts.mjs
- WorldView.ts
- state.ts
- compilerOptions
- make-bagus.mjs
- compilerOptions
- package.json
- File Structure
- models.ts
- plans.test.ts
- devDependencies
- make-trees.mjs
- trees.test.ts
- scripts
- World.test.tsx
- groundMap.ts
- .oxlintrc.json
- Padhang Bulan
- dependencies
- 3D models
- @vitejs/plugin-react
- tsconfig.json
- terrain.ts
- map.test.ts
- GIF area maps: design

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 32 edges
2. `Tile` - 22 edges
3. `Region` - 21 edges
4. `compilerOptions` - 19 edges
5. `compilerOptions` - 16 edges
6. `World()` - 14 edges
7. `three` - 13 edges
8. `board()` - 13 edges
9. `File Structure` - 11 edges
10. `scripts` - 10 edges

## Surprising Connections (you probably didn't know these)
- `App()` --indirect_call--> `newGame()`  [INFERRED]
  src/ui/App.tsx → src/game/state.ts
- `WorldView` --references--> `CameraSettings`  [EXTRACTED]
  src/render/WorldView.ts → src/render/camera.ts
- `World()` --calls--> `WorldView`  [EXTRACTED]
  src/ui/World.tsx → src/render/WorldView.ts
- `buildDeck()` --calls--> `deckLevel()`  [EXTRACTED]
  src/render/models.ts → src/world/layout.ts
- `World()` --indirect_call--> `loadCamera()`  [INFERRED]
  src/ui/World.tsx → src/ui/cameraStore.ts

## Import Cycles
- None detected.

## Communities (27 total, 3 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.07
Nodes (44): Deck, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+36 more)

### Community 1 - "WorldView"
Cohesion: 0.09
Nodes (20): disposeObject(), modelsIn(), onPlane(), setLine(), WorldView, contains(), overlaps(), Rect (+12 more)

### Community 2 - "house-parts.mjs"
Cohesion: 0.08
Nodes (52): three, addItem(), bench(), chair(), doubleDoor(), ITEMS, pot(), step() (+44 more)

### Community 3 - "WorldView.ts"
Cohesion: 0.08
Nodes (42): react, anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf() (+34 more)

### Community 4 - "state.ts"
Cohesion: 0.14
Nodes (19): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, ChatMessage (+11 more)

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
Cohesion: 0.12
Nodes (16): engines, node, name, private, type, version, jsdom, oxlint (+8 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "models.ts"
Cohesion: 0.07
Nodes (31): vitest, loadModel(), Model, MODELED, file, Gltf, jsonLength, Character (+23 more)

### Community 11 - "plans.test.ts"
Cohesion: 0.33
Nodes (3): FACINGS, ITEMS, TYPES

### Community 12 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 13 - "make-trees.mjs"
Cohesion: 0.12
Nodes (20): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), bark, clusters (+12 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, make:bagus, make:plans, make:trees, preview (+2 more)

### Community 16 - "World.test.tsx"
Cohesion: 0.22
Nodes (5): @testing-library/react, @testing-library/user-event, setMode, setSettings, setVertices

### Community 17 - "groundMap.ts"
Cohesion: 0.09
Nodes (32): Color, decodeGif(), encodeGif(), pack(), rowOrder(), greys, unpack(), blend() (+24 more)

### Community 18 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "Padhang Bulan"
Cohesion: 0.33
Nodes (5): Controls, Maps, Padhang Bulan, Run it, Structure

### Community 20 - "dependencies"
Cohesion: 0.50
Nodes (4): dependencies, react, react-dom, three

### Community 21 - "3D models"
Cohesion: 0.33
Nodes (5): 3D models, Exporting from Blender, Houses, Houses from plans, Trees

### Community 24 - "terrain.ts"
Cohesion: 0.13
Nodes (16): buildGround(), buildWater(), DETAIL, NEIGHBOURS, RIVERBED, SAND, softened(), region (+8 more)

### Community 26 - "map.test.ts"
Cohesion: 0.24
Nodes (10): decks(), desa, houses, ids, levels(), neighbours(), reachableExits(), walkable() (+2 more)

### Community 27 - "GIF area maps: design"
Cohesion: 0.29
Nodes (6): Approaches, Design, Done, GIF area maps: design, Intent, Left to do

## Knowledge Gaps
- **208 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+203 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 243 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `house-parts.mjs` to `WorldView.ts`, `make-bagus.mjs`, `package.json`, `models.ts`, `make-trees.mjs`, `terrain.ts`?**
  _High betweenness centrality (0.265) - this node is a cross-community bridge._
- **Why does `react` connect `WorldView.ts` to `package.json`, `state.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Why does `WorldView` connect `WorldView` to `WorldView.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _208 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06957047791893527 - nodes in this community are weakly interconnected._
- **Should `WorldView` be split into smaller, more focused modules?**
  _Cohesion score 0.08757062146892655 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08020050125313283 - nodes in this community are weakly interconnected._