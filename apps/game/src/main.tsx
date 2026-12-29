import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/styles.css'
import { loadModels } from './render/assets'
import App from './ui/App.tsx'
import Loading from './ui/Loading.tsx'
import type { Report } from './world/loading'
import { loadMaps, SPECS } from './world/regions'
import { applySizes } from './world/size'

async function read(path: string) {
  const response = await fetch(import.meta.env.BASE_URL + path)
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
  return new Uint8Array(await response.arrayBuffer())
}

const root = createRoot(document.getElementById('root')!)
/** Shows a stage, and waits until it is on screen: making the ground keeps the page busy. */
const report: Report = (progress) => {
  root.render(<Loading {...progress} />)
  return new Promise((shown) => setTimeout(shown, 50))
}

async function prepare() {
  await report({ stage: 'maps' })
  await applySizes(SPECS, read)
  await loadMaps(read, report)
  await loadModels((done, total) => void report({ stage: 'models', done, total }))
}

prepare().then(
  () => root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
  (e: Error) => root.render(<p role="alert">{e.message}</p>),
)
