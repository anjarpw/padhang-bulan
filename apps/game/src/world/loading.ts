/** What is prepared before the game starts, in order, as the loading screen tells it. */
export const STAGES = [
  { id: 'maps', title: 'Membaca peta', about: 'Ukuran, jalan, dan rumah di setiap tempat' },
  { id: 'ground', title: 'Membentuk tanah desa', about: 'Jalan, pekarangan, hutan, dan bukit batu dari garis kontur' },
  { id: 'village', title: 'Menata desa', about: 'Rumah, pagar, dan pohon di tempatnya' },
  { id: 'paths', title: 'Mencari jalan', about: 'Jalan keluar desa dan tempat Bagus mulai' },
  { id: 'models', title: 'Memuat bentuk 3D', about: 'Rumah, pohon, pagar, dan warga desa' },
] as const

export type Stage = (typeof STAGES)[number]['id']
export type Progress = { stage: Stage; done?: number; total?: number }
/** Told of each stage as it begins. The next one waits for it, so that the screen can show it first. */
export type Report = (progress: Progress) => Promise<void> | void
