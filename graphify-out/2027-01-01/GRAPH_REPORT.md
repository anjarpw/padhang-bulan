# Graph Report - padhang-bulan  (2026-12-31)

## Corpus Check
- 220 files · ~215,570 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .glb 33, .css 2, (none) 1)

## Summary
- 1853 nodes · 4598 edges · 98 communities (84 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d9f5709`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- subtract
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- ui/App.tsx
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
- polygonGround.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- render/pasture.ts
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
- types.ts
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
- Duet.ts
- devDependencies
- game/src/main.tsx
- Region
- house.test.ts
- make-bevel.mjs
- make-animals.mjs
- map.ts
- house-items.mjs
- pathMask.ts
- MusicButton.tsx
- puddles.ts
- blocks.test.ts
- turn
- svgMap.test.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- build.ts
- editor/vite.config.ts
- tin.ts
- haggle.ts
- world/size.ts
- people.test.ts
- reshape.ts
- CHUNK
- terrain/src/grid.ts
- scatter.test.ts
- fences.test.ts
- Mirror
- 2026-12-31-batik-negotiation-design.md

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 41 edges
2. `Rect` - 31 edges
3. `Region` - 30 edges
4. `Tile` - 29 edges
5. `box()` - 26 edges
6. `talk()` - 25 edges
7. `subtract()` - 23 edges
8. `App()` - 21 edges
9. `importArea()` - 21 edges
10. `blankMask()` - 21 edges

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

## Communities (98 total, 14 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "subtract"
Cohesion: 0.33
Nodes (16): contains(), intersect(), pieces(), piecesOf(), regionOfPiece(), rings(), run(), subtract() (+8 more)

### Community 2 - "index.ts"
Cohesion: 0.12
Nodes (15): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+7 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.16
Nodes (18): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), randomFrom() (+10 more)

### Community 4 - "World.tsx"
Cohesion: 0.12
Nodes (27): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+19 more)

### Community 5 - "blocks.ts"
Cohesion: 0.12
Nodes (25): BlocksView(), border(), shape(), Area, litScene(), orbitCamera(), DEFAULTS, Props (+17 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.11
Nodes (22): Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET, Item (+14 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.08
Nodes (29): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+21 more)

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
Cohesion: 0.16
Nodes (22): bareFrom(), middleOf(), raiseFrom(), frame, groundOf(), kind(), land, plain() (+14 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.14
Nodes (19): step(), levelAt(), Ground, buildFaces(), buildGround(), buildWater(), DETAIL, facesWithin() (+11 more)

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

### Community 25 - "polygonGround.ts"
Cohesion: 0.17
Nodes (13): footprints, info, Corner, Polygon, polygonFrom(), walls(), land, square (+5 more)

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
Nodes (28): AROUND, bearing, bears(), buildDetail(), byTile(), COBBLES, COLOURS, COVER (+20 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "render/pasture.ts"
Cohesion: 0.08
Nodes (43): Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack(), mesh() (+35 more)

### Community 35 - "heights.ts"
Cohesion: 0.10
Nodes (37): ElevationView(), LIT, Props, gridMarks(), KindSwatch(), Props, tenths(), Tool (+29 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (55): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+47 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.15
Nodes (16): png(), bend, cells, FLOOR_TILES, GRAIN, mat(), palette(), PROFILE (+8 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.12
Nodes (26): blend(), clamp(), dots(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType (+18 more)

### Community 42 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "zones.ts"
Cohesion: 0.13
Nodes (19): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+11 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (7): onPlane(), setLine(), WorldView, Facing, overlaps(), Tile, visibleArea()

### Community 46 - "types.ts"
Cohesion: 0.07
Nodes (39): Argument, hearArgument(), Haggle, newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+31 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.09
Nodes (25): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+17 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.10
Nodes (32): addItem(), BRICK, clay, column(), EAVE, finial(), FLOOR_WOOD, ridge() (+24 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.13
Nodes (14): around(), materialsOf(), putter(), COLORS, hat, head, hips, limbs (+6 more)

### Community 50 - "drawn.ts"
Cohesion: 0.14
Nodes (19): imagesOf(), best(), Crossing, crossings(), cuts(), Found, mainGround(), settler() (+11 more)

### Community 52 - "draw.ts"
Cohesion: 0.16
Nodes (19): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+11 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.12
Nodes (32): AMOUNT, Bag, Bags, BAGUS, CATALOGUE, handOver(), HandoverError, inBag() (+24 more)

### Community 55 - "shapes.ts"
Cohesion: 0.13
Nodes (18): rounded(), frame, holed, triangle, Layers, gapsAndOverlaps(), land, layers() (+10 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.27
Nodes (13): randomFrom(), between(), blurred(), field(), kinds(), noise(), Point, randomAt() (+5 more)

### Community 57 - "conversation.ts"
Cohesion: 0.11
Nodes (36): Judgement, amountsIn(), mentions(), byeTool(), CLEAR, doorOf(), ENDS, LEAVES (+28 more)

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
Nodes (26): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+18 more)

### Community 62 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 63 - "defaultTools.test.ts"
Cohesion: 0.19
Nodes (12): billed(), confirm(), decline(), ChatMessage, Call, playing(), say(), start (+4 more)

### Community 64 - "bevel.ts"
Cohesion: 0.18
Nodes (18): Bevel, landOf(), Layer, makeBevels(), Side, beveled(), WILD, YARD (+10 more)

### Community 65 - "files.ts"
Cohesion: 0.15
Nodes (33): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+25 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+9 more)

### Community 67 - "Duet.ts"
Cohesion: 0.21
Nodes (6): cartoon(), Duet, FACE_INK, INK, mouthOf(), STEPS

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "game/src/main.tsx"
Cohesion: 0.27
Nodes (10): prepare(), read(), report(), root, loadModels(), Loading(), Progress, Report (+2 more)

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
Cohesion: 0.19
Nodes (14): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, onDeck(), pastEnd() (+6 more)

### Community 76 - "house-items.mjs"
Cohesion: 0.18
Nodes (13): bench(), chair(), doubleDoor(), ITEMS, table(), TURN, board(), DARK (+5 more)

### Community 77 - "pathMask.ts"
Cohesion: 0.13
Nodes (21): PIXELS, blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke() (+13 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.17
Nodes (7): Music, loadMusicOn(), saveMusicOn(), music, MusicButton(), context, source

### Community 79 - "puddles.ts"
Cohesion: 0.22
Nodes (12): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+4 more)

### Community 80 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 81 - "turn"
Cohesion: 0.36
Nodes (10): blink(), move(), turn(), walk(), fourLegged(), idle(), walk(), idle() (+2 more)

### Community 82 - "svgMap.test.ts"
Cohesion: 0.15
Nodes (12): STEP, capsule(), toRing(), blank, bumpy, frame, gravel, map() (+4 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "build.ts"
Cohesion: 0.18
Nodes (18): turned(), buildSpec(), deckObject(), Door, doorsOf(), fileOf(), houseObject(), landOf() (+10 more)

### Community 87 - "tin.ts"
Cohesion: 0.31
Nodes (8): distanceTo(), insideOf(), clearOf(), meshFromPaths(), noded(), Segment, flat, frame

### Community 88 - "haggle.ts"
Cohesion: 0.21
Nodes (19): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+11 more)

### Community 89 - "world/size.ts"
Cohesion: 0.43
Nodes (7): applySizes(), drawnFromPolygon(), mover(), Read, resized(), savedSize(), sizeFrom()

### Community 91 - "reshape.ts"
Cohesion: 0.40
Nodes (12): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+4 more)

### Community 93 - "terrain/src/grid.ts"
Cohesion: 0.16
Nodes (12): bounds(), GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap() (+4 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.20
Nodes (13): randomAt(), boulders(), scatterDetail(), area, boulders(), drawnMap, fields, kinds() (+5 more)

## Knowledge Gaps
- **642 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+637 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 756 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `Rect` connect `terrain/src/grid.ts` to `subtract`, `WorldView.ts`, `terrainMesh.ts`, `polygonGround.ts`, `scatter.ts`, `render/pasture.ts`, `heights.ts`, `fence.ts`, `groundMap.ts`, `WorldView`, `drawn.ts`, `draw.ts`, `shapes.ts`, `vectorize.ts`, `paint.ts`, `areas.ts`, `bevel.ts`, `files.ts`, `Region`, `map.ts`, `pathMask.ts`, `puddles.ts`, `build.ts`, `world/size.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `types.ts` to `ui/App.tsx`, `scripts`, `defaultTools.ts`, `conversation.ts`, `defaultTools.test.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _642 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._