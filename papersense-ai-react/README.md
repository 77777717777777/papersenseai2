# PaperSense AI — Frontend

React + Vite + Tailwind, built langsung dari hasil brainstorming (8 tahap alur, state connected).

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Struktur alur (sesuai brainstorming final)

0. **Beranda** — daftar ujian berjalan + status tahap terakhir
1. **Setup Ujian** — mapel, kelas, jenis ujian
2. **Struktur Soal** — jumlah soal Pilgan/Isian/Uraian (fleksibel, bukan hardcoded)
3. **Kunci Jawaban** — sub-tab per jenis soal, jumlah baris otomatis ikut Struktur Soal
4. **Upload Lembar Jawaban** — toggle single/batch upload, simulasi progress AI
5. **Koreksi** — 3 antrean (Identitas / Pilgan Ragu / Isian & Uraian), status benar/salah/sebagian — BELUM ada poin
6. **Pembobotan & Nilai** — set poin per jenis soal, hitung nilai sekali di akhir (terpisah dari koreksi, sesuai revisi)
7. **Hasil & Analitik** — KPI cards, 1 tabel item analysis gabungan, highlight "Perlu Perhatian Guru", daftar nilai siswa sortable
8. **Export** — CSV + print report

## State management

Semua state ada di `src/context/ExamContext.jsx` — single source of truth yang dipakai semua halaman. Data siswa/lembar di-seed dengan random generator deterministik (mirip mock lama), tapi sekarang bentuknya sesuai 3 jenis soal (pilgan/isian/uraian) bukan cuma pilgan.

Sidebar mengunci tahap berikutnya sampai tahap sebelumnya selesai (mengikuti alur linear dari brainstorming), dan ada indikator titik kuning di "Pembobotan & Nilai" kalau koreksi belum selesai.

## Desain

- Font: Lexend (heading) + Inter (body/data)
- Warna: biru pastel `#EAF2FD` sebagai dasar, aksen primary `#3E6FDB`, plus teal/amber/rose pastel untuk status benar/ragu/salah
- Signature element: motif "dog-ear" (sudut terlipat kertas) di kartu lembar jawaban, tekstur scan-line halus di area upload/preview — mengingatkan ke kertas ujian fisik

## Menyambungkan ke backend Flask asli

Ganti seed generator di `ExamContext.jsx` dengan fetch ke endpoint Flask (`/api/scanner/upload`, `/api/students`, dst) begitu model CV-nya siap — bentuk data sudah disesuaikan supaya gampang di-mapping.
