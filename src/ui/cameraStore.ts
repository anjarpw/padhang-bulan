import { GAME_CAMERA, type CameraSettings } from '../render/camera'

const KEY = 'padhang-bulan/debug-camera'
const DEFAULTS = JSON.stringify(GAME_CAMERA)

/** Camera values tried out in debug mode. They are dropped when the game's own camera changes. */
export function loadCamera(): CameraSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    const complete = saved && Object.keys(GAME_CAMERA).every((k) => Number.isFinite(saved.camera?.[k]))
    return complete && saved.defaults === DEFAULTS ? saved.camera : GAME_CAMERA
  } catch {
    return GAME_CAMERA
  }
}

export function saveCamera(camera: CameraSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ defaults: DEFAULTS, camera }))
  } catch {
    // storage is blocked: the values just last until the page closes
  }
}
