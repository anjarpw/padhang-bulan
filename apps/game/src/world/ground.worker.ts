/** Makes the ground of one saved map, away from the page. */
import { polygonFromSvg } from '@padhang/terrain/loadSvg'
import type { Message } from './ground'

const BETWEEN = 80 // milliseconds, at least, between two tellings of the same task

const send = (message: Message) => postMessage(message)

onmessage = ({ data }: MessageEvent<string>) => {
  let [was, last] = ['', 0]
  try {
    const polygon = polygonFromSvg(data, (task, done, total) => {
      const now = performance.now()
      if (task === was && now - last < BETWEEN) return
      ;[was, last] = [task, now]
      send({ task, done, total })
    })
    send({ polygon })
  } catch (e) {
    send({ error: e instanceof Error ? e.message : String(e) })
  }
}
