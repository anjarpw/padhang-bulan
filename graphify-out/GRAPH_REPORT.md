# Graph Report - plan-houses  (2026-12-25)

## Corpus Check
- 55 files · ~32,760 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .glb 19, (none) 2, .css 1)

## Summary
- 525 nodes · 1057 edges · 26 communities (22 shown, 4 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `251c6c5b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desa.ts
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
- @vitejs/plugin-react
- .oxlintrc.json
- Padhang Bulan
- dependencies
- 3D models
- make-house.mjs
- tsconfig.json
- house.test.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 31 edges
2. `Tile` - 22 edges
3. `Region` - 20 edges
4. `compilerOptions` - 19 edges
5. `smoothstep()` - 16 edges
6. `compilerOptions` - 16 edges
7. `three` - 14 edges
8. `World()` - 13 edges
9. `board()` - 13 edges
10. `edgeOfCircle()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `App()` --indirect_call--> `newGame()`  [INFERRED]
  src/ui/App.tsx → src/game/state.ts
- `WorldView` --references--> `CameraSettings`  [EXTRACTED]
  src/render/WorldView.ts → src/render/camera.ts
- `World()` --calls--> `WorldView`  [EXTRACTED]
  src/ui/World.tsx → src/render/WorldView.ts
- `buildDeck()` --calls--> `deckLevel()`  [EXTRACTED]
  src/render/models.ts → src/world/layout.ts
- `buildGround()` --calls--> `smoothstep()`  [EXTRACTED]
  src/render/terrainMesh.ts → src/world/terrain.ts

## Import Cycles
- None detected.

## Communities (26 total, 4 thin omitted)

### Community 0 - "desa.ts"
Cohesion: 0.05
Nodes (80): Rect, VISIBLE, Exit, Kind, MapObject, randomFrom(), RegionId, scatter() (+72 more)

### Community 1 - "WorldView"
Cohesion: 0.09
Nodes (20): disposeObject(), buildGround(), buildWater(), contourPoints(), RICE, RIVERBED, SAND, setLine() (+12 more)

### Community 2 - "house-parts.mjs"
Cohesion: 0.08
Nodes (51): three, addItem(), bench(), chair(), doubleDoor(), ITEMS, pot(), step() (+43 more)

### Community 3 - "WorldView.ts"
Cohesion: 0.08
Nodes (39): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+31 more)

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
Cohesion: 0.12
Nodes (16): engines, node, name, private, type, version, jsdom, oxlint (+8 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "models.ts"
Cohesion: 0.07
Nodes (30): vitest, loadModel(), Model, MODELED, file, Gltf, jsonLength, Character (+22 more)

### Community 11 - "plans.test.ts"
Cohesion: 0.33
Nodes (3): FACINGS, ITEMS, TYPES

### Community 12 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 13 - "make-trees.mjs"
Cohesion: 0.11
Nodes (21): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), start(), bark (+13 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, make:bagus, make:plans, make:trees, preview (+2 more)

### Community 16 - "World.test.tsx"
Cohesion: 0.25
Nodes (4): @testing-library/react, @testing-library/user-event, setMode, setSettings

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
Cohesion: 0.40
Nodes (4): 3D models, Exporting from Blender, Houses, Trees

### Community 22 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 24 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

## Knowledge Gaps
- **194 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `file` (+189 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 225 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `house-parts.mjs` to `WorldView`, `WorldView.ts`, `make-bagus.mjs`, `package.json`, `models.ts`, `make-trees.mjs`, `make-house.mjs`?**
  _High betweenness centrality (0.348) - this node is a cross-community bridge._
- **Why does `react` connect `state.ts` to `package.json`, `WorldView.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Why does `WorldView` connect `WorldView` to `WorldView.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _194 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desa.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05215419501133787 - nodes in this community are weakly interconnected._
- **Should `WorldView` be split into smaller, more focused modules?**
  _Cohesion score 0.08959899749373433 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08116883116883117 - nodes in this community are weakly interconnected._