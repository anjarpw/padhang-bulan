import * as THREE from 'three'
import { CHUNK, contains, hull, touches, visibleArea, widened, type Corners, type Rect, type Tile } from '@padhang/terrain/grid'
import type { Facing } from '../world/layout'
import type { PlacedObject, Region } from '../world/map'
import { LEVEL_HEIGHT } from '@padhang/terrain/terrain'
import { cameraDistance, cameraOffset, GAME_CAMERA, groundInView, headTilt, MARGIN, viewHeightFor, type CameraSettings } from './camera'
import { loadModel, MODELED } from './assets'
import { collisionBoxes } from './collisions'
import { buildBagus, buildObject, disposeObject, showRoof } from './models'
import { Character } from './Character'
import { Mirror } from './Mirror'
import { TALKING } from '../world/people'
import { Herd, HABITS, type Beast } from '../world/herd'
import { spotOn, type Spot, type Thing } from './spot'
import { SURFACE, type Shine } from './pasture'
import { buildPuddles, puddlesIn } from '@padhang/terrain/puddles'
import { buildDetail, scatterDetail } from '@padhang/terrain/scatter'
import { paintRock } from '@padhang/terrain/rockPaint'
import { buildGround, buildWater, contourPoints, DETAIL } from '@padhang/terrain/terrainMesh'

export type Mode = 'game' | 'debug'
export type Stats = { chunks: string; objects: string; cameraFits: boolean }

const TILE_SECONDS = 0.18 // to walk one tile
const STRIDE = 0.42 // seconds for two steps
const EIGHTH = Math.PI / 4
const TURN: Record<Facing, number> = { S: 0, SE: EIGHTH, E: 2 * EIGHTH, NE: 3 * EIGHTH, N: 4 * EIGHTH, NW: 5 * EIGHTH, W: 6 * EIGHTH, SW: 7 * EIGHTH }
/** Turns something towards an angle, the short way round. */
function turnTo(o: THREE.Object3D, angle: number, part: number) {
  o.rotation.y += Math.atan2(Math.sin(angle - o.rotation.y), Math.cos(angle - o.rotation.y)) * Math.min(1, part)
}

const OUTSIDE = new THREE.Color(0x10182c)
const NAMED = new Set(['house', 'deck', 'cave', 'bed', 'table', 'stove', 'rug'])
const INSET = { size: 0.3, margin: 16 }

/** Ground is built the first time it is needed. */
type Chunk = { area: Rect; ground: THREE.Mesh | null; water: THREE.Mesh | null; puddles: THREE.Mesh | null; detail: THREE.InstancedMesh[] | null }
type Point = { x: number; y: number; z: number }
type Item = { data: PlacedObject; model: THREE.Group | null; ghost: THREE.LineSegments | null; visible: boolean }
/** How deep an animal sinks into its pond, in units: a duck floats, and a pig lies in the mud. */
const DEEP = { pond: 0.1, mud: 0.17 }
const SINKING = 0.6 // units a second, in and out of the water

const GHOST = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1))

