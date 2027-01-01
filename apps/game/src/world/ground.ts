import type { Polygon } from '@padhang/terrain/polygonGround'
import type { Task, Told } from '@padhang/terrain/loadSvg'

/** What the worker sends: how far it is, and at the end the ground or why there is none. */
export type Message = { task: Task; done: number; total: number } | { polygon: Polygon } | { error: string }

const start = () => new Worker(new URL('./ground.worker.ts', import.meta.url), { type: 'module' })

/** Makes the ground of a saved map in a worker, so that the page goes on showing what is done while it is at it. */
export function shapeGround(text: string, told: Told, make: () => Worker = start): Promise<Polygon> {
  const worker = make()
  return new Promise<Polygon>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<Message>) => {
      if ('task' in data) return told(data.task, data.done, data.total)
      worker.terminate()
      if ('polygon' in data) resolve(data.polygon)
      else reject(new Error(data.error))
    }
    worker.onerror = (e) => {
      worker.terminate()
      reject(new Error(e.message))
    }
    worker.postMessage(text)
  })
}
