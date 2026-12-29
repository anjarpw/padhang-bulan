// Puts one house in every grass box of the village map, facing one of its roads, as its MapConfig,
// public/maps/desa/config.json. It replaces the houses, fences and trees already there, and keeps the rest. A box that lies on a slant gets its house
// on the same slant, and each stands where its box is flattest, a smaller one where only that lies level.
// Run it again after repainting the village: npm run make:houses
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
const load = (path) => server.ssrLoadModule(path)
const { readSvg } = await load('@padhang/terrain/svgMap')
const { contains, intersect, offset, piecesOf, regionOfPiece, ringArea } = await load('@padhang/terrain/shapes')
const { KINDS } = await load('@padhang/terrain/zones')
const { polygonFromSvg } = await load('@padhang/terrain/loadSvg')
const { polygonFrom } = await load('@padhang/terrain/polygonGround')
const { encodeGif } = await load('@padhang/terrain/gif')
const { PIXELS } = await load('@padhang/terrain/groundMap')
await server.close()

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const plans = json('../src/world/plans.json')
const svg = readFileSync(new URL('../public/maps/desa/map.svg', import.meta.url), 'utf8')
const { map } = readSvg(svg)
// from the land's north-west corner to the game's tiles: the village's box starts at x -20, z 0
const [LEFT, TOP] = [-20 - map.frame.margin, -map.frame.margin]
const START = { x: 50 - LEFT, z: 47 - TOP } // where Bagus begins, in regions/desa.ts

const grass = map.zones.get(KINDS.indexOf('grass')) ?? []
const roads = map.zones.get(KINDS.indexOf('gravel')) ?? []
const MODELS = [
  'house', 'house-kecil', 'house-lebar', 'house-sayap-kanan', 'house-sayap-kiri', 'house-serambi', 'house-tinggi',
  'house-plan-veranda', 'house-plan-cross', 'house-plan-wings',
  'house-mini-bata', 'house-mini-watu', 'house-mini-kayu',
]
// the homes need a double door: that is where one goes in
const WITH_DOOR = MODELS.filter((model) => plans[model].items.some((i) => i.item === 'double-door'))
const SMALLEST = 20 // tiles: less than this is a sliver between roads, not a box
const FLAT = 0.5 // levels: ground that varies no more than this under a house is level enough for it

// the ground as the game makes it, before any house cuts into it
const land = { x: LEFT, z: TOP, w: map.frame.w + 2 * map.frame.margin, d: map.frame.d + 2 * map.frame.margin }
const ground = polygonFrom(land, polygonFromSvg(svg))
const levels = new Map()
/** The height at a place, kept for each half tile. */
function levelAt(x, z) {
  const [i, j] = [Math.round(x * 2), Math.round(z * 2)]
  const key = i * 100000 + j
  if (!levels.has(key)) levels.set(key, ground.levelAt(i / 2 + LEFT, j / 2 + TOP))
  return levels.get(key)
}

const radians = (degrees) => (degrees * Math.PI) / 180
// exact on the grid, so that an upright or quarter-turned house covers whole tiles
const exact = (n) => (Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : Math.round(n * 1e6) / 1e6)
const cos = (degrees) => exact(Math.cos(radians(degrees)))
const sin = (degrees) => exact(Math.sin(radians(degrees)))
/** The way a house turned by `degrees`, clockwise from south, looks. */
const front = (degrees) => [-sin(degrees), cos(degrees)]

/** 45 when most of a box's sides run at a slant, else 0. */
function slantOf(ring) {
  let [straight, slanted] = [0, 0]
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i]
    const [bx, bz] = ring[(i + 1) % ring.length]
    const off = Math.abs(((((Math.atan2(bz - az, bx - ax) * 180) / Math.PI) % 90) + 90) % 90 - 45) // 45 on the grid, 0 on a slant
    if (off > 30) straight += Math.hypot(bx - ax, bz - az)
    else if (off < 15) slanted += Math.hypot(bx - ax, bz - az)
  }
  return slanted > straight ? 45 : 0
}

