"""
Ubah raw predictions dari Roboflow (list of {x, y, width, height, confidence, class})
jadi struktur per-nomor-soal yang bentuknya sama persis dengan `sheet` di
ExamContext.jsx (frontend): { pilgan: [...], isian: [...], uraian: [...] }.

PENTING - layout lembar jawaban pilgan:
Berdasarkan foto lembar jawaban asli, 1 BARIS berisi BANYAK nomor soal
sekaligus (misal 5-7 soal per baris), masing-masing dengan 4 bubble (a,b,c,d)
sendiri, disusun berdampingan. BUKAN "1 baris = 1 soal, kolom = opsi A-D".

Makanya grouping pilgan dilakukan 2 tingkat:
  1. Kelompokkan bubble by baris (y berdekatan) -> _cluster_rows
  2. Di dalam tiap baris, pecah lagi jadi grup-per-soal berdasar jarak-x
     antar bubble (gap kecil = bubble opsi yang sama, gap besar = mulai
     soal baru) -> _split_row_into_questions
  3. Urutan grup dalam baris (kiri->kanan) + urutan baris (atas->bawah)
     menentukan nomor soal urut 1, 2, 3, ...

ASUMSI LAIN yang perlu kamu cek ke dataset aslimu:
1. Nama class di model: isian_identitas, pg_terisi, pg_kosong,
   coretan_ragu, jawaban_teks, jawaban_kosong.
2. Tiap soal pilgan diasumsikan punya persis 4 opsi (a,b,c,d) berdekatan.
   Kalau ada soal dengan jumlah opsi beda, sesuaikan OPTIONS_PER_QUESTION.
3. Isian Singkat dan Uraian sama-sama pakai class jawaban_teks/jawaban_kosong
   (model ga bedain dua ini) - jadi nomor soal isian vs uraian ditentukan dari
   URUTAN POSISI (atas ke bawah): N box pertama = isian, sisanya = uraian,
   sesuai jumlah dari Tahap Struktur Soal.
4. Model ini cuma OBJECT DETECTION (lokasi + status kotak/isi-kosong), BUKAN
   pembaca tulisan tangan. `detectedText` sengaja None - butuh OCR terpisah
   (langkah berikutnya, belum disambungkan di sini).
"""

IDENTITAS_CLASS = "isian_identitas"
PILGAN_CLASSES = {"pg_terisi", "pg_kosong", "coretan_ragu"}
TEXT_CLASSES = {"jawaban_teks", "jawaban_kosong"}

# Toleransi jarak y (px) buat nganggep beberapa box itu "1 baris yang sama".
ROW_Y_TOLERANCE = 25

# Berapa opsi per soal pilgan (a,b,c,d = 4). Ganti kalau lembar jawabanmu beda.
OPTIONS_PER_QUESTION = 4

OPTION_LETTERS = ["A", "B", "C", "D", "E"]


def _cluster_rows(boxes, y_tol=ROW_Y_TOLERANCE):
    """Kelompokkan box jadi baris berdasar y, urutkan tiap baris kiri->kanan,
    urutkan baris atas->bawah."""
    rows = []
    for b in sorted(boxes, key=lambda b: b["y"]):
        placed = False
        for row in rows:
            if abs(row[0]["y"] - b["y"]) <= y_tol:
                row.append(b)
                placed = True
                break
        if not placed:
            rows.append([b])
    for row in rows:
        row.sort(key=lambda b: b["x"])
    rows.sort(key=lambda row: sum(b["y"] for b in row) / len(row))
    return rows


