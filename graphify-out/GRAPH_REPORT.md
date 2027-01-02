# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 248 files · ~266,643 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 2078 nodes · 5166 edges · 99 communities (93 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 132 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `22c4528d`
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
- ui/App.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.test.ts
- compilerOptions
- make-bagus.mjs
- terrainMesh.ts
- world/pasture.ts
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
- world/ground.ts
- heights.ts
- map.ts
- make-houses.mjs
- fence.ts
- roofs.ts
- blocks.ts
- house-construction/index.ts
- importMap.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- ajeng.ts
- build.ts
- map.test.ts
- make-darto.mjs
- blocks.test.ts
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
- keys.ts
- types.ts
- bevel.ts
- zones.ts
- puddles.ts
- scripts
- make-bevel.mjs
- devDependencies
- files.ts
- paint.test.ts
- house.test.ts
- rockPaint.ts
- make-animals.mjs
- make-penjaga.mjs
- buildHouse
- pieces.ts
- MusicButton.tsx
- reshape.ts
- grid.ts
- turn
- game/src/main.tsx
- Animals in the village's wide grass
- Village Animals Implementation Plan
- flow.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- randomAt
- bounds.ts
- maps.ts
- house-construction/items.ts
- COVER
- scatter.test.ts
- walls.ts
- parts
- Bargaining over batik with Ajeng
- World.test.tsx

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
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `plantation()` --indirect_call--> `wide()`  [INFERRED]
  apps/game/tools/make-houses.mjs → packages/terrain/src/bevel.test.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts

## Import Cycles
- None detected.

