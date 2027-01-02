# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 241 files · ~260,673 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 2018 nodes · 5000 edges · 100 communities (93 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 112 edges (avg confidence: 0.85)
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
- camera.ts
- blocks.ts
- WorldView.ts
- ui/App.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.test.ts
- compilerOptions
- make-bagus.mjs
- terrainMesh.ts
- svgMap.test.ts
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- paint.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- herd.ts
- heights.ts
- world/pasture.ts
- make-houses.mjs
- fence.ts
- roofs.ts
- walls.ts
- house-construction/index.ts
- map.test.ts
- Region
- Houses built from `HouseModel` when the game loads
- WorldView
- ajeng.ts
- blocks.test.ts
- src/App.tsx
- make-darto.mjs
- grid.ts
- clipper-lib.d.ts
- svgMap.ts
- bounds.ts
- defaultTools.ts
- render/pasture.ts
- build.ts
- conversation.ts
- vectorize.test.ts
- make-house.mjs
- plans.test.ts
- contours.ts
- types.ts
- bevel.ts
- zones.ts
- puddles.ts
- scripts
- make-bevel.mjs
- devDependencies
- vectorize.ts
- groundMap.test.ts
- house.test.ts
- grid.test.ts
- make-animals.mjs
- make-penjaga.mjs
- keys.ts
- polygonGround.ts
- MusicButton.tsx
- reshape.ts
- world/size.ts
- turn
- game/src/main.tsx
- Animals in the village's wide grass
- Village Animals Implementation Plan
- groundMap.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- World.test.tsx
- files.ts
- maps.ts
- pieces.ts
- mapDrawing.ts
- scatter.test.ts
- buildHouse
- parts
- terrain.ts
- Bargaining over batik with Ajeng
- randomAt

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

## Communities (100 total, 7 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.15
Nodes (35): fromPictures(), frame, holed, triangle, gapsAndOverlaps(), land, layers(), square (+27 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.09
Nodes (21): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+13 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (38): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), Parts (+30 more)

### Community 4 - "camera.ts"
Cohesion: 0.15
Nodes (21): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+13 more)

