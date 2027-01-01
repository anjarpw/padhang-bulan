# Wild Contours Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Random hills on the village's forest and crags on its rock, drawn by `npm run make:bevel`.

**Architecture:** `makeBevels` already draws nested `wild` rings up to 1.5 units. It gets more rings, from 2 to 5.5, and every `wild` ring is cut by a seeded noise field: ring `h` is the old distance inset intersected with "noise height ≥ h". The game, the map file and the editor's resize need no change.

**Tech Stack:** TypeScript, vitest, clipper (through `shapes.ts`), `isolines` from `contours.ts`.

**Spec:** `docs/superpowers/specs/2026-12-31-wild-contours-design.md`

## Global Constraints

- Forest (every kind of the map's own, `kind >= KINDS.length`): at most 4 units over the bare ground. Rock: at most 5.5.
- Never lower than 0.6 once away from paths, so that rock beside a plot doesn't dip under it.
- Above 1.5 the ground rises at most 1 up for 2 along from where the rim ends. The rim stays 1:1.
- Walkable ground and `yard` bevels are unchanged.
- The same map gives the same bevels.
- Run tests with `npx -y node@24 node_modules/vitest/vitest.mjs run` from the workspace's folder.
- Commit only when the user asks.

## Review Focus

- Wild ground too narrow for hills: only the rim, no error.
- Rock against forest: no cliff along the border between them.
- Wild ground at the edge of the land: hills run to the edge, no drop.
- A map with no rock or forest: no `wild` bevels.
- A repainted map with many small wild patches: patches under 1 square tile are left out, and rings stay nested.

---

### Task 1: Hills and crags in `makeBevels`

**Files:**
- Create: `packages/terrain/src/wild.ts`
- Modify: `packages/terrain/src/bevel.ts` (`WILD`, `makeBevels`)
- Test: `packages/terrain/src/bevel.test.ts`

**Interfaces:**
- Consumes: `isolines(field, width, height, level)`, `randomAt(x, z)`, `union`, `intersect`, `insideOf`, `ringArea`.
- Produces: `lumps(size: { w: number; d: number }, rock: Region): (level: number) => Region`, in land tiles: where the noise height is at least `level`.

**The noise height** (`wild.ts`), sampled once per tile corner:
- value noise, smoothstep between lattice points valued `randomAt(i + seed, j - seed)()`
- `stretch = clamp((v - 0.2) / 0.6, 0, 1)`
- forest: `0.6 + 3.4 * stretch`, lattice spacing 12, seed 101
- rock: `0.6 + 4.9 * stretch`, spacing 8, seed 211
- the two are mixed by the share of rock samples within 3 tiles, so no line follows the zone border
- for `isolines`, the field is padded 2 tiles past the land with an outermost ring of 0, so that every line closes

**The rings** (`bevel.ts`):
- `WILD = { name: 'wild', rim: 1.5, slope: 1, grow: 0.5, lines: [0, 0.3, 0.6, 0.9, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5] }`
- distance for height `h`: from the street `min(h, rim) / slope + max(0, h - rim) / grow`; from a yard the same less `YARD_TOP / slope`
- ring = `intersect(inset(...), lumps(h))` for `h > 0.6`; rings at or under 0.6 are the inset alone
- rings of area under 1 square tile are dropped

- [ ] **Step 1: Write the failing tests**

A second map, `wide()`: frame 80 x 80, gravel `x 70..74`, grass `x 74..80`, rock `z 0..40` and a zone of kind `KINDS.length` (forest) `z 40..80`, both `x 0..70`; explorable `x 70..80`; base 5. `up = units(beveled(wide()))` over a land of 80 x 80. `interior` is every whole `x` in 1..45 and every second `z`.

```ts
test('forest away from the paths has hills, and rock higher crags', () => {
  const forest = interior(44, 78), rock = interior(2, 36)
  expect(Math.max(...forest)).toBeGreaterThan(3)
  expect(Math.max(...forest)).toBeLessThanOrEqual(4.01)
  expect(Math.max(...rock)).toBeGreaterThan(4)
  expect(Math.max(...rock)).toBeLessThanOrEqual(5.51)
  for (const heights of [forest, rock]) expect(Math.min(...heights)).toBeLessThan(2)
})

test('hills grow taller only further from the paths', () => {
  for (let z = 1; z < 80; z += 2) for (let d = 1.5; d < 9; d += 0.5) {
    expect(up(70 - d, z)).toBeLessThanOrEqual(1.5 + (d - 1.5) * 0.5 + 0.15)
  }
})

test('the same map gives the same hills', () => {
  expect(makeBevels(wide())).toEqual(makeBevels(wide()))
})

test('each wild line lies inside the one under it', () => {
  const wild = makeBevels(wide()).filter((b) => b.name === 'wild')
  for (let i = 1; i < wild.length; i++) expect(areaOf(subtract(wild[i].region, wild[i - 1].region))).toBeLessThan(0.5)
})

test('rock and forest meet without a cliff, and hills run to the edge of the land', () => {
  for (let x = 1; x < 50; x++) for (let z = 36; z < 44; z += 0.25) expect(Math.abs(up(x, z + 0.25) - up(x, z))).toBeLessThan(0.6)
  for (let z = 2; z < 78; z += 4) expect(Math.abs(up(0.05, z) - up(1, z))).toBeLessThan(1.3)
})

test('a narrow strip has only its rim, and a map without rock or forest none', () => {
  // plain() with rock cut to x 8..10 and the rest of the west left grass
  expect(Math.max(...narrow.map((b) => b.height))).toBeLessThanOrEqual(1.5)
  expect(bare.filter((b) => b.name === 'wild')).toEqual([])
})
```

Change the three existing tests that assumed a level top:
- "forest and rock … climb": keep `at(9.5) ≈ 0.5`; `at(8.5)` and `at(3)` are between 0.55 and 4.
- "next to a plot": keep `at(15)` and `at(13.99)`; `at(13.5)` is between 0.6 and 1.15, `at(12)` between 0.6 and 2.
- "a strict edge": a bank may lie anywhere at `x < 10.1`, or in `13.9..15.1`.

- [ ] **Step 2: Run them, expect the new ones to fail**

In `packages/terrain`: `npx -y node@24 ../../node_modules/vitest/vitest.mjs run src/bevel.test.ts`
Expected: FAIL, the highest ground is 1.5.

- [ ] **Step 3: Write `lumps` in `wild.ts` and use it in `makeBevels`**

- [ ] **Step 4: Run the package's tests**

In `packages/terrain`: `npx -y node@24 ../../node_modules/vitest/vitest.mjs run`
Expected: PASS. If a height or slope bound fails, look at the field before touching the bound: the bounds are the spec's.

### Task 2: Draw them into the village

**Files:**
- Modify: `apps/game/public/maps/desa/map.svg` (by `npm run make:bevel`), `README.md` (the `make:bevel` paragraph), `apps/game/tools/make-bevel.mjs` (header comment)

**Interfaces:**
- Consumes: Task 1's `makeBevels`.

- [ ] **Step 1: Run `npm run make:bevel`**

Expected: `wild` lines listed up to 5.5; `yard` lines as before.

- [ ] **Step 2: Compare the load with before**

Before: 53,238 triangles, 14.6 s for `polygonFromSvg` under Node 22, map 506 kB. If the triangles or the time more than double, raise the `simplify` tolerance of the wild rings, and report the numbers.

- [ ] **Step 3: Run every test and the type check**

In `apps/game` and `apps/editor` as above, then `npm run typecheck`.
Expected: PASS.

- [ ] **Step 4: Look at it in the running game**

`npm run dev`, debug camera (F2) and the game camera at a path's north and south edge. Hills read as random; Bagus is not hidden.

- [ ] **Step 5: Update the two texts, then `graphify update .`**