## Communities (99 total, 6 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.13
Nodes (38): frame, holed, triangle, Layers, gapsAndOverlaps(), land, layers(), square (+30 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.09
Nodes (21): AreaInfo, Part, RegionId, bukit, desa, gua, hutan, built (+13 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (45): clusters, foliage, LEAF, SPRIG, noise(), pad(), Parts, png() (+37 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (29): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+21 more)

### Community 5 - "src/App.tsx"
Cohesion: 0.12
Nodes (15): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+7 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.09
Nodes (20): Mirror, Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET (+12 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.09
Nodes (26): ChatMessage, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel (+18 more)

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

### Community 12 - "bevel.test.ts"
Cohesion: 0.15
Nodes (17): file, json, plantation(), landOf(), makeBevels(), remadeBevels(), beveled(), frame (+9 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.10
Nodes (34): Rect, Ground, KINDS, Corner, Face, polygonFrom(), walls(), land (+26 more)

### Community 16 - "world/pasture.ts"
Cohesion: 0.09
Nodes (26): read(), turnTo(), apart(), Beast, HABITS, Herd, passing(), Point (+18 more)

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
Cohesion: 0.10
Nodes (24): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+16 more)

### Community 25 - "pathMask.ts"
Cohesion: 0.10
Nodes (25): blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept() (+17 more)

### Community 26 - "render/pasture.ts"
Cohesion: 0.24
Nodes (19): Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack(), mesh() (+11 more)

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
Nodes (25): Excludable, AROUND, bamboo(), bearing, buildDetail(), COBBLES, COLOURS, EXCLUDED_AS (+17 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "world/ground.ts"
Cohesion: 0.25
Nodes (3): Message, Told, Polygon

### Community 35 - "heights.ts"
Cohesion: 0.14
Nodes (29): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+21 more)

### Community 36 - "map.ts"
Cohesion: 0.12
Nodes (20): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, Person, onDeck() (+12 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.09
Nodes (27): file, Gltf, jsonLength, EAVE, random, ROOF, ALL, Course (+19 more)

### Community 40 - "blocks.ts"
Cohesion: 0.12
Nodes (28): AUTO, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions, clip(), colourOf(), distanceInside() (+20 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.15
Nodes (17): FLOORS, PICTURES, textures, bend, brick, cells, clay, GRAIN (+9 more)

### Community 42 - "importMap.ts"
Cohesion: 0.27
Nodes (13): isolines(), fromPictures(), outline(), simplify(), smoothLine(), Point, ringArea(), tidy() (+5 more)

### Community 43 - "drawn.ts"
Cohesion: 0.20
Nodes (15): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+7 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.13
Nodes (10): CameraSettings, disposeObject(), showRoof(), modelsIn(), onPlane(), setLine(), WorldView, Facing (+2 more)

### Community 46 - "ajeng.ts"
Cohesion: 0.08
Nodes (25): billed(), confirm(), decline(), ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+17 more)

### Community 47 - "build.ts"
Cohesion: 0.17
Nodes (21): buildSteps(), Door, doorsOf(), exclusionsOf(), fileOf(), houseObject(), kindsOf(), landOf() (+13 more)

### Community 48 - "map.test.ts"
Cohesion: 0.17
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+4 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 52 - "svgMap.ts"
Cohesion: 0.08
Nodes (39): Bevel, Contours, Crossing, Line, rounded(), STEP, stepOf(), traceContours() (+31 more)

### Community 53 - "draw.ts"
Cohesion: 0.20
Nodes (18): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawNames() (+10 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.13
Nodes (29): AMOUNT, Bag, Bags, BAGUS, CATALOGUE, handOver(), HandoverError, inBag() (+21 more)

### Community 55 - "groundMap.ts"
Cohesion: 0.12
Nodes (23): Image, blend(), clamp(), GREY_STEP, GROUND_COLORS, GroundImages, GroundType, nearest() (+15 more)

### Community 56 - "areas.ts"
Cohesion: 0.06
Nodes (45): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+37 more)

### Community 57 - "conversation.ts"
Cohesion: 0.09
Nodes (43): Judgement, amountsIn(), mentions(), byeTool(), CLEAR, doorOf(), ENDS, LEAVES (+35 more)

### Community 58 - "mapDrawing.ts"
Cohesion: 0.18
Nodes (13): bounds(), GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps() (+5 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "keys.ts"
Cohesion: 0.20
Nodes (14): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+6 more)

### Community 62 - "types.ts"
Cohesion: 0.08
Nodes (30): Argument, hearArgument(), Haggle, newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+22 more)

### Community 63 - "bevel.ts"
Cohesion: 0.14
Nodes (24): bareFrom(), Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf() (+16 more)

### Community 64 - "zones.ts"
Cohesion: 0.11
Nodes (21): KindSwatch(), greys, BASE, greys, Color, decodeGif(), encodeGif(), pack() (+13 more)

### Community 65 - "puddles.ts"
Cohesion: 0.24
Nodes (11): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+3 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "files.ts"
Cohesion: 0.19
Nodes (20): App(), Area, ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea() (+12 more)

### Community 71 - "paint.test.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "rockPaint.ts"
Cohesion: 0.19
Nodes (13): [COLUMNS, ROWS], paintRock(), rockTexture(), row(), Stone, { image, wrapS, wrapT }, pixels, stones (+5 more)

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "buildHouse"
Cohesion: 0.24
Nodes (8): PEOPLE, pictures(), pixelsOf(), THE_TREES, buildHouse(), check(), textureOf(), addItem()

### Community 77 - "pieces.ts"
Cohesion: 0.22
Nodes (11): FLOOR, FLOOR_TILES, FLOOR_WOOD, Laid, mat(), Since, start(), STONE (+3 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "reshape.ts"
Cohesion: 0.40
Nodes (12): bare(), between(), closed(), evenly(), far(), movable(), needed(), pick() (+4 more)

### Community 80 - "grid.ts"
Cohesion: 0.33
Nodes (7): CHUNK, overlaps(), trapezoid, view, VISIBLE, visibleArea(), widened()

### Community 81 - "turn"
Cohesion: 0.35
Nodes (11): blink(), move(), turn(), walk(), idle(), walk(), idle(), walk() (+3 more)

### Community 82 - "game/src/main.tsx"
Cohesion: 0.12
Nodes (23): openVillage(), prepare(), read(), report(), root, Loading(), shapeGround(), count() (+15 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "flow.ts"
Cohesion: 0.31
Nodes (7): flowOf(), found, reach(), STEPS, survey(), ground, water()

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "haggle.ts"
Cohesion: 0.23
Nodes (17): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+9 more)

### Community 89 - "randomAt"
Cohesion: 0.52
Nodes (7): randomAt(), boulders(), leaves(), lying(), nearRoad(), pickPlant(), PLANTS

### Community 90 - "bounds.ts"
Cohesion: 0.20
Nodes (19): boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf() (+11 more)

### Community 91 - "maps.ts"
Cohesion: 0.28
Nodes (10): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+2 more)

### Community 92 - "house-construction/items.ts"
Cohesion: 0.15
Nodes (20): floor(), bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign() (+12 more)

### Community 93 - "COVER"
Cohesion: 0.33
Nodes (7): bears(), byTile(), COVER, faceAt(), floorsIn(), holds(), underCrown()

### Community 94 - "scatter.test.ts"
Cohesion: 0.17
Nodes (13): scatterDetail(), area, boulders(), box, drawnMap, fields, kinds(), painted (+5 more)

### Community 95 - "walls.ts"
Cohesion: 0.16
Nodes (17): BRICK, PLASTER, TOP_OF_WALL, WALL_STONE, WOOD, Xyz, At, HousePlan (+9 more)

### Community 99 - "World.test.tsx"
Cohesion: 0.17
Nodes (7): context, source, setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event

## Knowledge Gaps
- **709 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+704 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 845 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `svgMap.ts` to `shapes.ts`, `World.test.tsx`, `mapDrawing.ts`, `ui/App.tsx`, `package.json`, `terrain/package.json`, `draw.ts`, `defaultTools.ts`, `assets.ts`, `flow.ts`, `bounds.ts`, `keys.ts`, `types.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `wide()` connect `bevel.test.ts` to `shapes.ts`, `make-bagus.mjs`, `terrainMesh.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _709 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1285024154589372 - nodes in this community are weakly interconnected._