### Community 5 - "blocks.ts"
Cohesion: 0.13
Nodes (21): Area, DEFAULTS, Props, AUTO, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions (+13 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.08
Nodes (25): Mirror, Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET (+17 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.09
Nodes (26): ChatMessage, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel (+18 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (16): engines, node, name, private, type, version, workspaces, jsdom (+8 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.06
Nodes (30): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+22 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 12 - "bevel.test.ts"
Cohesion: 0.15
Nodes (17): file, json, landOf(), makeBevels(), remadeBevels(), beveled(), frame, groundOf() (+9 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.15
Nodes (21): levelAt(), polygonFrom(), walls(), hex(), smoothstep(), buildFaces(), buildGround(), buildWater() (+13 more)

### Community 16 - "svgMap.test.ts"
Cohesion: 0.09
Nodes (33): bareFrom(), Contours, heightsFromContours(), STEP, CHUNK, heightAt(), Heights, polygonFromSvg() (+25 more)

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
Cohesion: 0.10
Nodes (26): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+18 more)

### Community 25 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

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
Nodes (35): AROUND, bamboo(), bearing, bears(), buildDetail(), byTile(), COBBLES, COLOURS (+27 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "herd.ts"
Cohesion: 0.18
Nodes (12): read(), apart(), Beast, HABITS, Herd, passing(), Point, from() (+4 more)

### Community 35 - "heights.ts"
Cohesion: 0.13
Nodes (29): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+21 more)

### Community 36 - "world/pasture.ts"
Cohesion: 0.21
Nodes (13): Around, clusterAt(), key(), middlesOf(), outlineOf(), Point, SHARE, SOIL (+5 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.10
Nodes (27): file, Gltf, jsonLength, floor(), random, vary(), ALL, Course (+19 more)

### Community 40 - "walls.ts"
Cohesion: 0.18
Nodes (16): DARK, TOP_OF_WALL, WALL_STONE, WOOD, Xyz, At, HousePlan, inside() (+8 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.15
Nodes (17): FLOORS, PICTURES, textures, bend, brick, cells, clay, GRAIN (+9 more)

### Community 42 - "map.test.ts"
Cohesion: 0.15
Nodes (13): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+5 more)

### Community 43 - "Region"
Cohesion: 0.15
Nodes (18): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+10 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.13
Nodes (6): onPlane(), setLine(), WorldView, Facing, Corners, touches()

### Community 46 - "ajeng.ts"
Cohesion: 0.08
Nodes (25): billed(), confirm(), decline(), ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+17 more)

### Community 47 - "blocks.test.ts"
Cohesion: 0.21
Nodes (10): at(), edges(), [GRASS, SAND, GRAVEL], KERB, options, painted(), place(), polygons() (+2 more)

### Community 48 - "src/App.tsx"
Cohesion: 0.09
Nodes (28): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+20 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "grid.ts"
Cohesion: 0.11
Nodes (26): NumberField(), Props, AXES, KEYS, Props, SLIDERS, WAYS, archAt() (+18 more)

### Community 52 - "svgMap.ts"
Cohesion: 0.19
Nodes (19): drawRuler(), CELL, cellsAlong(), columnName(), linesAlong(), map, attribute(), escaped() (+11 more)

### Community 53 - "bounds.ts"
Cohesion: 0.19
Nodes (18): boxOf(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf(), layers() (+10 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.13
Nodes (29): AMOUNT, Bag, Bags, BAGUS, CATALOGUE, handOver(), HandoverError, inBag() (+21 more)

### Community 55 - "render/pasture.ts"
Cohesion: 0.21
Nodes (18): Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack(), mesh() (+10 more)

### Community 56 - "build.ts"
Cohesion: 0.07
Nodes (48): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+40 more)

### Community 57 - "conversation.ts"
Cohesion: 0.09
Nodes (43): Judgement, amountsIn(), mentions(), byeTool(), CLEAR, doorOf(), ENDS, LEAVES (+35 more)

### Community 58 - "vectorize.test.ts"
Cohesion: 0.19
Nodes (10): allWhite(), disc(), options, outline(), painted(), radii(), signedArea(), totalArea() (+2 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "contours.ts"
Cohesion: 0.20
Nodes (17): Bevel, Crossing, isolines(), Line, rounded(), stepOf(), traceContours(), outline() (+9 more)

### Community 62 - "types.ts"
Cohesion: 0.08
Nodes (30): Argument, hearArgument(), Haggle, newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+22 more)

### Community 63 - "bevel.ts"
Cohesion: 0.19
Nodes (15): Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf(), Near (+7 more)

### Community 64 - "zones.ts"
Cohesion: 0.11
Nodes (23): greys, BASE, greys, decodeGif(), encodeGif(), Image, pack(), rowOrder() (+15 more)

### Community 65 - "puddles.ts"
Cohesion: 0.19
Nodes (14): Ground, Face, buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside() (+6 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "vectorize.ts"
Cohesion: 0.28
Nodes (14): clipped(), mix(), between(), blurred(), field(), kinds(), noise(), Point (+6 more)

### Community 71 - "groundMap.test.ts"
Cohesion: 0.21
Nodes (11): GROUND_COLORS, BLACK, elevation, grey(), ground, heights(), image(), land (+3 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "grid.test.ts"
Cohesion: 0.40
Nodes (4): overlaps(), trapezoid, view, widened()

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "keys.ts"
Cohesion: 0.20
Nodes (14): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+6 more)

### Community 77 - "polygonGround.ts"
Cohesion: 0.16
Nodes (8): fenced, info, Message, Corner, Polygon, land, square, LEVEL_HEIGHT

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "reshape.ts"
Cohesion: 0.31
Nodes (14): bare(), between(), closed(), evenly(), far(), How, movable(), needed() (+6 more)

### Community 80 - "world/size.ts"
Cohesion: 0.36
Nodes (6): applySizes(), drawnFromPolygon(), mover(), Read, resized(), savedSize()

### Community 81 - "turn"
Cohesion: 0.35
Nodes (11): blink(), move(), turn(), walk(), idle(), walk(), idle(), walk() (+3 more)

### Community 82 - "game/src/main.tsx"
Cohesion: 0.18
Nodes (17): openVillage(), prepare(), read(), report(), root, loadModels(), Loading(), shapeGround() (+9 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "groundMap.ts"
Cohesion: 0.24
Nodes (13): blend(), clamp(), GREY_STEP, groundFrom(), GroundImages, GroundType, nearest(), Point (+5 more)

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "haggle.ts"
Cohesion: 0.23
Nodes (17): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+9 more)

### Community 89 - "World.test.tsx"
Cohesion: 0.17
Nodes (7): context, source, setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event

### Community 90 - "files.ts"
Cohesion: 0.17
Nodes (26): App(), frameFor(), ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea() (+18 more)

### Community 91 - "maps.ts"
Cohesion: 0.34
Nodes (9): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+1 more)

### Community 92 - "pieces.ts"
Cohesion: 0.11
Nodes (29): bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign(), step() (+21 more)

### Community 93 - "mapDrawing.ts"
Cohesion: 0.17
Nodes (14): bounds(), GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps() (+6 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.18
Nodes (13): boulders(), scatterDetail(), area, boulders(), drawnMap, fields, kinds(), painted (+5 more)

### Community 95 - "buildHouse"
Cohesion: 0.24
Nodes (8): PEOPLE, pictures(), pixelsOf(), THE_TREES, buildHouse(), check(), textureOf(), addItem()

### Community 97 - "terrain.ts"
Cohesion: 0.25
Nodes (4): edgeOf(), edgeOfTunnel(), flatten(), SEA_LEVEL

### Community 99 - "randomAt"
Cohesion: 0.67
Nodes (3): noise(), randomAt(), randomFrom()

## Knowledge Gaps
- **693 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+688 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 825 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `svgMap.ts` to `shapes.ts`, `ui/App.tsx`, `package.json`, `keys.ts`, `svgMap.test.ts`, `terrain/package.json`, `bounds.ts`, `defaultTools.ts`, `assets.ts`, `World.test.tsx`, `mapDrawing.ts`, `types.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `box()` connect `shapes.ts` to `make-houses.mjs`, `bevel.test.ts`, `svgMap.test.ts`, `bounds.ts`, `contours.ts`, `bevel.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _693 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14634146341463414 - nodes in this community are weakly interconnected._