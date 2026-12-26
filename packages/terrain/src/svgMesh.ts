/**
 * Triangles from a map's outlines and heights, made while the game runs. Flat ground gets a few big ones, at
 * most a block across, and small ones only where the ground bends or an outline runs.
 */
import * as THREE from 'three'
import { CHUNK } from './grid'
import type { Heights } from './heights'
import { heightAt } from './heights'
import { areaOf, box, contains, intersect, piecesOf, subtract, union, type Point, type Region } from './shapes'
import type { VectorMap } from './svgMap'
import type { Mesh } from './vectorize'

const PER_TILE = 2
const FLAT = 0.06 // units of height that ground may be off a cell's plane

type Cell = { i: number; j: number; w: number; h: number } // in corners of the height grid
type Class = { kind: number; walkable: boolean; region: Region }

function planar({ width, units }: Heights, { i, j, w, h }: Cell): boolean {
  const at = (x: number, y: number) => units[y * width + x]
  const [a, b, c, d] = [at(i, j), at(i + w, j), at(i, j + h), at(i + w, j + h)]
  for (let y = 0; y <= h; y++) {
    for (let x = 0; x <= w; x++) {
      const [u, v] = [x / w, y / h]
      if (Math.abs(at(i + x, j + y) - ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v)) > FLAT) return false
    }
  }
  return true
}

/** The parts of the land that differ in kind or in whether one can walk there. */
function classes({ zones, explorable }: Pick<VectorMap, 'zones' | 'explorable'>, within: Region): Class[] {
  const found: Class[] = []
  const walk = intersect(explorable, within)
  let rest = within
  const add = (kind: number, region: Region) => {
    const on = intersect(region, walk)
    const off = subtract(region, walk)
    if (areaOf(on) > 1e-3) found.push({ kind, walkable: true, region: on })
    if (areaOf(off) > 1e-3) found.push({ kind, walkable: false, region: off })
  }
  let taken: Region = []
  for (const [kind, region] of zones) {
    const here = intersect(region, within)
    if (!here.length) continue
    add(kind, here)
    taken = union(taken, here)
  }
  rest = subtract(within, taken)
  add(0, rest)
  return found
}

