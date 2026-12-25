# Graph Report - terrain-vertices  (2026-12-25)

## Corpus Check
- 72 files · ~40,709 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .glb 12, (none) 2, .css 1)

## Summary
- 636 nodes · 1177 edges · 29 communities (25 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c1dcd987`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WorldView.ts
- WorldView
- index.ts
- house-parts.mjs
- World.tsx
- groundMap.ts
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
- @vitejs/plugin-react
- tsconfig.json
- models.ts
- plans.test.ts
- trees.test.ts
- GIF area maps: design

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 32 edges
2. `Tile` - 22 edges
3. `Region` - 19 edges
4. `compilerOptions` - 19 edges
5. `compilerOptions` - 18 edges
6. `compilerOptions` - 16 edges
7. `World()` - 14 edges
8. `board()` - 13 edges
9. `Rect` - 12 edges
10. `File Structure` - 11 edges

## Surprising Connections (you probably didn't know these)
- `buildSpec()` --calls--> `dots()`  [EXTRACTED]
  apps/game/src/world/build.ts → packages/terrain/src/groundMap.ts
- `buildSpec()` --calls--> `groundFrom()`  [EXTRACTED]
  apps/game/src/world/build.ts → packages/terrain/src/groundMap.ts
- `buildSpec()` --calls--> `scattered()`  [EXTRACTED]
  apps/game/src/world/build.ts → packages/terrain/src/groundMap.ts
- `loadMaps()` --calls--> `decodeGif()`  [EXTRACTED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `WorldView` --references--> `Tile`  [EXTRACTED]
  apps/game/src/render/WorldView.ts → packages/terrain/src/grid.ts

## Import Cycles
- None detected.

## Communities (29 total, 4 thin omitted)

### Community 0 - "WorldView.ts"
Cohesion: 0.05
Nodes (47): Chunk, chunkLines(), GHOST, INSET, Item, line(), NAMED, outline() (+39 more)

### Community 1 - "WorldView"
Cohesion: 0.09
Nodes (22): CameraSettings, disposeObject(), modelsIn(), onPlane(), setLine(), WorldView, deckLevel(), Exit (+14 more)

### Community 2 - "index.ts"
Cohesion: 0.07
Nodes (44): Deck, Func, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, SourceFile, areaConfigs() (+36 more)

### Community 3 - "house-parts.mjs"
Cohesion: 0.08
Nodes (49): addItem(), bench(), chair(), doubleDoor(), ITEMS, pot(), table(), TURN (+41 more)

### Community 4 - "World.tsx"
Cohesion: 0.09
Nodes (35): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+27 more)

### Community 5 - "groundMap.ts"
Cohesion: 0.08
Nodes (36): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+28 more)

### Community 6 - "make-trees.mjs"
Cohesion: 0.11
Nodes (21): noise(), pad(), Parts, png(), randomFrom(), writeGlb(), start(), bark (+13 more)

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
Cohesion: 0.10
Nodes (20): dependencies, @padhang/terrain, react, react-dom, three, three, name, private (+12 more)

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
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, make:bagus, make:plans, make:trees, preview (+2 more)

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
Cohesion: 0.33
Nodes (5): Controls, Maps, Padhang Bulan, Run it, Structure

### Community 20 - "terrain/package.json"
Cohesion: 0.18
Nodes (10): dependencies, three, exports, three, name, private, scripts, test (+2 more)

### Community 21 - "3D models"
Cohesion: 0.33
Nodes (5): 3D models, Exporting from Blender, Houses, Houses from plans, Trees

### Community 24 - "models.ts"
Cohesion: 0.07
Nodes (31): loadModel(), Model, MODELED, file, Gltf, jsonLength, Character, addSilhouette() (+23 more)

### Community 25 - "plans.test.ts"
Cohesion: 0.33
Nodes (3): FACINGS, ITEMS, TYPES

### Community 27 - "GIF area maps: design"
Cohesion: 0.29
Nodes (6): Approaches, Design, Done, GIF area maps: design, Intent, Left to do

## Knowledge Gaps
- **259 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+254 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 298 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tree()` connect `make-trees.mjs` to `World.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `inside()` connect `house-parts.mjs` to `World.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `react` connect `World.tsx` to `game/package.json`, `state.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _259 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `WorldView.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05273937532002048 - nodes in this community are weakly interconnected._
- **Should `WorldView` be split into smaller, more focused modules?**
  _Cohesion score 0.08633879781420765 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06957047791893527 - nodes in this community are weakly interconnected._