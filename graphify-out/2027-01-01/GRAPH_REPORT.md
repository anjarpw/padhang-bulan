# Graph Report - padhang-bulan  (2027-01-01)

## Corpus Check
- 225 files · ~229,863 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 38 file(s) not represented in the graph (top: .glb 35, .css 2, (none) 1)

## Summary
- 1913 nodes · 4740 edges · 94 communities (85 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 101 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6195a812`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- box
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- model.ts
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
- groundMap.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- world/pasture.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.test.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.test.ts
- map.test.ts
- gif.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- Chat.tsx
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
- types.ts
- render/pasture.ts
- tin.ts
- files.ts
- scripts
- Duet.ts
- devDependencies
- world/size.ts
- Region
- house.test.ts
- make-bevel.mjs
- make-animals.mjs
- make-penjaga.mjs
- raster.ts
- vectorize.test.ts
- MusicButton.tsx
- randomAt
- zones.ts
- turn
- svgMap.test.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- pasture.test.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- reshape.ts
- terrain/src/grid.ts
- scatter.test.ts
- Mirror
- Bargaining over batik with Ajeng

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 41 edges
2. `Rect` - 31 edges
3. `Region` - 30 edges
4. `Tile` - 29 edges
5. `box()` - 27 edges
6. `talk()` - 25 edges
7. `subtract()` - 24 edges
8. `App()` - 21 edges
9. `importArea()` - 21 edges
10. `blankMask()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `plantation()` --indirect_call--> `wide()`  [INFERRED]
  apps/game/tools/make-houses.mjs → packages/terrain/src/bevel.test.ts
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts
- `App()` --calls--> `zonesFrom()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts

## Import Cycles
- None detected.

## Communities (94 total, 9 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "box"
Cohesion: 0.23
Nodes (23): App(), gapsAndOverlaps(), land, layers(), square, areaOf(), box(), contains() (+15 more)

### Community 2 - "index.ts"
Cohesion: 0.10
Nodes (27): MapConfig, SourceFile, AreaInfo, Door, doorsOf(), fileOf(), imagesOf(), planter() (+19 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.14
Nodes (21): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), png() (+13 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (30): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+22 more)

### Community 5 - "blocks.ts"
Cohesion: 0.14
Nodes (19): BlocksView(), border(), shape(), litScene(), orbitCamera(), AUTO, Block, BLOCK_TILES (+11 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (24): Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET, Item (+16 more)

### Community 7 - "model.ts"
Cohesion: 0.10
Nodes (18): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+10 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.06
Nodes (31): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+23 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "svgMap.ts"
Cohesion: 0.12
Nodes (25): file, json, bareFrom(), middleOf(), raiseFrom(), beveled(), frame, groundOf() (+17 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.11
Nodes (26): CHUNK, Ground, walls(), buildPuddles(), found, GRAVEL, KINDS_OF_WET, Puddle (+18 more)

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
Cohesion: 0.18
Nodes (9): ANIMALS, asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character (+1 more)

### Community 24 - "models.ts"
Cohesion: 0.08
Nodes (29): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+21 more)

### Community 25 - "groundMap.ts"
Cohesion: 0.10
Nodes (32): buildSpec(), landOf(), stood(), built(), footprints, info, land(), blend() (+24 more)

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
Cohesion: 0.09
Nodes (27): AROUND, bearing, bears(), byTile(), COBBLES, COLOURS, COVER, faceAt() (+19 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "world/pasture.ts"
Cohesion: 0.16
Nodes (15): apart(), Beast, HABITS, Herd, passing(), Point, kinds, MapObject (+7 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (32): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+24 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (57): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+49 more)

### Community 38 - "fence.test.ts"
Cohesion: 0.24
Nodes (14): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+6 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.09
Nodes (33): bench(), chair(), doubleDoor(), flag(), ITEMS, step(), TURN, bend (+25 more)

### Community 41 - "groundMap.test.ts"
Cohesion: 0.24
Nodes (10): BLACK, elevation, grey(), ground, heights(), image(), land, shade() (+2 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "gif.ts"
Cohesion: 0.16
Nodes (14): image(), KindSwatch(), greys, BASE, greys, Color, decodeGif(), encodeGif() (+6 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (8): onPlane(), setLine(), WorldView, Facing, overlaps(), view, Tile, visibleArea()

### Community 46 - "Chat.tsx"
Cohesion: 0.07
Nodes (32): Argument, hearArgument(), billed(), confirm(), decline(), GameState, ajeng, COUNTERS (+24 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.09
Nodes (24): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+16 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.11
Nodes (31): addItem(), BRICK, clay, column(), finial(), FLOOR_WOOD, plain, ridge() (+23 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "drawn.ts"
Cohesion: 0.20
Nodes (16): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+8 more)

### Community 52 - "draw.ts"
Cohesion: 0.22
Nodes (14): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+6 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.15
Nodes (23): pot(), sign(), table(), cells, parts, random, round(), vary() (+15 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.10
Nodes (46): AMOUNT, amountsIn(), Bag, Bags, CATALOGUE, handOver(), HandoverError, Item (+38 more)

### Community 55 - "shapes.ts"
Cohesion: 0.17
Nodes (16): Bounds, landOf(), Layer, makeBevels(), Side, WILD, YARD, offset() (+8 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.31
Nodes (12): between(), blurred(), field(), kinds(), noise(), Point, randomAt(), scatteredAt() (+4 more)

### Community 57 - "conversation.ts"
Cohesion: 0.11
Nodes (27): Judgement, ChatMessage, byeTool(), CLEAR, doorOf(), ENDS, LEAVES, leaving() (+19 more)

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
Cohesion: 0.12
Nodes (23): Deck, Func, HouseModel, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan, areaConfigs() (+15 more)

### Community 62 - "types.ts"
Cohesion: 0.08
Nodes (34): Haggle, BAGUS, inBag(), newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+26 more)

### Community 63 - "render/pasture.ts"
Cohesion: 0.25
Nodes (18): Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack(), mesh() (+10 more)

### Community 64 - "tin.ts"
Cohesion: 0.13
Nodes (29): Bevel, boundsOf(), distanceTo(), Contours, Crossing, isolines(), Line, rounded() (+21 more)

### Community 65 - "files.ts"
Cohesion: 0.10
Nodes (39): boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf() (+31 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+9 more)

### Community 67 - "Duet.ts"
Cohesion: 0.21
Nodes (6): cartoon(), Duet, FACE_INK, INK, mouthOf(), STEPS

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "world/size.ts"
Cohesion: 0.08
Nodes (28): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+20 more)

### Community 71 - "Region"
Cohesion: 0.21
Nodes (8): deckObject(), across(), bridge, diagonal, height(), river(), Region, contains()

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "raster.ts"
Cohesion: 0.24
Nodes (8): useBlocks(), eachCell(), pixelsOf(), frame, holed, triangle, Region, VectorMap

### Community 77 - "vectorize.test.ts"
Cohesion: 0.19
Nodes (10): allWhite(), disc(), options, outline(), painted(), radii(), signedArea(), totalArea() (+2 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "randomAt"
Cohesion: 0.32
Nodes (7): inCell(), inPuddle(), inside(), touch(), randomAt(), randomFrom(), boulders()

### Community 80 - "zones.ts"
Cohesion: 0.09
Nodes (34): importArea(), at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+26 more)

### Community 81 - "turn"
Cohesion: 0.35
Nodes (11): blink(), move(), turn(), walk(), idle(), walk(), idle(), walk() (+3 more)

### Community 82 - "svgMap.test.ts"
Cohesion: 0.14
Nodes (13): STEP, capsule(), toRing(), blank, bumpy, frame, gravel, map() (+5 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "pasture.test.ts"
Cohesion: 0.25
Nodes (9): clusterAt(), key(), middlesOf(), outlineOf(), stacksAt(), desa, middles, named (+1 more)

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "haggle.ts"
Cohesion: 0.21
Nodes (19): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+11 more)

### Community 91 - "reshape.ts"
Cohesion: 0.35
Nodes (13): bare(), between(), closed(), evenly(), far(), Layers, movable(), needed() (+5 more)

### Community 93 - "terrain/src/grid.ts"
Cohesion: 0.11
Nodes (23): bounds(), GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap() (+15 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.19
Nodes (13): buildDetail(), paint(), scatterDetail(), area, boulders(), drawnMap, fields, kinds() (+5 more)

## Knowledge Gaps
- **669 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+664 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 788 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `types.ts` to `tin.ts`, `files.ts`, `box`, `model.ts`, `package.json`, `src/App.tsx`, `World.test.tsx`, `draw.ts`, `assets.ts`, `terrain/src/grid.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `Rect` connect `terrain/src/grid.ts` to `box`, `index.ts`, `WorldView.ts`, `terrainMesh.ts`, `groundMap.ts`, `scatter.ts`, `world/pasture.ts`, `heights.ts`, `fence.test.ts`, `WorldView`, `drawn.ts`, `draw.ts`, `shapes.ts`, `vectorize.ts`, `paint.ts`, `areas.ts`, `tin.ts`, `files.ts`, `world/size.ts`, `Region`, `zones.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Why does `box()` connect `box` to `tin.ts`, `files.ts`, `make-houses.mjs`, `svgMap.ts`, `raster.ts`, `svgMap.test.ts`, `shapes.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _669 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10241820768136557 - nodes in this community are weakly interconnected._