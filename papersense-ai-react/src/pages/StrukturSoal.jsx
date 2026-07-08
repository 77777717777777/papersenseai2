import React, { useState } from 'react';
import { CircleDot, PenLine, FileStack, Minus, Plus } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav } from '../components/ui';

export default function StrukturSoal() {
  const { exam, updateExam, setStage } = useExam();
  const [structure, setStructure] = useState(exam.structure);

  const bump = (key, delta) => {
    setStructure((s) => ({ ...s, [key]: Math.max(0, s[key] + delta) }));
  };

  const total = structure.pilgan + structure.isian + structure.uraian;

  const handleNext = () => {
    // Regenerate answer key slots to match new structure, preserving existing values where possible
    const answerKey = {
      pilgan: Array.from({ length: structure.pilgan }, (_, i) => exam.answerKey.pilgan[i] || { no: i + 1, correct: 'A' }),
      isian: Array.from({ length: structure.isian }, (_, i) => exam.answerKey.isian[i] || { no: i + 1, answers: [''] }),
      uraian: Array.from({ length: structure.uraian }, (_, i) => exam.answerKey.uraian[i] || { no: i + 1, keywords: [''], idealAnswer: '' }),
    };
    updateExam({ structure, answerKey });
    setStage(2);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 1"
        title="Struktur Soal"
        description="Tentukan dulu bentuk ujiannya — jumlah soal per jenis. Sistem akan otomatis membuat slot kunci jawaban sesuai angka ini di tahap berikutnya. Bisa diedit lagi kapan saja sebelum kunci jawaban dikunci."
      />

      <div className="grid grid-cols-3 gap-4 max-w-3xl">
        <StructureCard
          icon={CircleDot}
          tone="primary"
          label="Pilihan Ganda"
          hint="Grid A/B/C/D per nomor"
          value={structure.pilgan}
          onDecrement={() => bump('pilgan', -1)}
          onIncrement={() => bump('pilgan', 1)}
        />
        <StructureCard
          icon={PenLine}
          tone="lilac"
          label="Isian Singkat"
          hint="1 jawaban benar + variasi"
          value={structure.isian}
          onDecrement={() => bump('isian', -1)}
          onIncrement={() => bump('isian', 1)}
        />
        <StructureCard
          icon={FileStack}
          tone="success"
          label="Uraian"
          hint="Kata kunci wajib per nomor"
          value={structure.uraian}
          onDecrement={() => bump('uraian', -1)}
          onIncrement={() => bump('uraian', 1)}
        />
      </div>

      <Card className="p-5 max-w-3xl mt-5 flex items-center justify-between">
        <div>
          <div className="text-[13px] font-semibold text-ink">Total soal dalam ujian ini</div>
          <div className="text-[12px] text-ink-soft mt-0.5">Nomor akan diurutkan otomatis: Pilgan 1–{structure.pilgan}, lalu Isian, lalu Uraian.</div>
        </div>
        <div className="font-display font-bold text-[30px] text-primary tabular">{total}</div>
      </Card>

      <StageFooterNav backTo="/setup" nextTo="/kunci-jawaban" nextLabel="Lanjut ke Kunci Jawaban" onNext={handleNext} nextDisabled={total === 0} disabledHint={total === 0 ? 'Minimal harus ada 1 soal.' : ''} />
    </div>
  );
}

function StructureCard({ icon: Icon, tone, label, hint, value, onIncrement, onDecrement }) {
  const tones = {
    primary: 'bg-primary-soft text-primary-dark',
    lilac: 'bg-lilac-soft text-ink',
    success: 'bg-success-soft text-success-ink',
  };
  return (
    <Card className="p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <div className="font-display font-semibold text-[14.5px] text-ink">{label}</div>
      <div className="text-[12px] text-ink-faint mb-4">{hint}</div>
      <div className="flex items-center justify-between">
        <button
          onClick={onDecrement}
          className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-bg text-ink-soft"
        >
          <Minus size={14} />
        </button>
        <span className="font-display font-bold text-[24px] text-ink tabular">{value}</span>
        <button
          onClick={onIncrement}
          className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-bg text-ink-soft"
        >
          <Plus size={14} />
        </button>
      </div>
    </Card>
  );
}
