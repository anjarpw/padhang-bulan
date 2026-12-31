# Animals in the village's wide grass

**Why:** the village's wide grassy areas should feel lived in. The animals are there to watch, not to feed or talk to.

**Asked for:** cows, ducks, chickens, lambs, horses and pigs on grass much wider than a house. Pigs roam around mud
ponds, horses and chickens around haystacks, ducks around clear ponds, cows around fertile soil.

## Pastures

Measured clear of houses, trees, fences and roads. `r` is the clear radius in tiles.

| Animals | Around | Middle (x, z) | r |
|---|---|---|---|
| 4 cows | fertile soil | 74,35 and 140,123 | 7 and 5 |
| 3 horses | haystacks | 92,135 | 8 |
| 6 chickens | haystack | 53,39 | 5 |
| 5 ducks | clear pond | 94,38 and 118,114 | 6 and 5 |
| 4 pigs | mud pond | 73,133 and 11,52 | 6 and 5 |
| 5 lambs | open grass | 22,39 | 5 |

The counts are for each pasture.

## Behaviour

- An animal strolls, stops, grazes or pecks, and moves on. It never leaves its pasture, and steps aside for Bagus.
- Ducks may swim and pigs may wallow. The others keep out of what stands in the middle.
- Ponds, mud and haystacks block Bagus. Soil and animals don't, so he can't be trapped.
- Low-poly models with moving legs and heads. No sounds.

## Shape and shine (added on request)

- Every pond, mud pond, soil patch and group of haystacks is a cluster of 1x1 and 2x2 tiles, roughly round, with a
  rounded edge. Those tiles, and no others, block Bagus.
- The duck pond mirrors what is around it. Mud is semi-glossy: a blurred, patchy mirror.

## Approaches

1. **Pastures listed in the village's map settings (picked):** easy to move and add to, and leaves the drawn terrain alone.
2. Placed at random on open grass: less to write, but may put a pond in an awkward yard.
3. Ponds painted into the map: real water, but risks the drawn terrain.

## Left to the builder

Shapes, colours, speeds, and how the middle of a pasture is laid on uneven ground.