/** `cells` is the size in tiles of every cell; left out, cells are as big as the ground allows. */
export function meshOf(map: Pick<VectorMap, 'frame' | 'zones' | 'explorable'>, heights: Heights, cells?: number): Mesh {
  const [wide, deep] = [heights.width - 1, heights.height - 1]
  const block = CHUNK * PER_TILE
  const leaves: { cell: Cell; block: number }[] = []
  const split = (cell: Cell, n: number) => {
    const { i, j, w, h } = cell
    const most = cells ? cells * PER_TILE : 2
    if (Math.max(w, h) <= most || (!cells && planar(heights, cell))) return void leaves.push({ cell, block: n })
    const [a, b] = [w > most ? w >> 1 : w, h > most ? h >> 1 : h]
    for (const [di, dw] of a < w ? [[0, a], [a, w - a]] : [[0, w]]) {
      for (const [dj, dh] of b < h ? [[0, b], [b, h - b]] : [[0, h]]) split({ i: i + di, j: j + dj, w: dw, h: dh }, n)
    }
  }
  // the outlines are cut to a wider area first, so that each block is clipped against few of their points
  const wider = block * 8
  const blocks: Class[][] = []
  for (let y = 0; y < deep; y += wider) {
    for (let x = 0; x < wide; x += wider) {
      const around = box({ x: x / PER_TILE, z: y / PER_TILE, w: wider / PER_TILE, d: wider / PER_TILE })
      const near = {
        explorable: intersect(map.explorable, around),
        zones: new Map([...map.zones].map(([kind, region]) => [kind, intersect(region, around)])),
      }
      for (let j = y; j < Math.min(y + wider, deep); j += block) {
        for (let i = x; i < Math.min(x + wider, wide); i += block) {
          const cell = { i, j, w: Math.min(block, wide - i), h: Math.min(block, deep - j) }
          const within = box({ x: i / PER_TILE, z: j / PER_TILE, w: cell.w / PER_TILE, d: cell.h / PER_TILE })
          split(cell, blocks.push(classes(near, within)) - 1)
        }
      }
    }
  }
  // every corner of a cell is also put on the edges of its neighbours, so that no gaps open between sizes
  const onRow = new Map<number, Set<number>>()
  const onCol = new Map<number, Set<number>>()
  const mark = (into: Map<number, Set<number>>, line: number, at: number) => {
    let set = into.get(line)
    if (!set) into.set(line, (set = new Set()))
    set.add(at)
  }
  for (const { cell: { i, j, w, h } } of leaves) {
    for (const x of [i, i + w]) {
      for (const y of [j, j + h]) {
        mark(onRow, y, x)
        mark(onCol, x, y)
      }
    }
  }
  const between = (set: Set<number>, from: number, to: number) => [...set].filter((v) => v >= from && v < to).sort((a, b) => a - b)
  const ringOf = ({ i, j, w, h }: Cell): Point[] => {
    const top = between(onRow.get(j)!, i, i + w).map((x): Point => [x, j])
    const right = between(onCol.get(i + w)!, j, j + h).map((y): Point => [i + w, y])
    const bottom = between(onRow.get(j + h)!, i + 1, i + w + 1).reverse().map((x): Point => [x, j + h])
    const left = between(onCol.get(i)!, j + 1, j + h + 1).reverse().map((y): Point => [i, y])
    return [...top, ...right, ...bottom, ...left].map(([x, y]) => [x / PER_TILE, y / PER_TILE])
  }

  const vertices: Point[] = []
  const seen = new Map<string, number>()
  const vertex = (x: number, z: number) => {
    const key = `${x},${z}`
    let n = seen.get(key)
    if (n === undefined) seen.set(key, (n = vertices.push([x, z]) - 1))
    return n
  }
  const mesh: Mesh = { vertices, triangles: [], walkable: [], zones: [] }
  const add = (outer: Point[], holes: Point[][], { kind, walkable }: Class) => {
    const vectors = (ring: Point[]) => ring.map(([x, z]) => new THREE.Vector2(x, z))
    const [contour, inner] = [vectors(outer), holes.map(vectors)]
    const faces = THREE.ShapeUtils.triangulateShape(contour, inner)
    const all = [...contour, ...inner.flat()]
    for (const face of faces) {
      const [a, b, c] = face.map((n) => vertex(all[n].x, all[n].y))
      const [[ax, az], [bx, bz], [cx, cz]] = [a, b, c].map((n) => vertices[n])
      const turn = (bx - ax) * (cz - az) - (cx - ax) * (bz - az)
      if (Math.abs(turn) < 1e-6) continue
      mesh.triangles.push(turn < 0 ? [a, b, c] : [a, c, b]) // wound so that they face up
      mesh.walkable.push(walkable)
      mesh.zones.push(kind)
    }
  }
  // the boxes round every side of an outline in each block: a cell that none reaches into is all of one class
  const sides = blocks.map((found) =>
    found.length < 2 ? [] : found.flatMap(({ region }) => region.flatMap((ring) => ring.map(([ax, az], k) => {
      const [bx, bz] = ring[(k + 1) % ring.length]
      return [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)]
    }))),
  )
  for (const { cell, block: n } of leaves) {
    const ring = ringOf(cell)
    const found = blocks[n]
    const [west, north] = [cell.i / PER_TILE, cell.j / PER_TILE]
    const [east, south] = [(cell.i + cell.w) / PER_TILE, (cell.j + cell.h) / PER_TILE]
    if (!sides[n].some(([ax, az, bx, bz]) => ax < east - 1e-6 && bx > west + 1e-6 && az < south - 1e-6 && bz > north + 1e-6)) {
      const [x, z] = [(west + east) / 2, (north + south) / 2]
      add(ring, [], found.length === 1 ? found[0] : (found.find((c) => contains(c.region, x, z)) ?? found[0]))
      continue
    }
    for (const part of found) for (const { outer, holes } of piecesOf(intersect([ring], part.region))) add(outer, holes, part)
  }
  return mesh
}

/** The mesh with the height of each node, in units. */
export function polygonOf(mesh: Mesh, heights: Heights) {
  return { ...mesh, heights: mesh.vertices.map(([x, z]) => heightAt(heights, x, z)) }
}
