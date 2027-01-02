/**
 * What the puddles reflect: the scene drawn once more, seen from under the ground. One picture does for all the
 * puddles in sight, as if they lay as high as the street under Bagus; each looks up its own height in it.
 */
import * as THREE from 'three'

const SHARE = 0.5 // of the screen's pixels each way

/** How much of what is above it a river or a lake shows. */
const REFLECTED = '0.22'

export class Mirror {
  private target = new THREE.WebGLRenderTarget(1, 1, { samples: 2, type: THREE.HalfFloatType })
  private camera = new THREE.PerspectiveCamera()
  private uniforms = {
    picture: { value: this.target.texture },
    look: { value: new THREE.Matrix4() },
    plane: { value: 0 },
    time: { value: 0 },
    shown: { value: 1 },
  }
  readonly material = new THREE.ShaderMaterial({
    uniforms: this.uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      attribute float depth;
      attribute float soak;
      uniform mat4 look;
      uniform float plane;
      varying vec4 seen;
      varying vec2 at;
      varying float deep;
      varying float wet;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        at = world.xz;
        deep = depth;
        wet = soak;
        seen = look * vec4(world.x, 2.0 * plane - world.y, world.z, 1.0);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D picture;
      uniform float time;
      varying vec4 seen;
      varying vec2 at;
      varying float deep;
      varying float wet;
      void main() {
        vec2 ripple = vec2(sin(at.x * 9.0 + at.y * 4.0 + time * 1.3), sin(at.y * 11.0 - at.x * 3.0 + time * 1.1)) * 0.0012;
        vec3 mirrored = texture2D(picture, seen.xy / seen.w * 0.5 + 0.5 + ripple).rgb;
        vec3 mud = vec3(0.07, 0.055, 0.04);
        // a damp street is darker, with only a sheen of what is above it, and dries towards its edge
        float sheen = mix(0.12, 0.66, wet * wet);
        // a shallow one is seen through: only deep water hides the street
        float cover = mix(0.3, 0.88, smoothstep(0.4, 0.95, wet)) * smoothstep(0.0, mix(0.4, 0.14, wet), deep);
        gl_FragColor = vec4(mix(mud, mirrored, sheen), cover);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })

  /**
   * The water of rivers and lakes: lit like the ground, with a little of what is above it on slow ripples, and
   * where it runs, streaks that drift downstream. Each corner tells which way in `flow`.
   */
  readonly water = this.waters()

  private waters() {
    const material = new THREE.MeshLambertMaterial({ color: 0x4a9fc0, vertexColors: true, transparent: true, opacity: 0.82 })
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec2 flow;
          uniform mat4 look;
          uniform float plane;
          varying vec4 seen;
          varying vec2 at;
          varying vec2 runs;`)
        .replace('#include <fog_vertex>', `#include <fog_vertex>
          vec4 world = modelMatrix * vec4(transformed, 1.0);
          at = world.xz;
          runs = flow;
          seen = look * vec4(world.x, 2.0 * plane - world.y, world.z, 1.0);`)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D picture;
          uniform float time;
          uniform float shown;
          varying vec4 seen;
          varying vec2 at;
          varying vec2 runs;
          float chance(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = smoothstep(0.0, 1.0, fract(p));
            return mix(mix(chance(i), chance(i + vec2(1.0, 0.0)), f.x), mix(chance(i + vec2(0.0, 1.0)), chance(i + 1.0), f.x), f.y);
          }
          /* noise drawn out along a way */
          float streak(vec2 p, vec2 way) {
            float sum = 0.0;
            for (int k = 0; k < 5; k++) sum += noise((p - way * float(k) * 0.28) * 2.4);
            return sum / 5.0;
          }`)
        .replace('#include <opaque_fragment>', `
          vec2 slope = vec2(sin(at.x * 2.3 + at.y * 1.3 + time * 0.9), sin(at.y * 2.9 - at.x * 1.1 + time * 0.8));
          vec3 mirrored = texture2D(picture, seen.xy / seen.w * 0.5 + 0.5 + slope * 0.003).rgb;
          outgoingLight = mix(outgoingLight, mirrored, ${REFLECTED} * shown);
          float pace = length(runs);
          if (pace > 0.01) {
            vec2 way = runs / pace;
            /* two drifts that take turns, so that neither is ever drawn far out of shape */
            float a = fract(time * 0.45), b = fract(time * 0.45 + 0.5);
            float drift = mix(streak(at - way * a * 2.6, way), streak(at - way * b * 2.6 + 17.0, way), abs(1.0 - 2.0 * a));
            float line = smoothstep(0.54, 0.74, drift) * pace;
            outgoingLight += vec3(0.11, 0.14, 0.16) * line;
            diffuseColor.a = mix(diffuseColor.a, 1.0, line * 0.5);
          }
          #include <opaque_fragment>`)
    }
    return material
  }

  /** The clear water of a pond: what is above it over what lies under it, with slow ripples and a glitter of sun. */
  readonly pond = this.sheet(/* glsl */ `
      vec2 slope = vec2(
        sin(at.x * 3.1 + at.y * 1.7 + time * 0.9) + 0.6 * sin(at.x * 7.3 - at.y * 5.1 - time * 1.4),
        sin(at.y * 3.7 - at.x * 1.3 + time * 0.8) + 0.6 * sin(at.y * 8.1 + at.x * 4.7 + time * 1.2));
      vec3 mirrored = texture2D(picture, spot + slope * 0.0016).rgb;
      vec3 tint = vec3(0.16, 0.5, 0.58);
      float sheen = (0.5 + 0.05 * slope.x) * shown;
      float haze = 0.3 * (1.0 - sheen);
      float glint = smoothstep(0.93, 1.0, noise(at * 5.0 + time * 0.35) * (0.8 + 0.2 * slope.y)) * 0.5 * shown;
      float cover = sheen + haze;
      gl_FragColor = vec4((mirrored * sheen + tint * haze) / cover + glint, cover);`)

  /** The shine of wet mud: blurred, and only where it is wet enough. The mud itself is drawn under it. */
  readonly mud = this.sheet(/* glsl */ `
      vec2 bump = (vec2(noise(at * 4.0), noise(at * 4.0 + 31.0)) - 0.5) * 0.02;
      vec3 mirrored = vec3(0.0);
      for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) mirrored += texture2D(picture, spot + bump + vec2(float(i), float(j)) * 0.0035).rgb;
      mirrored /= 25.0;
      float wet = smoothstep(0.2, 0.8, 0.6 * noise(at * 1.1) + 0.4 * noise(mat2(0.8, 0.6, -0.6, 0.8) * at * 2.3 + 9.0));
      gl_FragColor = vec4(mirrored * vec3(1.0, 0.94, 0.86), mix(0.1, 0.42, wet) * shown);`)

  /** A level surface that mirrors. `body` colours it from `picture`, at `spot`, for the place `at`. */
  private sheet(body: string) {
    return new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform mat4 look;
        uniform float plane;
        varying vec4 seen;
        varying vec2 at;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          at = world.xz;
          seen = look * vec4(world.x, 2.0 * plane - world.y, world.z, 1.0);
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D picture;
        uniform float time;
        uniform float shown;
        varying vec4 seen;
        varying vec2 at;
        float chance(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = smoothstep(0.0, 1.0, fract(p));
          return mix(mix(chance(i), chance(i + vec2(1.0, 0.0)), f.x), mix(chance(i + vec2(0.0, 1.0)), chance(i + 1.0), f.x), f.y);
        }
        void main() {
          vec2 spot = seen.xy / seen.w * 0.5 + 0.5;
          ${body}
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  }

  /** Whether the ponds mirror anything. Off, they are plain water and mud. */
  show(on: boolean) {
    this.uniforms.shown.value = on ? 1 : 0
  }

  /** Draws what is seen in water that lies at height `y`. */
  draw(renderer: THREE.WebGLRenderer, scene: THREE.Scene, from: THREE.PerspectiveCamera, y: number, w: number, h: number, seconds: number) {
    const ratio = renderer.getPixelRatio() * SHARE
    const [width, height] = [Math.max(1, Math.round(w * ratio)), Math.max(1, Math.round(h * ratio))]
    if (this.target.width !== width || this.target.height !== height) this.target.setSize(width, height)
    const c = this.camera
    const [at, ahead] = [from.position, from.getWorldDirection(new THREE.Vector3())]
    c.position.set(at.x, 2 * y - at.y, at.z)
    c.lookAt(at.x + ahead.x, c.position.y - ahead.y, at.z + ahead.z)
    c.projectionMatrix.copy(from.projectionMatrix)
    c.updateMatrixWorld()
    this.uniforms.look.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    this.uniforms.plane.value = y
    this.uniforms.time.value = seconds % 1000

    // nothing under the water is seen in it: the near side of the view is laid along its surface
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y).applyMatrix4(c.matrixWorldInverse)
    const cut = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
    const e = c.projectionMatrix.elements
    const corner = new THREE.Vector4((Math.sign(cut.x) + e[8]) / e[0], (Math.sign(cut.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14])
    cut.multiplyScalar(2 / cut.dot(corner))
    e[2] = cut.x
    e[6] = cut.y
    e[10] = cut.z + 1
    e[14] = cut.w
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert()

    const shadows = renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate = false // the ones of the last picture do
    const surfaces = [this.material, this.pond, this.mud, this.water]
    for (const m of surfaces) m.visible = false
    renderer.setRenderTarget(this.target)
    renderer.render(scene, c)
    renderer.setRenderTarget(null)
    for (const m of surfaces) m.visible = true
    renderer.shadowMap.autoUpdate = shadows
  }

  dispose() {
    this.target.dispose()
    for (const m of [this.material, this.pond, this.mud, this.water]) m.dispose()
  }
}
