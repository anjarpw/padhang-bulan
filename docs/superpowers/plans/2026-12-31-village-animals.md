# Village Animals Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Nine pastures of roaming animals on the village's wide grass.

**Architecture:** A `pasture` entry in the village's `config.json` becomes map objects (what stands in its middle) and a
herd. Herd movement is plain code without three.js, so it can be tested. `WorldView` draws each animal as a `Character`.

**Spec:** `docs/superpowers/specs/2026-12-31-village-animals-design.md`

## Global Constraints

- Tests need Node 24: from `apps/game`, `npx -y -p node@24 node ../../node_modules/vitest/vitest.mjs run`.
- Animals never block Bagus. Ponds, mud and haystacks do. Soil doesn't.

## Review Focus

- Bagus stands still next to an animal: it moves off and never leaves its pasture. (herd test)
- A long pause between frames: nobody jumps out or through a haystack. (herd test)
- Every pasture is really on open grass, clear of houses, trees and fences. (pasture test on the real map)
- The homes and exits can still be reached. (existing map and yard tests)

## Tasks

- [x] **1. Pastures on the map.** `world/pasture.ts`: `Pasture`, `middlesOf(pasture, height): MapObject[]`. `build.ts` adds
  the objects, their outlines to `built` (no grass grows there) and `spec.pastures`. Entries in `maps/desa/config.json`.
  Test: `world/pasture.test.ts`.
- [x] **2. Herds.** `world/herd.ts`: `class Herd { animals; update(seconds, bagus) }`. Test: `world/herd.test.ts`.
- [x] **3. Models.** `tools/make-animals.mjs`, `npm run make:animals`, six `.glb` files with `Idle` and `Walk`.
  Test: `render/animals.test.ts`.
- [x] **4. Drawing.** `render/pasture.ts`: `buildMiddle(o)`. `WorldView` draws and moves the herds in sight. Checked by screenshot.
