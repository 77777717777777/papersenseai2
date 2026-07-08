import React, { useState } from 'react';
import { CircleDot, PenLine, FileStack, Plus, X } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav, Badge } from '../components/ui';

const TABS = [
  { key: 'pilgan', label: 'Pilihan Ganda', icon: CircleDot },
  { key: 'isian', label: 'Isian Singkat', icon: PenLine },
  { key: 'uraian', label: 'Uraian', icon: FileStack },
];

const OPTIONS = ['A', 'B', 'C', 'D'];

export default function KunciJawaban() {
  const { exam, updateExam, setStage } = useExam();
  const [tab, setTab] = useState('pilgan');
  const [answerKey, setAnswerKey] = useState(exam.answerKey);

  const counts = {
    pilgan: answerKey.pilgan.length,
    isian: answerKey.isian.length,
    uraian: answerKey.uraian.length,
  };

  const setPilganCorrect = (no, letter) => {
    setAnswerKey((k) => ({
      ...k,
      pilgan: k.pilgan.map((q) => (q.no === no ? { ...q, correct: letter } : q)),
    }));
  };

  const setIsianAnswer = (no, idx, val) => {
    setAnswerKey((k) => ({
      ...k,
      isian: k.isian.map((q) => {
        if (q.no !== no) return q;
        const answers = [...q.answers];
        answers[idx] = val;
        return { ...q, answers };
      }),
    }));
  };

  const addIsianVariant = (no) => {
    setAnswerKey((k) => ({
      ...k,
      isian: k.isian.map((q) => (q.no === no ? { ...q, answers: [...q.answers, ''] } : q)),
    }));
  };

  const removeIsianVariant = (no, idx) => {
    setAnswerKey((k) => ({
      ...k,
      isian: k.isian.map((q) => (q.no === no ? { ...q, answers: q.answers.filter((_, i) => i !== idx) } : q)),
    }));
  };

  const setUraianKeyword = (no, idx, val) => {
    setAnswerKey((k) => ({
      ...k,
      uraian: k.uraian.map((q) => {
        if (q.no !== no) return q;
        const keywords = [...q.keywords];
        keywords[idx] = val;
        return { ...q, keywords };
      }),
    }));
  };

  const addUraianKeyword = (no) => {
    setAnswerKey((k) => ({
      ...k,
      uraian: k.uraian.map((q) => (q.no === no ? { ...q, keywords: [...q.keywords, ''] } : q)),
    }));
  };

  const removeUraianKeyword = (no, idx) => {
    setAnswerKey((k) => ({
      ...k,
      uraian: k.uraian.map((q) => (q.no === no ? { ...q, keywords: q.keywords.filter((_, i) => i !== idx) } : q)),
    }));
  };

  const setUraianIdeal = (no, val) => {
    setAnswerKey((k) => ({
      ...k,
      uraian: k.uraian.map((q) => (q.no === no ? { ...q, idealAnswer: val } : q)),
    }));
  };

  const handleNext = () => {
    updateExam({ answerKey });
    setStage(3);
  };

  const allFilled =
    answerKey.isian.every((q) => q.answers.every((a) => a.trim())) &&
    answerKey.uraian.every((q) => q.keywords.every((kw) => kw.trim()));

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 2"
        title="Kunci Jawaban"
        description="Ini wajib selesai duluan sebelum bisa upload lembar jawaban — sistem butuh tahu jenis dan jawaban benar tiap nomor supaya OCR bisa mencocokkan hasil scan dengan tepat."
      />

      <div className="flex gap-2 mb-6">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={[
                'flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors',
                tab === t.key ? 'bg-primary text-white shadow-pop' : 'bg-white border border-line text-ink-soft hover:border-primary/40',
              ].join(' ')}
            >
              <Icon size={15} /> {t.label}
              <Badge tone={tab === t.key ? 'neutral' : 'primary'} className={tab === t.key ? '!bg-white/20 !text-white' : ''}>
                {counts[t.key]}
              </Badge>
            </button>
          );
        })}
      </div>

      {tab === 'pilgan' && (
        <Card className="p-6">
          <div className="grid grid-cols-2 gap-3">
            {answerKey.pilgan.map((q) => (
              <div key={q.no} className="flex items-center gap-4 p-3 rounded-xl bg-bg/50 border border-line">
                <span className="w-7 h-7 rounded-lg bg-white border border-line flex items-center justify-center font-display font-semibold text-[12.5px] text-ink shrink-0">
                  {q.no}
                </span>
                <div className="flex gap-1.5 flex-1">
                  {OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setPilganCorrect(q.no, opt)}
                      className={[
                        'w-9 h-9 rounded-lg text-[13px] font-bold transition-colors',
                        q.correct === opt ? 'bg-success text-white shadow-stamp' : 'bg-white border border-line text-ink-soft hover:border-success/40',
                      ].join(' ')}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {answerKey.pilgan.length === 0 && <EmptyNote text="Belum ada soal pilihan ganda. Tambahkan di Struktur Soal." />}
        </Card>
      )}

      {tab === 'isian' && (
        <Card className="p-6 space-y-4">
          {answerKey.isian.map((q) => (
            <div key={q.no} className="p-4 rounded-xl bg-bg/50 border border-line">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-7 h-7 rounded-lg bg-white border border-line flex items-center justify-center font-display font-semibold text-[12.5px] text-ink shrink-0">
                  {q.no}
                </span>
                <span className="text-[12.5px] font-semibold text-ink-soft">Jawaban benar & variasi</span>
              </div>
              <div className="space-y-2 pl-10">
                {q.answers.map((ans, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={ans}
                      onChange={(e) => setIsianAnswer(q.no, idx, e.target.value)}
                      placeholder={idx === 0 ? 'Jawaban utama, misal: "a quarter to eight"' : 'Variasi, misal: "07:45"'}
                      className="input flex-1"
                    />
                    {idx > 0 && (
                      <button onClick={() => removeIsianVariant(q.no, idx)} className="text-ink-faint hover:text-danger p-1">
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addIsianVariant(q.no)}
                  className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:text-primary-dark"
                >
                  <Plus size={13} /> Tambah variasi jawaban
                </button>
              </div>
            </div>
          ))}
          {answerKey.isian.length === 0 && <EmptyNote text="Belum ada soal isian singkat. Tambahkan di Struktur Soal." />}
        </Card>
      )}

      {tab === 'uraian' && (
        <Card className="p-6 space-y-4">
          {answerKey.uraian.map((q) => (
            <div key={q.no} className="p-4 rounded-xl bg-bg/50 border border-line">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-7 h-7 rounded-lg bg-white border border-line flex items-center justify-center font-display font-semibold text-[12.5px] text-ink shrink-0">
                  {q.no}
                </span>
                <span className="text-[12.5px] font-semibold text-ink-soft">Kata kunci wajib</span>
              </div>
              <div className="space-y-2 pl-10 mb-3">
                {q.keywords.map((kw, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={kw}
                      onChange={(e) => setUraianKeyword(q.no, idx, e.target.value)}
                      placeholder={`misal: "brush teeth"`}
                      className="input flex-1"
                    />
                    {idx > 0 && (
                      <button onClick={() => removeUraianKeyword(q.no, idx)} className="text-ink-faint hover:text-danger p-1">
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addUraianKeyword(q.no)}
                  className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:text-primary-dark"
                >
                  <Plus size={13} /> Tambah kata kunci
                </button>
              </div>
              <div className="pl-10">
                <label className="text-[11.5px] font-semibold text-ink-faint uppercase tracking-wide">Contoh jawaban ideal (opsional, referensi buat AI)</label>
                <textarea
                  value={q.idealAnswer}
                  onChange={(e) => setUraianIdeal(q.no, e.target.value)}
                  rows={2}
                  className="input w-full mt-1.5 resize-none"
                  placeholder="Tulis contoh jawaban lengkap yang ideal..."
                />
              </div>
            </div>
          ))}
          {answerKey.uraian.length === 0 && <EmptyNote text="Belum ada soal uraian. Tambahkan di Struktur Soal." />}
        </Card>
      )}

      <style>{`
        .input {
          padding: 0.55rem 0.8rem;
          border-radius: 0.65rem;
          border: 1.5px solid #D7E4F7;
          background: white;
          font-size: 13px;
          color: #1E2A4A;
        }
        .input:focus { outline: none; border-color: #3E6FDB; }
      `}</style>

      <StageFooterNav
        backTo="/struktur"
        nextTo="/upload"
        nextLabel="Lanjut ke Upload Lembar Jawaban"
        onNext={handleNext}
        nextDisabled={!allFilled}
        disabledHint={!allFilled ? 'Lengkapi semua jawaban isian & kata kunci uraian dulu.' : ''}
      />
    </div>
  );
}

function EmptyNote({ text }) {
  return <div className="text-center py-8 text-[13px] text-ink-faint">{text}</div>;
}
