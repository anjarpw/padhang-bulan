# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 249 files · ~273,337 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 2096 nodes · 5213 edges · 102 communities (94 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 139 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ad474d13`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- shapes.ts
- regions/index.ts
- make-fences.mjs
- World.tsx
- src/App.tsx
- WorldView.ts
- Chat.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.test.ts
- compilerOptions
- make-bagus.mjs
- terrainMesh.ts
- herd.ts
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- pathMask.ts
- render/pasture.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- polygonGround.ts
- ElevationView.tsx
- map.ts
- make-houses.mjs
- fence.ts
- roofs.ts
- terrain.ts
- house-construction/index.ts
- contours.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- ajeng.ts
- build.ts
- map.test.ts
- make-darto.mjs
- blocks.ts
- clipper-lib.d.ts
- svgMap.ts
- draw.ts
- defaultTools.ts
- groundMap.ts
- areas.ts
- conversation.ts
- mapDrawing.ts
- make-house.mjs
- plans.test.ts
- heights.ts
- types.ts
- bevel.ts
- zones.ts
- puddles.ts
- scripts
- make-bevel.mjs
- devDependencies
- darto.ts
- paint.test.ts
- house.test.ts
- rockPaint.ts
- make-animals.mjs
- make-penjaga.mjs
- world/pasture.ts
- Region
- MusicButton.tsx
- reshape.ts
- world/size.ts
- turn
- loading.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- game/src/main.tsx
- Review Focus
- Random contours on the wild ground
- haggle.ts
- randomAt
- files.ts
- maps.ts
- pieces.ts
- COVER
- scatter.test.ts
- walls.ts
- parts
- Mirror
- Bargaining over batik with Ajeng
- World.test.tsx
- raster.ts
- editor/vite.config.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 43 edges
2. `Rect` - 32 edges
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
- `noise()` --calls--> `randomFrom()`  [EXTRACTED]
  apps/game/src/render/house-construction/textures.ts → packages/terrain/src/random.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (102 total, 8 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.16
Nodes (35): layers(), fromPictures(), gapsAndOverlaps(), land, layers(), square, areaOf(), box() (+27 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.11
Nodes (20): AreaInfo, Part, bukit, desa, gua, hutan, built, CLOSED (+12 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (47): clusters, foliage, LEAF, SPRIG, noise(), pad(), Parts, png() (+39 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (30): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+22 more)

### Community 5 - "src/App.tsx"
Cohesion: 0.10
Nodes (23): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+15 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.09
Nodes (30): showRoof(), Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET (+22 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.09
Nodes (23): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+15 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.09
Nodes (22): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, scripts (+14 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "bevel.test.ts"
Cohesion: 0.16
Nodes (16): file, json, landOf(), makeBevels(), remadeBevels(), beveled(), frame, groundOf() (+8 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.09
Nodes (36): levelAt(), flowOf(), found, reach(), STEPS, survey(), ground, Rect (+28 more)

### Community 16 - "herd.ts"
Cohesion: 0.18
Nodes (12): read(), apart(), Beast, HABITS, Herd, passing(), Point, kinds (+4 more)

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
Nodes (16): ANIMALS, asked, fetchModel(), loadModel(), loadModels(), Model, MODELED, PEOPLE (+8 more)

### Community 24 - "models.ts"
Cohesion: 0.09
Nodes (26): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+18 more)

### Community 25 - "pathMask.ts"
Cohesion: 0.14
Nodes (18): blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept() (+10 more)

### Community 26 - "render/pasture.ts"
Cohesion: 0.21
Nodes (18): Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack(), mesh() (+10 more)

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
Cohesion: 0.07
Nodes (25): Excludable, AROUND, bamboo(), bearing, COBBLES, COLOURS, EXCLUDED_AS, FILLS (+17 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (21): along, blink(), cloth, collar, COLORS, { face, pictures }, grid(), head (+13 more)

### Community 34 - "polygonGround.ts"
Cohesion: 0.13
Nodes (16): buildSpec(), imagesOf(), fenced, guided, info, built(), footprints, info (+8 more)

### Community 35 - "ElevationView.tsx"
Cohesion: 0.11
Nodes (26): BlocksView(), border(), shape(), ElevationView(), LIT, Props, litScene(), orbitCamera() (+18 more)

### Community 36 - "map.ts"
Cohesion: 0.17
Nodes (15): from(), deckLevel(), deckPlace(), Exit, Kind, Person, covers(), onDeck() (+7 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.10
Nodes (26): file, Gltf, jsonLength, EAVE, random, ROOF, ALL, Course (+18 more)

### Community 40 - "terrain.ts"
Cohesion: 0.17
Nodes (17): edgeOfTunnel(), flatten(), mix(), SEA_LEVEL, smoothstep(), between(), blurred(), field() (+9 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.10
Nodes (26): PEOPLE, pictures(), pixelsOf(), THE_TREES, buildHouse(), check(), FLOORS, PICTURES (+18 more)

### Community 42 - "contours.ts"
Cohesion: 0.23
Nodes (16): Crossing, isolines(), rounded(), stepOf(), traceContours(), Heights, outline(), simplify() (+8 more)

### Community 43 - "drawn.ts"
Cohesion: 0.20
Nodes (15): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+7 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.12
Nodes (10): CameraSettings, disposeObject(), modelsIn(), setLine(), turnTo(), WorldView, Facing, PlacedObject (+2 more)

### Community 46 - "ajeng.ts"
Cohesion: 0.10
Nodes (21): billed(), decline(), Offer, ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+13 more)

### Community 47 - "build.ts"
Cohesion: 0.12
Nodes (26): turned(), buildSteps(), deckObject(), Door, doorsOf(), exclusionsOf(), fileOf(), houseObject() (+18 more)

### Community 48 - "map.test.ts"
Cohesion: 0.16
Nodes (13): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+5 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "blocks.ts"
Cohesion: 0.08
Nodes (33): DEFAULTS, Props, AUTO, Block, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions (+25 more)

### Community 52 - "svgMap.ts"
Cohesion: 0.12
Nodes (25): Message, bareFrom(), heightsFromContours(), Line, STEP, polygonFromSvg(), Task, hilly (+17 more)

### Community 53 - "draw.ts"
Cohesion: 0.20
Nodes (18): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawNames() (+10 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.10
Nodes (43): AMOUNT, amountsIn(), Bag, CATALOGUE, confirm(), handOver(), HandoverError, ItemArg (+35 more)

### Community 55 - "groundMap.ts"
Cohesion: 0.11
Nodes (28): blend(), clamp(), dots(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType (+20 more)

### Community 56 - "areas.ts"
Cohesion: 0.09
Nodes (27): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+19 more)

### Community 57 - "conversation.ts"
Cohesion: 0.15
Nodes (23): Judgement, byeTool(), CLEAR, doorOf(), ENDS, LEAVES, leaving(), REASONS (+15 more)

### Community 58 - "mapDrawing.ts"
Cohesion: 0.20
Nodes (12): GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps(), PIXELS (+4 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "heights.ts"
Cohesion: 0.11
Nodes (23): Contours, heightAt(), nodeHeights(), steepnessAt(), capsule(), blank, bumpy, frame (+15 more)

### Community 62 - "types.ts"
Cohesion: 0.08
Nodes (35): Haggle, Bags, BAGUS, inBag(), newBags(), analysis(), feelingOf(), minuteOfDay() (+27 more)

### Community 63 - "bevel.ts"
Cohesion: 0.18
Nodes (16): Bevel, Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf() (+8 more)

### Community 64 - "zones.ts"
Cohesion: 0.10
Nodes (25): KindSwatch(), Props, Tool, TOOLS, greys, BASE, greys, Color (+17 more)

### Community 65 - "puddles.ts"
Cohesion: 0.27
Nodes (10): found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle, puddlesIn() (+2 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "darto.ts"
Cohesion: 0.11
Nodes (17): @padhang/terrain, react, react-dom, three, name, private, type, version (+9 more)

### Community 71 - "paint.test.ts"
Cohesion: 0.20
Nodes (16): water(), dab(), fill(), Ground, groundAt(), inBox(), Paint, put() (+8 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "rockPaint.ts"
Cohesion: 0.16
Nodes (14): paintRock(), rockTexture(), SMALL, Stone, strewn(), { image, wrapS, wrapT }, patches, pixels (+6 more)

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "world/pasture.ts"
Cohesion: 0.21
Nodes (13): Around, clusterAt(), key(), middlesOf(), outlineOf(), Point, SHARE, SOIL (+5 more)

### Community 77 - "Region"
Cohesion: 0.34
Nodes (3): Region, contains(), Tile

### Community 78 - "MusicButton.tsx"
Cohesion: 0.17
Nodes (7): Music, loadMusicOn(), saveMusicOn(), music, MusicButton(), context, source

### Community 79 - "reshape.ts"
Cohesion: 0.31
Nodes (14): bare(), between(), closed(), evenly(), far(), How, movable(), needed() (+6 more)

### Community 80 - "world/size.ts"
Cohesion: 0.21
Nodes (7): RegionId, applySizes(), mover(), Read, resized(), savedSize(), sizeFrom()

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

### Community 85 - "game/src/main.tsx"
Cohesion: 0.44
Nodes (8): openVillage(), prepare(), read(), report(), root, shapeGround(), count(), loadMaps()

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "haggle.ts"
Cohesion: 0.22
Nodes (18): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+10 more)

### Community 89 - "randomAt"
Cohesion: 0.52
Nodes (7): randomAt(), boulders(), leaves(), lying(), nearRoad(), pickPlant(), PLANTS

### Community 90 - "files.ts"
Cohesion: 0.12
Nodes (40): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+32 more)

### Community 91 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 92 - "pieces.ts"
Cohesion: 0.12
Nodes (31): floor(), bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign() (+23 more)

### Community 93 - "COVER"
Cohesion: 0.22
Nodes (10): bears(), byTile(), COVER, faceAt(), floorsIn(), holds(), laid(), slabs() (+2 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.12
Nodes (16): over(), scatterDetail(), area, boulders(), box, drawnMap, fields, gravel() (+8 more)

### Community 95 - "walls.ts"
Cohesion: 0.19
Nodes (15): BRICK, TOP_OF_WALL, WALL_STONE, Xyz, At, HousePlan, inside(), shiftOf() (+7 more)

### Community 99 - "World.test.tsx"
Cohesion: 0.29
Nodes (3): setMode, setSettings, setVertices

### Community 100 - "raster.ts"
Cohesion: 0.33
Nodes (4): frame, holed, triangle, Region

## Knowledge Gaps
- **715 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+710 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 853 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `shapes.ts` to `World.test.tsx`, `mapDrawing.ts`, `src/App.tsx`, `Chat.tsx`, `package.json`, `MusicButton.tsx`, `terrainMesh.ts`, `svgMap.ts`, `draw.ts`, `assets.ts`, `terrain/package.json`, `files.ts`, `heights.ts`, `types.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `Chat.tsx`, `ajeng.ts`, `defaultTools.ts`, `conversation.ts`, `types.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _715 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `regions/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10804597701149425 - nodes in this community are weakly interconnected._