/** The middle of the area a ring goes round. */
function middleOf(ring) {
  let [x, z] = [0, 0]
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
    x += (ring[j][0] + ring[i][0]) * cross
    z += (ring[j][1] + ring[i][1]) * cross
  }
  const area = ringArea(ring)
  return [x / (6 * area), z / (6 * area)]
}

const boxes = piecesOf(intersect(grass, map.explorable))
  .filter((piece) => Math.abs(ringArea(piece.outer)) >= SMALLEST)
  .map((piece) => ({ region: regionOfPiece(piece), ring: piece.outer, middle: middleOf(piece.outer), slant: slantOf(piece.outer) }))
  .sort((a, b) => a.middle[1] - b.middle[1] || a.middle[0] - b.middle[0])

/** Whether a road lies beyond the box from this spot, going that way. */
function roadAhead({ region }, [x, z], [dx, dz]) {
  let far = 0
  while (far < 60 && contains(region, x + dx * far, z + dz * far)) far += 0.25
  return [0.5, 1.5, 2.5].some((past) => contains(roads, x + dx * (far + past), z + dz * (far + past)))
}

/** Whether a house of this size fits there, with `gap` tiles of its box clear around it. */
function fits({ region }, [x, z], degrees, [w, d], gap) {
  const [c, s] = [cos(degrees), sin(degrees)]
  const steps = (size) => {
    const n = Math.ceil((size + 2 * gap) * 2)
    return Array.from({ length: n + 1 }, (_, i) => -size / 2 - gap + (i * (size + 2 * gap)) / n)
  }
  // just inside the edge, so that a house flush with it still counts
  return steps(w).every((u) => steps(d).every((v) => contains(region, x + (c * u - s * v) * 0.999, z + (s * u + c * v) * 0.999)))
}

/** How much the ground varies under a house, its pots and step included. */
function rise([x, z], degrees, [w, d]) {
  const [c, s] = [cos(degrees), sin(degrees)]
  let [low, high] = [Infinity, -Infinity]
  for (let i = 0; i <= w; i++) {
    for (let j = 0; j <= d + 1; j++) {
      const [u, v] = [i - w / 2, Math.min(j, d + 0.5) - d / 2]
      const level = levelAt(x + c * u - s * v, z + s * u + c * v)
      low = Math.min(low, level)
      high = Math.max(high, level)
    }
  }
  return high - low
}

/**
 * Where in a box a house turned like this goes: of the spots it fits, the level one nearest the middle, or, when
 * none is level, the one where the ground varies least. Null when it fits nowhere.
 */
function spot(box, degrees, size, gap) {
  const [mx, mz] = box.middle
  const [w, d] = size
  // on the grid its corners fall on tile corners; on a slant, any half tile will do
  const [wide, deep] = degrees % 180 === 0 ? [w, d] : [d, w]
  const [ox, oz] = degrees % 90 === 0 ? [(wide / 2) % 1, (deep / 2) % 1] : [0, 0]
  const step = degrees % 90 === 0 ? 1 : 0.5
  const xs = box.ring.map((p) => p[0])
  const zs = box.ring.map((p) => p[1])
  const along = (low, high, off) => {
    const from = Math.ceil((low - off) / step) * step + off
    return Array.from({ length: Math.max(0, Math.floor((high - from) / step) + 1) }, (_, i) => from + i * step)
  }
  const near = along(Math.min(...xs), Math.max(...xs), ox).flatMap((x) => along(Math.min(...zs), Math.max(...zs), oz).map((z) => [x, z]))
  near.sort((a, b) => Math.hypot(a[0] - mx, a[1] - mz) - Math.hypot(b[0] - mx, b[1] - mz))
  let best = null
  for (const at of near) {
    const varies = rise(at, degrees, size)
    if (best && varies >= best.varies) continue
    if (!fits(box, at, degrees, size, gap)) continue
    best = { at, varies }
    if (varies <= FLAT) break
  }
  return best
}

