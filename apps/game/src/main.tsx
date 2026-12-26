import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/styles.css'
import App from './ui/App.tsx'
import { loadMaps, SPECS } from './world/regions'
import { applySizes } from './world/size'

async function read(path: string) {
  const response = await fetch(import.meta.env.BASE_URL + path)
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
  return new Uint8Array(await response.arrayBuffer())
}

const root = createRoot(document.getElementById('root')!)
applySizes(SPECS, read).then(() => loadMaps(read)).then(
  () => root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
  (e: Error) => root.render(<p role="alert">{e.message}</p>),
)