/** Draws the world. One scene, two cameras: the game's, and a map view from straight above. */
export class WorldView {
  private host: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private gameCamera = new THREE.PerspectiveCamera()
  private debugCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400)
  private sun = new THREE.DirectionalLight(0xfff0d0)
  private ambient = new THREE.HemisphereLight(0xffffff, 0x6b7a4a)
  private lantern = new THREE.PointLight(0xffd9a0, 0, 11, 1.3)
  private sky = new THREE.Color()
  /** Everything that belongs to the current region. */
  private world = new THREE.Group()
  private lines = new THREE.Group()
  private models = new Map<string, THREE.Object3D>()
  private closed = false
  private ghostMaterial = overlayMaterial(0x9fb0d8)
  private hero = new Character('bagus', buildBagus(), STRIDE, true)
  private people: { person: Character; name: string; at: Tile; rest: number }[] = []
  private bagus = this.hero.object
  private herds: { herd: Herd; animal: string; area: Rect; beasts: Character[] }[] = []
  private region!: Region
  private chunks: Chunk[] = []
  private items: Item[] = []
  private near = paintRock(new THREE.MeshLambertMaterial({ vertexColors: true }))
  private far = paintRock(new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x55607a }))
  private farWater = new THREE.MeshLambertMaterial({ color: 0x1d3a5c })
  private mirror = new Mirror()
  private puddled = true // whether a puddle was in sight in the last picture
  private overlay = new THREE.Group()
  /** The corners of the ground's triangles, a debug aid. */
  private vertices = new THREE.PointsMaterial({ color: 0x10182c, sizeAttenuation: false, depthTest: false, transparent: true })
  private showVertices = false
  private border = line(0xffffff)
  private footprint = line(0xffd23f)
  private hover: THREE.LineSegments
  private labels: CanvasRenderingContext2D
  private size = { w: 1, h: 1 }
  private center: Tile = { x: 0, z: 0 }
  /** What is drawn: the shape of the camera's view of the ground, and a margin around it. */
  private seen: Corners = []
  private floor = 0 // the height of the lowest land in view, in units
  private shown: Point = { x: 0, y: 0, z: 0 }
  private facing = 0
  private frame = 0
  private last = 0
  private observer: ResizeObserver

  mode: Mode = 'game'
  settings: CameraSettings = GAME_CAMERA
  /** How many tiles tall the debug map is. */
  span = 80
  onStats?: (s: Stats) => void

  constructor(host: HTMLElement, region: Region, start: Tile, facing: Facing) {
    this.host = host
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.setScissorTest(true)
    const canvas = document.createElement('canvas')
    canvas.className = 'labels'
    this.labels = canvas.getContext('2d')!
    host.append(this.renderer.domElement, canvas)

    this.debugCamera.up.set(0, 0, -1) // north is up on the map
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.normalBias = 0.04
    Object.assign(this.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 })
    this.scene.add(this.ambient, this.sun, this.sun.target, this.lantern, this.bagus, this.world)

    this.hover = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 0.05, 1)), overlayMaterial(0xffffff))
    this.hover.visible = false
    this.overlay.add(this.lines, this.border, this.footprint, this.hover)
    this.scene.add(this.overlay)

    this.load(region, start, facing)
    for (const name of MODELED) this.fetchModel(name)
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(host)
    this.resize()
    this.frame = requestAnimationFrame(this.tick)
  }

  /** Swaps the simple shapes for one .glb model, once that has loaded. */
  private async fetchModel(name: string) {
    const model = await loadModel(name)
    if (!model || this.closed) return
    const found = modelsIn(name, model.scene)
    for (const [key, object] of found) this.models.set(key, object)
    for (const i of this.items) {
      if (!found.has(i.data.model ?? i.data.kind) || !i.model) continue
      this.world.remove(i.model)
      disposeObject(i.model)
      i.model = null
    }
    this.updateVisible()
  }

  /** Replaces the whole map with another region. */
  load(region: Region, at: Tile, facing: Facing) {
    for (const c of this.chunks) {
      c.ground?.geometry.dispose()
      c.water?.geometry.dispose()
      c.puddles?.geometry.dispose()
      for (const mesh of c.detail ?? []) mesh.dispose()
    }
    for (const i of this.items) if (i.model) disposeObject(i.model)
    this.clearLines()
    this.world.clear()
    for (const { person } of this.people) person.dispose()
    for (const { beasts } of this.herds) for (const beast of beasts) beast.dispose()

    this.region = region
    const { land, spec } = region
    this.chunks = []
    for (let x = land.x; x < land.x + land.w; x += CHUNK) {
      for (let z = land.z; z < land.z + land.d; z += CHUNK) {
        const area = { x, z, w: Math.min(CHUNK, land.x + land.w - x), d: Math.min(CHUNK, land.z + land.d - z) }
        this.chunks.push({ area, ground: null, water: null, puddles: null, detail: null })
      }
    }
    this.people = (spec.people ?? []).map(({ model, name, at: tile, facing: way }) => {
      const { x, z } = tile
      const person = new Character(model, buildBagus(), STRIDE)
      person.object.position.set(x + 0.5, region.surfaceAt(x + 0.5, z + 0.5) * LEVEL_HEIGHT, z + 0.5)
      person.object.rotation.y = TURN[way]
      this.world.add(person.object)
      return { person, name, at: tile, rest: TURN[way] }
    })
    this.herds = (spec.pastures ?? []).map((pasture) => {
      const { animal, around, at: [mx, mz], radius: r } = pasture
      const herd = new Herd(pasture, region.objects.filter((o) => o.kind === around && o.at && Math.hypot(o.at.x - mx, o.at.z - mz) < r))
      const beasts = herd.animals.map((a, n) => {
        const beast = new Character(animal, new THREE.Group(), HABITS[animal].stride, false, n * 1.7)
        beast.object.position.set(a.x, this.footing(herd, a), a.z)
        this.world.add(beast.object)
        return beast
      })
      return { herd, animal, beasts, area: { x: mx - r, z: mz - r, w: 2 * r, d: 2 * r } }
    })
    this.items = region.objects.map((data) => ({ data, model: null, ghost: null, visible: false }))
    this.sky.set(spec.light.sky)
    this.sun.intensity = spec.light.sun
    this.ambient.intensity = spec.light.ambient
    this.lantern.intensity = spec.light.lantern ? 14 : 0
    this.setCenter(at, facing)
    this.shown = this.standingPoint(at)
    this.bagus.rotation.y = this.facing
    if (this.mode === 'debug') this.addLines()
  }

  setCenter(center: Tile, facing: Facing) {
    this.center = center
    this.facing = TURN[facing]
    this.updateVisible()
  }

  setMode(mode: Mode) {
    this.mode = mode
    if (mode === 'debug' && this.lines.children.length === 0) this.addLines()
    this.hover.visible = false
    this.updateVisible()
  }

  setVertices(show: boolean) {
    this.showVertices = show
  }

  setSettings(settings: CameraSettings) {
    this.settings = settings
    this.updateVisible()
  }

  /** The very place under a point on the map view, and what is there. */
  spotAt(clientX: number, clientY: number): Spot | null {
    const box = this.host.getBoundingClientRect()
    const [px, py] = [clientX - box.left, clientY - box.top]
    // the small picture of the game camera, in the corner, is not the map
    if (px > box.width * (1 - INSET.size) - INSET.margin && py > box.height * (1 - INSET.size) - INSET.margin) return null
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2((px / box.width) * 2 - 1, 1 - (py / box.height) * 2), this.debugCamera)

    const things: Thing[] = []
    for (const c of this.chunks) {
      // the small picture, drawn last, leaves the far ground hidden
      if (c.ground) c.ground.visible = true
      for (const mesh of [c.ground, c.water]) if (mesh) things.push({ object: mesh })
    }
    for (const { data, model, ghost, visible } of this.items) {
      const object = visible ? model : ghost
      if (!object) continue
      object.visible = true
      const at = data.at ?? { x: data.x + data.w / 2, z: data.z + data.d / 2 }
      things.push({ object, name: data.model ?? data.id, at, boxes: data.walkable ? [] : (data.solid ?? [data]) })
    }
    for (const { herd, animal, beasts } of this.herds) beasts.forEach((b, n) => things.push({ object: b.object, name: animal, at: herd.animals[n] }))
    for (const { person, name, at } of this.people) things.push({ object: person.object, name, at })
    return spotOn(ray, things)
  }

  /** The tile under a point on the page, in either camera. */
  tileAt(clientX: number, clientY: number): Tile | null {
    const box = this.host.getBoundingClientRect()
    const point = new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2)
    const tile = this.mode === 'game' ? this.pick(point) : this.pickFromAbove(point)
    const valid = tile && contains(this.region.spec.bounds, tile) ? tile : null
    this.hover.visible = valid !== null
    if (valid) this.hover.position.set(valid.x + 0.5, this.region.surfaceAt(valid.x + 0.5, valid.z + 0.5) * LEVEL_HEIGHT + 0.03, valid.z + 0.5)
    return valid
  }

  /** In the game view, hills cover what is behind them, so the ray has to hit the real ground. */
  private pick(point: THREE.Vector2): Tile | null {
    const ray = new THREE.Raycaster()
    ray.setFromCamera(point, this.gameCamera)
    const loaded = this.chunks.filter((c) => touches(c.area, this.seen))
    const targets: THREE.Object3D[] = loaded.flatMap((c) => c.ground ?? [])
    for (const i of this.items) if (i.data.kind === 'deck' && i.visible && i.model) targets.push(i.model)
    const hit = ray.intersectObjects(targets)[0]
    return hit ? { x: Math.floor(hit.point.x), z: Math.floor(hit.point.z) } : null
  }

  private pickFromAbove(point: THREE.Vector2): Tile | null {
    const hit = onPlane(point, this.debugCamera, 0)
    return hit && { x: Math.floor(hit.x), z: Math.floor(hit.z) }
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.closed = true
    this.hero.dispose()
    for (const { person } of this.people) person.dispose()
    for (const { beasts } of this.herds) for (const beast of beasts) beast.dispose()
    this.mirror.dispose()
    this.renderer.dispose()
    this.host.replaceChildren()
  }

  private build(c: Chunk) {
    c.ground = new THREE.Mesh(buildGround(this.region, c.area), this.near)
    c.ground.receiveShadow = c.ground.castShadow = true
    const dots = new THREE.Points(c.ground.geometry, this.vertices)
    dots.raycast = () => {} // a click has to hit the ground, not a dot
    c.ground.add(dots)
    this.world.add(c.ground)
    const surface = buildWater(this.region, c.area)
    if (surface) {
      c.water = new THREE.Mesh(surface, this.mirror.water)
      c.water.receiveShadow = true
      c.water.onBeforeRender = () => { this.puddled = true }
      this.world.add(c.water)
    }
    const puddles = buildPuddles(puddlesIn(this.region, c.area))
    if (puddles) {
      this.world.add((c.puddles = new THREE.Mesh(puddles, this.mirror.material)))
      c.puddles.onBeforeRender = () => { this.puddled = true }
    }
  }

  private addLines() {
    const { bounds } = this.region.spec
    this.lines.add(chunkLines(bounds), segments(contourPoints(this.region), 0xf4ead2, 0.6), segments(steepEdges(this.region), 0xff9d5c, 1))
    this.lines.add(segments(this.region.spec.exits.flatMap((e) => outline(e.area)), 0xff5fd2, 1))
    this.lines.add(segments(collisionBoxes(this.region), 0xff4040, 0.9))
  }

  private clearLines() {
    for (const l of this.lines.children) if (l instanceof THREE.LineSegments) l.geometry.dispose()
    this.lines.clear()
  }

  private ghostOf(data: PlacedObject) {
    const ghost = new THREE.LineSegments(GHOST, this.ghostMaterial)
    ghost.scale.set(data.w, data.height, data.d)
    ghost.position.set(data.x + data.w / 2, data.level * LEVEL_HEIGHT + data.height / 2, data.z + data.d / 2)
    // a click takes it as the block it outlines, not as its thin lines
    ghost.raycast = (ray, hits) => {
      const point = ray.ray.intersectBox(new THREE.Box3().setFromObject(ghost), new THREE.Vector3())
      if (point) hits.push({ distance: point.distanceTo(ray.ray.origin), point, object: ghost })
    }
    return ghost
  }

  /**
   * Grass, pebbles and scrub, too small to show on the far land, are kept only for the ground that is near.
   * They are added a few pieces at a time to stay smooth, the closest first.
   */
  private dress() {
    const away = (c: Chunk) => Math.hypot(c.area.x + c.area.w / 2 - this.center.x, c.area.z + c.area.d / 2 - this.center.z)
    const bare = this.chunks.filter((c) => !c.detail && touches(c.area, this.seen)).sort((a, b) => away(a) - away(b))
    for (const c of bare.slice(0, 2)) {
      c.detail = buildDetail(scatterDetail(this.region, c.area))
      for (const mesh of c.detail) this.world.add(mesh)
    }
  }

  private undress(c: Chunk) {
    for (const mesh of c.detail ?? []) {
      this.world.remove(mesh)
      mesh.dispose()
    }
    c.detail = null
  }

  /** What the camera sees of the ground and a margin around it, or a square of blocks when it sees the sky. */
  private look(): { view: Corners | null; seen: Corners } {
    const target = this.standingPoint(this.center)
    this.placeGameCamera(target)
    const { land } = this.region
    const found = groundInView((y) => this.cameraCorners(y), target.y, (x, z) => (contains(land, { x, z }) ? this.region.surfaceAt(x, z) * LEVEL_HEIGHT : null))
    const view = found && found.view
    this.floor = found ? found.floor : target.y
    if (view) return { view, seen: widened(view, MARGIN) }
    const { x, z, w, d } = visibleArea(this.center)
    return { view, seen: [[x, z], [x + w, z], [x + w, z + d], [x, z + d]] }
  }

  /** The virtualization rule: draw whatever has at least one tile in what is seen. */
  private updateVisible() {
    const { view, seen } = this.look()
    this.seen = seen
    for (const c of this.chunks) {
      const near = touches(c.area, seen)
      if (near && !c.ground) this.build(c)
      if (!near) this.undress(c)
    }
    for (const i of this.items) {
      i.visible = touches(i.data, seen)
      if (i.visible && !i.model) {
        i.model = buildObject(i.data, this.models.get(i.data.model ?? i.data.kind), (x, z) => this.region.heightAt(x, z))
        if (i.data.rim) this.shine(i.model)
        this.world.add(i.model)
      }
      if (i.model) i.model.visible = i.visible
      if (i.model && i.data.kind === 'house') showRoof(i.model, !(i.data.floored ?? [i.data]).some((r) => contains(r, { x: Math.floor(this.center.x + 0.5), z: Math.floor(this.center.z + 0.5) })))
    }
    setLine(this.border, seen)
    this.report(view !== null)
  }

  /** Lets the water of a pond, and wet mud, mirror what is around them. */
  private shine(model: THREE.Object3D) {
    model.traverse((o) => {
      const shine = o.userData.shine as Shine | undefined
      if (!(o instanceof THREE.Mesh) || !shine) return
      o.material = this.mirror[shine]
      o.onBeforeRender = () => { this.puddled = true }
    })
  }

  private report(cameraFits: boolean) {
    const loaded = this.chunks.filter((c) => touches(c.area, this.seen)).length
    this.onStats?.({
      chunks: `${loaded}/${this.chunks.length}`,
      objects: `${this.items.filter((i) => i.visible).length}/${this.items.length}`,
      cameraFits,
    })
  }

  /** The settings with the view height that suits the shape of the screen. */
  private fitted(): CameraSettings {
    return { ...this.settings, viewHeight: viewHeightFor(this.settings, this.size.w / this.size.h) }
  }

  private placeGameCamera(t: Point) {
    const settings = this.fitted()
    const { x, y, z } = cameraOffset(settings)
    const distance = cameraDistance(settings)
    const c = this.gameCamera
    c.fov = this.settings.fov
    c.aspect = this.size.w / this.size.h
    c.near = Math.max(0.5, distance - 60)
    c.far = distance + 90
    c.position.set(t.x + 0.5 + x, t.y + y, t.z + 0.5 + z)
    c.lookAt(t.x + 0.5, t.y, t.z + 0.5)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
  }

  /** What the game camera sees at Bagus's height, or null when it can see the horizon. */
  private cameraCorners(y: number): Corners | null {
    const hits = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([px, py]) => onPlane(new THREE.Vector2(px, py), this.gameCamera, y))
    return hits.every((h) => h !== null) ? hits.map((h) => [h.x, h.z]) : null
  }

  /** The height of an animal's feet, in units. */
  private footing(herd: Herd, a: Beast): number {
    const pond = herd.wades(a)
    if (!pond) return this.region.surfaceAt(a.x, a.z) * LEVEL_HEIGHT
    const kind = pond.kind as keyof typeof DEEP
    return pond.level! * LEVEL_HEIGHT + SURFACE[kind] - DEEP[kind]
  }

  /** Moves the herds that are near. The others wait, unseen. */
  private moveHerds(seconds: number, bagus: { x: number; z: number }) {
    for (const { herd, area, beasts } of this.herds) {
      const seen = touches(area, this.seen)
      if (seen) herd.update(seconds, bagus)
      beasts.forEach((beast, n) => {
        beast.object.visible = seen
        if (!seen) return
        const a = herd.animals[n]
        const { position, rotation } = beast.object
        const rise = this.footing(herd, a) - position.y
        position.set(a.x, position.y + Math.sign(rise) * Math.min(Math.abs(rise), SINKING * seconds), a.z)
        rotation.y = a.angle
        beast.update(seconds, a.moving)
      })
    }
  }

  private standingPoint(t: Tile): Point {
    return { x: t.x, y: this.region.surfaceAt(t.x + 0.5, t.z + 0.5) * LEVEL_HEIGHT, z: t.z }
  }

  private resize() {
    this.size = { w: Math.max(1, this.host.clientWidth), h: Math.max(1, this.host.clientHeight) }
    this.renderer.setSize(this.size.w, this.size.h)
    const ratio = Math.min(window.devicePixelRatio, 2)
    const canvas = this.labels.canvas
    canvas.width = this.size.w * ratio
    canvas.height = this.size.h * ratio
    this.labels.setTransform(ratio, 0, 0, ratio, 0, 0)
    this.updateVisible()
  }

  private tick = (now: number) => {
    const seconds = Math.min(0.25, (now - this.last) / 1000)
    const step = seconds / TILE_SECONDS
    this.last = now
    const [dx, dz] = [this.center.x - this.shown.x, this.center.z - this.shown.z]
    const part = Math.min(1, step / (Math.hypot(dx, dz) || 1)) // same speed in every direction
    const x = this.shown.x + dx * part
    const z = this.shown.z + dz * part
    turnTo(this.bagus, this.facing, step * 2.5)
    this.hero.update(seconds, Math.hypot(dx, dz) > 0.001)
    this.hero.raiseHead(headTilt(this.settings.turn, this.bagus.rotation.y))
    for (const { person, at, rest } of this.people) {
      const near = Math.hypot(x - at.x, z - at.z) <= TALKING
      turnTo(person.object, near ? Math.atan2(x - at.x, z - at.z) : rest, step) // they look at who comes to talk
      person.update(seconds, false)
    }
    this.moveHerds(seconds, { x: x + 0.5, z: z + 0.5 })
    this.shown = { x, y: this.region.surfaceAt(x + 0.5, z + 0.5) * LEVEL_HEIGHT, z }
    this.draw()
    this.frame = requestAnimationFrame(this.tick)
  }

  private draw() {
    const { w, h } = this.size
    const x = this.shown.x + 0.5
    const z = this.shown.z + 0.5
    const y = this.shown.y
    this.bagus.position.set(x, y, z)
    this.lantern.position.set(x, y + 2.4, z)
    this.sun.target.position.set(x, y, z)
    this.sun.position.set(x - 18, y + 32, z + 12)
    this.placeGameCamera(this.shown)
    this.dress()
    this.labels.clearRect(0, 0, w, h)
    if (this.mode === 'game') return this.render(this.gameCamera, false, 0, 0, w, h)

    this.prepareMap()
    const c = this.debugCamera
    c.top = this.span / 2
    c.bottom = -c.top
    c.right = c.top * (w / h)
    c.left = -c.right
    c.position.set(x, 200, z)
    c.lookAt(x, 0, z)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    const [level, below] = [this.cameraCorners(y), this.cameraCorners(Math.min(y, this.floor))]
    this.footprint.visible = level !== null && below !== null
    if (level && below) setLine(this.footprint, hull([...level, ...below]))
    this.render(c, true, 0, 0, w, h)

    const iw = Math.round(w * INSET.size)
    const ih = Math.round(h * INSET.size)
    this.render(this.gameCamera, false, w - iw - INSET.margin, INSET.margin, iw, ih)
    this.drawLabels(iw, ih)
  }

  /** The map view also needs the hidden parts. They are added a few at a time to stay smooth. */
  private prepareMap() {
    this.chunks.filter((c) => !c.ground).slice(0, 3).forEach((c) => this.build(c))
    for (const i of this.items) {
      if (!i.visible && !i.ghost) this.world.add((i.ghost = this.ghostOf(i.data)))
    }
  }

  private render(camera: THREE.Camera, debug: boolean, x: number, y: number, w: number, h: number) {
    this.overlay.visible = debug
    this.vertices.visible = this.showVertices // switched in debug mode, and stays on in the game
    const gap = h / (debug ? this.span : this.fitted().viewHeight) / DETAIL // pixels between two vertices
    this.vertices.size = gap < 5 ? 1 : 2 // bigger dots would black out a zoomed-out view
    this.scene.background = debug ? OUTSIDE : this.sky
    for (const i of this.items) if (i.ghost) i.ghost.visible = debug && !i.visible
    for (const c of this.chunks) {
      if (!c.ground) continue
      const loaded = touches(c.area, this.seen)
      c.ground.visible = loaded || debug
      c.ground.material = loaded ? this.near : this.far
      if (c.puddles) c.puddles.visible = loaded && !debug
      if (c.water) {
        c.water.visible = c.ground.visible
        c.water.material = loaded ? this.mirror.water : this.farWater
      }
    }
    this.mirror.show(!debug) // the map view looks from elsewhere
    if (camera === this.gameCamera && this.puddled) {
      this.puddled = false // until one is drawn again
      this.mirror.draw(this.renderer, this.scene, this.gameCamera, this.shown.y, w, h, this.last / 1000)
    }
    this.renderer.setViewport(x, y, w, h)
    this.renderer.setScissor(x, y, w, h)
    this.renderer.render(this.scene, camera)
  }

  private drawLabels(iw: number, ih: number) {
    const { w, h } = this.size
    const { bounds: b, exits } = this.region.spec
    const g = this.labels
    const scale = h / this.span
    const px = (x: number) => w / 2 + (x - this.shown.x - 0.5) * scale
    const pz = (z: number) => h / 2 + (z - this.shown.z - 0.5) * scale
    g.font = '12px ui-monospace, Consolas, monospace'
    const text = (s: string, x: number, y: number, color: string) => {
      g.lineWidth = 3
      g.strokeStyle = '#10182c'
      g.strokeText(s, x, y)
      g.fillStyle = color
      g.fillText(s, x, y)
    }
    g.textBaseline = 'top'
    if (scale >= 26) {
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const half = { x: w / 2 / scale, z: h / 2 / scale }
      for (let x = Math.max(b.x, Math.floor(this.shown.x - half.x)); x < Math.min(b.x + b.w, this.shown.x + half.x + 1); x++) {
        for (let z = Math.max(b.z, Math.floor(this.shown.z - half.z)); z < Math.min(b.z + b.d, this.shown.z + half.z + 1); z++) {
          text(this.region.surfaceAt(x + 0.5, z + 0.5).toFixed(1), px(x + 0.5), pz(z + 0.5), '#ffffff')
        }
      }
      g.textBaseline = 'top'
    }
    g.textAlign = 'left'
    if (scale < 26) for (let x = b.x; x < b.x + b.w; x += CHUNK) for (let z = b.z; z < b.z + b.d; z += CHUNK) text(`${x},${z}`, px(x) + 4, pz(z) + 4, '#ffffff')
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const { data } of this.items) {
      if (NAMED.has(data.kind)) text(`${data.id} ${data.x},${data.z} (${data.w}x${data.d})`, px(data.x + data.w / 2), pz(data.z + data.d / 2), '#ffe08a')
    }
    for (const e of exits) text(`→ ${e.to}`, px(e.area.x + e.area.w / 2), pz(e.area.z + e.area.d / 2) - 12, '#ff9be6')
    g.clearRect(w - iw - INSET.margin, h - ih - INSET.margin, iw, ih)
    g.strokeStyle = '#ffd23f'
    g.lineWidth = 2
    g.strokeRect(w - iw - INSET.margin, h - ih - INSET.margin, iw, ih)
    g.textAlign = 'left'
    text('Kamera game', w - iw - INSET.margin + 8, h - ih - INSET.margin + 14, '#ffd23f')
  }
}

