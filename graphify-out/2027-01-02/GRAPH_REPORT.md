# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 240 files · ~260,438 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .glb 21, .css 2, (none) 1)

## Summary
- 2015 nodes · 4995 edges · 98 communities (90 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 113 edges (avg confidence: 0.85)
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
- groundMap.ts
- WorldView.ts
- ui/App.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- kind
- compilerOptions
- make-bagus.mjs
- polygonGround.ts
- svgMap.ts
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
- map.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- ajeng.ts
- blocks.test.ts
- src/App.tsx
- make-darto.mjs
- BlocksView.tsx
- clipper-lib.d.ts
- draw.ts
- Region
- defaultTools.ts
- darto.ts
- build.ts
- conversation.ts
- pathMask.ts
- make-house.mjs
- plans.test.ts
- areas.ts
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
- grid.ts
- make-animals.mjs
- make-penjaga.mjs
- vitest
- fence.test.ts
- MusicButton.tsx
- raster.ts
- world/size.ts
- turn
- game/src/main.tsx
- Animals in the village's wide grass
- Village Animals Implementation Plan
- Marks
- Review Focus
- Random contours on the wild ground
- haggle.ts
- World.test.tsx
- files.ts
- maps.ts
- pieces.ts
- mapDrawing.ts
- scatter.test.ts
- bagus.test.ts
- parts
- Bargaining over batik with Ajeng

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

## Communities (98 total, 8 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.15
Nodes (37): fromPictures(), gapsAndOverlaps(), land, layers(), square, areaOf(), box(), capsule() (+29 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.08
Nodes (19): bukit, desa, gua, hutan, AREAS, built, CLOSED, { configs, footprints } (+11 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (38): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), Parts (+30 more)

### Community 4 - "World.tsx"
Cohesion: 0.09
Nodes (33): anglesOf(), cameraDistance(), cameraOffset(), deg(), Direction, directionOf(), GAME_CAMERA, GAME_DIRECTION (+25 more)

### Community 5 - "groundMap.ts"
Cohesion: 0.13
Nodes (24): AUTO, BlockIndex, blockKinds(), clip(), colourOf(), distanceInside(), makeBlocks(), packed() (+16 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (20): Mirror, Chunk, chunkLines(), DEEP, GHOST, INSET, Item, line() (+12 more)

### Community 7 - "ui/App.tsx"
Cohesion: 0.07
Nodes (31): ChatMessage, Consequence, Option, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage (+23 more)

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

### Community 12 - "kind"
Cohesion: 0.33
Nodes (4): file, json, kind(), wide()

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "polygonGround.ts"
Cohesion: 0.10
Nodes (32): Rect, Ground, GroundSpec, KINDS, Corner, Face, Polygon, polygonFrom() (+24 more)

### Community 16 - "svgMap.ts"
Cohesion: 0.08
Nodes (42): bareFrom(), Bevel, beveled(), frame, groundOf(), interior(), landOf(), OWN (+34 more)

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
Cohesion: 0.13
Nodes (14): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+6 more)

### Community 21 - "3D models"
Cohesion: 0.29
Nodes (6): 3D models, Animals, Exporting from Blender, Fences, Houses, Trees

### Community 22 - "assets.ts"
Cohesion: 0.10
Nodes (15): ANIMALS, asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character (+7 more)

### Community 24 - "models.ts"
Cohesion: 0.07
Nodes (46): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+38 more)

### Community 25 - "paint.ts"
Cohesion: 0.24
Nodes (14): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+6 more)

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
Nodes (12): read(), apart(), Beast, HABITS, Herd, passing(), Point, kinds (+4 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (32): BOX_COLOUR, darker(), ElevationView(), LIT, Props, Props, tenths(), Tool (+24 more)

### Community 36 - "world/pasture.ts"
Cohesion: 0.23
Nodes (12): Around, clusterAt(), key(), middlesOf(), outlineOf(), Point, SHARE, stacksAt() (+4 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (57): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+49 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.13
Nodes (23): random, vary(), ALL, Course, Extras, finial(), Palette, panel() (+15 more)

### Community 40 - "walls.ts"
Cohesion: 0.16
Nodes (17): BRICK, DARK, PLASTER, TOP_OF_WALL, WALL_STONE, Xyz, At, HousePlan (+9 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.10
Nodes (28): PEOPLE, pictures(), pixelsOf(), THE_TREES, buildHouse(), check(), FLOORS, PICTURES (+20 more)

### Community 42 - "map.ts"
Cohesion: 0.11
Nodes (23): from(), deckLevel(), deckPlace(), deckProfile(), Kind, Person, RegionId, onDeck() (+15 more)

### Community 43 - "drawn.ts"
Cohesion: 0.17
Nodes (18): imagesOf(), best(), Crossing, crossings(), cuts(), Found, mainGround(), settler() (+10 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.15
Nodes (7): CameraSettings, disposeObject(), setLine(), turnTo(), WorldView, Facing, PlacedObject

### Community 46 - "ajeng.ts"
Cohesion: 0.11
Nodes (19): billed(), decline(), Offer, ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+11 more)

### Community 47 - "blocks.test.ts"
Cohesion: 0.13
Nodes (17): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+9 more)

### Community 48 - "src/App.tsx"
Cohesion: 0.10
Nodes (29): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+21 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.15
Nodes (12): around(), COLORS, hat, head, hips, limbs, put, rod (+4 more)

### Community 50 - "BlocksView.tsx"
Cohesion: 0.57
Nodes (5): BlocksView(), border(), shape(), litScene(), orbitCamera()

### Community 52 - "draw.ts"
Cohesion: 0.25
Nodes (15): draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked(), drawRuler(), outlineOf() (+7 more)

### Community 53 - "Region"
Cohesion: 0.32
Nodes (3): Region, contains(), Tile

### Community 54 - "defaultTools.ts"
Cohesion: 0.10
Nodes (35): AMOUNT, Bag, BAGUS, CATALOGUE, confirm(), handOver(), HandoverError, inBag() (+27 more)

### Community 55 - "darto.ts"
Cohesion: 0.12
Nodes (15): Argument, hearArgument(), GameState, byeTool(), CLEAR, doorOf(), ENDS, LEAVES (+7 more)

### Community 56 - "build.ts"
Cohesion: 0.11
Nodes (29): turned(), buildSteps(), deckObject(), Door, doorsOf(), fileOf(), houseObject(), landOf() (+21 more)

### Community 57 - "conversation.ts"
Cohesion: 0.14
Nodes (29): Judgement, amountsIn(), mentions(), bargain(), Guardrail, runnerOf(), speak(), talk() (+21 more)

### Community 58 - "pathMask.ts"
Cohesion: 0.14
Nodes (19): fresh(), blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke() (+11 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "areas.ts"
Cohesion: 0.13
Nodes (20): Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+12 more)

### Community 62 - "types.ts"
Cohesion: 0.12
Nodes (23): Haggle, Bags, newBags(), analysis(), feelingOf(), minuteOfDay(), newGame(), today() (+15 more)

### Community 63 - "bevel.ts"
Cohesion: 0.10
Nodes (37): Bounds, boundsOf(), distanceTo(), edgeOf(), landOf(), Layer, MADE, makeBevels() (+29 more)

### Community 64 - "zones.ts"
Cohesion: 0.12
Nodes (20): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+12 more)

### Community 65 - "puddles.ts"
Cohesion: 0.23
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

### Community 70 - "vectorize.ts"
Cohesion: 0.31
Nodes (12): between(), blurred(), field(), kinds(), noise(), Point, randomAt(), scatteredAt() (+4 more)

### Community 71 - "groundMap.test.ts"
Cohesion: 0.24
Nodes (10): BLACK, elevation, grey(), ground, heights(), image(), land, shade() (+2 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "grid.ts"
Cohesion: 0.27
Nodes (9): CHUNK, Corners, overlaps(), trapezoid, view, touches(), VISIBLE, visibleArea() (+1 more)

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (9): joint(), save(), bird(), down(), fourLegged(), frame(), HIDE, perch() (+1 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.14
Nodes (13): materialsOf(), putter(), COLORS, hat, head, hips, limbs, put (+5 more)

### Community 76 - "vitest"
Cohesion: 0.24
Nodes (10): Key, onViewKeys(), PANS, takesKeys(), key(), viewKey(), ViewMove, ZOOMS (+2 more)

### Community 77 - "fence.test.ts"
Cohesion: 0.23
Nodes (8): AreaInfo, buildSpec(), fenced, info, built(), footprints, info, land()

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "raster.ts"
Cohesion: 0.28
Nodes (6): eachCell(), pixelsOf(), frame, holed, triangle, VectorMap

### Community 80 - "world/size.ts"
Cohesion: 0.43
Nodes (5): applySizes(), mover(), Read, resized(), savedSize()

### Community 81 - "turn"
Cohesion: 0.35
Nodes (11): blink(), move(), turn(), walk(), idle(), walk(), idle(), walk() (+3 more)

### Community 82 - "game/src/main.tsx"
Cohesion: 0.12
Nodes (18): openVillage(), prepare(), read(), report(), root, loadModels(), Loading(), Message (+10 more)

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
Cohesion: 0.21
Nodes (19): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+11 more)

### Community 89 - "World.test.tsx"
Cohesion: 0.17
Nodes (6): context, source, setMode, setSettings, setVertices, @testing-library/react

### Community 90 - "files.ts"
Cohesion: 0.10
Nodes (47): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+39 more)

### Community 91 - "maps.ts"
Cohesion: 0.28
Nodes (10): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+2 more)

### Community 92 - "pieces.ts"
Cohesion: 0.12
Nodes (29): floor(), bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign() (+21 more)

### Community 93 - "mapDrawing.ts"
Cohesion: 0.20
Nodes (12): GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps(), PIXELS (+4 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.16
Nodes (14): randomAt(), boulders(), scatterDetail(), area, boulders(), drawnMap, fields, kinds() (+6 more)

### Community 95 - "bagus.test.ts"
Cohesion: 0.50
Nodes (3): file, Gltf, jsonLength

## Knowledge Gaps
- **691 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+686 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 823 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `shapes.ts`, `ui/App.tsx`, `package.json`, `svgMap.ts`, `draw.ts`, `defaultTools.ts`, `assets.ts`, `World.test.tsx`, `files.ts`, `mapDrawing.ts`, `bevel.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `ui/App.tsx`, `scripts`, `ajeng.ts`, `defaultTools.ts`, `conversation.ts`, `types.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _691 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14587737843551796 - nodes in this community are weakly interconnected._