# Graph Report - padhang-bulan  (2026-12-31)

## Corpus Check
- 216 files · ~213,186 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .glb 33, .css 2, (none) 1)

## Summary
- 1830 nodes · 4523 edges · 99 communities (89 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d9f5709`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- bounds.ts
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- Chat.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- svgMap.ts
- compilerOptions
- make-bagus.mjs
- terrainMesh.ts
- World.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- terrain.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- herd.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- map.test.ts
- zones.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- darto.ts
- src/App.tsx
- make-plans.mjs
- make-darto.mjs
- drawn.ts
- clipper-lib.d.ts
- draw.ts
- make-fences.mjs
- defaultTools.ts
- shapes.ts
- vectorize.ts
- conversation.ts
- paint.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- maps.ts
- defaultTools.test.ts
- bevel.ts
- files.ts
- scripts
- ui/App.tsx
- devDependencies
- world/size.ts
- Region
- house.test.ts
- make-bevel.mjs
- make-animals.mjs
- map.ts
- house-items.mjs
- pathMask.ts
- MusicButton.tsx
- terrain/src/grid.ts
- blocks.test.ts
- turn
- makeBevels
- Animals in the village's wide grass
- Village Animals Implementation Plan
- build.ts
- editor/vite.config.ts
- render/pasture.ts
- haggle.ts
- keys.ts
- world/pasture.ts
- reshape.ts
- groundMap.test.ts
- MiniMap.tsx
- scatter.test.ts
- decks.test.ts
- kind
- Mirror
- 2026-12-31-batik-negotiation-design.md

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 41 edges
2. `Rect` - 31 edges
3. `Region` - 30 edges
4. `Tile` - 28 edges
5. `box()` - 26 edges
6. `subtract()` - 23 edges
7. `App()` - 21 edges
8. `importArea()` - 21 edges
9. `talk()` - 21 edges
10. `blankMask()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `reshape()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (99 total, 10 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "bounds.ts"
Cohesion: 0.21
Nodes (18): boxOf(), frameFor(), gamePicture(), Layers, pixelsOf(), reframed(), shiftOf(), Props (+10 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (15): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+7 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (21): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+13 more)

### Community 4 - "World.tsx"
Cohesion: 0.12
Nodes (28): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+20 more)

### Community 5 - "blocks.ts"
Cohesion: 0.14
Nodes (19): Area, DEFAULTS, Props, AUTO, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions (+11 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (22): Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET, Item (+14 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.07
Nodes (31): confirm(), decline(), createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest (+23 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.06
Nodes (30): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+22 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "svgMap.ts"
Cohesion: 0.13
Nodes (27): bareFrom(), raiseFrom(), frame, groundOf(), land, units(), heightsFromContours(), STEP (+19 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.13
Nodes (23): CHUNK, Ground, walls(), land, square, bears(), LEVEL_HEIGHT, buildFaces() (+15 more)

### Community 16 - "World.test.tsx"
Cohesion: 0.29
Nodes (3): setMode, setSettings, setVertices

### Community 17 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 18 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 19 - "Padhang Bulan"
Cohesion: 0.20
Nodes (9): Controls, Maps, Padhang Bulan, Run it, Structure, Terrain blocks, Terrain editor, The village (+1 more)

### Community 20 - "terrain/package.json"
Cohesion: 0.12
Nodes (16): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+8 more)

### Community 21 - "3D models"
Cohesion: 0.25
Nodes (7): 3D models, Animals, Exporting from Blender, Fences, Houses, Houses from plans, Trees

### Community 22 - "assets.ts"
Cohesion: 0.09
Nodes (17): ANIMALS, asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character (+9 more)

### Community 24 - "models.ts"
Cohesion: 0.09
Nodes (23): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+15 more)

### Community 25 - "terrain.ts"
Cohesion: 0.29
Nodes (6): polygonFrom(), edgeOf(), edgeOfTunnel(), flatten(), mix(), smoothstep()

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

### Community 32 - "scatter.ts"
Cohesion: 0.08
Nodes (31): randomAt(), AROUND, bearing, boulders(), buildDetail(), byTile(), COBBLES, COLOURS (+23 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "herd.ts"
Cohesion: 0.18
Nodes (12): apart(), Beast, HABITS, Herd, passing(), Point, from(), kinds (+4 more)

### Community 35 - "heights.ts"
Cohesion: 0.18
Nodes (18): brushCover(), Change, heightAt(), heightsToGif(), nodeHeights(), selectionCover(), spreadOut(), steepnessAt() (+10 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.15
Nodes (15): bend, BRICK, clay, FLOOR_TILES, GRAIN, mat(), palette(), PROFILE (+7 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.23
Nodes (12): blend(), clamp(), GREY_STEP, GroundImages, GroundType, nearest(), PIXELS, Point (+4 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "zones.ts"
Cohesion: 0.14
Nodes (18): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+10 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.15
Nodes (6): setLine(), WorldView, Facing, overlaps(), view, visibleArea()

### Community 46 - "darto.ts"
Cohesion: 0.10
Nodes (18): Argument, hearArgument(), GameState, ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+10 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.09
Nodes (26): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+18 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.12
Nodes (29): addItem(), column(), EAVE, finial(), FLOOR_WOOD, ridge(), roofing, shutters() (+21 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.13
Nodes (14): around(), materialsOf(), putter(), COLORS, hat, head, hips, limbs (+6 more)

### Community 50 - "drawn.ts"
Cohesion: 0.18
Nodes (17): imagesOf(), best(), crossings(), cuts(), Found, mainGround(), settler(), stretches() (+9 more)

### Community 52 - "draw.ts"
Cohesion: 0.17
Nodes (18): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+10 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.17
Nodes (21): pot(), table(), cells, random, round(), vary(), BAMBOO, bambooFence() (+13 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.16
Nodes (21): AMOUNT, Bag, CATALOGUE, handOver(), HandoverError, Item, ItemArg, ITEMS (+13 more)

### Community 55 - "shapes.ts"
Cohesion: 0.15
Nodes (33): layers(), frame, holed, triangle, gapsAndOverlaps(), land, layers(), square (+25 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.25
Nodes (14): clipped(), randomFrom(), between(), blurred(), field(), kinds(), noise(), Point (+6 more)

### Community 57 - "conversation.ts"
Cohesion: 0.13
Nodes (36): Judgement, amountsIn(), listed(), mentions(), told(), bargain(), Guardrail, runnerOf() (+28 more)

### Community 58 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "areas.ts"
Cohesion: 0.11
Nodes (23): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+15 more)

### Community 62 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 63 - "defaultTools.test.ts"
Cohesion: 0.33
Nodes (5): ChatMessage, Call, playing(), say(), start

### Community 64 - "bevel.ts"
Cohesion: 0.13
Nodes (29): Bevel, distanceTo(), Layer, middleOf(), Side, WILD, YARD, Contours (+21 more)

### Community 65 - "files.ts"
Cohesion: 0.22
Nodes (19): App(), madeAt(), ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea() (+11 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+9 more)

### Community 67 - "ui/App.tsx"
Cohesion: 0.12
Nodes (25): Haggle, Bags, BAGUS, inBag(), newBags(), Offer, analysis(), feelingOf() (+17 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "world/size.ts"
Cohesion: 0.17
Nodes (16): prepare(), read(), report(), root, loadModels(), Loading(), Progress, Report (+8 more)

### Community 71 - "Region"
Cohesion: 0.34
Nodes (3): Region, contains(), Tile

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (8): joint(), save(), bird(), down(), frame(), HIDE, perch(), smooth()

### Community 75 - "map.ts"
Cohesion: 0.16
Nodes (16): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, covers(), onDeck() (+8 more)

### Community 76 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), TURN, board(), DARK (+6 more)

### Community 77 - "pathMask.ts"
Cohesion: 0.14
Nodes (19): blankMask(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept(), eachCell() (+11 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "terrain/src/grid.ts"
Cohesion: 0.13
Nodes (21): GROUND, HOUSE, SHOWN, Rect, VISIBLE, GroundSpec, KINDS, Corner (+13 more)

### Community 80 - "blocks.test.ts"
Cohesion: 0.18
Nodes (13): at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options, painted() (+5 more)

### Community 81 - "turn"
Cohesion: 0.36
Nodes (10): blink(), move(), turn(), walk(), fourLegged(), idle(), walk(), idle() (+2 more)

### Community 82 - "makeBevels"
Cohesion: 0.25
Nodes (8): landOf(), makeBevels(), beveled(), capsule(), offset(), toPaths(), toRing(), map()

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "build.ts"
Cohesion: 0.15
Nodes (23): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+15 more)

### Community 87 - "render/pasture.ts"
Cohesion: 0.17
Nodes (23): buildObject(), buildPlinth(), Band, beside(), buildMiddle(), depthIn(), EARTH, hay() (+15 more)

### Community 88 - "haggle.ts"
Cohesion: 0.23
Nodes (17): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+9 more)

### Community 89 - "keys.ts"
Cohesion: 0.20
Nodes (14): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+6 more)

### Community 90 - "world/pasture.ts"
Cohesion: 0.21
Nodes (13): turn(), Around, clusterAt(), key(), middlesOf(), outlineOf(), Point, SHARE (+5 more)

### Community 91 - "reshape.ts"
Cohesion: 0.31
Nodes (14): bare(), between(), closed(), evenly(), far(), How, movable(), needed() (+6 more)

### Community 92 - "groundMap.test.ts"
Cohesion: 0.21
Nodes (11): GROUND_COLORS, BLACK, elevation, grey(), ground, heights(), image(), land (+3 more)

### Community 93 - "MiniMap.tsx"
Cohesion: 0.29
Nodes (5): bounds(), paintLand(), shownArea(), land, MiniMap()

### Community 94 - "scatter.test.ts"
Cohesion: 0.24
Nodes (9): area, drawnMap, fields, kinds(), painted, share(), slope(), whole (+1 more)

### Community 95 - "decks.test.ts"
Cohesion: 0.39
Nodes (6): deckObject(), across(), bridge, diagonal, height(), river()

### Community 96 - "kind"
Cohesion: 0.33
Nodes (4): file, json, kind(), plain()

## Knowledge Gaps
- **635 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+630 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 747 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `Chat.tsx`, `scripts`, `defaultTools.ts`, `conversation.ts`, `defaultTools.test.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `Rect` connect `terrain/src/grid.ts` to `bounds.ts`, `WorldView.ts`, `terrainMesh.ts`, `terrain.ts`, `scatter.ts`, `fence.ts`, `groundMap.ts`, `WorldView`, `src/App.tsx`, `drawn.ts`, `draw.ts`, `shapes.ts`, `vectorize.ts`, `paint.ts`, `areas.ts`, `bevel.ts`, `files.ts`, `world/size.ts`, `Region`, `map.ts`, `pathMask.ts`, `build.ts`, `world/pasture.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `vitest` connect `Chat.tsx` to `bevel.ts`, `bounds.ts`, `ui/App.tsx`, `package.json`, `World.test.tsx`, `draw.ts`, `assets.ts`, `shapes.ts`, `keys.ts`, `MiniMap.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _635 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._