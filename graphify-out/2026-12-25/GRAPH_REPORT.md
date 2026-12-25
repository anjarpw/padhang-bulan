# Graph Report - padhang-bulan  (2026-12-25)

## Corpus Check
- 54 files · ~30,369 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .glb 12, (none) 1, .css 1)

## Summary
- 514 nodes · 1072 edges · 25 communities (20 shown, 5 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de2619f1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desa.ts
- WorldView.ts
- house-parts.mjs
- World.tsx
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
- house.test.ts
- tsconfig.json

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 31 edges
2. `Tile` - 22 edges
3. `Region` - 20 edges
4. `compilerOptions` - 19 edges
5. `smoothstep()` - 16 edges
6. `board()` - 16 edges
7. `buildHouse()` - 16 edges
8. `compilerOptions` - 16 edges
9. `three` - 13 edges
10. `World()` - 13 edges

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

## Communities (25 total, 5 thin omitted)

### Community 0 - "desa.ts"
Cohesion: 0.06
Nodes (73): RICE, RIVERBED, SAND, Rect, VISIBLE, Kind, MapObject, randomFrom() (+65 more)

### Community 1 - "WorldView.ts"
Cohesion: 0.07
Nodes (35): CameraSettings, disposeObject(), buildGround(), buildWater(), contourPoints(), Chunk, chunkLines(), GHOST (+27 more)

### Community 2 - "house-parts.mjs"
Cohesion: 0.10
Nodes (52): three, board(), cells, clay, column(), DARK, EAVE, EAVES (+44 more)

### Community 3 - "World.tsx"
Cohesion: 0.09
Nodes (33): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+25 more)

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

### Community 12 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 13 - "make-trees.mjs"
Cohesion: 0.12
Nodes (20): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), bark, clusters (+12 more)

### Community 15 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, lint, make:bagus, make:house, make:plans, make:trees (+3 more)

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
Nodes (4): 3D models, Exporting from Blender, House shapes, Houses from plans

### Community 22 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

## Knowledge Gaps
- **193 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 222 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `house-parts.mjs` to `desa.ts`, `WorldView.ts`, `make-bagus.mjs`, `package.json`, `models.ts`, `make-trees.mjs`?**
  _High betweenness centrality (0.327) - this node is a cross-community bridge._
- **Why does `react` connect `state.ts` to `package.json`, `World.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Why does `WorldView` connect `WorldView.ts` to `World.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _193 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desa.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05867665418227216 - nodes in this community are weakly interconnected._
- **Should `WorldView.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06963470319634703 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.10025062656641603 - nodes in this community are weakly interconnected._