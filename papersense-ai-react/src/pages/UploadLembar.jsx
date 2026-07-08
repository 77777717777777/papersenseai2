import React, { useRef, useState } from 'react';
import { UploadCloud, FileImage, User, CheckCircle2, Loader2, AlertCircle, WifiOff } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav, Badge } from '../components/ui';
import { prosesLembar } from '../lib/api';

export default function UploadLembar() {
  const { exam, setStage, setSheetsFromUploads } = useExam();
  // exam.stage bisa >=5 dari data contoh bawaan (biar tiap halaman bisa didemoin sendiri),
  // itu BUKAN berarti sudah ada upload asli. Data asli dari backend selalu punya imageUrl,
  // data contoh tidak - jadi itu yang dipakai buat nentuin tampilan awal, bukan exam.stage.
  const hasRealUpload = exam.sheets.length > 0 && exam.sheets.every((s) => s.imageUrl);
  const [mode, setMode] = useState('batch');
  const [processing, setProcessing] = useState(hasRealUpload);
  const [progress, setProgress] = useState(hasRealUpload ? 100 : 0);
  const [progressLabel, setProgressLabel] = useState('');
  const [backendError, setBackendError] = useState('');
  const [resultSheets, setResultSheets] = useState(hasRealUpload ? exam.sheets : []);
  const fileInputRef = useRef(null);

  const handlePickFiles = () => fileInputRef.current?.click();

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setBackendError('');
    setProcessing(true);
    setProgress(0);

    const newSheets = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgressLabel(`Memproses ${file.name} (${i + 1}/${files.length})...`);
      try {
        const result = await prosesLembar(file, exam.structure, exam.answerKey);
        newSheets.push({
          id: `STU-${String(i + 1).padStart(3, '0')}`,
          studentName: null, // butuh OCR terpisah buat baca nama - belum disambungkan
          rawIdentityGuess: result.rawIdentityGuess,
          identityConfirmed: result.identityConfirmed,
          pilgan: result.pilgan,
          isian: result.isian,
          uraian: result.uraian,
          imageUrl: result.imageUrl,
          uploadedAt: new Date().toISOString(),
        });
      } catch (err) {
        setBackendError(
          `Gagal proses "${file.name}": ${err.message}. Pastikan backend Flask jalan di ${
            import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
          } dan cek /api/health/roboflow buat diagnosis.`
        );
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }

    if (newSheets.length > 0) {
      setSheetsFromUploads(newSheets);
      setResultSheets(newSheets);
      setStage(5);
    }
  };

  // Fallback demo tanpa backend - dipakai kalau backend belum jalan / lagi presentasi
  const simulateUpload = () => {
    setProcessing(true);
    setBackendError('');
    let p = 0;
    const iv = setInterval(() => {
      p += 14 + Math.random() * 10;
      setProgress(Math.min(100, Math.round(p)));
      if (p >= 100) {
        clearInterval(iv);
        setResultSheets(exam.sheets);
        setStage(5);
      }
    }, 260);
  };

  const identityIssues = resultSheets.filter((s) => !s.identityConfirmed).length;

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 3"
        title="Upload Lembar Jawaban"
        description="Fleksibel — beberapa guru scan sekaligus pakai scanner otomatis (1 folder isi puluhan gambar), yang lain foto manual satu-satu pakai HP. Kedua cara didukung dari awal."
      />

      <div className="flex gap-2 mb-5">
        <ModeButton active={mode === 'single'} onClick={() => setMode('single')} icon={FileImage} label="Upload Satu Lembar" />
        <ModeButton active={mode === 'batch'} onClick={() => setMode('batch')} icon={UploadCloud} label="Upload Banyak Sekaligus (Folder/Batch)" />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        multiple={mode === 'batch'}
        onChange={handleFilesSelected}
        className="hidden"
      />

      {backendError && (
        <div className="flex items-start gap-3 mb-4 p-3.5 rounded-xl bg-danger-soft border border-danger/20">
          <WifiOff size={18} className="text-danger-ink shrink-0 mt-0.5" />
          <div className="text-[12.5px] text-danger-ink">{backendError}</div>
        </div>
      )}

      {!processing ? (
        <Card className="p-0 overflow-hidden">
          <div className="scan-texture p-12 flex flex-col items-center justify-center text-center border-b-2 border-dashed border-primary-soft">
            <div className="w-16 h-16 rounded-2xl bg-primary-soft flex items-center justify-center mb-4">
              <UploadCloud size={28} className="text-primary" />
            </div>
            <div className="font-display font-semibold text-[16px] text-ink mb-1.5">
              {mode === 'single' ? 'Seret 1 file lembar jawaban ke sini' : 'Seret folder atau banyak file sekaligus'}
            </div>
            <p className="text-[13px] text-ink-soft max-w-sm mb-5">
              Mendukung JPG dan PNG. {mode === 'batch' && 'Tiap file otomatis dianggap 1 lembar jawaban 1 siswa.'}
            </p>
            <button
              onClick={handlePickFiles}
              className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-[13.5px] shadow-pop hover:bg-primary-dark"
            >
              Pilih {mode === 'single' ? 'File' : 'Folder / File'}
            </button>
            <button
              onClick={simulateUpload}
              className="mt-3 text-[12px] text-ink-faint underline hover:text-ink-soft"
            >
              Coba mode simulasi (tanpa backend)
            </button>
          </div>
          <div className="p-5 text-[12.5px] text-ink-faint">
            Setelah upload, sistem menjalankan deteksi objek (identitas, pilihan ganda, ada/tidaknya tulisan) lewat model Roboflow kamu.
            Pembacaan isi tulisan tangan (nama siswa, isi isian/uraian) masih butuh langkah OCR terpisah yang belum disambungkan di tahap ini.
          </div>
        </Card>
      ) : progress < 100 ? (
        <Card className="p-10 flex flex-col items-center text-center">
          <Loader2 size={32} className="text-primary animate-spin mb-4" />
          <div className="font-display font-semibold text-[15px] text-ink mb-1.5">{progressLabel || 'Memproses lembar jawaban...'}</div>
          <p className="text-[13px] text-ink-soft mb-5">Mendeteksi identitas, pilihan ganda, dan area tulisan tangan. Kamu bisa lanjut kerja lain — nanti dikasih notifikasi.</p>
          <div className="h-2 rounded-full bg-bg overflow-hidden w-full max-w-sm">
            <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-[12px] text-ink-faint mt-2 tabular">{progress}%</div>
        </Card>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-4 p-3.5 rounded-xl bg-success-soft border border-success/20">
            <CheckCircle2 size={18} className="text-success-ink shrink-0" />
            <div className="text-[13px] text-success-ink font-medium">
              {resultSheets.length} lembar berhasil diproses.
              {identityIssues > 0 && ` ${identityIssues} lembar butuh konfirmasi identitas manual.`}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            {resultSheets.map((s) => (
              <SheetCard key={s.id} sheet={s} />
            ))}
          </div>
        </>
      )}

      <StageFooterNav
        backTo="/kunci-jawaban"
        nextTo="/koreksi"
        nextLabel="Lanjut ke Koreksi"
        nextDisabled={progress < 100}
        disabledHint={progress < 100 ? 'Tunggu proses AI selesai dulu.' : ''}
      />
    </div>
  );
}

function ModeButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={[
        'flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-colors',
        active ? 'bg-primary text-white shadow-pop' : 'bg-white border border-line text-ink-soft hover:border-primary/40',
      ].join(' ')}
    >
      <Icon size={15} /> {label}
    </button>
  );
}

function SheetCard({ sheet }) {
  const name = sheet.identityConfirmed ? sheet.studentName : null;
  return (
    <Card className="dog-ear p-4">
      <div className="aspect-[4/5] rounded-lg bg-bg scan-texture border border-line mb-3 flex items-center justify-center overflow-hidden">
        {sheet.imageUrl ? (
          <img src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${sheet.imageUrl}`} alt={sheet.id} className="w-full h-full object-cover" />
        ) : (
          <FileImage size={26} className="text-primary/30" />
        )}
      </div>
      <div className="flex items-center gap-1.5 mb-1">
        <User size={12} className={name ? 'text-ink-faint' : 'text-danger'} />
        {name ? (
          <span className="text-[12.5px] font-semibold text-ink truncate">{name}</span>
        ) : (
          <span className="text-[12.5px] font-semibold text-danger-ink">Identitas belum jelas</span>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-ink-faint">{sheet.id}</span>
        {name ? (
          <Badge tone="success"><CheckCircle2 size={10} /> Terbaca</Badge>
        ) : (
          <Badge tone="danger"><AlertCircle size={10} /> Cek manual</Badge>
        )}
      </div>
    </Card>
  );
}
