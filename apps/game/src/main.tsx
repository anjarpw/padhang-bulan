import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/styles.css'
import { loadModels } from './render/assets'
import App from './ui/App.tsx'
import Loading from './ui/Loading.tsx'
import { pictureSteps } from './ui/mapDrawing'
import { count, type Report } from './world/loading'
import { shapeGround } from './world/ground'
import { loadMaps, regionOf, SPECS } from './world/regions'
import { applySizes } from './world/size'

async function read(path: string) {
  const response = await fetch(import.meta.env.BASE_URL + path)
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
  return new Uint8Array(await response.arrayBuffer())
}

const root = createRoot(document.getElementById('root')!)
/** Shows what is being done, and waits until it is on screen: what follows may keep the page busy. */
const report: Report = (progress) => {
  root.render(<Loading {...progress} />)
  return new Promise((shown) => setTimeout(shown, 20))
}

const DRAWING = 0.9 // of the last stage; the rest is the first view of the world

/** What the game would otherwise do unseen as it opens: the little map, which takes long for the village. */
async function openVillage() {
  const village = regionOf('desa')
  const triangles = village.spec.faces?.length ?? 0
  const steps = pictureSteps(village)
  let told = -Infinity
  for (let share = 0, step = steps.next(); !step.done; step = steps.next()) {
    share = step.value
    if (performance.now() - told < 100) continue
    await report({ stage: 'open', detail: `Menggambar peta kecil: ${count(share * triangles)} dari ${count(triangles)} segitiga`, share: share * DRAWING })
    told = performance.now()
  }
  await report({ stage: 'open', detail: 'Menyiapkan pemandangan pertama', share: DRAWING })
}

async function prepare() {
  await report({ stage: 'maps', detail: 'Membaca ukuran tiap tempat' })
  await applySizes(SPECS, read)
  await loadMaps(read, report, shapeGround)
  await loadModels((done, total, detail) => report({ stage: 'models', detail, share: done / total }))
  await openVillage()
}

prepare().then(
  () => root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
  (e: Error) => root.render(<p role="alert">{e.message}</p>),
)
