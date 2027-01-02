# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 258 files · ~305,176 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 25 file(s) not represented in the graph (top: .glb 22, .css 2, (none) 1)

## Summary
- 2252 nodes · 5646 edges · 106 communities (97 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 181 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a9a8886c`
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
- vectorize.test.ts
- render/pasture.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- areas.ts
- heights.ts
- Region
- make-houses.mjs
- fence.ts
- roofs.ts
- terrain.ts
- house-construction/index.ts
- bevel.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- darto.ts
- build.ts
- map.test.ts
- map.ts
- blocks.ts
- clipper-lib.d.ts
- svgMap.ts
- draw.ts
- defaultTools.ts
- groundMap.ts
- make-trees.mjs
- conversation.ts
- mapDrawing.ts
- make-house.mjs
- plans.test.ts
- randomAt
- types.ts
- keys.ts
- gif.ts
- puddles.ts
- scripts
- make-bevel.mjs
- devDependencies
- spot.ts
- pathMask.ts
- house.test.ts
- rockPaint.ts
- make-animals.mjs
- make-darto.mjs
- pasture.test.ts
- defaultTools.test.ts
- MusicButton.tsx
- painted
- fence.test.ts
- turn
- game/src/main.tsx
- Animals in the village's wide grass
- Village Animals Implementation Plan
- zoning.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- cartoon.test.ts
- files.ts
- maps.ts
- walls.ts
- world/size.ts
- scatter.test.ts
- pieces.ts
- parts
- decks.test.ts
- Bargaining over batik with Ajeng
- raster.ts
- World.test.tsx
- editor/vite.config.ts
- Mirror
- Parts
- plinth.test.ts
- bagus.test.ts

## God Nodes (most connected - your core abstractions)
1. `Region` - 45 edges
2. `WorldView` - 44 edges
3. `Tile` - 36 edges
4. `Rect` - 35 edges
5. `randomAt()` - 28 edges
6. `box()` - 28 edges
7. `talk()` - 25 edges
8. `KINDS` - 24 edges
9. `subtract()` - 24 edges
10. `App()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `plantation()` --indirect_call--> `wide()`  [INFERRED]
  apps/game/tools/make-houses.mjs → packages/terrain/src/bevel.test.ts
- `App()` --calls--> `nameOf()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/zoning.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `palette()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/kinds.ts

## Import Cycles
- None detected.

## Communities (106 total, 9 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.13
Nodes (43): layers(), landOf(), makeBevels(), remadeBevels(), fromPictures(), outline(), plainKind(), smoothLine() (+35 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.11
Nodes (20): AreaInfo, RegionId, bukit, desa, gua, hutan, built, CLOSED (+12 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.08
Nodes (32): clusters, foliage, LEAF, SPRIG, noise(), pad(), png(), randomFrom() (+24 more)

### Community 4 - "World.tsx"
Cohesion: 0.11
Nodes (29): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+21 more)

### Community 5 - "src/App.tsx"
Cohesion: 0.11
Nodes (28): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+20 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.08
Nodes (33): groundInView(), lowest(), MARGIN, Shine, SURFACE, Chunk, chunkLines(), DEEP (+25 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.07
Nodes (32): createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel, createOllama() (+24 more)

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
Cohesion: 0.10
Nodes (20): file, json, bareFrom(), beveled(), frame, groundOf(), interior(), kind() (+12 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.06
Nodes (23): across, band, BODY, brim, COLORS, head, hips, knot (+15 more)

### Community 15 - "zones.ts"
Cohesion: 0.07
Nodes (50): footprints, info, flowOf(), found, reach(), STEPS, survey(), ground (+42 more)

### Community 16 - "world/pasture.ts"
Cohesion: 0.15
Nodes (17): read(), apart(), Beast, HABITS, Herd, passing(), Point, from() (+9 more)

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

### Community 25 - "vectorize.test.ts"
Cohesion: 0.19
Nodes (10): allWhite(), disc(), options, outline(), painted(), radii(), signedArea(), totalArea() (+2 more)

### Community 26 - "render/pasture.ts"
Cohesion: 0.24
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
Cohesion: 0.06
Nodes (29): Excludable, AROUND, bamboo(), Bearing, COBBLES, COLOURS, Dab, EXCLUDED_AS (+21 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "areas.ts"
Cohesion: 0.08
Nodes (28): Along, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+20 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (32): ElevationView(), LIT, Props, KindSwatch(), Props, tenths(), Tool, TOOLS (+24 more)

### Community 36 - "Region"
Cohesion: 0.14
Nodes (13): step(), Exit, Region, RegionSpec, field(), FACINGS, Step, field() (+5 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (57): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+49 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), boxesUnder(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.12
Nodes (24): floor(), random, vary(), ALL, Course, Extras, finial(), Palette (+16 more)

### Community 40 - "terrain.ts"
Cohesion: 0.14
Nodes (18): clipped(), edgeOf(), edgeOfTunnel(), flatten(), smoothstep(), FOAM, between(), blurred() (+10 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.12
Nodes (24): buildHouse(), check(), FLOORS, PICTURES, textureOf(), textures, addItem(), start() (+16 more)

### Community 42 - "bevel.ts"
Cohesion: 0.10
Nodes (36): Bevel, Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf() (+28 more)

### Community 43 - "drawn.ts"
Cohesion: 0.20
Nodes (15): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+7 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.12
Nodes (8): CameraSettings, disposeObject(), modelsIn(), setLine(), turnTo(), WorldView, Facing, touches()

### Community 46 - "darto.ts"
Cohesion: 0.07
Nodes (25): Argument, hearArgument(), GameState, ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+17 more)

### Community 47 - "build.ts"
Cohesion: 0.13
Nodes (25): turned(), buildSteps(), Door, doorsOf(), exclusionsOf(), fileOf(), houseObject(), kindsOf() (+17 more)

### Community 48 - "map.test.ts"
Cohesion: 0.14
Nodes (15): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), over(), Point (+7 more)

### Community 49 - "map.ts"
Cohesion: 0.13
Nodes (22): boxFoot(), collisionBoxes(), Corner, slabFoot(), boxes(), region, archAt(), deckLevel() (+14 more)

### Community 50 - "blocks.ts"
Cohesion: 0.11
Nodes (24): AUTO, Block, BlockIndex, blockKinds(), clip(), colourOf(), distanceInside(), makeBlocks() (+16 more)

### Community 52 - "svgMap.ts"
Cohesion: 0.09
Nodes (33): Line, TWICE, hilly, road, svg, map, capsule(), attribute() (+25 more)

### Community 53 - "draw.ts"
Cohesion: 0.19
Nodes (19): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawNames() (+11 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.09
Nodes (48): AMOUNT, amountsIn(), Bag, BAGUS, CATALOGUE, handOver(), HandoverError, inBag() (+40 more)

### Community 55 - "groundMap.ts"
Cohesion: 0.12
Nodes (22): blend(), clamp(), GREY_STEP, GROUND_COLORS, GroundImages, GroundType, nearest(), Point (+14 more)

### Community 56 - "make-trees.mjs"
Cohesion: 0.24
Nodes (19): bamboo(), bark, beringin(), CANE, cemara(), kit(), block(), clump() (+11 more)

### Community 57 - "conversation.ts"
Cohesion: 0.13
Nodes (23): Judgement, ChatMessage, byeTool(), CLEAR, doorOf(), ENDS, LEAVES, leaving() (+15 more)

### Community 58 - "mapDrawing.ts"
Cohesion: 0.20
Nodes (12): GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps(), PIXELS (+4 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.16
Nodes (13): area(), built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf() (+5 more)

### Community 61 - "randomAt"
Cohesion: 0.17
Nodes (21): contains(), randomAt(), bears(), boulders(), clodChance(), cover(), drift(), floorsIn() (+13 more)

### Community 62 - "types.ts"
Cohesion: 0.16
Nodes (18): Haggle, Bags, newBags(), analysis(), feelingOf(), minuteOfDay(), newGame(), today() (+10 more)

### Community 63 - "keys.ts"
Cohesion: 0.20
Nodes (14): BlocksView(), border(), shape(), Key, onViewKeys(), PANS, takesKeys(), key() (+6 more)

### Community 64 - "gif.ts"
Cohesion: 0.12
Nodes (17): greys, BASE, greys, decodeGif(), encodeGif(), Image, pack(), rowOrder() (+9 more)

### Community 65 - "puddles.ts"
Cohesion: 0.19
Nodes (14): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+6 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "spot.ts"
Cohesion: 0.33
Nodes (4): shown(), Spot, spotOn(), Thing

### Community 71 - "pathMask.ts"
Cohesion: 0.15
Nodes (20): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+12 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "rockPaint.ts"
Cohesion: 0.13
Nodes (17): lightOn(), out(), paintRock(), rockTexture(), SMALL, Stone, strewn(), SUN (+9 more)

### Community 74 - "make-animals.mjs"
Cohesion: 0.20
Nodes (11): joint(), save(), bird(), both(), down(), fourLegged(), frame(), HIDE (+3 more)

### Community 75 - "make-darto.mjs"
Cohesion: 0.08
Nodes (35): around(), face(), hand(), lock(), shapeOf(), surface(), through(), ball() (+27 more)

### Community 76 - "pasture.test.ts"
Cohesion: 0.25
Nodes (9): clusterAt(), key(), middlesOf(), outlineOf(), stacksAt(), desa, middles, named (+1 more)

### Community 77 - "defaultTools.test.ts"
Cohesion: 0.21
Nodes (11): billed(), confirm(), decline(), Call, playing(), say(), start, Consequence (+3 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "painted"
Cohesion: 0.23
Nodes (14): alang(), arching(), broadleaf(), cut(), frond(), grey(), painted(), pebble() (+6 more)

### Community 80 - "fence.test.ts"
Cohesion: 0.20
Nodes (8): buildSpec(), imagesOf(), fenced, guided, info, withFence(), built(), land()

### Community 81 - "turn"
Cohesion: 0.29
Nodes (12): blink(), move(), turn(), walk(), blink(), idle(), walk(), idle() (+4 more)

### Community 82 - "game/src/main.tsx"
Cohesion: 0.11
Nodes (21): openVillage(), prepare(), read(), report(), root, loadModels(), Loading(), Message (+13 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.29
Nodes (6): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures, Shape and shine (added on request)

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

### Community 85 - "zoning.ts"
Cohesion: 0.20
Nodes (9): garden, Growth, Look, nameOf(), Paving, Strewn, items(), Thicket (+1 more)

### Community 86 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Review Focus, Task 1: Hills and crags in `makeBevels`, Task 2: Draw them into the village, Wild Contours Implementation Plan

### Community 87 - "Random contours on the wild ground"
Cohesion: 0.40
Nodes (4): Approaches, Left to the builder, Random contours on the wild ground, The shape

### Community 88 - "haggle.ts"
Cohesion: 0.21
Nodes (19): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+11 more)

### Community 89 - "cartoon.test.ts"
Cohesion: 0.33
Nodes (5): PEOPLE, pictures(), pixelsOf(), THE_TREES, corners()

### Community 90 - "files.ts"
Cohesion: 0.09
Nodes (53): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+45 more)

### Community 91 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 92 - "walls.ts"
Cohesion: 0.16
Nodes (17): BRICK, DARK, TOP_OF_WALL, WALL_STONE, WOOD, Xyz, At, HousePlan (+9 more)

### Community 93 - "world/size.ts"
Cohesion: 0.22
Nodes (6): applySizes(), drawnFromPolygon(), mover(), Read, resized(), savedSize()

### Community 94 - "scatter.test.ts"
Cohesion: 0.09
Nodes (28): buildDetail(), scatterDetail(), area, boulders(), box, drawnMap, fields, gravel() (+20 more)

### Community 95 - "pieces.ts"
Cohesion: 0.12
Nodes (27): bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign(), table() (+19 more)

### Community 97 - "decks.test.ts"
Cohesion: 0.33
Nodes (7): Deck, deckObject(), across(), bridge, diagonal, height(), river()

### Community 99 - "raster.ts"
Cohesion: 0.31
Nodes (6): eachCell(), pixelsOf(), frame, holed, triangle, Region

### Community 100 - "World.test.tsx"
Cohesion: 0.25
Nodes (5): setCenter, setMode, setSettings, setVertices, spotAt

### Community 104 - "plinth.test.ts"
Cohesion: 0.33
Nodes (5): stone(), bounds(), house, PlacedObject, slab()

### Community 105 - "bagus.test.ts"
Cohesion: 0.50
Nodes (3): file, Gltf, jsonLength

## Knowledge Gaps
- **750 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+745 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 907 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `svgMap.ts` to `shapes.ts`, `mapDrawing.ts`, `World.test.tsx`, `ui/App.tsx`, `package.json`, `bevel.ts`, `zones.ts`, `terrain/package.json`, `draw.ts`, `defaultTools.ts`, `assets.ts`, `files.ts`, `keys.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `ring()` connect `map.test.ts` to `make-bagus.mjs`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `conversation.ts` to `ui/App.tsx`, `scripts`, `defaultTools.test.ts`, `darto.ts`, `defaultTools.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _750 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1349019607843137 - nodes in this community are weakly interconnected._
- **Should `regions/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1103448275862069 - nodes in this community are weakly interconnected._