/** A file is one model, except trees.glb and fences.glb, which hold several side by side. */
function modelsIn(name: string, scene: THREE.Group): Map<string, THREE.Object3D> {
  if (name !== 'trees' && name !== 'fences') return new Map([[name, scene]])
  const named: THREE.Object3D[] = []
  scene.traverse((o) => {
    if (/^([a-z]+_\d+x\d+|fence_[a-z]+_\d)$/.test(o.name)) named.push(o)
  })
  return new Map(named.map((o) => {
    o.position.set(0, 0, 0) // each model's own origin is where it stands
    return [o.name, o]
  }))
}

function onPlane(point: THREE.Vector2, camera: THREE.Camera, y: number): THREE.Vector3 | null {
  const ray = new THREE.Raycaster()
  ray.setFromCamera(point, camera)
  return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3())
}

function overlayMaterial(color: number) {
  return new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true })
}

/** As many as an outline may have: the hull of two views of the ground has no more. */
const CORNERS = 8

function line(color: number) {
  const l = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * CORNERS), 3)), overlayMaterial(color))
  l.frustumCulled = false
  l.renderOrder = 2
  return l
}

function setLine(l: THREE.LineLoop, corners: [number, number][]) {
  const position = l.geometry.getAttribute('position')
  corners.forEach(([x, z], i) => position.setXYZ(i, x, 0.1, z))
  position.needsUpdate = true
  l.geometry.setDrawRange(0, corners.length)
}