const used = new Map()
const uses = (key) => used.get(key) ?? 0
const count = (key) => used.set(key, uses(key) + 1)
const floorArea = (model) => plans[model].foundation[0] * plans[model].foundation[1]

/** A house for one box, of one of `designs`. `ways` are the turns it may take, the least used first. */
function choose(box, ways, designs = MODELS) {
  const open = ways.filter((degrees) => roadAhead(box, box.middle, front(degrees)))
  const turns = (open.length ? open : ways).sort((a, b) => uses(a) - uses(b) || a - b)
  const models = [...designs].sort((a, b) => uses(a) - uses(b) || designs.indexOf(a) - designs.indexOf(b))
  // any design with a level spot, the less used first
  for (const degrees of turns) {
    for (const model of models) {
      const found = spot(box, degrees, plans[model].foundation, 1)
      if (found && found.varies <= FLAT) return { model, degrees, ...found }
    }
  }
  // nowhere is level: whichever house and spot the ground varies least under, the smaller of equals
  for (const gap of [1, 0]) {
    const found = designs
      .flatMap((model) => turns.map((degrees) => ({ model, degrees, ...spot(box, degrees, plans[model].foundation, gap) })))
      .filter((house) => house.at)
      .sort((a, b) => a.varies - b.varies || floorArea(a.model) - floorArea(b.model))[0]
    if (found) return found
  }
  return null
}

function take(house) {
  count(house.degrees)
  count(house.model)
  return house
}

// the three nearest to where Bagus begins, on level ground, are the homes one can walk into. They stand upright and
// face south, as the game finds a door only on such a house
const distance = (box) => Math.hypot(box.middle[0] - START.x, box.middle[1] - START.z)
const names = ['rumah-bagus', 'rumah-desi', 'rumah-ratna']
const homes = new Map()
for (const box of boxes.filter((b) => b.slant === 0 && roadAhead(b, b.middle, front(0))).sort((a, b) => distance(a) - distance(b))) {
  if (homes.size === names.length) break
  const house = choose(box, [0], WITH_DOOR)
  if (house && house.varies <= FLAT) homes.set(box, take({ ...house, to: names[homes.size] }))
}

const houses = []
let empty = 0
for (const box of boxes) {
  let house = homes.get(box)
  if (!house) {
    house = choose(box, [0, 90, 180, 270].map((turn) => turn + box.slant))
    if (house) take(house)
  }
  if (house) houses.push({ ...house, box })
  else empty++
}

// written as the village's MapConfig: the game reads it when it starts
const objects = houses.map(({ model, degrees, at: [x, z], to }) => {
  const [c, s] = [cos(degrees), sin(degrees)]
  const transform = [[c, 0, -s || 0, exact(x + LEFT)], [0, 1, 0, 0], [s, 0, c, exact(z + TOP)], [0, 0, 0, 1]]
  return { types: 'determined-single', source: { path: `models/${model}.glb`, type: 'glb' }, transform, ...(to && { to }) }
})
// a fence round every yard: just inside the box, with round corners, and open in front of the house
const FENCES = ['wood', 'bamboo', 'grass']
const INSET = 0.85 // how far inside its box a fence stands: far enough that no tile it blocks is on a road
const ROUNDED = 1.5 // the least a corner is rounded to
const GATE = 3 // how wide the way in is

/** Points every quarter tile round a ring. */
const around = (ring) => ring.flatMap(([ax, az], i) => {
  const [bx, bz] = ring[(i + 1) % ring.length]
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) * 4))
  return Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n])
})

/** The same way with as few points as keep it within `within` of where it was. */
function simplified(points, within = 0.02) {
  if (points.length < 3) return points
  const [[ax, az], [bx, bz]] = [points[0], points.at(-1)]
  const length = Math.hypot(bx - ax, bz - az)
  let [far, at] = [0, 0]
  for (let i = 1; i < points.length - 1; i++) {
    const [x, z] = points[i]
    const off = length ? Math.abs((bx - ax) * (az - z) - (ax - x) * (bz - az)) / length : Math.hypot(x - ax, z - az)
    if (off > far) [far, at] = [off, i]
  }
  if (far <= within) return [points[0], points.at(-1)]
  return [...simplified(points.slice(0, at + 1), within).slice(0, -1), ...simplified(points.slice(at), within)]
}

