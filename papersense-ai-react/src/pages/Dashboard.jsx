import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, ClipboardCheck, FileCheck2, Users2, TrendingUp } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, Badge, Button, PageHeader } from '../components/ui';

const STAGE_LABELS = {
  1: 'Setup ujian', 2: 'Menentukan struktur soal', 3: 'Mengisi kunci jawaban',
  4: 'Mengupload lembar jawaban', 5: 'Diproses AI', 6: 'Sedang dikoreksi',
  7: 'Menentukan pembobotan', 8: 'Selesai — siap export',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { exam, scoredSheets, reviewQueues, correctionComplete, KKM } = useExam();

  const avg = Math.round(scoredSheets.reduce((a, s) => a + s.scorePct, 0) / scoredSheets.length);
  const needsReview = reviewQueues.identity.length + reviewQueues.pilganRagu.length + reviewQueues.isianUraian.length;

  return (
    <div>
      <PageHeader
        eyebrow="Beranda"
        title="Selamat datang kembali, Bu Guru 👋"
        description="Pantau ujian yang sedang berjalan dan lanjutkan dari tahap terakhir yang tersimpan."
        action={
          <Button onClick={() => navigate('/setup')}>
            <Plus size={16} /> Ujian Baru
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users2} label="Lembar terkumpul" value={scoredSheets.length} tone="primary" />
        <StatCard icon={TrendingUp} label="Rata-rata kelas" value={`${avg}%`} tone="lilac" />
        <StatCard icon={ClipboardCheck} label="Perlu direview" value={needsReview} tone="review" />
        <StatCard icon={FileCheck2} label="KKM" value={`${KKM}%`} tone="success" />
      </div>

      <div className="text-[13px] font-semibold text-ink-soft uppercase tracking-wide mb-3">Ujian berjalan</div>

      <Card className="p-1.5 mb-6">
        <button
          onClick={() => navigate(exam.stage >= 8 ? '/hasil' : stagePath(exam.stage))}
          className="w-full flex items-center gap-5 p-5 rounded-xl hover:bg-primary-faint transition-colors text-left"
        >
          <div className="w-12 h-12 rounded-xl bg-primary-soft flex items-center justify-center shrink-0">
            <span className="font-display font-bold text-primary-dark text-[15px]">
              {exam.stage}/8
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-display font-semibold text-[15px] text-ink truncate">{exam.name}</span>
              <Badge tone="neutral">{exam.className}</Badge>
            </div>
            <div className="text-[13px] text-ink-soft">
              Status: <span className="font-medium text-ink">{STAGE_LABELS[exam.stage]}</span>
              {exam.stage === 6 && !correctionComplete && (
                <span className="text-review-ink font-medium"> — {needsReview} item menunggu</span>
              )}
            </div>
            <div className="mt-2.5 h-1.5 rounded-full bg-bg overflow-hidden w-full max-w-md">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(exam.stage / 8) * 100}%` }}
              />
            </div>
          </div>
          <ArrowRight size={18} className="text-primary shrink-0" />
        </button>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="font-display font-semibold text-[14.5px] text-ink mb-3">Ringkasan tahap koreksi</div>
          <div className="space-y-2.5">
            <QueueRow label="Identitas bermasalah" count={reviewQueues.identity.length} tone="danger" />
            <QueueRow label="Pilgan ragu / dobel" count={reviewQueues.pilganRagu.length} tone="review" />
            <QueueRow label="Isian & uraian" count={reviewQueues.isianUraian.length} tone="primary" />
          </div>
          <Button variant="secondary" size="sm" className="mt-4 w-full justify-center" onClick={() => navigate('/koreksi')}>
            Buka halaman koreksi
          </Button>
        </Card>

        <Card className="p-5">
          <div className="font-display font-semibold text-[14.5px] text-ink mb-3">Kelas terdaftar</div>
          <div className="space-y-2">
            {['Kelas 4 - Matematika', 'Kelas 8 - Science', 'Kelas 5 - Bahasa Indonesia'].map((c) => (
              <div key={c} className="flex items-center justify-between px-3 py-2 rounded-lg bg-bg/60 text-[13px]">
                <span className="text-ink-soft font-medium">{c}</span>
                {c === exam.className && <Badge tone="success">Aktif</Badge>}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function stagePath(n) {
  const map = { 1: '/setup', 2: '/struktur', 3: '/kunci-jawaban', 4: '/upload', 5: '/upload', 6: '/koreksi', 7: '/pembobotan', 8: '/hasil' };
  return map[n] || '/setup';
}

function StatCard({ icon: Icon, label, value, tone }) {
  const tones = {
    primary: 'bg-primary-soft text-primary-dark',
    lilac: 'bg-lilac-soft text-ink',
    review: 'bg-review-soft text-review-ink',
    success: 'bg-success-soft text-success-ink',
  };
  return (
    <Card className="p-4">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${tones[tone]}`}>
        <Icon size={16} strokeWidth={2.2} />
      </div>
      <div className="font-display font-bold text-[22px] text-ink tabular leading-none">{value}</div>
      <div className="text-[12.5px] text-ink-soft mt-1.5">{label}</div>
    </Card>
  );
}

function QueueRow({ label, count, tone }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] text-ink-soft">{label}</span>
      <Badge tone={count > 0 ? tone : 'success'}>{count > 0 ? count : 'Beres'}</Badge>
    </div>
  );
}
