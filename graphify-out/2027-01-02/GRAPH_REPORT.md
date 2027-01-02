# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 246 files · ~266,353 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 2070 nodes · 5150 edges · 94 communities (88 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 130 edges (avg confidence: 0.85)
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
- zones.ts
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
- game/src/main.tsx
- heights.ts
- map.ts
- make-houses.mjs
- fence.test.ts
- roofs.ts
- blocks.ts
- house-construction/index.ts
- importMap.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- ajeng.ts
- svgMap.ts
- map.test.ts
- make-darto.mjs
- blocks.test.ts
- clipper-lib.d.ts
- svgMap.test.ts
- draw.ts
- defaultTools.ts
- groundMap.ts
- build.ts
- conversation.ts
- mapDrawing.ts
- make-house.mjs
- plans.test.ts
- terrain.ts
- types.ts
- bevel.ts
- gif.ts
- Rect
- scripts
- make-bevel.mjs
- devDependencies
- useBlocks.tsx
- world/size.ts
- house.test.ts
- make-animals.mjs
- make-penjaga.mjs
- buildHouse
- MusicButton.tsx
- reshape.ts
- grid.ts
- turn
- loading.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- Review Focus
- Random contours on the wild ground
- haggle.ts
- files.ts
- maps.ts
- pieces.ts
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
- `plantation()` --indirect_call--> `wide()`  [INFERRED]
  apps/game/tools/make-houses.mjs → packages/terrain/src/bevel.test.ts
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `noise()` --calls--> `randomFrom()`  [EXTRACTED]
  apps/game/src/render/house-construction/textures.ts → packages/terrain/src/random.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts

## Import Cycles
- None detected.

## Communities (94 total, 6 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.13
Nodes (39): landOf(), makeBevels(), remadeBevels(), frame, holed, triangle, gapsAndOverlaps(), land (+31 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.11
Nodes (21): AreaInfo, Part, RegionId, bukit, desa, gua, hutan, built (+13 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (45): clusters, foliage, LEAF, SPRIG, noise(), pad(), Parts, png() (+37 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (30): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+22 more)

### Community 5 - "src/App.tsx"
Cohesion: 0.10
Nodes (23): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+15 more)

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
Cohesion: 0.18
Nodes (13): file, json, beveled(), frame, groundOf(), interior(), kind(), landOf() (+5 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "zones.ts"
Cohesion: 0.11
Nodes (32): GROUND_COLORS, KINDS, Corner, land, square, BAND, layerOf(), LAYERS (+24 more)

### Community 16 - "world/pasture.ts"
Cohesion: 0.11
Nodes (25): read(), apart(), Beast, HABITS, Herd, passing(), Point, kinds (+17 more)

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
Nodes (24): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+16 more)

### Community 25 - "pathMask.ts"
Cohesion: 0.10
Nodes (33): contains(), dab(), fill(), Ground, groundAt(), inBox(), Paint, put() (+25 more)

### Community 26 - "render/pasture.ts"
Cohesion: 0.25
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
Nodes (40): randomAt(), AROUND, bamboo(), bearing, bears(), boulders(), byTile(), COBBLES (+32 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (20): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+12 more)

### Community 34 - "game/src/main.tsx"
Cohesion: 0.20
Nodes (9): openVillage(), prepare(), read(), report(), root, Message, shapeGround(), count() (+1 more)

### Community 35 - "heights.ts"
Cohesion: 0.11
Nodes (34): BOX_COLOUR, darker(), ElevationView(), LIT, Props, Props, tenths(), Tool (+26 more)

### Community 36 - "map.ts"
Cohesion: 0.10
Nodes (28): turned(), deckObject(), across(), bridge, diagonal, height(), river(), from() (+20 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (57): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+49 more)

### Community 38 - "fence.test.ts"
Cohesion: 0.21
Nodes (16): imagesOf(), between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece (+8 more)

### Community 39 - "roofs.ts"
Cohesion: 0.10
Nodes (27): file, Gltf, jsonLength, floor(), random, vary(), ALL, Course (+19 more)

### Community 40 - "blocks.ts"
Cohesion: 0.13
Nodes (25): AUTO, BlockIndex, blockKinds(), clip(), colourOf(), distanceInside(), makeBlocks(), packed() (+17 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.14
Nodes (18): FLOORS, PICTURES, textures, bend, brick, cells, clay, GRAIN (+10 more)

### Community 42 - "importMap.ts"
Cohesion: 0.27
Nodes (13): isolines(), fromPictures(), outline(), simplify(), smoothLine(), Point, ringArea(), tidy() (+5 more)

### Community 43 - "drawn.ts"
Cohesion: 0.20
Nodes (16): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+8 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.11
Nodes (11): disposeObject(), showRoof(), setLine(), turnTo(), WorldView, Facing, Region, Tile (+3 more)

### Community 46 - "ajeng.ts"
Cohesion: 0.08
Nodes (25): billed(), confirm(), decline(), ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+17 more)

### Community 47 - "svgMap.ts"
Cohesion: 0.23
Nodes (14): Line, map, attribute(), escaped(), flattened(), hex(), Name, needed() (+6 more)

### Community 48 - "map.test.ts"
Cohesion: 0.15
Nodes (13): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+5 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 52 - "svgMap.test.ts"
Cohesion: 0.10
Nodes (33): bareFrom(), Contours, Crossing, heightsFromContours(), rounded(), STEP, stepOf(), traceContours() (+25 more)

### Community 53 - "draw.ts"
Cohesion: 0.23
Nodes (16): draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawNames(), drawPicked(), drawRuler() (+8 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.13
Nodes (29): AMOUNT, Bag, Bags, BAGUS, CATALOGUE, handOver(), HandoverError, inBag() (+21 more)

### Community 55 - "groundMap.ts"
Cohesion: 0.12
Nodes (26): blend(), clamp(), dots(), groundFrom(), GroundImages, GroundType, nearest(), Point (+18 more)

### Community 56 - "build.ts"
Cohesion: 0.07
Nodes (48): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+40 more)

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

### Community 61 - "terrain.ts"
Cohesion: 0.27
Nodes (5): edgeOf(), edgeOfTunnel(), flatten(), mix(), SEA_LEVEL

### Community 62 - "types.ts"
Cohesion: 0.08
Nodes (30): Argument, hearArgument(), Haggle, newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+22 more)