/** Where a place is from a house's point of view: how far aside of its middle, and how far to its front. */
const seenFrom = ({ degrees, at: [hx, hz] }, [x, z]) => {
  const [c, s] = [cos(degrees), sin(degrees)]
  return [c * (x - hx) + s * (z - hz), c * (z - hz) - s * (x - hx)]
}
/** Whether a place is within `margin` of a house, its pots and step in front included. */
function besideHouse(house, p, margin) {
  const [w, d] = plans[house.model].foundation
  const [u, v] = seenFrom(house, p)
  return Math.abs(u) < w / 2 + margin && v > -d / 2 - margin && v < d / 2 + 0.45 + margin
}
/** How far aside of a house's middle its door is. */
function doorAside({ model }) {
  const { foundation: [w], items } = plans[model]
  const door = items.find((i) => i.item === 'double-door')
  return door ? Math.floor(door.at[0]) - w / 2 : 0
}

/** The stretches of fence round one house: its box's outline, less the way in and wherever the house itself stands. */
function yard(house) {
  const { box, degrees, at: [hx, hz] } = house
  const [c, s] = [cos(degrees), sin(degrees)]
  const aside = doorAside(house)
  return offset(offset(box.region, -(INSET + ROUNDED)), ROUNDED).filter((ring) => ringArea(ring) > 0).flatMap((ring) => {
    // the way in is where the line straight out from the door leaves the yard
    const [fx, fz] = front(degrees)
    let gate = [hx + c * aside, hz + s * aside]
    while (contains([ring], ...gate)) gate = [gate[0] + fx * 0.25, gate[1] + fz * 0.25]
    const points = around(ring).map((p) => ({ p, open: Math.hypot(p[0] - gate[0], p[1] - gate[1]) < GATE / 2 || besideHouse(house, p, 0.15) }))
    const first = points.findIndex((q) => q.open)
    const runs = [[]]
    for (const { p, open } of first < 0 ? points : [...points.slice(first), ...points.slice(0, first)]) {
      if (!open) runs.at(-1).push(p)
      else if (runs.at(-1).length) runs.push([])
    }
    return runs.filter((run) => run.length > 6).map((run) => simplified(run))
  })
}

const rounded = (n) => Math.round(n * 100) / 100
const fences = houses.flatMap((house, i) => {
  const kind = FENCES[i % FENCES.length]
  const source = { path: 'models/fences.glb', type: 'glb', nodes: [`fence_${kind}_1`, `fence_${kind}_2`] }
  return yard(house).map((path) => ({ types: 'follow-path', source, path: path.map(([x, z]) => [rounded(x + LEFT), rounded(z + TOP)]) }))
})

// trees: one to three in every yard, and many more in the forest. Each set is a picture of white dots, one a tree
const APART = 3 // the least between two trees of a yard
const SPACING = 5 // tiles between the trees of the forest, before each is nudged
/** A number from 0 to 1 that belongs to a place. */
const chance = (x, z) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1
/** The middles of the picture's pixels within a region, `step` pixels apart. */
function pixelsIn(region, step = 1) {
  const points = region.flat()
  const [xs, zs] = [points.map((p) => p[0]), points.map((p) => p[1])]
  const found = []
  for (let i = Math.floor(Math.min(...xs) * PIXELS); i <= Math.max(...xs) * PIXELS; i += step) {
    for (let j = Math.floor(Math.min(...zs) * PIXELS); j <= Math.max(...zs) * PIXELS; j += step) {
      const p = [(i + 0.5) / PIXELS, (j + 0.5) / PIXELS]
      if (contains(region, ...p)) found.push(p)
    }
  }
  return found
}

