# Random contours on the wild ground

**Intent:** the rock and forest nobody can walk on, over half the village's land, has no small ups and downs: an even rim rises 1.5 units and stays level on top. It should look like natural wild land.

**Goal:** random hills on forest and crags on rock, as contour lines that `npm run make:bevel` writes into `maps/desa/map.svg`.

**Non-goals:** changing walkable ground or plot kerbs, the editor showing or editing these lines, other areas than the village.

## Approaches

| | Trade-off |
|---|---|
| **Lines generated into the map (picked)** | Same every time, kept by the editor, rerun replaces; the editor doesn't show them |
| Bumps computed when the game loads | Follows repainting by itself; nothing in the map to inspect |
| "Roughen" button in the editor | Visible and placed by hand; must be reapplied, stacks when pressed twice |

Picked by the user.

## The shape

- Forest (the map's own kinds): rounded hills about 10-20 tiles across, up to 2.5 units over the rim (4 over the bare ground).
- Rock: smaller, sharper crags, up to 4 units over the rim (5.5 over the bare ground).
- The rim is ragged, not an even band.
- Hills grow taller only further from walkable ground and plots, so that they don't hide Bagus.
- The same map gives the same hills: the noise is seeded.
- Trees stand on the new ground (they already follow the height).

## Left to the builder

Noise function, line spacing, how fast the height may grow from paths (no steeper than the rim's 100%).
