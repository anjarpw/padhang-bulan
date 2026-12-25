# Graph Report - gif-area-maps  (2026-12-25)

## Corpus Check
- 62 files · ~34,823 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .glb 12, (none) 2, .css 1)

## Summary
- 550 nodes · 1105 edges · 27 communities (24 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a77bf6b2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- WorldView
- house-parts.mjs
- World.tsx
- state.ts
- compilerOptions
- make-bagus.mjs
- compilerOptions
- package.json
- File Structure
- WorldView.ts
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
- house.test.ts
- tsconfig.json
- layout.ts
- map.test.ts
- GIF area maps: design

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 31 edges
2. `Tile` - 22 edges
3. `Region` - 20 edges
4. `compilerOptions` - 19 edges
5. `board()` - 16 edges
6. `buildHouse()` - 16 edges
7. `compilerOptions` - 16 edges
8. `three` - 13 edges
9. `World()` - 13 edges
10. `scripts` - 11 edges

## Surprising Connections (you probably didn't know these)
- `App()` --indirect_call--> `newGame()`  [INFERRED]
  src/ui/App.tsx → src/game/state.ts
- `World()` --calls--> `WorldView`  [EXTRACTED]
  src/ui/World.tsx → src/render/WorldView.ts
- `buildDeck()` --calls--> `deckLevel()`  [EXTRACTED]
  src/render/models.ts → src/world/layout.ts
- `World()` --indirect_call--> `loadCamera()`  [INFERRED]
  src/ui/World.tsx → src/ui/cameraStore.ts
- `World()` --calls--> `regionOf()`  [EXTRACTED]
  src/ui/World.tsx → src/world/regions/index.ts

## Import Cycles
- None detected.

## Communities (27 total, 3 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.07
Nodes (41): root, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+33 more)

### Community 1 - "WorldView"
Cohesion: 0.11
Nodes (13): CameraSettings, disposeObject(), setLine(), steepEdges(), WorldView, contains(), overlaps(), view (+5 more)

### Community 2 - "house-parts.mjs"
Cohesion: 0.10
Nodes (51): board(), cells, clay, column(), DARK, EAVE, EAVES, fibre (+43 more)

### Community 3 - "World.tsx"
Cohesion: 0.14
Nodes (24): react, anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA (+16 more)

### Community 4 - "state.ts"
Cohesion: 0.18
Nodes (18): analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager(), Analysis, ChatMessage (+10 more)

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
Cohesion: 0.05
Nodes (46): three, loadModel(), Model, MODELED, file, Gltf, jsonLength, Character (+38 more)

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
Cohesion: 0.22
Nodes (5): @testing-library/react, @testing-library/user-event, vitest, setMode, setSettings

### Community 17 - "groundMap.ts"
Cohesion: 0.09
Nodes (29): Color, decodeGif(), encodeGif(), Image, pack(), rowOrder(), greys, unpack() (+21 more)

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
Cohesion: 0.40
Nodes (4): 3D models, Exporting from Blender, House shapes, Houses from plans

### Community 22 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 24 - "layout.ts"
Cohesion: 0.10
Nodes (24): buildGround(), buildWater(), contourPoints(), NEIGHBOURS, RIVERBED, SAND, softened(), CHUNK (+16 more)

### Community 25 - "map.test.ts"
Cohesion: 0.23
Nodes (10): desa, houses, ids, levels(), neighbours(), reachableExits(), SHAPES, walkable() (+2 more)

### Community 27 - "GIF area maps: design"
Cohesion: 0.29
Nodes (6): Approaches, Design, Done, GIF area maps: design, Intent, Left to do

## Knowledge Gaps
- **204 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+199 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 239 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `WorldView.ts` to `house-parts.mjs`, `make-bagus.mjs`, `package.json`, `make-trees.mjs`, `layout.ts`?**
  _High betweenness centrality (0.266) - this node is a cross-community bridge._
- **Why does `react` connect `World.tsx` to `package.json`, `index.ts`, `state.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `WorldView` connect `WorldView` to `WorldView.ts`, `World.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _204 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07205513784461152 - nodes in this community are weakly interconnected._
- **Should `WorldView` be split into smaller, more focused modules?**
  _Cohesion score 0.10884353741496598 - nodes in this community are weakly interconnected._
- **Should `house-parts.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.10194805194805195 - nodes in this community are weakly interconnected._