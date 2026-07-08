import React, { useState, useMemo } from 'react';
import { UserCog, CircleDot, PenLine, CheckCircle2, XCircle, MinusCircle, FileImage, ChevronRight } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav, Badge, Button, EmptyState } from '../components/ui';

const FILTERS = [
  { key: 'identitas', label: 'Identitas Bermasalah', icon: UserCog },
  { key: 'pilgan', label: 'Pilgan Ragu', icon: CircleDot },
  { key: 'isian-uraian', label: 'Isian & Uraian', icon: PenLine },
];

export default function Koreksi() {
  const { exam, updateSheet, reviewQueues, correctionComplete, setStage } = useExam();
  const [filter, setFilter] = useState('identitas');
  const [selectedSheetId, setSelectedSheetId] = useState(null);

  const totalItems = exam.sheets.length * (exam.structure.pilgan + exam.structure.isian + exam.structure.uraian);
  const doneItems = useMemo(() => {
    let done = 0;
    exam.sheets.forEach((s) => {
      s.pilgan.forEach((q) => { if (q.status !== 'ragu' || q.reviewed) done++; });
      s.isian.forEach((q) => { if (q.status !== 'ragu' || q.reviewed) done++; });
      s.uraian.forEach((q) => { if (q.verdict !== null) done++; });
    });
    return done;
  }, [exam.sheets]);

  const list = useMemo(() => {
    if (filter === 'identitas') return exam.sheets.filter((s) => !s.identityConfirmed);
    if (filter === 'pilgan') {
      const ids = new Set(reviewQueues.pilganRagu.map((i) => i.sheetId));
      return exam.sheets.filter((s) => ids.has(s.id));
    }
    const ids = new Set(
      exam.sheets
        .filter((s) => s.isian.some((q) => q.status === 'ragu' && !q.reviewed) || s.uraian.some((q) => q.verdict === null))
        .map((s) => s.id)
    );
    return exam.sheets.filter((s) => ids.has(s.id));
  }, [filter, exam.sheets, reviewQueues]);

  const activeSheet = exam.sheets.find((s) => s.id === selectedSheetId) || list[0];

  const goNextStage = () => setStage(6);

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 5"
        title="Koreksi"
        description='Fokus hanya menentukan benar/salah tiap jawaban — belum bicara poin. Lembar dengan confidence tinggi sudah ditandai otomatis; kamu tinggal spot-check yang ragu.'
      />

      <div className="flex items-center justify-between mb-5">
        <div className="flex gap-2">
          {FILTERS.map((f) => {
            const Icon = f.icon;
            const count = f.key === 'identitas' ? reviewQueues.identity.length
              : f.key === 'pilgan' ? reviewQueues.pilganRagu.length
              : reviewQueues.isianUraian.length;
            return (
              <button
                key={f.key}
                onClick={() => { setFilter(f.key); setSelectedSheetId(null); }}
                className={[
                  'flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-colors',
                  filter === f.key ? 'bg-primary text-white shadow-pop' : 'bg-white border border-line text-ink-soft hover:border-primary/40',
                ].join(' ')}
              >
                <Icon size={14} /> {f.label}
                <Badge tone={filter === f.key ? 'neutral' : count > 0 ? 'review' : 'success'} className={filter === f.key ? '!bg-white/20 !text-white' : ''}>
                  {count}
                </Badge>
              </button>
            );
          })}
        </div>
        <div className="text-right">
          <div className="text-[12px] text-ink-soft font-medium">{doneItems} dari {totalItems} soal sudah dikoreksi</div>
          <div className="h-1.5 w-40 rounded-full bg-bg overflow-hidden mt-1">
            <div className="h-full bg-success rounded-full transition-all" style={{ width: `${(doneItems / totalItems) * 100}%` }} />
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState icon={CheckCircle2} title="Antrean ini sudah bersih" description="Tidak ada lembar yang perlu direview di kategori ini. Coba kategori lain, atau lanjut ke pembobotan kalau semua sudah selesai." />
        </Card>
      ) : (
        <div className="grid grid-cols-[280px_1fr] gap-5">
          <Card className="p-2 max-h-[560px] overflow-y-auto">
            {list.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSheetId(s.id)}
                className={[
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors mb-0.5',
                  (activeSheet?.id === s.id) ? 'bg-primary-faint' : 'hover:bg-bg',
                ].join(' ')}
              >
                <div className="w-8 h-8 rounded-lg bg-bg flex items-center justify-center shrink-0">
                  <FileImage size={14} className="text-primary/50" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-semibold text-ink truncate">{s.studentName || s.rawIdentityGuess}</div>
                  <div className="text-[11px] text-ink-faint">{s.id}</div>
                </div>
                <ChevronRight size={14} className="text-ink-faint shrink-0" />
              </button>
            ))}
          </Card>

          {activeSheet && (
            <SheetReviewPanel
              sheet={activeSheet}
              filter={filter}
              updateSheet={updateSheet}
            />
          )}
        </div>
      )}

      <StageFooterNav
        backTo="/upload"
        nextTo="/pembobotan"
        nextLabel="Lanjut ke Pembobotan & Nilai"
        onNext={goNextStage}
        nextDisabled={!correctionComplete}
        disabledHint={!correctionComplete ? 'Selesaikan semua koreksi dulu sebelum menentukan nilai.' : ''}
      />
    </div>
  );
}

