# Graph Report - padhang-bulan  (2027-01-01)

## Corpus Check
- 240 files · ~245,815 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 2010 nodes · 4973 edges · 101 communities (90 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 111 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6da766ee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- shapes.ts
- regions/index.ts
- make-fences.mjs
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
- polygonGround.ts
- svgMap.test.ts
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- importMap.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- world/pasture.ts
- heights.ts
- map.ts
- make-houses.mjs
- fence.ts
- roofs.ts
- walls.ts
- house-construction/index.ts
- map.test.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- darto.ts
- blocks.test.ts
- src/App.tsx
- make-darto.mjs
- BlocksView.tsx
- clipper-lib.d.ts
- draw.ts
- Region
- defaultTools.ts
- defaultTools.test.ts
- build.ts
- conversation.ts
- gif.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- types.ts
- bevel.ts
- Herd
- keys.ts
- scripts
- make-bevel.mjs
- devDependencies
- world/size.ts
- groundMap.ts
- house.test.ts
- terrain/src/grid.ts
- make-animals.mjs
- make-penjaga.mjs
- vectorize.ts
- game/src/main.tsx
- MusicButton.tsx
- puddles.ts
- COVER
- turn
- loading.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- world/ground.ts
- Review Focus
- Random contours on the wild ground
- seller.ts
- World.test.tsx
- files.ts
- maps.ts
- pieces.ts
- mapDrawing.ts
- scatter.test.ts
- randomAt
- parts
- editor/vite.config.ts
- Bargaining over batik with Ajeng
- fences.test.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 43 edges
2. `Rect` - 31 edges
3. `Region` - 30 edges
4. `Tile` - 29 edges
5. `box()` - 27 edges
6. `talk()` - 25 edges
7. `subtract()` - 24 edges
8. `intersect()` - 22 edges
9. `App()` - 21 edges
10. `importArea()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `plantation()` --indirect_call--> `wide()`  [INFERRED]
  apps/game/tools/make-houses.mjs → packages/terrain/src/bevel.test.ts
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (101 total, 11 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.13
Nodes (39): makeBevels(), frame, holed, triangle, Layers, gapsAndOverlaps(), land, layers() (+31 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.11
Nodes (20): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+12 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (37): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), Parts (+29 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (30): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+22 more)

### Community 5 - "blocks.ts"
Cohesion: 0.13
Nodes (22): Area, saveBlocks(), DEFAULTS, Props, useBlocks(), AUTO, BLOCK_TILES, BlockIndex (+14 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (19): Mirror, Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET (+11 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.07
Nodes (33): BAGUS, ChatMessage, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest (+25 more)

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
Nodes (21): beveled(), frame, groundOf(), interior(), kind(), landOf(), OWN, plain() (+13 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "polygonGround.ts"
Cohesion: 0.11
Nodes (30): levelAt(), Ground, Corner, Face, Polygon, polygonFrom(), walls(), land (+22 more)

### Community 16 - "svgMap.test.ts"
Cohesion: 0.08
Nodes (33): bareFrom(), Bevel, Contours, Crossing, Line, rounded(), STEP, Heights (+25 more)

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
Cohesion: 0.09
Nodes (18): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+10 more)

### Community 21 - "3D models"
Cohesion: 0.29
Nodes (6): 3D models, Animals, Exporting from Blender, Fences, Houses, Trees

### Community 22 - "assets.ts"
Cohesion: 0.10
Nodes (15): ANIMALS, asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character (+7 more)

### Community 24 - "models.ts"
Cohesion: 0.06
Nodes (49): file, Gltf, jsonLength, BALL, BODY, BOX, buildBagus(), buildDeck() (+41 more)

### Community 25 - "importMap.ts"
Cohesion: 0.27
Nodes (13): isolines(), fromPictures(), outline(), simplify(), smoothLine(), insideOf(), Point, tidy() (+5 more)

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
Nodes (21): AROUND, bamboo(), bearing, COBBLES, COLOURS, Floor, indexed, Item (+13 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (20): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+12 more)

### Community 34 - "world/pasture.ts"
Cohesion: 0.13
Nodes (20): read(), HABITS, Point, from(), kinds, MapObject, Animal, Around (+12 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (33): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+25 more)

### Community 36 - "map.ts"
Cohesion: 0.15
Nodes (15): archAt(), deckLevel(), deckPlace(), deckProfile(), Kind, onDeck(), pastEnd(), RegionSpec (+7 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.12
Nodes (23): EAVE, ROOF, ALL, Course, Extras, finial(), Palette, panel() (+15 more)

### Community 40 - "walls.ts"
Cohesion: 0.17
Nodes (15): BRICK, DARK, PLASTER, TOP_OF_WALL, WALL_STONE, Xyz, At, HousePlan (+7 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.10
Nodes (25): PEOPLE, pictures(), pixelsOf(), THE_TREES, buildHouse(), check(), FLOORS, PICTURES (+17 more)

### Community 42 - "map.test.ts"
Cohesion: 0.16
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 43 - "drawn.ts"
Cohesion: 0.18
Nodes (16): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+8 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.16
Nodes (8): disposeObject(), showRoof(), modelsIn(), setLine(), turnTo(), WorldView, Facing, touches()

### Community 46 - "darto.ts"
Cohesion: 0.08
Nodes (25): Argument, hearArgument(), GameState, ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+17 more)

### Community 47 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 48 - "src/App.tsx"
Cohesion: 0.12
Nodes (25): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+17 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "BlocksView.tsx"
Cohesion: 0.57
Nodes (5): BlocksView(), border(), shape(), litScene(), orbitCamera()

### Community 52 - "draw.ts"
Cohesion: 0.20
Nodes (15): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked() (+7 more)

### Community 53 - "Region"
Cohesion: 0.22
Nodes (6): onPlane(), Region, FACINGS, Step, walk(), Tile

### Community 54 - "defaultTools.ts"
Cohesion: 0.13
Nodes (38): AMOUNT, amountsIn(), Bag, CATALOGUE, handOver(), HandoverError, inBag(), Item (+30 more)

### Community 55 - "defaultTools.test.ts"
Cohesion: 0.21
Nodes (11): billed(), confirm(), decline(), Call, playing(), say(), start, Consequence (+3 more)

### Community 56 - "build.ts"
Cohesion: 0.13
Nodes (26): turned(), buildSpec(), buildSteps(), deckObject(), Door, doorsOf(), fileOf(), houseObject() (+18 more)

### Community 57 - "conversation.ts"
Cohesion: 0.13
Nodes (20): byeTool(), CLEAR, doorOf(), ENDS, LEAVES, leaving(), REASONS, offered (+12 more)

### Community 58 - "gif.ts"
Cohesion: 0.07
Nodes (41): greys, BASE, greys, decodeGif(), encodeGif(), pack(), rowOrder(), greys (+33 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "areas.ts"
Cohesion: 0.09
Nodes (28): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+20 more)

### Community 62 - "types.ts"
Cohesion: 0.16
Nodes (18): Haggle, Bags, newBags(), analysis(), feelingOf(), minuteOfDay(), newGame(), today() (+10 more)

### Community 63 - "bevel.ts"
Cohesion: 0.19
Nodes (14): Bounds, boundsOf(), distanceTo(), landOf(), Layer, MADE, middleOf(), raiseFrom() (+6 more)

### Community 64 - "Herd"
Cohesion: 0.33
Nodes (4): apart(), Beast, Herd, passing()

### Community 65 - "keys.ts"
Cohesion: 0.20
Nodes (12): View, Key, onViewKeys(), PANS, takesKeys(), key(), viewKey(), ViewMove (+4 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "world/size.ts"
Cohesion: 0.27
Nodes (9): applySizes(), drawnFromPolygon(), mover(), Read, resized(), savedSize(), frameOf(), MapSize (+1 more)

### Community 71 - "groundMap.ts"
Cohesion: 0.13
Nodes (21): Image, blend(), clamp(), GROUND_COLORS, GroundImages, GroundType, nearest(), Point (+13 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "terrain/src/grid.ts"
Cohesion: 0.21
Nodes (10): personHit(), TALKING, CHUNK, Corners, overlaps(), trapezoid, view, VISIBLE (+2 more)

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "vectorize.ts"
Cohesion: 0.31
Nodes (12): between(), blurred(), field(), kinds(), noise(), Point, randomAt(), scatteredAt() (+4 more)

### Community 77 - "game/src/main.tsx"
Cohesion: 0.40
Nodes (9): openVillage(), prepare(), read(), report(), root, loadModels(), shapeGround(), count() (+1 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.17
Nodes (7): Music, loadMusicOn(), saveMusicOn(), music, MusicButton(), context, source

### Community 79 - "puddles.ts"
Cohesion: 0.23
Nodes (11): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+3 more)

### Community 80 - "COVER"
Cohesion: 0.24
Nodes (10): bears(), byTile(), COVER, faceAt(), floorsIn(), holds(), leaves(), on() (+2 more)

### Community 81 - "turn"
Cohesion: 0.35
Nodes (11): blink(), move(), turn(), walk(), idle(), walk(), idle(), walk() (+3 more)

### Community 82 - "loading.ts"
Cohesion: 0.27
Nodes (8): Loading(), GROUND, groundProgress(), Progress, Report, Stage, STAGES, TASKS

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "seller.ts"
Cohesion: 0.13
Nodes (28): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), Judgement, keep() (+20 more)

### Community 89 - "World.test.tsx"
Cohesion: 0.29
Nodes (3): setMode, setSettings, setVertices

### Community 90 - "files.ts"
Cohesion: 0.10
Nodes (46): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+38 more)

### Community 91 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 92 - "pieces.ts"
Cohesion: 0.12
Nodes (31): floor(), bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign() (+23 more)

### Community 93 - "mapDrawing.ts"
Cohesion: 0.20
Nodes (12): GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps(), PIXELS (+4 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.15
Nodes (15): boulders(), buildDetail(), paint(), scatterDetail(), area, boulders(), drawnMap, fields (+7 more)

### Community 95 - "randomAt"
Cohesion: 0.40
Nodes (5): noise(), randomAt(), randomFrom(), pickPlant(), PLANTS

## Knowledge Gaps
- **689 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+684 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 821 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `svgMap.test.ts` to `keys.ts`, `shapes.ts`, `ui/App.tsx`, `package.json`, `MusicButton.tsx`, `draw.ts`, `terrain/package.json`, `assets.ts`, `World.test.tsx`, `files.ts`, `mapDrawing.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `ui/App.tsx`, `scripts`, `defaultTools.ts`, `defaultTools.test.ts`, `seller.ts`, `conversation.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `box()` connect `shapes.ts` to `make-houses.mjs`, `svgMap.ts`, `svgMap.test.ts`, `importMap.ts`, `files.ts`, `bevel.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _689 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1276595744680851 - nodes in this community are weakly interconnected._