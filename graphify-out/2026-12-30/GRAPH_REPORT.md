# Graph Report - padhang-bulan  (2026-12-29)

## Corpus Check
- 200 files · ~196,163 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .glb 25, .css 2, (none) 1)

## Summary
- 1649 nodes · 4043 edges · 84 communities (76 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87c25aa1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bounds.ts
- files.ts
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- Chat.tsx
- package.json
- File Structure
- game/package.json
- compilerOptions
- bevel.ts
- compilerOptions
- make-ajeng.mjs
- blocks.test.ts
- Chat.test.tsx
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- zones.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- build.ts
- tin.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- map.test.ts
- gif.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- types.ts
- src/App.tsx
- make-plans.mjs
- reshape.ts
- drawn.ts
- clipper-lib.d.ts
- draw.ts
- make-fences.mjs
- defaultTools.ts
- box
- vectorize.ts
- scripts
- paint.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- maps.ts
- conversation.ts
- puddles.ts
- svgMap.ts
- scripts
- mapDrawing.ts
- devDependencies
- world/size.ts
- Region
- house.test.ts
- make-bevel.mjs
- raster.ts
- terrain/src/grid.ts
- house-items.mjs
- vectorize.test.ts
- MusicButton.tsx
- scatter.test.ts
- shapes.ts
- pathMask.ts
- keys.ts
- editor/vite.config.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 36 edges
2. `Region` - 30 edges
3. `Rect` - 29 edges
4. `Tile` - 28 edges
5. `box()` - 26 edges
6. `subtract()` - 23 edges
7. `App()` - 21 edges
8. `importArea()` - 21 edges
9. `blankMask()` - 21 edges
10. `intersect()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `reshape()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (84 total, 8 thin omitted)

### Community 0 - "bounds.ts"
Cohesion: 0.20
Nodes (19): boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf() (+11 more)

### Community 1 - "files.ts"
Cohesion: 0.14
Nodes (29): App(), Area, ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea() (+21 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (15): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+7 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (20): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+12 more)

### Community 4 - "World.tsx"
Cohesion: 0.10
Nodes (29): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+21 more)

