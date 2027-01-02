/**
 * Stones painted on the ground where it is steep, as they show in a dug bank. Each is solid, of one shade of the layers,
 * and lies across them wherever it fell. It is a pattern only, laid by the ground's material where the ground's `rock`
 * says.
 */
import * as THREE from 'three'
import { randomAt } from './random'
import { BAND, SHADES } from './strata'
import { LEVEL_HEIGHT } from './terrain'

const [WIDE, HIGH] = [1024, 320] // pixels
const ACROSS = 12 // tiles along the ground that one repeat covers
const LAYER = BAND * LEVEL_HEIGHT // units a layer is high
const UP = 2 * SHADES.length // layers that one repeat covers: two turns of their shades, so that both stay in step
const SMALL = [0.13, 0.084] // half across in tiles, and half high in units, of the smallest stone
const BIGGEST = 3 // times the smallest
const COVER = 0.3 // of the painting is stone
const APART = 1.25 // times their sizes that two stones keep from each other, at least
const STEP = 50 // in the painting, one shade on from the first

type Stone = { x: number; y: number; wide: number; high: number; turns: [number, number]; shade: number; from: number }

/** The shorter way from one place to another that repeats every `turn`. */
const round = (d: number, turn: number) => d - Math.round(d / turn) * turn

/** Stones strewn over one repeat, in pixels: many small and few big, none touching another. */
function strewn(): Stone[] {
  const random = randomAt(311, -97)
  random() // the first numbers from a small seed are alike
  const [across, up] = [(SMALL[0] * WIDE) / ACROSS, (SMALL[1] * HIGH) / (UP * LAYER)]
  const sizes: number[] = []
  for (let covered = 0; covered < COVER * WIDE * HIGH; covered += Math.PI * across * up * sizes[sizes.length - 1] ** 2) {
    sizes.push(1 + (BIGGEST - 1) * random() ** 2)
  }
  const found: Stone[] = []
  // the big ones first, while there is still room for them
  for (const size of sizes.sort((a, b) => b - a)) {
    const squat = 0.88 + 0.26 * random()
    const [wide, high] = [across * size * squat, (up * size) / squat]
    for (let tries = 0; tries < 200; tries++) {
      const [x, y] = [random() * WIDE, random() * HIGH]
      if (found.some((o) => Math.hypot(round(x - o.x, WIDE) / (wide + o.wide), round(y - o.y, HIGH) / (high + o.high)) < APART)) continue
      // a shade that no layer behind it has, or part of it would not be seen
      const behind = new Set<number>()
      const layer = HIGH / UP
      for (let n = Math.floor((y - 1.2 * high) / layer); n <= Math.floor((y + 1.2 * high) / layer); n++) behind.add(((n % SHADES.length) + SHADES.length) % SHADES.length)
      const others = SHADES.map((_, n) => n).filter((n) => !behind.has(n))
      found.push({ x, y, wide, high, turns: [random() * Math.PI * 2, random() * Math.PI * 2], shade: others[Math.floor(random() * others.length)] ?? 0, from: Math.floor(random() * 255) })
      break
    }
  }
  return found
}

/**
 * The pattern, which repeats without a seam. Red is 255 on a stone and 0 off it, green says which of the layers' shades
 * the stone has, and blue how steep the ground has to be for it to show.
 */
export function rockTexture(): THREE.DataTexture {
  const data = new Uint8Array(WIDE * HIGH * 4)
  for (let n = 3; n < data.length; n += 4) data[n] = 255
  const nearest = new Float32Array(WIDE * HIGH).fill(Infinity)
  for (const stone of strewn()) {
    // on the stone and a little round it: a pixel off a stone goes with the nearest, so that its edge keeps its shade
    const [reachX, reachY] = [Math.ceil(1.5 * stone.wide), Math.ceil(1.5 * stone.high)]
    for (let j = Math.floor(stone.y) - reachY; j <= stone.y + reachY; j++) {
      for (let i = Math.floor(stone.x) - reachX; i <= stone.x + reachX; i++) {
        const [x, y] = [(i + 0.5 - stone.x) / stone.wide, (j + 0.5 - stone.y) / stone.high]
        const angle = Math.atan2(y, x)
        const far = Math.hypot(x, y) / (1 + 0.1 * Math.sin(3 * angle + stone.turns[0]) + 0.05 * Math.sin(5 * angle + stone.turns[1]))
        const at = ((j + HIGH) % HIGH) * WIDE + ((i + WIDE) % WIDE)
        if (far >= nearest[at]) continue
        nearest[at] = far
        data.set([far < 1 ? 255 : 0, stone.shade * STEP, stone.from], at * 4)
      }
    }
  }
  const texture = new THREE.DataTexture(data, WIDE, HIGH)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

let painting: THREE.DataTexture | undefined

/** Teaches a ground material to show the stones. Ground without a `rock` attribute stays as it was. */
export function paintRock<M extends THREE.Material>(material: M): M {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rockMap = { value: (painting ??= rockTexture()) }
    shader.uniforms.rockShades = { value: SHADES.map((hex) => new THREE.Color(hex)) }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float rock;\nvarying float vRock;\nvarying vec3 vRockAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRock = rock;\nvRockAt = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D rockMap;\nuniform vec3 rockShades[${SHADES.length}];\nvarying float vRock;\nvarying vec3 vRockAt;`)
      // laid on from the side the face looks to, and never mixed with what is under it but along its very edge
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec3 facing = abs(normalize(cross(dFdx(vRockAt), dFdy(vRockAt))));
          float across = facing.x * facing.x > facing.z * facing.z * 1.2 ? vRockAt.z : vRockAt.x;
          vec4 stone = texture2D(rockMap, vec2(across / ${ACROSS.toFixed(1)}, vRockAt.y / ${(UP * LAYER).toFixed(4)}));
          float edge = fwidth(stone.r) * 0.5 + 0.001;
          float solid = smoothstep(0.5 - edge, 0.5 + edge, stone.r) * step(stone.b + 0.002, vRock);
          float shade = min(floor(stone.g * ${(255 / STEP).toFixed(4)} + 0.5), ${(SHADES.length - 1).toFixed(1)});
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * rockShades[int(shade)], solid);
        }`,
      )
  }
  return material
}
