/**
 * What the puddles reflect: the scene drawn once more, seen from under the ground. One picture does for all the
 * puddles in sight, as if they lay as high as the street under Bagus; each looks up its own height in it.
 */
import * as THREE from 'three'

const SHARE = 0.5 // of the screen's pixels each way

export class Mirror {
  private target = new THREE.WebGLRenderTarget(1, 1, { samples: 2, type: THREE.HalfFloatType })
  private camera = new THREE.PerspectiveCamera()
  private uniforms = {
    picture: { value: this.target.texture },
    look: { value: new THREE.Matrix4() },
    plane: { value: 0 },
    time: { value: 0 },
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
        float sheen = mix(0.14, 0.76, wet * wet);
        float cover = mix(0.55, 0.92, wet) * smoothstep(0.0, mix(0.45, 0.14, wet), deep);
        gl_FragColor = vec4(mix(mud, mirrored, sheen), cover);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })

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
    this.material.visible = false
    renderer.setRenderTarget(this.target)
    renderer.render(scene, c)
    renderer.setRenderTarget(null)
    this.material.visible = true
    renderer.shadowMap.autoUpdate = shadows
  }

  dispose() {
    this.target.dispose()
    this.material.dispose()
  }
}
