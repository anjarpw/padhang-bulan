export type CameraSettings = {
  /** Degrees looking down: 0 is the horizon, 90 is straight down. Keep it below 90. */
  tilt: number
  /** Degrees clockwise: 0 looks north, 90 looks east. */
  turn: number
  /** How many tiles tall the view is at Bagus. */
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
export const GAME_DIRECTION: Direction = { x: 14.2, y: -40, z: -30.4 }
export const GAME_CAMERA: CameraSettings = { ...anglesOf(GAME_DIRECTION), viewHeight: 15, fov: 20 }

export function cameraDistance({ viewHeight, fov }: CameraSettings): number {
  return viewHeight / (2 * Math.tan(rad(fov) / 2))
}

/** Where the camera sits, relative to the point it looks at. */
export function cameraOffset(s: CameraSettings): Direction {
  const distance = cameraDistance(s)
  const { x, y, z } = directionOf(s)
  return { x: -x * distance, y: -y * distance, z: -z * distance }
}

/** Quarter turns to add to a key press, so the up arrow walks away from the camera. */
export function keyQuarters(turn: number): number {
  return (Math.ceil(turn / 90 - 0.5) + 4) % 4
}