def _split_row_into_questions(row, options_per_question=OPTIONS_PER_QUESTION):
    """Pecah 1 baris (yang berisi banyak soal) jadi grup-per-soal berdasar
    jarak-x antar bubble. Gap antar-bubble dalam 1 soal jauh lebih kecil
    daripada gap antara soal satu ke soal berikutnya."""
    if len(row) <= options_per_question:
        return [row]

    gaps = [row[i + 1]["x"] - row[i]["x"] for i in range(len(row) - 1)]
    if not gaps:
        return [row]

    # Gap "dalam soal" biasanya konsisten & kecil; gap "antar soal" jauh
    # lebih besar. Pakai median gap sebagai baseline, gap > 1.8x median
    # dianggap batas antar soal.
    sorted_gaps = sorted(gaps)
    median_gap = sorted_gaps[len(sorted_gaps) // 2]
    threshold = median_gap * 1.8 if median_gap > 0 else float("inf")

    groups = [[row[0]]]
    for i in range(1, len(row)):
        gap = row[i]["x"] - row[i - 1]["x"]
        if gap > threshold and len(groups[-1]) >= 1:
            groups.append([row[i]])
        else:
            groups[-1].append(row[i])
    return groups


def _group_pilgan(boxes, expected_count, answer_key):
    rows = _cluster_rows(boxes)
    answer_by_no = {a["no"]: a["correct"] for a in (answer_key or [])}
    result = []
    no = 0

    for row in rows:
        question_groups = _split_row_into_questions(row)
        for group in question_groups:
            no += 1
            if expected_count and no > expected_count:
                break

            terisi = [b for b in group if b["class"] == "pg_terisi"]
            ada_ragu = any(b["class"] == "coretan_ragu" for b in group)
            is_ragu = ada_ragu or len(terisi) > 1

            detected = None
            if terisi:
                idx = group.index(terisi[0])
                if idx < len(OPTION_LETTERS):
                    detected = OPTION_LETTERS[idx]

            correct_answer = answer_by_no.get(no)
            is_correct = bool(correct_answer) and not is_ragu and detected == correct_answer

            result.append({
                "no": no,
                "detected": detected,
                "status": "ragu" if (is_ragu or detected is None) else "auto",
                "correct": is_correct,
                "confidence": round(max((b["confidence"] for b in group), default=0) * 100, 1),
                "reviewed": False,
            })
        if expected_count and no >= expected_count:
            break

    return result


def _group_text(boxes, isian_count, uraian_count):
    rows = _cluster_rows(boxes)
    isian, uraian = [], []

    for i, row in enumerate(rows):
        best = max(row, key=lambda b: b["confidence"])
        kosong = best["class"] == "jawaban_kosong"
        conf = round(best["confidence"] * 100, 1)

        if i < isian_count:
            isian.append({
                "no": len(isian) + 1,
                "detectedText": None,  # butuh OCR terpisah, belum disambungkan
                "status": "auto" if kosong else "ragu",
                "correct": False if kosong else None,
                "confidence": conf,
                "reviewed": False,
            })
        elif i < isian_count + uraian_count:
            uraian.append({
                "no": len(uraian) + 1,
                "detectedText": None,
                "status": "auto" if kosong else "perlu-nilai",
                "verdict": "salah" if kosong else None,
                "confidence": conf,
                "reviewed": False,
            })
    return isian, uraian


def group_detections(predictions, structure, answer_key=None):
    """
    predictions : list mentah dari Roboflow
    structure   : {"pilgan": n, "isian": n, "uraian": n} dari tahap Struktur Soal
    answer_key  : {"pilgan": [{"no","correct"}], ...} dari tahap Kunci Jawaban (opsional)
    """
    structure = structure or {}
    pilgan_key = (answer_key or {}).get("pilgan")

    identitas_boxes = [p for p in predictions if p.get("class") == IDENTITAS_CLASS]
    pilgan_boxes = [p for p in predictions if p.get("class") in PILGAN_CLASSES]
    text_boxes = [p for p in predictions if p.get("class") in TEXT_CLASSES]

    pilgan = _group_pilgan(pilgan_boxes, structure.get("pilgan", 0), pilgan_key)
    isian, uraian = _group_text(text_boxes, structure.get("isian", 0), structure.get("uraian", 0))

    return {
        # Nama & no. absen di kolom identitas perlu OCR buat dibaca isinya -
        # belum disambungkan di sini, jadi selalu False dulu (masuk antrean
        # "belum teridentifikasi" di frontend, guru pilih manual).
        "identityConfirmed": False,
        "rawIdentityGuess": None,
        "identityRegionDetected": len(identitas_boxes) > 0,
        "pilgan": pilgan,
        "isian": isian,
        "uraian": uraian,
    }