import type { ModelErrorKind } from '../llm/model'

/** What the player is told when the model doesn't answer. */
export const TROUBLE: Record<ModelErrorKind, (model: string) => string> = {
  unreachable: () => 'Ollama tidak ditemukan di alamat ini. Pastikan Ollama sudah berjalan, dan izinkan akses jika browser memintanya.',
  forbidden: () => `Ollama berjalan, tetapi menolak situs ini. Tambahkan ${window.location.origin} ke OLLAMA_ORIGINS, lalu mulai ulang Ollama.`,
  model_missing: (model) => `Model ini belum terpasang. Jalankan: ollama pull ${model}`,
  bad_key: () => 'Kunci API tidak diterima. Periksa lagi kuncinya.',
  timeout: () => 'Model terlalu lama menjawab. Coba lagi, atau pilih model yang lebih kecil.',
  bad_response: () => 'Jawaban model tidak bisa dibaca. Coba model lain.',
}
