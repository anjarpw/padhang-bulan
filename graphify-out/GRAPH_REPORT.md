# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 258 files · ~308,791 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .glb 23, .css 2, (none) 1)

## Summary
- 2291 nodes · 5724 edges · 107 communities (99 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 187 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `49b52688`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- shapes.ts
- regions/index.ts
- make-fences.mjs
- World.tsx
- reshape.ts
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
- render/pasture.ts
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- plans.test.ts
- tsconfig.json
- models.ts
- src/App.tsx
- camera.ts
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
- vectorize.ts
- house-construction/index.ts
- svgMap.test.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- ajeng.ts
- terrain.ts
- map.test.ts
- map.ts
- blocks.test.ts
- clipper-lib.d.ts
- svgMap.ts
- keys.ts
- defaultTools.ts
- groundMap.ts
- make-trees.mjs
- conversation.ts
- mapDrawing.ts
- make-house.mjs
- make-darto.mjs
- randomAt
- types.ts
- build.ts
- gif.ts
- puddles.ts
- scripts
- grid.ts
- devDependencies
- spot.ts
- pathMask.ts
- house.test.ts
- rockPaint.ts
- turn
- make-penjaga.mjs
- house-construction/items.ts
- trees.test.ts
- MusicButton.tsx
- darto.ts
- game/src/main.tsx
- herd.ts
- bevel.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan
- zoning.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- buildHouse
- bounds.ts
- world/pasture.ts
- plan.ts
- src/ground.ts
- scatter.test.ts
- pieces.ts
- parts
- draw.ts
- Bargaining over batik with Ajeng
- useBlocks.tsx
- World.test.tsx
- vectorize.test.ts
- Mirror
- Parts
- overlap.test.ts
- raster.ts
- plinth.test.ts

## God Nodes (most connected - your core abstractions)
1. `Region` - 45 edges
2. `WorldView` - 44 edges
3. `Tile` - 36 edges
4. `Rect` - 35 edges
5. `randomAt()` - 28 edges
6. `box()` - 28 edges
7. `talk()` - 25 edges
8. `board` - 24 edges
9. `KINDS` - 24 edges
10. `subtract()` - 24 edges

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

## Communities (107 total, 8 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.10
Nodes (20): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+12 more)

