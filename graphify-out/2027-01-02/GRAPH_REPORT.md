# Graph Report - padhang-bulan  (2027-01-02)

## Corpus Check
- 258 files · ~305,459 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 25 file(s) not represented in the graph (top: .glb 22, .css 2, (none) 1)

## Summary
- 2256 nodes · 5655 edges · 99 communities (90 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 182 edges (avg confidence: 0.85)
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
- Chat.tsx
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
- game/src/main.tsx
- tsconfig.json
- models.ts
- files.ts
- camera.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- build.ts
- heights.ts
- Region
- make-houses.mjs
- fence.ts
- roofs.ts
- vectorize.ts
- house-construction/index.ts
- bevel.ts
- drawn.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- darto.ts
- polygonGround.ts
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
- BlocksView.tsx
- gif.ts
- puddles.ts
- scripts
- grid.ts
- devDependencies
- spot.ts
- paint.test.ts
- house.test.ts
- rockPaint.ts
- make-animals.mjs
- make-darto.mjs
- house-construction/items.ts
- trees.test.ts
- MusicButton.tsx
- painted
- fences.test.ts
- turn
- Animals in the village's wide grass
- Village Animals Implementation Plan
- zoning.ts
- Review Focus
- Random contours on the wild ground
- haggle.ts
- cartoon.test.ts
- bounds.ts
- maps.ts
- walls
- scatter.test.ts
- pieces.ts
- parts
- Bargaining over batik with Ajeng
- useBlocks.tsx
- editor/vite.config.ts
- Parts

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
- `App()` --calls--> `nameOf()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/zoning.ts
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `plantation()` --indirect_call--> `wide()`  [INFERRED]
  apps/game/tools/make-houses.mjs → packages/terrain/src/bevel.test.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts

## Import Cycles
- None detected.

## Communities (99 total, 9 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "shapes.ts"
Cohesion: 0.15
Nodes (39): landOf(), makeBevels(), remadeBevels(), plainKind(), gapsAndOverlaps(), land, layers(), square (+31 more)

### Community 2 - "regions/index.ts"
Cohesion: 0.09
Nodes (26): AreaInfo, imagesOf(), Part, mainGround(), settler(), groundProgress(), bukit, desa (+18 more)

### Community 3 - "make-fences.mjs"
Cohesion: 0.07
Nodes (37): clusters, foliage, LEAF, SPRIG, noise(), pad(), png(), randomFrom() (+29 more)

### Community 4 - "World.tsx"
Cohesion: 0.08
Nodes (23): Direction, GAME_CAMERA, keyQuarters(), MARGIN, Mode, Stats, DEFAULTS, loadCamera() (+15 more)

### Community 5 - "src/App.tsx"
Cohesion: 0.12
Nodes (26): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+18 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.09
Nodes (20): Mirror, Shine, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET (+12 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.09
Nodes (25): Option, createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest, VillagerModel (+17 more)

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
Cohesion: 0.23
Nodes (12): plantation(), beveled(), frame, groundOf(), interior(), kind(), landOf(), OWN (+4 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.06
Nodes (24): across, band, BODY, brim, COLORS, head, hips, knot (+16 more)

### Community 15 - "zones.ts"
Cohesion: 0.09
Nodes (36): levelAt(), flowOf(), found, reach(), STEPS, survey(), ground, water() (+28 more)

### Community 16 - "render/pasture.ts"
Cohesion: 0.08
Nodes (42): read(), Band, beside(), buildMiddle(), depthIn(), EARTH, hay(), haystack() (+34 more)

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

### Community 22 - "game/src/main.tsx"
Cohesion: 0.06
Nodes (31): openVillage(), prepare(), read(), report(), root, ANIMALS, asked, fetchModel() (+23 more)

### Community 24 - "models.ts"
Cohesion: 0.09
Nodes (26): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+18 more)

### Community 25 - "files.ts"
Cohesion: 0.19
Nodes (24): App(), boxOf(), ask(), blockOptionsOf(), image(), importArea(), listAreas(), loadArea() (+16 more)

### Community 26 - "camera.ts"
Cohesion: 0.18
Nodes (19): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), directionOf(), [FACING, SIDE_ON], GAME_DIRECTION (+11 more)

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
Nodes (28): AROUND, bamboo(), Bearing, COBBLES, COLOURS, Dab, EXCLUDED_AS, FILLS (+20 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "build.ts"
Cohesion: 0.06
Nodes (57): Along, Deck, Func, HouseModel, MapConfig, MapConfigTransition, ObjectDescription, Rectangle (+49 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (33): ElevationView(), LIT, Props, Props, tenths(), Tool, TOOLS, useElevation() (+25 more)

### Community 36 - "Region"
Cohesion: 0.14
Nodes (12): step(), Region, RegionSpec, field(), FACINGS, Step, field(), press() (+4 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (55): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+47 more)

### Community 38 - "fence.ts"
Cohesion: 0.38
Nodes (12): between(), boxesUnder(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece (+4 more)

### Community 39 - "roofs.ts"
Cohesion: 0.13
Nodes (22): random, vary(), ALL, Course, Extras, finial(), Palette, panel() (+14 more)

### Community 40 - "vectorize.ts"
Cohesion: 0.10
Nodes (30): blankMask(), clipped(), floodFill(), Mask, maskFromImage(), maskToGif(), stroke(), swept() (+22 more)

### Community 41 - "house-construction/index.ts"
Cohesion: 0.11
Nodes (25): floor(), buildHouse(), check(), FLOORS, PICTURES, textureOf(), textures, addItem() (+17 more)

### Community 42 - "bevel.ts"
Cohesion: 0.10
Nodes (37): Bevel, Bounds, boundsOf(), distanceTo(), edgeOf(), Layer, MADE, middleOf() (+29 more)

### Community 43 - "drawn.ts"
Cohesion: 0.21
Nodes (14): best(), Crossing, crossings(), cuts(), Found, stretches(), bridges(), drawn() (+6 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (6): disposeObject(), setLine(), turnTo(), WorldView, Facing, PlacedObject

### Community 46 - "darto.ts"
Cohesion: 0.07
Nodes (28): Argument, hearArgument(), billed(), confirm(), decline(), GameState, ajeng, COUNTERS (+20 more)

### Community 47 - "polygonGround.ts"
Cohesion: 0.15
Nodes (15): Rect, Excludable, Exclusion, GroundSpec, Corner, Polygon, polygonFrom(), land (+7 more)

### Community 48 - "map.test.ts"
Cohesion: 0.18
Nodes (12): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), Point, reachableExits() (+4 more)

### Community 49 - "map.ts"
Cohesion: 0.13
Nodes (24): boxFoot(), collisionBoxes(), Corner, slabFoot(), region, Herd, archAt(), deckLevel() (+16 more)

### Community 50 - "blocks.ts"
Cohesion: 0.09
Nodes (29): AUTO, Block, BlockIndex, blockKinds(), clip(), colourOf(), distanceInside(), makeBlocks() (+21 more)

### Community 52 - "svgMap.ts"
Cohesion: 0.07
Nodes (44): bareFrom(), STEP, TWICE, polygonFromSvg(), Task, TASKS, hilly, road (+36 more)

### Community 53 - "draw.ts"
Cohesion: 0.10
Nodes (31): BOX_COLOUR, darker(), draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawNames() (+23 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.13
Nodes (37): AMOUNT, amountsIn(), Bag, CATALOGUE, handOver(), HandoverError, inBag(), Item (+29 more)

### Community 55 - "groundMap.ts"
Cohesion: 0.13
Nodes (24): blend(), clamp(), dots(), GROUND_COLORS, groundFrom(), GroundImages, GroundType, nearest() (+16 more)

### Community 56 - "make-trees.mjs"
Cohesion: 0.24
Nodes (19): bamboo(), bark, beringin(), CANE, cemara(), kit(), block(), clump() (+11 more)

### Community 57 - "conversation.ts"
Cohesion: 0.10
Nodes (30): Judgement, byeTool(), CLEAR, doorOf(), ENDS, LEAVES, leaving(), REASONS (+22 more)

### Community 58 - "mapDrawing.ts"
Cohesion: 0.18
Nodes (13): boxes(), GROUND, HOUSE, paintLand(), paintSteps(), pictureOf(), pictures, pictureSteps() (+5 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.18
Nodes (12): built, FACINGS, FLOORS, ITEMS, materialsOf(), meshesOf(), meshOf(), ROOFS (+4 more)

### Community 61 - "randomAt"
Cohesion: 0.13
Nodes (25): contains(), randomAt(), bears(), boulders(), byTile(), clodChance(), cover(), drift() (+17 more)

### Community 62 - "types.ts"
Cohesion: 0.08
Nodes (36): Haggle, Bags, BAGUS, newBags(), Offer, analysis(), feelingOf(), minuteOfDay() (+28 more)

### Community 63 - "BlocksView.tsx"
Cohesion: 0.57
Nodes (5): BlocksView(), border(), shape(), litScene(), orbitCamera()

### Community 64 - "gif.ts"
Cohesion: 0.14
Nodes (16): greys, BASE, greys, Color, decodeGif(), encodeGif(), Image, pack() (+8 more)

### Community 65 - "puddles.ts"
Cohesion: 0.19
Nodes (13): Face, buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET (+5 more)

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+8 more)

### Community 67 - "grid.ts"
Cohesion: 0.17
Nodes (13): groundInView(), lowest(), onPlane(), CHUNK, Corners, hull(), overlaps(), trapezoid (+5 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "spot.ts"
Cohesion: 0.33
Nodes (4): shown(), Spot, spotOn(), Thing

### Community 71 - "paint.test.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "rockPaint.ts"
Cohesion: 0.12
Nodes (19): lightOn(), out(), paintRock(), rockTexture(), SMALL, Stone, strewn(), SUN (+11 more)

### Community 74 - "make-animals.mjs"
Cohesion: 0.20
Nodes (11): joint(), save(), bird(), both(), down(), fourLegged(), frame(), HIDE (+3 more)

### Community 75 - "make-darto.mjs"
Cohesion: 0.08
Nodes (35): around(), face(), hand(), lock(), shapeOf(), surface(), through(), ball() (+27 more)

### Community 76 - "house-construction/items.ts"
Cohesion: 0.27
Nodes (12): bench(), chair(), doubleDoor(), flag(), ITEMS, pot(), sign(), table() (+4 more)

### Community 77 - "trees.test.ts"
Cohesion: 0.20
Nodes (6): all, binary, { bufferViews, materials }, corners(), file, { nodes, meshes, accessors }

### Community 78 - "MusicButton.tsx"
Cohesion: 0.17
Nodes (7): Music, loadMusicOn(), saveMusicOn(), music, MusicButton(), context, source

### Community 79 - "painted"
Cohesion: 0.23
Nodes (14): alang(), arching(), broadleaf(), cut(), frond(), grey(), painted(), pebble() (+6 more)

### Community 81 - "turn"
Cohesion: 0.29
Nodes (12): blink(), move(), turn(), walk(), blink(), idle(), walk(), idle() (+4 more)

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
Cohesion: 0.23
Nodes (17): baselineOf(), bid, cool(), ended(), haggleOf(), judge(), keep(), leastOf() (+9 more)

### Community 89 - "cartoon.test.ts"
Cohesion: 0.40
Nodes (4): PEOPLE, pictures(), pixelsOf(), THE_TREES

### Community 90 - "bounds.ts"
Cohesion: 0.09
Nodes (29): frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed(), shiftOf(), layers() (+21 more)

### Community 91 - "maps.ts"
Cohesion: 0.42
Nodes (8): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize()

### Community 92 - "walls"
Cohesion: 0.33
Nodes (7): inside(), shiftOf(), fitted(), column(), columns(), shutters(), walls()

### Community 94 - "scatter.test.ts"
Cohesion: 0.08
Nodes (31): over(), buildDetail(), scatterDetail(), area, boulders(), box, drawnMap, faces() (+23 more)

### Community 95 - "pieces.ts"
Cohesion: 0.11
Nodes (25): BRICK, DARK, EAVE, FLOOR, FLOOR_TILES, FLOOR_WOOD, Laid, LEAF (+17 more)

### Community 99 - "useBlocks.tsx"
Cohesion: 0.15
Nodes (13): Area, saveBlocks(), DEFAULTS, Props, useBlocks(), BLOCK_TILES, BlockOptions, Blocks (+5 more)

## Knowledge Gaps
- **751 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+746 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 909 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `svgMap.ts` to `shapes.ts`, `mapDrawing.ts`, `World.tsx`, `Chat.tsx`, `package.json`, `bevel.ts`, `MusicButton.tsx`, `zones.ts`, `terrain/package.json`, `draw.ts`, `game/src/main.tsx`, `files.ts`, `bounds.ts`, `types.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `ring()` connect `make-bagus.mjs` to `map.test.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `darto.ts` to `Chat.tsx`, `scripts`, `defaultTools.ts`, `conversation.ts`, `types.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _751 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `shapes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14747474747474748 - nodes in this community are weakly interconnected._
- **Should `regions/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09009009009009009 - nodes in this community are weakly interconnected._