### Community 5 - "blocks.ts"
Cohesion: 0.19
Nodes (15): AUTO, Block, BlockIndex, blockKinds(), clip(), colourOf(), distanceInside(), makeBlocks() (+7 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.12
Nodes (18): Mirror, Chunk, chunkLines(), GHOST, INSET, Item, line(), modelsIn() (+10 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.09
Nodes (24): Offer, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel (+16 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "game/package.json"
Cohesion: 0.12
Nodes (16): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+8 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "bevel.ts"
Cohesion: 0.12
Nodes (22): file, json, bareFrom(), landOf(), Layer, makeBevels(), middleOf(), raiseFrom() (+14 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-ajeng.mjs"
Cohesion: 0.06
Nodes (66): around(), blink(), face(), hand(), lock(), shapeOf(), surface(), through() (+58 more)

### Community 15 - "blocks.test.ts"
Cohesion: 0.18
Nodes (13): at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options, painted() (+5 more)

### Community 16 - "Chat.test.tsx"
Cohesion: 0.13
Nodes (10): ajeng, offered, context, source, setMode, setSettings, setVertices, @testing-library/react (+2 more)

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
Cohesion: 0.29
Nodes (6): 3D models, Exporting from Blender, Fences, Houses, Houses from plans, Trees

### Community 22 - "assets.ts"
Cohesion: 0.12
Nodes (14): asked, fetchModel(), loadModel(), loadModels(), Model, MODELED, PEOPLE, Character (+6 more)

### Community 24 - "models.ts"
Cohesion: 0.08
Nodes (29): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+21 more)

### Community 25 - "zones.ts"
Cohesion: 0.10
Nodes (31): GROUND_COLORS, KINDS, Corner, Polygon, polygonFrom(), walls(), land, square (+23 more)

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
Nodes (29): puddlesIn(), AROUND, bearing, bears(), buildDetail(), byTile(), COBBLES, COLOURS (+21 more)

### Community 33 - "build.ts"
Cohesion: 0.17
Nodes (19): turned(), buildSpec(), deckObject(), Door, doorsOf(), fileOf(), houseObject(), landOf() (+11 more)

### Community 34 - "tin.ts"
Cohesion: 0.14
Nodes (25): Bevel, distanceTo(), Contours, Crossing, isolines(), Line, rounded(), STEP (+17 more)

### Community 35 - "heights.ts"
Cohesion: 0.13
Nodes (30): BOX_COLOUR, darker(), ElevationView(), LIT, Props, Props, tenths(), Tool (+22 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.15
Nodes (15): bend, cells, EAVE, FLOOR_TILES, GRAIN, mat(), palette(), PROFILE (+7 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.12
Nodes (25): blend(), clamp(), dots(), GREY_STEP, groundFrom(), GroundImages, GroundType, nearest() (+17 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "gif.ts"
Cohesion: 0.12
Nodes (18): KindSwatch(), greys, BASE, greys, Color, decodeGif(), encodeGif(), Image (+10 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (8): onPlane(), setLine(), turnTo(), WorldView, Facing, overlaps(), view, visibleArea()

### Community 46 - "types.ts"
Cohesion: 0.10
Nodes (25): Argument, hearArgument(), Bags, analysis(), feelingOf(), minuteOfDay(), today(), villager() (+17 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.12
Nodes (16): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+8 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (30): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, ridge(), roofing (+22 more)

### Community 49 - "reshape.ts"
Cohesion: 0.35
Nodes (13): between(), closed(), evenly(), far(), Layers, movable(), needed(), pick() (+5 more)

### Community 50 - "drawn.ts"
Cohesion: 0.18
Nodes (17): imagesOf(), best(), crossings(), cuts(), Found, mainGround(), settler(), stretches() (+9 more)

### Community 52 - "draw.ts"
Cohesion: 0.23
Nodes (13): draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked(), drawRuler(), outlineOf() (+5 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.15
Nodes (33): amountsIn(), Bag, BAGUS, CATALOGUE, handOver(), HandoverError, inBag(), Item (+25 more)

### Community 55 - "box"
Cohesion: 0.20
Nodes (26): CHUNK, bare(), gapsAndOverlaps(), land, layers(), square, box(), contains() (+18 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.31
Nodes (12): between(), blurred(), field(), kinds(), noise(), Point, randomAt(), scatteredAt() (+4 more)

### Community 57 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, dev, make:ajeng, make:bagus, make:bevel, make:darto, make:fences (+5 more)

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
Cohesion: 0.09
Nodes (28): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+20 more)

### Community 62 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 63 - "conversation.ts"
Cohesion: 0.17
Nodes (15): confirm(), decline(), ChatMessage, runnerOf(), talk(), Turn, mayHandOver(), buy (+7 more)

### Community 64 - "puddles.ts"
Cohesion: 0.18
Nodes (14): Ground, GroundSpec, Face, buildPuddles(), found, GRAVEL, inCell(), inPuddle() (+6 more)

### Community 65 - "svgMap.ts"
Cohesion: 0.15
Nodes (17): attribute(), escaped(), hex(), needed(), number(), readSvg(), subpaths(), blank (+9 more)

### Community 66 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:editor, lint, make:ajeng, make:bagus, make:bevel (+7 more)

### Community 67 - "mapDrawing.ts"
Cohesion: 0.20
Nodes (9): bounds(), GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap() (+1 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "world/size.ts"
Cohesion: 0.17
Nodes (15): prepare(), read(), report(), root, Loading(), Progress, Report, Stage (+7 more)

### Community 71 - "Region"
Cohesion: 0.41
Nodes (3): Region, contains(), Tile

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "raster.ts"
Cohesion: 0.29
Nodes (5): frame, holed, triangle, Region, VectorMap

### Community 75 - "terrain/src/grid.ts"
Cohesion: 0.15
Nodes (19): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, Person, covers() (+11 more)

### Community 76 - "house-items.mjs"
Cohesion: 0.17
Nodes (14): bench(), chair(), doubleDoor(), ITEMS, step(), table(), TURN, board() (+6 more)

### Community 77 - "vectorize.test.ts"
Cohesion: 0.19
Nodes (10): allWhite(), disc(), options, outline(), painted(), radii(), signedArea(), totalArea() (+2 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "scatter.test.ts"
Cohesion: 0.17
Nodes (14): randomAt(), randomFrom(), boulders(), scatterDetail(), area, boulders(), drawnMap, fields (+6 more)

### Community 80 - "shapes.ts"
Cohesion: 0.25
Nodes (9): capsule(), offset(), Op, OPS, Path, Piece, toPaths(), toRing() (+1 more)

### Community 81 - "pathMask.ts"
Cohesion: 0.33
Nodes (6): clipped(), floodFill(), Mask, maskToGif(), stroke(), swept()

### Community 82 - "keys.ts"
Cohesion: 0.21
Nodes (13): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+5 more)

## Knowledge Gaps
- **576 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+571 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 670 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Chat.test.tsx` to `bounds.ts`, `tin.ts`, `mapDrawing.ts`, `Chat.tsx`, `package.json`, `keys.ts`, `draw.ts`, `box`, `defaultTools.ts`, `assets.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Why does `box()` connect `box` to `bounds.ts`, `svgMap.ts`, `tin.ts`, `make-houses.mjs`, `raster.ts`, `bevel.ts`, `shapes.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `conversation.ts` to `Chat.tsx`, `game/package.json`, `types.ts`, `Chat.test.tsx`, `defaultTools.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _576 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14193548387096774 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._