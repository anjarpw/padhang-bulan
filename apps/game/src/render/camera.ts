export type CameraSettings = {
  /** Degrees looking down: 0 is the horizon, 90 is straight down. Keep it below 90. */
  tilt: number
  /** Degrees clockwise: 0 looks north, 90 looks east. */
  turn: number
  /** How many tiles tall the view is at Bagus, on a screen of 16:9. Narrower ones are taller, see `viewHeightFor`. */
  viewHeight: number
  /** Lens angle in degrees. Small looks almost isometric. */
  fov: number
}

export type Direction = { x: number; y: number; z: number }

const rad = (degrees: number) => (degrees * Math.PI) / 180
const deg = (radians: number) => Math.round((radians * 1800) / Math.PI) / 10

/** Turns the direction the camera looks in (any length) into tilt and turn. */
export function anglesOf({ x, y, z }: Direction): Pick<CameraSettings, 'tilt' | 'turn'> {
  return { tilt: deg(Math.atan2(-y, Math.hypot(x, z))), turn: deg(Math.atan2(x, -z)) }
}

/** The direction the camera looks in, as a vector of length 1. */
export function directionOf({ tilt, turn }: Pick<CameraSettings, 'tilt' | 'turn'>): Direction {
  const flat = Math.cos(rad(tilt))
  return { x: Math.sin(rad(turn)) * flat, y: -Math.sin(rad(tilt)), z: -Math.cos(rad(turn)) * flat }
}

/** The direction the game camera looks in. Only the direction matters, not the length. */
export const GAME_DIRECTION: Direction = { x: 11.5, y: -40, z: -31.5 }
export const GAME_CAMERA: CameraSettings = { ...anglesOf(GAME_DIRECTION), viewHeight: 12, fov: 25 }

/**
 * Tiles drawn past each side of what the camera sees of flat ground at Bagus's height. It covers what stands
 * outside and reaches into the picture, as a tall tree or a shadow does, ground lower than his, and a step
 * that the camera has yet to catch up with.
 */
export const MARGIN = 8

export function cameraDistance({ viewHeight, fov }: CameraSettings): number {
  return viewHeight / (2 * Math.tan(rad(fov) / 2))
}

/** Where the camera sits, relative to the point it looks at. */
export function cameraOffset(s: CameraSettings): Direction {
  const distance = cameraDistance(s)
  const { x, y, z } = directionOf(s)
  return { x: -x * distance, y: -y * distance, z: -z * distance }
}

/**
 * How far the flat ground in view reaches, east to west or north to south, whichever is more. Infinite when the
 * camera sees the sky.
 */
function reachOf(s: CameraSettings, aspect: number): number {
  const [distance, half] = [cameraDistance(s), Math.tan(rad(s.fov) / 2)]
  const [down, level, turned, straight] = [Math.sin(rad(s.tilt)), Math.cos(rad(s.tilt)), Math.sin(rad(s.turn)), Math.cos(rad(s.turn))]
  const xs: number[] = []
  const zs: number[] = []
  for (const [right, up] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
    const falls = down - up * half * level // of the ray through this corner of the screen
    if (falls <= 0) return Infinity
    const far = (distance * down) / falls
    const [across, ahead] = [far * right * aspect * half, far * (level + up * half * down) - distance * level]
    xs.push(across * straight + ahead * turned)
    zs.push(across * turned - ahead * straight)
  }
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs))
}

/**
 * The view height for a screen of this shape, width over height: the ground in view reaches as far as it does at
 * 16:9, so that every screen stays within the same 3 blocks of ground each way.
 */
export function viewHeightFor(s: CameraSettings, aspect: number): number {
  const [widest, here] = [reachOf(s, 16 / 9), reachOf(s, aspect)]
  return Number.isFinite(widest) && Number.isFinite(here) ? (s.viewHeight * widest) / here : s.viewHeight
}

/** Quarter turns to add to a key press, so the up arrow walks away from the camera. */
export function keyQuarters(turn: number): number {
  return (Math.ceil(turn / 90 - 0.5) + 4) % 4
}
