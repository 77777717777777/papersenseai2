export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

/**
 * Cek apakah backend Flask hidup & bisa diakses. Dipakai buat nampilin
 * pesan yang jelas kalau lupa jalanin backend, bukan cuma "gagal fetch".
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/**
 * Kirim 1 file lembar jawaban ke backend buat dideteksi.
 * structure  = exam.structure  ({pilgan, isian, uraian})
 * answerKey  = exam.answerKey  (opsional, biar pilgan langsung dinilai)
 */
export async function prosesLembar(file, structure, answerKey) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('structure', JSON.stringify(structure));
  formData.append('answerKey', JSON.stringify(answerKey));

  const res = await fetch(`${API_BASE}/api/lembar/proses`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.error || `Gagal memproses (${res.status})`);
  }
  return data;
}