### Community 1 - "shapes.ts"
Cohesion: 0.14
Nodes (39): layers(), fromPictures(), plainKind(), gapsAndOverlaps(), land, layers(), square, areaOf() (+31 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.08
Nodes (20): Part, RegionId, bukit, desa, gua, hutan, built, CLOSED (+12 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.08
Nodes (30): clusters, foliage, LEAF, SPRIG, pad(), writeGlb(), bevels, file (+22 more)

### Community 4 - "World.tsx"
Cohesion: 0.12
Nodes (18): Direction, GAME_CAMERA, keyQuarters(), MARGIN, Mode, Stats, DEFAULTS, loadCamera() (+10 more)

### Community 5 - "reshape.ts"
Cohesion: 0.31
Nodes (14): bare(), between(), closed(), evenly(), far(), How, movable(), needed() (+6 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.12
Nodes (18): Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET, Item (+10 more)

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
Cohesion: 0.16
Nodes (16): file, json, landOf(), makeBevels(), remadeBevels(), beveled(), frame, groundOf() (+8 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.06
Nodes (29): png(), across, band, batik(), BODY, brim, COLORS, head (+21 more)

### Community 15 - "zones.ts"
Cohesion: 0.09
Nodes (40): levelAt(), PIXELS, Corner, Polygon, polygonFrom(), walls(), land, square (+32 more)

### Community 16 - "render/pasture.ts"
Cohesion: 0.24
Nodes (18): Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack(), mesh() (+10 more)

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

### Community 22 - "plans.test.ts"
Cohesion: 0.05
Nodes (39): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+31 more)

### Community 24 - "models.ts"
Cohesion: 0.11
Nodes (23): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+15 more)

### Community 25 - "src/App.tsx"
Cohesion: 0.12
Nodes (28): App(), AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking (+20 more)

### Community 26 - "camera.ts"
Cohesion: 0.20
Nodes (18): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), directionOf(), [FACING, SIDE_ON], GAME_DIRECTION (+10 more)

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
Nodes (40): alang(), arching(), AROUND, bamboo(), Bearing, broadleaf(), COBBLES, COLOURS (+32 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "areas.ts"
Cohesion: 0.07
Nodes (38): Along, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan (+30 more)

### Community 35 - "heights.ts"
Cohesion: 0.15
Nodes (27): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+19 more)

### Community 36 - "Region"
Cohesion: 0.14
Nodes (13): step(), Exit, Region, RegionSpec, field(), FACINGS, Step, field() (+5 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (56): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+48 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), boxesUnder(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.10
Nodes (26): file, Gltf, jsonLength, random, ALL, Course, Extras, finial() (+18 more)

### Community 40 - "vectorize.ts"
Cohesion: 0.26
Nodes (14): between(), blurred(), faceAt(), field(), inTriangle(), kinds(), noise(), Point (+6 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.11
Nodes (22): FLOORS, PICTURES, textures, bend, brick, cells, clay, GRAIN (+14 more)

### Community 42 - "svgMap.test.ts"
Cohesion: 0.10
Nodes (35): Contours, Crossing, heightsFromContours(), isolines(), rounded(), stepOf(), traceContours(), Heights (+27 more)

### Community 43 - "drawn.ts"
Cohesion: 0.20
Nodes (15): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+7 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (7): lowest(), disposeObject(), modelsIn(), setLine(), WorldView, Facing, touches()

### Community 46 - "ajeng.ts"
Cohesion: 0.10
Nodes (21): billed(), decline(), Offer, ajeng, COUNTERS, HOW_SHE_SPEAKS, persona, seller (+13 more)

### Community 47 - "terrain.ts"
Cohesion: 0.13
Nodes (17): AUTO, BlockIndex, blockKinds(), clip(), colourOf(), distanceInside(), makeBlocks(), packed() (+9 more)

### Community 48 - "map.test.ts"
Cohesion: 0.17
Nodes (13): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), Point, reachableExits() (+5 more)

### Community 49 - "map.ts"
Cohesion: 0.16
Nodes (21): boxFoot(), collisionBoxes(), Corner, slabFoot(), region, archAt(), deckLevel(), deckPlace() (+13 more)

### Community 50 - "blocks.test.ts"
Cohesion: 0.12
Nodes (20): Block, at(), edges(), [GRASS, SAND, GRAVEL], KERB, lumpy(), make(), options (+12 more)

### Community 52 - "svgMap.ts"
Cohesion: 0.08
Nodes (38): drawRuler(), Message, bareFrom(), CELL, cellAt(), cellsAlong(), columnName(), linesAlong() (+30 more)

### Community 53 - "keys.ts"
Cohesion: 0.20
Nodes (12): View, Key, onViewKeys(), PANS, takesKeys(), key(), viewKey(), ViewMove (+4 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.10
Nodes (36): AMOUNT, Bag, Bags, BAGUS, CATALOGUE, confirm(), handOver(), HandoverError (+28 more)

### Community 55 - "groundMap.ts"
Cohesion: 0.12
Nodes (25): Image, blend(), clamp(), GREY_STEP, GROUND_COLORS, groundFrom(), GroundImages, GroundType (+17 more)

### Community 56 - "make-trees.mjs"
Cohesion: 0.21
Nodes (21): noise(), randomFrom(), bamboo(), bark, beringin(), CANE, cemara(), kit() (+13 more)

### Community 57 - "conversation.ts"
Cohesion: 0.14
Nodes (29): Judgement, amountsIn(), mentions(), bargain(), Guardrail, runnerOf(), speak(), talk() (+21 more)

### Community 58 - "mapDrawing.ts"
Cohesion: 0.17
Nodes (14): boxes(), bounds(), GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures (+6 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "make-darto.mjs"
Cohesion: 0.08
Nodes (28): band, blink(), BODY, COLORS, { face, pictures }, fold(), grid(), hat (+20 more)

### Community 61 - "randomAt"
Cohesion: 0.14
Nodes (24): contains(), randomAt(), bears(), boulders(), byTile(), clodChance(), cover(), drift() (+16 more)

### Community 62 - "types.ts"
Cohesion: 0.12
Nodes (22): Haggle, newBags(), analysis(), feelingOf(), minuteOfDay(), newGame(), today(), villager() (+14 more)

### Community 63 - "build.ts"
Cohesion: 0.13
Nodes (25): Deck, buildSteps(), deckObject(), Door, doorsOf(), exclusionsOf(), fileOf(), houseObject() (+17 more)

### Community 64 - "gif.ts"
Cohesion: 0.18
Nodes (12): KindSwatch(), greys, BASE, greys, Color, decodeGif(), encodeGif(), pack() (+4 more)

### Community 65 - "puddles.ts"
Cohesion: 0.22
Nodes (12): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+4 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "grid.ts"
Cohesion: 0.22
Nodes (10): onPlane(), CHUNK, Corners, hull(), overlaps(), trapezoid, view, VISIBLE (+2 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "spot.ts"
Cohesion: 0.33
Nodes (4): shown(), Spot, spotOn(), Thing

### Community 71 - "pathMask.ts"
Cohesion: 0.15
Nodes (21): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+13 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "rockPaint.ts"
Cohesion: 0.13
Nodes (17): lightOn(), out(), paintRock(), rockTexture(), SMALL, Stone, strewn(), SUN (+9 more)

### Community 74 - "turn"
Cohesion: 0.16
Nodes (18): move(), save(), turn(), walk(), bird(), both(), down(), fourLegged() (+10 more)

### Community 75 - "make-penjaga.mjs"
Cohesion: 0.09
Nodes (31): around(), blink(), face(), hand(), lock(), shapeOf(), surface(), through() (+23 more)

### Community 76 - "house-construction/items.ts"
Cohesion: 0.13
Nodes (26): bench(), canopy(), chair(), crates(), doubleDoor(), flag(), glassDoor(), ITEMS (+18 more)

### Community 77 - "trees.test.ts"
Cohesion: 0.20
Nodes (6): all, binary, { bufferViews, materials }, corners(), file, { nodes, meshes, accessors }

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "darto.ts"
Cohesion: 0.11
Nodes (18): Argument, hearArgument(), GameState, byeTool(), CLEAR, doorOf(), ENDS, LEAVES (+10 more)

### Community 80 - "game/src/main.tsx"
Cohesion: 0.15
Nodes (18): openVillage(), prepare(), read(), report(), root, loadModels(), Loading(), shapeGround() (+10 more)

### Community 81 - "herd.ts"
Cohesion: 0.16
Nodes (13): read(), apart(), Beast, HABITS, Herd, passing(), Point, from() (+5 more)

### Community 82 - "bevel.ts"
Cohesion: 0.18
Nodes (16): Bevel, Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf() (+8 more)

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

### Community 89 - "buildHouse"
Cohesion: 0.22
Nodes (9): PEOPLE, pictures(), pixelsOf(), THE_TREES, floor(), buildHouse(), check(), textureOf() (+1 more)

### Community 90 - "bounds.ts"
Cohesion: 0.15
Nodes (25): boxOf(), frameFor(), gamePicture(), Layers, pixelsOf(), reframed(), shiftOf(), Props (+17 more)

### Community 91 - "world/pasture.ts"
Cohesion: 0.22
Nodes (13): Around, clusterAt(), key(), middlesOf(), outlineOf(), Point, SHARE, stacksAt() (+5 more)

### Community 92 - "plan.ts"
Cohesion: 0.28
Nodes (8): At, HousePlan, inside(), shiftOf(), fitted(), columns(), shutters(), walls()

### Community 93 - "src/ground.ts"
Cohesion: 0.19
Nodes (12): flowOf(), found, reach(), STEPS, survey(), ground, water(), Excludable (+4 more)

### Community 94 - "scatter.test.ts"
Cohesion: 0.07
Nodes (33): over(), buildDetail(), paint(), scatterDetail(), area, boulders(), box, drawnMap (+25 more)

### Community 95 - "pieces.ts"
Cohesion: 0.13
Nodes (22): BRICK, DARK, EAVE, FLOOR, FLOOR_TILES, FLOOR_WOOD, GLASS, Laid (+14 more)

### Community 97 - "draw.ts"
Cohesion: 0.27
Nodes (12): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawNames() (+4 more)

### Community 99 - "useBlocks.tsx"
Cohesion: 0.19
Nodes (13): BlocksView(), border(), shape(), Area, litScene(), orbitCamera(), DEFAULTS, Props (+5 more)

### Community 100 - "World.test.tsx"
Cohesion: 0.15
Nodes (9): context, source, setCenter, setMode, setSettings, setVertices, spotAt, @testing-library/react (+1 more)

### Community 101 - "vectorize.test.ts"
Cohesion: 0.19
Nodes (10): allWhite(), disc(), options, outline(), painted(), radii(), signedArea(), totalArea() (+2 more)

### Community 104 - "overlap.test.ts"
Cohesion: 0.29
Nodes (5): flat, frame, ground, own, zones

### Community 105 - "raster.ts"
Cohesion: 0.33
Nodes (4): frame, holed, triangle, Region

### Community 106 - "plinth.test.ts"
Cohesion: 0.40
Nodes (4): stone(), house, PlacedObject, slab()

## Knowledge Gaps
- **757 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+752 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 919 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `shapes.ts` to `mapDrawing.ts`, `World.test.tsx`, `ui/App.tsx`, `package.json`, `svgMap.test.ts`, `svgMap.ts`, `keys.ts`, `defaultTools.ts`, `plans.test.ts`, `terrain/package.json`, `bounds.ts`, `src/ground.ts`, `types.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `ui/App.tsx`, `scripts`, `ajeng.ts`, `defaultTools.ts`, `conversation.ts`, `types.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _757 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.1038961038961039 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14396135265700483 - nodes in this community are weakly interconnected._
- **Should `regions/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08199643493761141 - nodes in this community are weakly interconnected._