/** The trees of one yard: clear of the house, the fence and the way from the gate to the door. */
function yardTrees(house) {
  const wanted = 1 + Math.floor(chance(...house.at) * 3)
  const d = plans[house.model].foundation[1]
  const chosen = []
  // well clear of everything if the yard has room, else close in
  for (const [inside, clear] of [[1.6, 1.6], [1.2, 0.6]]) {
    const spots = pixelsIn(offset(house.box.region, -inside)).filter((p) => {
      const [u, v] = seenFrom(house, p)
      return !besideHouse(house, p, clear) && !(v > d / 2 && Math.abs(u - doorAside(house)) < 2)
    })
    spots.sort((a, b) => chance(a[0] + 7, a[1]) - chance(b[0] + 7, b[1]))
    for (const p of spots) {
      if (chosen.length < wanted && chosen.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= APART)) chosen.push(p)
    }
    if (chosen.length) break
  }
  return chosen
}

// the zones the editor was given of its own, which is the forest, away from its edges so that no crown hangs over a road
const woods = [...map.zones].filter(([kind]) => kind >= KINDS.length).flatMap(([, region]) => region)
const forest = pixelsIn(offset(woods, -1.5), SPACING * PIXELS).flatMap(([x, z]) => {
  const p = [x + Math.floor((chance(x, z) - 0.5) * 6) / PIXELS, z + Math.floor((chance(z, x) - 0.5) * 6) / PIXELS]
  return contains(offset(woods, -1.5), ...p) ? [p] : []
})

const [wide, deep] = [land.w * PIXELS, land.d * PIXELS]
/** Saves a picture with a white dot at each place, and gives the object that plants a tree on each. */
function plantation(name, places, sizes) {
  const dots = new Uint8Array(wide * deep)
  for (const [x, z] of places) dots[Math.floor(z * PIXELS) * wide + Math.floor(x * PIXELS)] = 1
  writeFileSync(new URL(`../public/maps/desa/${name}.gif`, import.meta.url), encodeGif(wide, deep, dots, [[0, 0, 0], [255, 255, 255]]))
  const source = { path: 'models/trees.glb', type: 'glb', nodes: sizes.map((n) => `tree_${n}x${n}`) }
  return { types: 'determined-many', source, area: { path: `maps/desa/${name}.gif`, type: 'gif' } }
}
const yards = houses.map(yardTrees)
const planted = [plantation('yard-trees', yards.flat(), [3, 4]), plantation('forest-trees', forest, [4, 5, 6])]

// what else was put in the village by hand stays
const generated = (o) => o.types === 'determined-single' || o.source?.path === 'models/fences.glb' || /\/(yard|forest)-trees\.gif$/.test(o.area?.path)
const kept = json('../public/maps/desa/config.json').Objects.filter((o) => !generated(o))
const lines = [...objects, ...fences, ...planted, ...kept].map((o) => `    ${JSON.stringify(o)}`)
const polygon = JSON.stringify({ path: 'maps/desa/map.svg', type: 'svg' })
writeFileSync(new URL('../public/maps/desa/config.json', import.meta.url), `{\n  "name": "desa",\n  "polygon": ${polygon},\n  "Objects": [\n${lines.join(',\n')}\n  ]\n}\n`)

const facing = [...used].filter(([key]) => typeof key === 'number').sort((a, b) => a[0] - b[0])
console.log(`${houses.length} houses in ${boxes.length} boxes, ${empty} too small, ${fences.length} stretches of fence`)
console.log(`trees: ${yards.flat().length} in the yards (${[0, 1, 2, 3].map((n) => `${yards.filter((y) => y.length === n).length} with ${n}`).join(', ')}), ${forest.length} in the forest`)
console.log(`turned (degrees clockwise from south): ${facing.map(([turn, n]) => `${turn}: ${n}`).join(', ')}`)
console.log(`designs: ${MODELS.map((model) => `${model}: ${uses(model)}`).join(', ')}`)
const sloping = houses.filter((h) => h.varies > FLAT).map((h) => h.varies).sort((a, b) => a - b)
console.log(`${houses.length - sloping.length} on level ground, ${sloping.length} on a slope (levels varied: ${sloping.map((v) => v.toFixed(1)).join(' ')})`)
