import { TASKS, type Task } from '@padhang/terrain/loadSvg'

/** What is prepared before the game starts, in order, as the loading screen tells it. */
export const STAGES = [
  { id: 'maps', title: 'Membaca peta', about: 'Ukuran, jalan, dan rumah di setiap tempat' },
  { id: 'ground', title: 'Membentuk tanah desa', about: 'Jalan, pekarangan, hutan, dan bukit batu dari garis kontur' },
  { id: 'village', title: 'Menata desa', about: 'Rumah, pagar, dan pohon di tempatnya' },
  { id: 'paths', title: 'Mencari jalan', about: 'Jalan keluar desa dan tempat Bagus mulai' },
  { id: 'models', title: 'Memuat bentuk 3D', about: 'Rumah, pohon, pagar, dan warga desa' },
  { id: 'open', title: 'Membuka desa', about: 'Peta kecil, lalu pemandangan pertama' },
] as const

export type Stage = (typeof STAGES)[number]['id']
/** `detail` says what is being done just now, and `share` how much of the stage is done, from 0 to 1. */
export type Progress = { stage: Stage; detail?: string; share?: number }
/** Told of each thing as it begins. Work on the page itself waits for it, so that the screen can show it first. */
export type Report = (progress: Progress) => Promise<void> | void

export const count = (n: number) => Math.floor(n).toLocaleString('id-ID')
const round = (done: number, total: number) => `putaran ${Math.min(Math.floor(done) + 1, total)} dari ${total}`

/** What is said of each task of the ground, and how long it takes on the village's map, in tenths of a second. */
const GROUND: Record<Task, { takes: number; says: (done: number, total: number) => string }> = {
  read: { takes: 1, says: () => 'Membaca gambar peta (SVG)' },
  heights: { takes: 22, says: (_, total) => `Menghitung tinggi tanah dari ${count(total)} garis kontur` },
  cut: { takes: 54, says: (done, total) => `Memotong garis yang bersilangan, ${round(done, total)}` },
  triangulate: { takes: 2, says: (done, total) => `Menyusun segitiga di sepanjang garis: ${count(done)} dari ${count(total)} sisi` },
  refine: { takes: 13, says: (done, total) => `Menghaluskan lereng, ${round(done, total)}` },
  zones: { takes: 5, says: (done, total) => `Menandai jenis tanah: ${count(done)} dari ${count(total)} segitiga` },
  raise: { takes: 50, says: (done, total) => `Mengangkat tepi jalan dan pekarangan: ${count(done)} dari ${count(total)} segitiga` },
}

export function groundProgress(task: Task, done: number, total: number): Progress {
  const takes = (tasks: readonly Task[]) => tasks.reduce((sum, t) => sum + GROUND[t].takes, 0)
  const before = takes(TASKS.slice(0, TASKS.indexOf(task)))
  const share = (before + GROUND[task].takes * (total ? done / total : 0)) / takes(TASKS)
  return { stage: 'ground', detail: GROUND[task].says(done, total), share }
}