### Community 63 - "bevel.ts"
Cohesion: 0.18
Nodes (16): Bevel, Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf() (+8 more)

### Community 64 - "gif.ts"
Cohesion: 0.12
Nodes (17): KindSwatch(), greys, BASE, greys, Color, decodeGif(), encodeGif(), pack() (+9 more)

### Community 65 - "Rect"
Cohesion: 0.11
Nodes (24): flowOf(), found, reach(), STEPS, survey(), ground, water(), Rect (+16 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "useBlocks.tsx"
Cohesion: 0.18
Nodes (15): BlocksView(), border(), shape(), Area, saveBlocks(), litScene(), orbitCamera(), DEFAULTS (+7 more)

### Community 71 - "world/size.ts"
Cohesion: 0.23
Nodes (6): applySizes(), mover(), Read, resized(), savedSize(), sizeFrom()

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "buildHouse"
Cohesion: 0.24
Nodes (8): PEOPLE, pictures(), pixelsOf(), THE_TREES, buildHouse(), check(), textureOf(), addItem()

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "reshape.ts"
Cohesion: 0.31
Nodes (14): bare(), between(), closed(), evenly(), far(), How, movable(), needed() (+6 more)

### Community 80 - "grid.ts"
Cohesion: 0.26
Nodes (9): onPlane(), CHUNK, Corners, overlaps(), trapezoid, view, VISIBLE, visibleArea() (+1 more)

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

### Community 88 - "haggle.ts"
Cohesion: 0.23
Nodes (17): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+9 more)

### Community 90 - "files.ts"
Cohesion: 0.12
Nodes (38): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+30 more)

### Community 91 - "maps.ts"
Cohesion: 0.28
Nodes (10): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+2 more)

### Community 92 - "pieces.ts"
Cohesion: 0.12
Nodes (28): bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign(), step() (+20 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.16
Nodes (15): scatterDetail(), area, boulders(), box, crags(), drawnMap, face(), fields (+7 more)

### Community 95 - "walls.ts"
Cohesion: 0.16
Nodes (17): BRICK, DARK, PLASTER, TOP_OF_WALL, WALL_STONE, Xyz, At, HousePlan (+9 more)

### Community 99 - "World.test.tsx"
Cohesion: 0.17
Nodes (7): context, source, setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event

## Knowledge Gaps
- **703 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+698 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 839 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `svgMap.test.ts` to `Rect`, `shapes.ts`, `World.test.tsx`, `mapDrawing.ts`, `src/App.tsx`, `ui/App.tsx`, `package.json`, `svgMap.ts`, `terrain/package.json`, `draw.ts`, `defaultTools.ts`, `assets.ts`, `files.ts`, `types.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `wide()` connect `bevel.test.ts` to `shapes.ts`, `make-houses.mjs`, `make-bagus.mjs`, `zones.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _703 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12588652482269502 - nodes in this community are weakly interconnected._