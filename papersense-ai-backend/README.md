# PaperSense AI — Backend

Flask API yang manggil model deteksi Roboflow kamu (`pls-3sdon`, YOLO11n) dan
mengubah hasil deteksinya jadi struktur pilgan/isian/uraian per nomor soal,
siap dipakai frontend React.

## Yang SUDAH disambungkan
- Upload gambar -> deteksi objek via Roboflow -> hasil ter-grouping per nomor soal
- Deteksi identitas (lokasi kolom identitas), pilgan (opsi terisi/kosong/ragu — termasuk
  auto-deteksi dobel-terisi jadi "ragu"), dan ada/tidaknya tulisan di isian & uraian
- Grading otomatis pilgan (benar/salah) kalau kunci jawaban dikirim dari frontend
- CORS ke frontend Vite (`localhost:5173`)

## Yang BELUM disambungkan (langkah berikutnya, bukan bug)
- **OCR tulisan tangan** — model Roboflow ini cuma object detection (lokasi + status
  kotak), bukan pembaca teks. Jadi:
  - Nama & nomor absen siswa di kolom identitas belum otomatis kebaca -> semua lembar
    akan masuk antrean "belum teridentifikasi" sampai OCR ditambahkan
  - Isi tulisan tangan di isian singkat & uraian juga belum otomatis kebaca (`detectedText`
    selalu `null`) — status yang dikirim cuma "ada tulisan" / "kosong"
  - Ini konsisten dengan rencana awal kamu yang OCR (TrOCR/EasyOCR) itu tahap terpisah

## Setup

```bash
cd papersense-ai-backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

`.env` sudah diisi dengan config kamu (project=`pls-3sdon`, mode=`model`). Kalau perlu
ganti, lihat `.env.example` untuk daftar variabelnya.

## Menjalankan

```bash
python app.py
```

Backend jalan di `http://localhost:5000`.

## Tes koneksi ke Roboflow (PENTING, lakukan ini duluan)

Buka browser atau `curl`:

```bash
curl http://localhost:5000/api/health              # cek config terbaca
curl http://localhost:5000/api/health/roboflow      # ping asli ke Roboflow
```

`/api/health/roboflow` mengirim gambar 2x2px ke Roboflow beneran. Kalau sukses,
kamu akan lihat `"status": "ok", "reachable": true`. Kalau gagal, `detail` akan
kasih tau alasannya.

### Troubleshooting kalau `/api/health/roboflow` gagal

| Gejala | Kemungkinan penyebab | Solusi |
|---|---|---|
| `403 Forbidden` | API key tidak match project, atau project belum dipublish di versi tersebut | Cek lagi di dashboard Roboflow tab **Deploy** pada versi model yang sudah di-train |
| `403 Forbidden` khusus mode `workflow` | Workflow belum diklik **Deploy** di editor, atau workflow pakai block berbayar | Buka editor workflow, pastikan sudah di-deploy |
| `404 Not Found` | `ROBOFLOW_PROJECT`/`ROBOFLOW_VERSION` salah ketik | Cek ulang slug persis dari URL project Roboflow |
| Timeout / connection error | Firewall/jaringan kantor-sekolah block domain Roboflow | Coba dari jaringan lain, atau hubungi admin jaringan |

Kalau mode `model` (default, `pls-3sdon/1`) tetap gagal terus setelah dicek semua di
atas, ganti `ROBOFLOW_MODE=workflow` di `.env` — backend ini sudah support dua-duanya
tanpa ubah kode lain.

## Endpoint

### `POST /api/lembar/proses`
Form-data:
- `file` — gambar JPG/PNG (wajib)
- `structure` — JSON string `{"pilgan": n, "isian": n, "uraian": n}` (wajib)
- `answerKey` — JSON string kunci jawaban (opsional, biar pilgan langsung dinilai)

Response: objek sheet siap pakai (`pilgan`, `isian`, `uraian`, `identityConfirmed`, `imageUrl`, dst).

## Kalau grouping hasilnya berantakan (nomor soal ketuker dll.)

Logic pengelompokan bulatan pilgan jadi nomor soal ada di `detection_mapper.py`,
berdasarkan asumsi layout grid lurus (baris = nomor soal, kolom kiri-kanan = A-D).
Kalau lembar jawaban asli kamu layoutnya beda (misal 2 kolom soal bersebelahan),
buka komentar di bagian atas file itu dan sesuaikan `ROW_Y_TOLERANCE` atau logic
`_cluster_rows`.
