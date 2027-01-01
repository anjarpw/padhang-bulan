# Graph Report - padhang-bulan  (2027-01-01)

## Corpus Check
- 233 files · ~232,474 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 1962 nodes · 4846 edges · 101 communities (91 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 101 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d708a1a`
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
- Chat.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- bevel.test.ts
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
- herd.ts
- heights.ts
- pieces.ts
- make-houses.mjs
- fence.ts
- roofs.ts
- cartoon.test.ts
- house-construction/index.ts
- map.test.ts
- gif.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- darto.ts
- src/App.tsx
- keys.ts
- make-darto.mjs
- drawn.ts
- clipper-lib.d.ts
- draw.ts
- build.ts
- defaultTools.ts
- importMap.ts
- map.ts
- conversation.ts
- paint.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- types.ts
- render/pasture.ts
- bevel.ts
- files.ts
- scripts
- terrain.ts
- devDependencies
- game/src/main.tsx
- Region
- house.test.ts
- make-bevel.mjs
- make-animals.mjs
- make-penjaga.mjs
- useBlocks.tsx
- pathMask.ts
- MusicButton.tsx
- puddles.ts
- blocks.test.ts
- turn
- svgMap.test.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- world/pasture.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- zones.ts
- world/size.ts
- maps.ts
- walls.ts
- mapDrawing.ts
- scatter.test.ts
- faceColor
- parts
- Mirror
- Bargaining over batik with Ajeng
- editor/vite.config.ts
- fences.test.ts

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 43 edges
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
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (101 total, 10 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.17
Nodes (33): gapsAndOverlaps(), land, layers(), square, areaOf(), box(), contains(), intersect() (+25 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.11
Nodes (16): AreaInfo, bukit, desa, gua, hutan, built, CLOSED, { configs, footprints } (+8 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (38): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), Parts (+30 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (29): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+21 more)

### Community 5 - "blocks.ts"
Cohesion: 0.13
Nodes (28): AUTO, BlockIndex, blockKinds(), Blocks, clip(), colourOf(), distanceInside(), makeBlocks() (+20 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.08
Nodes (30): Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET, Item (+22 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.07
Nodes (32): Consequence, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel (+24 more)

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
Nodes (15): beveled(), frame, groundOf(), interior(), kind(), landOf(), OWN, plain() (+7 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrainMesh.ts"
Cohesion: 0.16
Nodes (16): step(), levelAt(), buildFaces(), buildGround(), buildWater(), DETAIL, facesWithin(), NEIGHBOURS (+8 more)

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
Cohesion: 0.09
Nodes (18): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+10 more)

### Community 21 - "3D models"
Cohesion: 0.29
Nodes (6): 3D models, Animals, Exporting from Blender, Fences, Houses, Trees

### Community 22 - "assets.ts"
Cohesion: 0.10
Nodes (15): ANIMALS, asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character (+7 more)

### Community 24 - "models.ts"
Cohesion: 0.11
Nodes (23): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+15 more)

### Community 25 - "groundMap.ts"
Cohesion: 0.12
Nodes (26): Image, blend(), clamp(), dots(), GROUND_COLORS, groundFrom(), GroundImages, GroundType (+18 more)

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
Nodes (19): AROUND, bearing, buildDetail(), COBBLES, COLOURS, Floor, indexed, Item (+11 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "herd.ts"
Cohesion: 0.20
Nodes (12): read(), apart(), Beast, HABITS, Herd, passing(), Point, kinds (+4 more)

### Community 35 - "heights.ts"
Cohesion: 0.10
Nodes (34): BOX_COLOUR, darker(), ElevationView(), LIT, Props, KindSwatch(), Props, tenths() (+26 more)

### Community 36 - "pieces.ts"
Cohesion: 0.11
Nodes (33): floor(), bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign() (+25 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.09
Nodes (28): file, Gltf, jsonLength, EAVE, random, ROOF, TOP_OF_WALL, ALL (+20 more)

### Community 40 - "cartoon.test.ts"
Cohesion: 0.40
Nodes (4): PEOPLE, pictures(), pixelsOf(), THE_TREES

### Community 41 - "house-construction/index.ts"
Cohesion: 0.11
Nodes (25): buildHouse(), check(), FLOORS, PICTURES, textureOf(), textures, addItem(), start() (+17 more)

### Community 42 - "map.test.ts"
Cohesion: 0.13
Nodes (15): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+7 more)

### Community 43 - "gif.ts"
Cohesion: 0.22
Nodes (10): greys, BASE, greys, decodeGif(), encodeGif(), pack(), rowOrder(), greys (+2 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.13
Nodes (9): CameraSettings, disposeObject(), showRoof(), modelsIn(), setLine(), turnTo(), WorldView, Facing (+1 more)

### Community 46 - "darto.ts"
Cohesion: 0.08
Nodes (27): Argument, hearArgument(), billed(), confirm(), decline(), GameState, ajeng, COUNTERS (+19 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.13
Nodes (25): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+17 more)

### Community 48 - "keys.ts"
Cohesion: 0.16
Nodes (17): BlocksView(), border(), shape(), View, Key, onViewKeys(), PANS, takesKeys() (+9 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "drawn.ts"
Cohesion: 0.18
Nodes (16): best(), Crossing, crossings(), cuts(), Found, mainGround(), settler(), stretches() (+8 more)

### Community 52 - "draw.ts"
Cohesion: 0.21
Nodes (14): draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked(), drawRuler(), outlineOf() (+6 more)

### Community 53 - "build.ts"
Cohesion: 0.17
Nodes (19): turned(), buildSpec(), Door, doorsOf(), fileOf(), houseObject(), landOf(), planter() (+11 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.11
Nodes (40): AMOUNT, amountsIn(), Bag, Bags, CATALOGUE, handOver(), HandoverError, Item (+32 more)

### Community 55 - "importMap.ts"
Cohesion: 0.27
Nodes (13): makeBevels(), isolines(), fromPictures(), outline(), simplify(), smoothLine(), Point, tidy() (+5 more)

### Community 56 - "map.ts"
Cohesion: 0.18
Nodes (17): deckObject(), across(), bridge, diagonal, height(), river(), archAt(), deckLevel() (+9 more)

### Community 57 - "conversation.ts"
Cohesion: 0.10
Nodes (32): Judgement, ChatMessage, byeTool(), CLEAR, doorOf(), ENDS, LEAVES, leaving() (+24 more)

### Community 58 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "areas.ts"
Cohesion: 0.10
Nodes (23): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+15 more)

### Community 62 - "types.ts"
Cohesion: 0.12
Nodes (25): Haggle, BAGUS, inBag(), newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+17 more)

### Community 63 - "render/pasture.ts"
Cohesion: 0.20
Nodes (19): Band, beside(), depthIn(), EARTH, hay(), haystack(), mesh(), mud() (+11 more)

### Community 64 - "bevel.ts"
Cohesion: 0.11
Nodes (33): bareFrom(), Bevel, Bounds, boundsOf(), distanceTo(), landOf(), Layer, middleOf() (+25 more)

### Community 65 - "files.ts"
Cohesion: 0.15
Nodes (33): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+25 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "terrain.ts"
Cohesion: 0.16
Nodes (11): Rect, Ground, GroundSpec, Corner, Face, land, square, edgeOf() (+3 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "game/src/main.tsx"
Cohesion: 0.23
Nodes (12): prepare(), read(), report(), root, loadModels(), Loading(), Progress, Report (+4 more)

### Community 71 - "Region"
Cohesion: 0.29
Nodes (3): Region, contains(), Tile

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

### Community 76 - "useBlocks.tsx"
Cohesion: 0.15
Nodes (13): Area, saveBlocks(), DEFAULTS, Props, useBlocks(), BLOCK_TILES, BlockOptions, eachCell() (+5 more)

### Community 77 - "pathMask.ts"
Cohesion: 0.14
Nodes (18): blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept() (+10 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "puddles.ts"
Cohesion: 0.21
Nodes (12): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+4 more)

### Community 80 - "blocks.test.ts"
Cohesion: 0.17
Nodes (14): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+6 more)

### Community 81 - "turn"
Cohesion: 0.35
Nodes (11): blink(), move(), turn(), walk(), idle(), walk(), idle(), walk() (+3 more)

### Community 82 - "svgMap.test.ts"
Cohesion: 0.17
Nodes (11): capsule(), blank, bumpy, frame, gravel, map(), size, within (+3 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "world/pasture.ts"
Cohesion: 0.21
Nodes (13): Around, clusterAt(), key(), middlesOf(), outlineOf(), Point, SHARE, SOIL (+5 more)

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "haggle.ts"
Cohesion: 0.21
Nodes (19): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+11 more)

### Community 89 - "zones.ts"
Cohesion: 0.23
Nodes (10): Color, KIND_COLORS, KINDS, DARK_ROCK, SOIL, lava, [sand, rock], zonesFromImage() (+2 more)

### Community 90 - "world/size.ts"
Cohesion: 0.31
Nodes (8): applySizes(), mover(), Read, resized(), savedSize(), frameOf(), MapSize, sizeFrom()

### Community 91 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 92 - "walls.ts"
Cohesion: 0.32
Nodes (10): At, HousePlan, inside(), shiftOf(), column(), columns(), Edge, MASONRY (+2 more)

### Community 93 - "mapDrawing.ts"
Cohesion: 0.22
Nodes (8): bounds(), GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap()

### Community 94 - "scatter.test.ts"
Cohesion: 0.17
Nodes (16): randomAt(), boulders(), floorsIn(), leaves(), on(), scatterDetail(), area, boulders() (+8 more)

### Community 95 - "faceColor"
Cohesion: 0.22
Nodes (11): walls(), bears(), byTile(), COVER, faceAt(), holds(), underCrown(), faceColor() (+3 more)

## Knowledge Gaps
- **679 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+674 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 804 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `draw.ts` to `bevel.ts`, `files.ts`, `shapes.ts`, `Chat.tsx`, `package.json`, `keys.ts`, `World.test.tsx`, `terrain/package.json`, `assets.ts`, `mapDrawing.ts`, `types.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `box()` connect `shapes.ts` to `bevel.ts`, `files.ts`, `make-houses.mjs`, `bevel.test.ts`, `useBlocks.tsx`, `svgMap.test.ts`, `importMap.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `conversation.ts` to `defaultTools.ts`, `scripts`, `darto.ts`, `Chat.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _679 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `regions/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1103448275862069 - nodes in this community are weakly interconnected._