function chunkLines(b: Rect) {
  const points: number[] = []
  const [right, bottom] = [b.x + b.w, b.z + b.d]
  for (let x = b.x; x < right; x += CHUNK) points.push(x, 0.05, b.z, x, 0.05, bottom)
  for (let z = b.z; z < bottom; z += CHUNK) points.push(b.x, 0.05, z, right, 0.05, z)
  points.push(right, 0.05, b.z, right, 0.05, bottom, b.x, 0.05, bottom, right, 0.05, bottom)
  return segments(points, 0xffffff, 0.28)
}

function outline({ x, z, w, d }: Rect): number[] {
  const corners = [[x, z], [x + w, z], [x + w, z + d], [x, z + d]]
  return corners.flatMap(([ax, az], i) => [ax, 0.05, az, corners[(i + 1) % 4][0], 0.05, corners[(i + 1) % 4][1]])
}

/** Edges between two tiles Bagus could stand on, but not step between. */
function steepEdges(region: Region): number[] {
  const { bounds: b } = region.spec
  const points: number[] = []
  const check = (from: Tile, to: Tile, edge: number[]) => {
    if (region.standingLevel(from) !== null && region.standingLevel(to) !== null && !region.canStep(from, to)) points.push(...edge)
  }
  for (let x = b.x; x < b.x + b.w; x++) {
    for (let z = b.z; z < b.z + b.d; z++) {
      check({ x, z }, { x: x + 1, z }, [x + 1, 0.05, z, x + 1, 0.05, z + 1])
      check({ x, z }, { x, z: z + 1 }, [x, 0.05, z + 1, x + 1, 0.05, z + 1])
    }
  }
  return points
}

function segments(points: number[], color: number, opacity: number) {
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)), overlayMaterial(color))
  l.material.opacity = opacity
  return l
}
