import React, { useState } from 'react';
import { Scale, Calculator, Sparkles } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav, Badge, Button } from '../components/ui';

export default function Pembobotan() {
  const { exam, updateExam, setStage, scoredSheets } = useExam();
  const [weights, setWeights] = useState(exam.weights);
  const [computed, setComputed] = useState(exam.computed);

  const { structure } = exam;
  const maxTotal = weights.pilganPoint * structure.pilgan + weights.isianPoint * structure.isian + weights.uraianPoint * structure.uraian;

  const set = (k) => (e) => setWeights((w) => ({ ...w, [k]: Number(e.target.value) }));

  const handleCompute = () => {
    updateExam({ weights, computed: true });
    setComputed(true);
    setStage(7);
  };

  const previewAvg = computed
    ? Math.round(scoredSheets.reduce((a, s) => a + s.scorePct, 0) / scoredSheets.length)
    : null;

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 6"
        title="Pembobotan & Nilai"
        description="Semua lembar sudah selesai dikoreksi (benar/salah sudah fix). Sekarang tentukan cara hitung nilai — ganti bobot kapan saja tanpa perlu mengulang koreksi manual."
      />

      <div className="grid grid-cols-3 gap-4 mb-5">
        <WeightCard label="Pilihan Ganda" count={structure.pilgan} value={weights.pilganPoint} onChange={set('pilganPoint')} tone="primary" />
        <WeightCard label="Isian Singkat" count={structure.isian} value={weights.isianPoint} onChange={set('isianPoint')} tone="lilac" />
        <WeightCard label="Uraian" count={structure.uraian} value={weights.uraianPoint} onChange={set('uraianPoint')} tone="success" />
      </div>

      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={15} className="text-review-ink" />
          <span className="font-display font-semibold text-[14px] text-ink">Konversi "Sebagian Benar" (uraian)</span>
        </div>
        <p className="text-[12.5px] text-ink-soft mb-4">Jawaban uraian yang ditandai "Sebagian Benar" saat koreksi akan dihitung sebagai persentase ini dari poin penuh.</p>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={weights.sebagianPercent}
            onChange={set('sebagianPercent')}
            className="flex-1 accent-review"
          />
          <div className="w-16 text-center font-display font-bold text-[18px] text-review-ink tabular">{weights.sebagianPercent}%</div>
        </div>
      </Card>

      <Card className="p-5 flex items-center justify-between mb-6">
        <div>
          <div className="text-[13px] font-semibold text-ink flex items-center gap-1.5"><Calculator size={14} /> Total poin maksimum ujian ini</div>
          <div className="text-[12px] text-ink-soft mt-1">
            {structure.pilgan} × {weights.pilganPoint} + {structure.isian} × {weights.isianPoint} + {structure.uraian} × {weights.uraianPoint}
          </div>
        </div>
        <div className="font-display font-bold text-[30px] text-primary tabular">{maxTotal}</div>
      </Card>

      <div className="flex items-center justify-between p-5 rounded-2xl bg-primary-faint border border-primary-soft mb-2">
        <div>
          <div className="font-display font-semibold text-[15px] text-ink flex items-center gap-2">
            <Scale size={16} className="text-primary" /> Siap hitung nilai akhir
          </div>
          <p className="text-[12.5px] text-ink-soft mt-1 max-w-md">
            Sistem akan menghitung nilai semua {exam.sheets.length} siswa sekaligus berdasarkan bobot di atas. Ganti bobot dan hitung ulang kapan saja — tidak perlu koreksi ulang.
          </p>
        </div>
        <Button size="lg" onClick={handleCompute}>
          Hitung Nilai
        </Button>
      </div>

      {computed && previewAvg !== null && (
        <div className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-success-soft border border-success/20">
          <Badge tone="success">Selesai dihitung</Badge>
          <span className="text-[13px] text-success-ink font-medium">Rata-rata kelas: {previewAvg}%. Lanjut ke Hasil & Analitik untuk lihat detailnya.</span>
        </div>
      )}

      <StageFooterNav
        backTo="/koreksi"
        nextTo="/hasil"
        nextLabel="Lanjut ke Hasil & Analitik"
        nextDisabled={!computed}
        disabledHint={!computed ? 'Klik "Hitung Nilai" dulu.' : ''}
      />
    </div>
  );
}

function WeightCard({ label, count, value, onChange, tone }) {
  const tones = {
    primary: 'bg-primary-soft text-primary-dark',
    lilac: 'bg-lilac-soft text-ink',
    success: 'bg-success-soft text-success-ink',
  };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="font-display font-semibold text-[13.5px] text-ink">{label}</span>
        <Badge tone={tone === 'primary' ? 'primary' : tone === 'lilac' ? 'lilac' : 'success'}>{count} soal</Badge>
      </div>
      <label className="text-[11.5px] text-ink-faint uppercase tracking-wide font-semibold">Poin per soal</label>
      <input
        type="number"
        min="0"
        value={value}
        onChange={onChange}
        className="w-full mt-1.5 px-3 py-2 rounded-lg border border-line text-[15px] font-display font-semibold tabular focus:outline-none focus:border-primary"
      />
    </Card>
  );
}
