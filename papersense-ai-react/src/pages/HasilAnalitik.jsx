import React, { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, Users, Target, AlertTriangle, ArrowUpDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav, Badge } from '../components/ui';

export default function HasilAnalitik() {
  const { exam, scoredSheets, KKM, setStage } = useExam();
  const [sortKey, setSortKey] = useState('scorePct');
  const [sortDir, setSortDir] = useState('desc');

  const kpis = useMemo(() => {
    const scores = scoredSheets.map((s) => s.scorePct);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const top = scoredSheets.reduce((a, b) => (b.scorePct > a.scorePct ? b : a));
    const bottom = scoredSheets.reduce((a, b) => (b.scorePct < a.scorePct ? b : a));
    const passing = scoredSheets.filter((s) => s.passing).length;
    return { avg, top, bottom, passing, passingRate: Math.round((passing / scoredSheets.length) * 100) };
  }, [scoredSheets]);

  const itemAnalysis = useMemo(() => {
    const rows = [];
    const n = exam.sheets.length;
    exam.answerKey.pilgan.forEach((q) => {
      const wrong = exam.sheets.filter((s) => !s.pilgan.find((p) => p.no === q.no)?.correct).length;
      const ragu = exam.sheets.filter((s) => s.pilgan.find((p) => p.no === q.no)?.status === 'ragu').length;
      rows.push({ no: q.no, jenis: 'Pilgan', salahPct: Math.round((wrong / n) * 100), raguPct: Math.round((ragu / n) * 100) });
    });
    exam.answerKey.isian.forEach((q) => {
      const wrong = exam.sheets.filter((s) => !s.isian.find((p) => p.no === q.no)?.correct).length;
      const ragu = exam.sheets.filter((s) => s.isian.find((p) => p.no === q.no)?.status === 'ragu').length;
      rows.push({ no: q.no, jenis: 'Isian', salahPct: Math.round((wrong / n) * 100), raguPct: Math.round((ragu / n) * 100) });
    });
    exam.answerKey.uraian.forEach((q) => {
      const notFull = exam.sheets.filter((s) => s.uraian.find((p) => p.no === q.no)?.verdict !== 'benar').length;
      rows.push({ no: q.no, jenis: 'Uraian', salahPct: Math.round((notFull / n) * 100), raguPct: 0 });
    });
    return rows.sort((a, b) => b.salahPct - a.salahPct);
  }, [exam]);

  const attention = itemAnalysis.filter((r) => r.salahPct >= 30 && r.raguPct >= 15);

  const sortedStudents = useMemo(() => {
    const sorted = [...scoredSheets].sort((a, b) => {
      const av = sortKey === 'name' ? (a.studentName || '') : a.scorePct;
      const bv = sortKey === 'name' ? (b.studentName || '') : b.scorePct;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [scoredSheets, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 7"
        title="Hasil & Analitik"
        description="Nilai final dan analisis butir soal dalam satu tampilan. Edit kecil masih bisa lewat halaman Koreksi."
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <KpiCard icon={Users} label="Rata-rata Kelas" value={`${kpis.avg}%`} tone="primary" />
        <KpiCard icon={TrendingUp} label="Tertinggi" value={`${kpis.top.scorePct}%`} sub={kpis.top.studentName} tone="success" />
        <KpiCard icon={TrendingDown} label="Terendah" value={`${kpis.bottom.scorePct}%`} sub={kpis.bottom.studentName} tone="danger" />
        <KpiCard icon={Target} label="Tingkat Kelulusan" value={`${kpis.passingRate}%`} sub={`${kpis.passing}/${scoredSheets.length} siswa · KKM ${KKM}%`} tone="lilac" />
      </div>

      {attention.length > 0 && (
        <Card className="p-5 mb-6 border-review/30 bg-review-soft/30">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-review-ink" />
            <span className="font-display font-semibold text-[14px] text-ink">Perlu Perhatian Guru</span>
          </div>
          <p className="text-[12.5px] text-ink-soft mb-3">Soal dengan % salah tinggi <em>dan</em> % ragu tinggi bersamaan — indikasi soal ambigu, bukan cuma sulit.</p>
          <div className="flex flex-wrap gap-2">
            {attention.map((r) => (
              <Badge key={`${r.jenis}-${r.no}`} tone="review">{r.jenis} No.{r.no} — {r.salahPct}% salah, {r.raguPct}% ragu</Badge>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5 mb-6">
        <div className="font-display font-semibold text-[14.5px] text-ink mb-4">Analisis Butir Soal</div>
        <div className="h-56 mb-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={itemAnalysis.slice(0, 10)} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D7E4F7" vertical={false} />
              <XAxis dataKey={(r) => `${r.jenis[0]}${r.no}`} tick={{ fontSize: 11, fill: '#8494B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8494B8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #D7E4F7', fontSize: 12 }}
                formatter={(v, key) => [`${v}%`, key === 'salahPct' ? '% Salah' : '% Ragu']}
              />
              <Bar dataKey="salahPct" radius={[6, 6, 0, 0]} maxBarSize={28}>
                {itemAnalysis.slice(0, 10).map((r, i) => (
                  <Cell key={i} fill={r.salahPct >= 30 && r.raguPct >= 15 ? '#F2A93B' : '#3E6FDB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-ink-faint text-[11.5px] uppercase tracking-wide border-b border-line">
              <th className="pb-2 font-semibold">No</th>
              <th className="pb-2 font-semibold">Jenis</th>
              <th className="pb-2 font-semibold">% Salah</th>
              <th className="pb-2 font-semibold">% Ragu/Coretan</th>
              <th className="pb-2 font-semibold">Catatan</th>
            </tr>
          </thead>
          <tbody>
            {itemAnalysis.map((r) => (
              <tr key={`${r.jenis}-${r.no}`} className="border-b border-line/60 last:border-0">
                <td className="py-2 tabular font-medium text-ink">{r.no}</td>
                <td className="py-2"><Badge tone="neutral">{r.jenis}</Badge></td>
                <td className="py-2 tabular">{r.salahPct}%</td>
                <td className="py-2 tabular">{r.raguPct}%</td>
                <td className="py-2 text-ink-soft">
                  {r.salahPct >= 30 && r.raguPct >= 15 ? 'Soal ambigu — pertimbangkan direvisi' : r.salahPct >= 30 ? 'Perlu diulang di kelas' : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-5">
        <div className="font-display font-semibold text-[14.5px] text-ink mb-4">Daftar Nilai Siswa</div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-ink-faint text-[11.5px] uppercase tracking-wide border-b border-line">
              <th className="pb-2 font-semibold cursor-pointer" onClick={() => toggleSort('name')}>
                <span className="inline-flex items-center gap-1">Nama <ArrowUpDown size={11} /></span>
              </th>
              <th className="pb-2 font-semibold">ID</th>
              <th className="pb-2 font-semibold cursor-pointer" onClick={() => toggleSort('scorePct')}>
                <span className="inline-flex items-center gap-1">Nilai <ArrowUpDown size={11} /></span>
              </th>
              <th className="pb-2 font-semibold">Poin</th>
              <th className="pb-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {sortedStudents.map((s) => (
              <tr key={s.id} className="border-b border-line/60 last:border-0">
                <td className="py-2.5 font-medium text-ink">{s.studentName || s.rawIdentityGuess}</td>
                <td className="py-2.5 text-ink-faint">{s.id}</td>
                <td className="py-2.5 tabular font-semibold text-ink">{s.scorePct}%</td>
                <td className="py-2.5 tabular text-ink-soft">{s.pointsEarned}/{s.pointsTotal}</td>
                <td className="py-2.5">
                  <Badge tone={s.passing ? 'success' : 'danger'}>{s.passing ? 'Lulus' : 'Perlu Bimbingan'}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <StageFooterNav backTo="/pembobotan" nextTo="/export" nextLabel="Lanjut ke Export" onNext={() => setStage(8)} />
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, tone }) {
  const tones = {
    primary: 'bg-primary-soft text-primary-dark',
    success: 'bg-success-soft text-success-ink',
    danger: 'bg-danger-soft text-danger-ink',
    lilac: 'bg-lilac-soft text-ink',
  };
  return (
    <Card className="p-4">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${tones[tone]}`}>
        <Icon size={16} />
      </div>
      <div className="font-display font-bold text-[22px] text-ink tabular leading-none">{value}</div>
      <div className="text-[12.5px] text-ink-soft mt-1.5">{label}</div>
      {sub && <div className="text-[11px] text-ink-faint mt-0.5 truncate">{sub}</div>}
    </Card>
  );
}
