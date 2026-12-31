# Graph Report - padhang-bulan  (2026-12-31)

## Corpus Check
- 211 files · ~207,103 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .glb 33, .css 2, (none) 1)

## Summary
- 1769 nodes · 4324 edges · 85 communities (77 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `123436f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- make-ajeng.mjs
- files.ts
- index.ts
- make-trees.mjs
- World.tsx
- blocks.ts
- WorldView.ts
- Chat.tsx
- package.json
- File Structure
- scripts
- compilerOptions
- fences.test.ts
- compilerOptions
- make-bagus.mjs
- terrain/src/grid.ts
- vitest
- compilerOptions
- .oxlintrc.json
- Padhang Bulan
- terrain/package.json
- 3D models
- assets.ts
- tsconfig.json
- models.ts
- groundMap.test.ts
- trees.test.ts
- GIF area maps: design
- compilerOptions
- compilerOptions
- editor/package.json
- scatter.ts
- make-gembul.mjs
- herd.ts
- heights.ts
- Parts
- make-houses.mjs
- fence.test.ts
- house-parts.mjs
- cartoon.test.ts
- groundMap.ts
- map.test.ts
- zones.ts
- Houses built from `HouseModel` when the game loads
- WorldView
- Chat.test.tsx
- src/App.tsx
- make-plans.mjs
- make-darto.mjs
- drawn.ts
- clipper-lib.d.ts
- draw.ts
- make-fences.mjs
- defaultTools.ts
- shapes.ts
- vectorize.ts
- bevel.ts
- paint.ts
- make-house.mjs
- plans.test.ts
- areas.ts
- maps.ts
- types.ts
- render/pasture.ts
- mapDrawing.ts
- scripts
- ui/App.tsx
- devDependencies
- world/size.ts
- world/pasture.ts
- house.test.ts
- make-bevel.mjs
- make-animals.mjs
- map.ts
- house-items.mjs
- vectorize.test.ts
- MusicButton.tsx
- Duet.ts
- blocks.test.ts
- turn
- keys.ts
- Animals in the village's wide grass
- Village Animals Implementation Plan

## God Nodes (most connected - your core abstractions)
1. `WorldView` - 40 edges
2. `Region` - 30 edges
3. `Rect` - 30 edges
4. `Tile` - 28 edges
5. `box()` - 26 edges
6. `subtract()` - 23 edges
7. `App()` - 21 edges
8. `importArea()` - 21 edges
9. `blankMask()` - 21 edges
10. `intersect()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `layers()` --calls--> `box()`  [EXTRACTED]
  apps/editor/src/bounds.test.ts → packages/terrain/src/shapes.ts
- `loadMaps()` --indirect_call--> `decodeGif()`  [INFERRED]
  apps/game/src/world/regions/index.ts → packages/terrain/src/gif.ts
- `writeSize()` --calls--> `sizeFrom()`  [EXTRACTED]
  apps/editor/server/maps.ts → packages/terrain/src/size.ts
- `App()` --calls--> `pick()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts
- `App()` --calls--> `reshape()`  [EXTRACTED]
  apps/editor/src/App.tsx → packages/terrain/src/reshape.ts

## Import Cycles
- None detected.

## Communities (85 total, 8 thin omitted)

### Community 0 - "make-ajeng.mjs"
Cohesion: 0.09
Nodes (23): blink(), blouse, cloth, collar, COLORS, down, { face, pictures }, flowers (+15 more)

### Community 1 - "files.ts"
Cohesion: 0.10
Nodes (48): App(), boxOf(), frameFor(), gamePicture(), Layers, madeAt(), pixelsOf(), reframed() (+40 more)

### Community 2 - "index.ts"
Cohesion: 0.10
Nodes (30): MapConfig, SourceFile, AreaInfo, buildSpec(), Door, doorsOf(), fileOf(), imagesOf() (+22 more)

### Community 3 - "make-trees.mjs"
Cohesion: 0.16
Nodes (18): clusters, fine, foliage, LEAF, SPRIG, noise(), pad(), randomFrom() (+10 more)

### Community 4 - "World.tsx"
Cohesion: 0.10
Nodes (32): anglesOf(), cameraDistance(), cameraOffset(), CameraSettings, deg(), Direction, directionOf(), GAME_CAMERA (+24 more)

### Community 5 - "blocks.ts"
Cohesion: 0.13
Nodes (21): Area, DEFAULTS, Props, AUTO, BLOCK_TILES, BlockIndex, blockKinds(), BlockOptions (+13 more)

### Community 6 - "WorldView.ts"
Cohesion: 0.10
Nodes (21): Mirror, SURFACE, Chunk, chunkLines(), DEEP, GHOST, INSET, Item (+13 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.09
Nodes (26): confirm(), decline(), createModel(), createPersonaModel(), ModelError, ModelErrorKind, ModelMessage, ModelRequest (+18 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (15): engines, node, name, private, type, version, workspaces, jsdom (+7 more)

### Community 9 - "File Structure"
Cohesion: 0.12
Nodes (16): Done when, File Structure, Global Constraints, Review Focus, Task 10: OpenAI, Task 1: Project, state and clock, Task 2: Bridge quest rules, Task 3: Outings, rumours and lies (+8 more)

### Community 10 - "scripts"
Cohesion: 0.06
Nodes (31): dependencies, @anjarpw/agentic-persona, @padhang/terrain, react, react-dom, three, zod, @padhang/terrain (+23 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+12 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution (+11 more)

### Community 14 - "make-bagus.mjs"
Cohesion: 0.14
Nodes (21): face(), hand(), lock(), shapeOf(), surface(), through(), together(), ball() (+13 more)

### Community 15 - "terrain/src/grid.ts"
Cohesion: 0.11
Nodes (26): levelAt(), Rect, VISIBLE, Ground, Corner, Face, Polygon, polygonFrom() (+18 more)

### Community 16 - "vitest"
Cohesion: 0.16
Nodes (8): context, source, setMode, setSettings, setVertices, @testing-library/react, @testing-library/user-event, vitest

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
Cohesion: 0.12
Nodes (16): dependencies, clipper-lib, delaunator, @kninnug/constrainautor, three, exports, three, name (+8 more)

### Community 21 - "3D models"
Cohesion: 0.25
Nodes (7): 3D models, Animals, Exporting from Blender, Fences, Houses, Houses from plans, Trees

### Community 22 - "assets.ts"
Cohesion: 0.18
Nodes (9): ANIMALS, asked, fetchModel(), loadModel(), Model, MODELED, PEOPLE, Character (+1 more)

### Community 24 - "models.ts"
Cohesion: 0.10
Nodes (25): BALL, BODY, BOX, buildBagus(), buildDeck(), buildObject(), buildPlinth(), buildSimple() (+17 more)

### Community 25 - "groundMap.test.ts"
Cohesion: 0.21
Nodes (11): GROUND_COLORS, BLACK, elevation, grey(), ground, heights(), image(), land (+3 more)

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
Cohesion: 0.05
Nodes (53): buildPuddles(), found, GRAVEL, inCell(), inPuddle(), inside(), KINDS_OF_WET, Puddle (+45 more)

### Community 33 - "make-gembul.mjs"
Cohesion: 0.09
Nodes (19): along, blink(), cloth, collar, COLORS, { face, pictures }, head, heightAt() (+11 more)

### Community 34 - "herd.ts"
Cohesion: 0.18
Nodes (9): apart(), Beast, HABITS, Herd, passing(), Point, from(), kinds (+1 more)

### Community 35 - "heights.ts"
Cohesion: 0.12
Nodes (33): BOX_COLOUR, darker(), ElevationView(), LIT, Props, Props, tenths(), Tool (+25 more)

### Community 37 - "make-houses.mjs"
Cohesion: 0.06
Nodes (55): around(), besideHouse(), boxes, chance(), choose(), cos(), count(), doorAside() (+47 more)

### Community 38 - "fence.test.ts"
Cohesion: 0.24
Nodes (14): between(), even(), fenceObjects(), fencePieces(), Height, mix(), Piece, Point (+6 more)

### Community 39 - "house-parts.mjs"
Cohesion: 0.15
Nodes (16): png(), bend, cells, FLOOR_TILES, GRAIN, mat(), palette(), PROFILE (+8 more)

### Community 41 - "groundMap.ts"
Cohesion: 0.24
Nodes (13): blend(), clamp(), GREY_STEP, groundFrom(), GroundImages, GroundType, nearest(), Point (+5 more)

### Community 42 - "map.test.ts"
Cohesion: 0.15
Nodes (13): CLOSED_FOR_NOW, decks(), desa, ids, levels(), neighbours(), reachableExits(), village (+5 more)

### Community 43 - "zones.ts"
Cohesion: 0.10
Nodes (29): greys, BASE, greys, Color, decodeGif(), encodeGif(), pack(), rowOrder() (+21 more)

### Community 44 - "Houses built from `HouseModel` when the game loads"
Cohesion: 0.13
Nodes (14): Anti-goals, Approaches, Code layout, Constraints, Done when, Goals, Houses built from `HouseModel` when the game loads, How each part is built (+6 more)

### Community 45 - "WorldView"
Cohesion: 0.14
Nodes (8): disposeObject(), setLine(), turnTo(), WorldView, Facing, overlaps(), view, visibleArea()

### Community 46 - "Chat.test.tsx"
Cohesion: 0.11
Nodes (14): Argument, hearArgument(), GameState, ajeng, persona, Villager, darto, listener (+6 more)

### Community 47 - "src/App.tsx"
Cohesion: 0.12
Nodes (26): AS_IT_IS, Counts, Layer, LAYERS, NONE, OVERLAYS, Picking, [SIZE, EXPLORE, DECORATE, ELEVATION, BLOCKS] (+18 more)

### Community 48 - "make-plans.mjs"
Cohesion: 0.10
Nodes (32): addItem(), BRICK, clay, column(), EAVE, finial(), FLOOR_WOOD, ridge() (+24 more)

### Community 49 - "make-darto.mjs"
Cohesion: 0.13
Nodes (14): around(), materialsOf(), putter(), COLORS, hat, head, hips, limbs (+6 more)

### Community 50 - "drawn.ts"
Cohesion: 0.20
Nodes (16): best(), crossings(), cuts(), Found, mainGround(), settler(), stretches(), bridges() (+8 more)

### Community 52 - "draw.ts"
Cohesion: 0.23
Nodes (13): draw(), drawBox(), drawContours(), drawGrid(), drawMap(), drawPicked(), drawRuler(), outlineOf() (+5 more)

### Community 53 - "make-fences.mjs"
Cohesion: 0.18
Nodes (20): pot(), parts, random, round(), vary(), BAMBOO, bambooFence(), block() (+12 more)

### Community 54 - "defaultTools.ts"
Cohesion: 0.14
Nodes (39): AMOUNT, amountsIn(), Bag, Bags, CATALOGUE, handOver(), HandoverError, Item (+31 more)

### Community 55 - "shapes.ts"
Cohesion: 0.09
Nodes (56): landOf(), makeBevels(), fromPictures(), eachCell(), pixelsOf(), frame, holed, triangle (+48 more)

### Community 56 - "vectorize.ts"
Cohesion: 0.27
Nodes (13): PIXELS, between(), blurred(), field(), kinds(), noise(), Point, randomAt() (+5 more)

### Community 57 - "bevel.ts"
Cohesion: 0.09
Nodes (45): bareFrom(), Bevel, distanceTo(), Layer, middleOf(), raiseFrom(), Side, beveled() (+37 more)

### Community 58 - "paint.ts"
Cohesion: 0.22
Nodes (15): dab(), fill(), Ground, groundAt(), inBox(), Paint, put(), across() (+7 more)

### Community 59 - "make-house.mjs"
Cohesion: 0.40
Nodes (9): buildHouse(), chair(), daybed(), door(), eaves(), HOUSES, pot(), sideRoom() (+1 more)

### Community 60 - "plans.test.ts"
Cohesion: 0.21
Nodes (10): FACINGS, FLOORS, ITEMS, read(), ROOFS, tiles(), triples(), TYPES (+2 more)

### Community 61 - "areas.ts"
Cohesion: 0.08
Nodes (34): Deck, Func, HouseModel, MapConfigTransition, ObjectDescription, Rectangle, RectFloorPlan, areaConfigs() (+26 more)

### Community 62 - "maps.ts"
Cohesion: 0.28
Nodes (10): AreaFiles, folder(), listAreas(), mapsApi(), readArea(), writeBlocks(), writeMap(), writeSize() (+2 more)

### Community 63 - "types.ts"
Cohesion: 0.14
Nodes (12): ChatMessage, Girl, KnownOuting, Outing, Stance, buy, Call, playing() (+4 more)

### Community 64 - "render/pasture.ts"
Cohesion: 0.27
Nodes (15): bands(), buildMiddle(), EARTH, hay(), mesh(), mud(), painted(), pond() (+7 more)

### Community 65 - "mapDrawing.ts"
Cohesion: 0.22
Nodes (8): bounds(), GROUND, HOUSE, paintLand(), SHOWN, shownArea(), land, MiniMap()

### Community 66 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, build, dev, dev:editor, lint, make:ajeng, make:animals, make:bagus (+9 more)

### Community 67 - "ui/App.tsx"
Cohesion: 0.22
Nodes (15): BAGUS, inBag(), newBags(), analysis(), feelingOf(), minuteOfDay(), newGame(), today() (+7 more)

### Community 68 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom, oxlint, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @types/node, @types/react (+6 more)

### Community 70 - "world/size.ts"
Cohesion: 0.13
Nodes (16): prepare(), read(), report(), root, loadModels(), Loading(), Progress, Report (+8 more)

### Community 71 - "world/pasture.ts"
Cohesion: 0.22
Nodes (11): MapObject, Around, middlesOf(), outline(), Pasture, Point, reachOf(), SHARE (+3 more)

### Community 72 - "house.test.ts"
Cohesion: 0.50
Nodes (3): file, gltf, SHAPES

### Community 73 - "make-bevel.mjs"
Cohesion: 0.33
Nodes (5): bevels, file, { map, own }, root, vite

### Community 74 - "make-animals.mjs"
Cohesion: 0.22
Nodes (8): joint(), save(), bird(), down(), frame(), HIDE, perch(), smooth()

### Community 75 - "map.ts"
Cohesion: 0.15
Nodes (17): archAt(), deckLevel(), deckPlace(), deckProfile(), Exit, Kind, covers(), onDeck() (+9 more)

### Community 76 - "house-items.mjs"
Cohesion: 0.18
Nodes (13): bench(), chair(), doubleDoor(), ITEMS, table(), TURN, board(), DARK (+5 more)

### Community 77 - "vectorize.test.ts"
Cohesion: 0.19
Nodes (10): allWhite(), disc(), options, outline(), painted(), radii(), signedArea(), totalArea() (+2 more)

### Community 78 - "MusicButton.tsx"
Cohesion: 0.26
Nodes (5): Music, loadMusicOn(), saveMusicOn(), music, MusicButton()

### Community 79 - "Duet.ts"
Cohesion: 0.21
Nodes (6): cartoon(), Duet, FACE_INK, INK, mouthOf(), STEPS

### Community 80 - "blocks.test.ts"
Cohesion: 0.21
Nodes (10): at(), edges(), [GRASS, SAND, GRAVEL], KERB, options, painted(), place(), polygons() (+2 more)

### Community 81 - "turn"
Cohesion: 0.36
Nodes (10): blink(), move(), turn(), walk(), fourLegged(), idle(), walk(), idle() (+2 more)

### Community 82 - "keys.ts"
Cohesion: 0.15
Nodes (18): BlocksView(), border(), shape(), View, Key, onViewKeys(), PANS, takesKeys() (+10 more)

### Community 83 - "Animals in the village's wide grass"
Cohesion: 0.33
Nodes (5): Animals in the village's wide grass, Approaches, Behaviour, Left to the builder, Pastures

### Community 84 - "Village Animals Implementation Plan"
Cohesion: 0.40
Nodes (4): Global Constraints, Review Focus, Tasks, Village Animals Implementation Plan

## Knowledge Gaps
- **623 isolated node(s):** `$schema`, `plugins`, `react/rules-of-hooks`, `react/only-export-components`, `name` (+618 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 731 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `line()` connect `WorldView.ts` to `make-ajeng.mjs`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Why does `@anjarpw/agentic-persona` connect `Chat.test.tsx` to `scripts`, `Chat.tsx`, `defaultTools.ts`, `types.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `step()` connect `map.test.ts` to `house-items.mjs`, `terrain/src/grid.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `box()` (e.g. with `yards.test.ts` and `make-houses.mjs`) actually correct?**
  _`box()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `plugins`, `react/rules-of-hooks` to the rest of the system?**
  _623 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `make-ajeng.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09562289562289562 - nodes in this community are weakly interconnected._