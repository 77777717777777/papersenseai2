import React, { useState } from 'react';
import { FileSpreadsheet, Printer, Download, CheckCircle2 } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav, Button, Badge } from '../components/ui';

export default function ExportPage() {
  const { exam, scoredSheets } = useExam();
  const [downloaded, setDownloaded] = useState(false);

  const downloadCsv = () => {
    const headers = ['Nama', 'ID', 'Nilai (%)', 'Poin', 'Status'];
    const rows = scoredSheets.map((s) => [
      s.studentName || s.rawIdentityGuess,
      s.id,
      s.scorePct,
      `${s.pointsEarned}/${s.pointsTotal}`,
      s.passing ? 'Lulus' : 'Perlu Bimbingan',
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exam.name.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 8"
        title="Export"
        description="Ujian sudah selesai diproses. Unduh hasilnya untuk arsip sekolah atau dibagikan ke orang tua."
      />

      <div className="grid grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="w-11 h-11 rounded-xl bg-success-soft flex items-center justify-center mb-4">
            <FileSpreadsheet size={20} className="text-success-ink" />
          </div>
          <div className="font-display font-semibold text-[15px] text-ink mb-1.5">Excel / CSV</div>
          <p className="text-[13px] text-ink-soft mb-5 leading-relaxed">
            Nilai per siswa, per nomor, skor, dan grade — siap diolah lebih lanjut atau diarsipkan.
          </p>
          <Button variant="success" onClick={downloadCsv}>
            <Download size={16} /> Unduh CSV
          </Button>
        </Card>

        <Card className="p-6">
          <div className="w-11 h-11 rounded-xl bg-primary-soft flex items-center justify-center mb-4">
            <Printer size={20} className="text-primary-dark" />
          </div>
          <div className="font-display font-semibold text-[15px] text-ink mb-1.5">Print Report</div>
          <p className="text-[13px] text-ink-soft mb-5 leading-relaxed">
            Laporan per siswa dalam format siap cetak — cocok untuk dibagikan ke orang tua.
          </p>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer size={16} /> Cetak Laporan
          </Button>
        </Card>
      </div>

      {downloaded && (
        <div className="mt-5 flex items-center gap-2.5 p-4 rounded-xl bg-success-soft border border-success/20">
          <CheckCircle2 size={17} className="text-success-ink" />
          <span className="text-[13px] text-success-ink font-medium">File CSV berhasil diunduh.</span>
        </div>
      )}

      <Card className="p-5 mt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="font-display font-semibold text-[14px] text-ink">Ringkasan yang akan diekspor</div>
          <Badge tone="success">{scoredSheets.length} siswa</Badge>
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-ink-faint text-[11px] uppercase tracking-wide border-b border-line">
              <th className="pb-2 font-semibold">Nama</th>
              <th className="pb-2 font-semibold">Nilai</th>
              <th className="pb-2 font-semibold">Grade</th>
            </tr>
          </thead>
          <tbody>
            {scoredSheets.slice(0, 6).map((s) => (
              <tr key={s.id} className="border-b border-line/60 last:border-0">
                <td className="py-2 font-medium text-ink">{s.studentName || s.rawIdentityGuess}</td>
                <td className="py-2 tabular">{s.scorePct}%</td>
                <td className="py-2">
                  <Badge tone="neutral">{grade(s.scorePct)}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {scoredSheets.length > 6 && (
          <div className="text-[12px] text-ink-faint text-center mt-3">+{scoredSheets.length - 6} siswa lainnya dalam file lengkap</div>
        )}
      </Card>

      <StageFooterNav backTo="/hasil" />
    </div>
  );
}

function grade(pct) {
  if (pct >= 90) return 'A';
  if (pct >= 75) return 'B';
  if (pct >= 60) return 'C';
  return 'D';
}