function SheetReviewPanel({ sheet, filter, updateSheet }) {
  const confirmIdentity = (name) => {
    updateSheet(sheet.id, { studentName: name, identityConfirmed: true });
  };

  const overridePilgan = (no, letter, correctLetter) => {
    updateSheet(sheet.id, (s) => ({
      pilgan: s.pilgan.map((q) => (q.no === no ? { ...q, detected: letter, correct: letter === correctLetter, reviewed: true } : q)),
    }));
  };

  const overrideIsian = (no, correct) => {
    updateSheet(sheet.id, (s) => ({
      isian: s.isian.map((q) => (q.no === no ? { ...q, correct, reviewed: true } : q)),
    }));
  };

  const setUraianVerdict = (no, verdict) => {
    updateSheet(sheet.id, (s) => ({
      uraian: s.uraian.map((q) => (q.no === no ? { ...q, verdict, reviewed: true } : q)),
    }));
  };

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-line">
        <div className="w-24 h-28 rounded-lg bg-bg scan-texture border border-line flex items-center justify-center shrink-0">
          <FileImage size={22} className="text-primary/30" />
        </div>
        <div>
          <div className="font-display font-semibold text-[15px] text-ink">
            {sheet.studentName || sheet.rawIdentityGuess}
          </div>
          <div className="text-[12px] text-ink-faint">{sheet.id}</div>
          {!sheet.identityConfirmed && (
            <div className="mt-2">
              <div className="text-[11.5px] text-ink-soft mb-1.5">AI menebak nama ini, tapi tidak yakin. Konfirmasi:</div>
              <div className="flex gap-2">
                <button onClick={() => confirmIdentity(sheet.rawIdentityGuess)} className="px-2.5 py-1 rounded-lg bg-success text-white text-[11.5px] font-semibold">
                  Ya, {sheet.rawIdentityGuess}
                </button>
                <button className="px-2.5 py-1 rounded-lg bg-white border border-line text-[11.5px] font-semibold text-ink-soft">
                  Pilih siswa lain
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {filter === 'pilgan' && (
        <div className="space-y-2">
          {sheet.pilgan.filter((q) => q.status === 'ragu').map((q) => (
            <div key={q.no} className="flex items-center gap-4 p-3 rounded-xl bg-review-soft/40 border border-review/20">
              <span className="w-7 h-7 rounded-lg bg-white border border-line flex items-center justify-center font-display font-semibold text-[12px] text-ink shrink-0">
                {q.no}
              </span>
              <div className="flex-1">
                <div className="text-[12px] text-ink-soft">AI mendeteksi coretan ragu-ragu / 2 opsi terisi</div>
                <div className="text-[11px] text-ink-faint">Confidence: {Math.round(q.confidence)}%</div>
              </div>
              <div className="flex gap-1.5">
                {['A', 'B', 'C', 'D'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => overridePilgan(q.no, opt, opt)}
                    className={[
                      'w-8 h-8 rounded-lg text-[12.5px] font-bold border transition-colors',
                      q.reviewed && q.detected === opt ? 'bg-primary text-white border-primary' : 'bg-white border-line text-ink-soft hover:border-primary/40',
                    ].join(' ')}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {filter === 'isian-uraian' && (
        <div className="space-y-3">
          {sheet.isian.filter((q) => q.status === 'ragu' && !q.reviewed).map((q) => (
            <div key={`isian-${q.no}`} className="p-3.5 rounded-xl bg-review-soft/40 border border-review/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-7 h-7 rounded-lg bg-white border border-line flex items-center justify-center font-display font-semibold text-[12px] text-ink shrink-0">
                  {q.no}
                </span>
                <Badge tone="neutral">Isian Singkat</Badge>
                <span className="text-[11px] text-ink-faint ml-auto">Confidence: {Math.round(q.confidence)}%</span>
              </div>
              <div className="text-[13px] text-ink pl-9 mb-3 italic">"{q.detectedText}"</div>
              <div className="flex gap-2 pl-9">
                <VerdictButton active={q.reviewed && q.correct} onClick={() => overrideIsian(q.no, true)} tone="success" icon={CheckCircle2} label="Benar" />
                <VerdictButton active={q.reviewed && !q.correct} onClick={() => overrideIsian(q.no, false)} tone="danger" icon={XCircle} label="Salah" />
              </div>
            </div>
          ))}

          {sheet.uraian.map((q) => (
            <div key={`uraian-${q.no}`} className="p-3.5 rounded-xl bg-primary-faint/60 border border-primary-soft">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-7 h-7 rounded-lg bg-white border border-line flex items-center justify-center font-display font-semibold text-[12px] text-ink shrink-0">
                  {q.no}
                </span>
                <Badge tone="lilac">Uraian</Badge>
              </div>
              <div className="text-[13px] text-ink pl-9 mb-3 leading-relaxed">{q.detectedText}</div>
              <div className="flex gap-2 pl-9">
                <VerdictButton active={q.verdict === 'benar'} onClick={() => setUraianVerdict(q.no, 'benar')} tone="success" icon={CheckCircle2} label="Benar" />
                <VerdictButton active={q.verdict === 'sebagian'} onClick={() => setUraianVerdict(q.no, 'sebagian')} tone="review" icon={MinusCircle} label="Sebagian Benar" />
                <VerdictButton active={q.verdict === 'salah'} onClick={() => setUraianVerdict(q.no, 'salah')} tone="danger" icon={XCircle} label="Salah" />
              </div>
            </div>
          ))}
        </div>
      )}

      {filter === 'identitas' && (
        <div className="text-[13px] text-ink-soft">Konfirmasi identitas siswa di atas untuk melanjutkan.</div>
      )}
    </Card>
  );
}

function VerdictButton({ active, onClick, tone, icon: Icon, label }) {
  const tones = {
    success: active ? 'bg-success text-white border-success' : 'bg-white border-line text-ink-soft hover:border-success/40',
    danger: active ? 'bg-danger text-white border-danger' : 'bg-white border-line text-ink-soft hover:border-danger/40',
    review: active ? 'bg-review text-white border-review' : 'bg-white border-line text-ink-soft hover:border-review/40',
  };
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors ${tones[tone]}`}>
      <Icon size={13} /> {label}
    </button>
  );
}
