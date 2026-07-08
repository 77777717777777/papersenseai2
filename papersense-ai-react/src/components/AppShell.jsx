import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FileEdit, ListTree, KeyRound, UploadCloud,
  ClipboardCheck, Scale, BarChart3, Download, GraduationCap, Lock,
} from 'lucide-react';
import { useExam } from '../context/ExamContext';

const STAGES = [
  { n: 0, path: '/', label: 'Beranda', icon: LayoutDashboard, isHome: true },
  { n: 1, path: '/setup', label: 'Setup Ujian', icon: FileEdit },
  { n: 2, path: '/struktur', label: 'Struktur Soal', icon: ListTree },
  { n: 3, path: '/kunci-jawaban', label: 'Kunci Jawaban', icon: KeyRound },
  { n: 4, path: '/upload', label: 'Upload Lembar', icon: UploadCloud },
  { n: 5, path: '/koreksi', label: 'Koreksi', icon: ClipboardCheck },
  { n: 6, path: '/pembobotan', label: 'Pembobotan & Nilai', icon: Scale },
  { n: 7, path: '/hasil', label: 'Hasil & Analitik', icon: BarChart3 },
  { n: 8, path: '/export', label: 'Export', icon: Download },
];

export default function AppShell({ children }) {
  const location = useLocation();
  const { exam, correctionComplete } = useExam();

  return (
    <div className="min-h-screen flex">
      <aside className="w-72 shrink-0 border-r border-line bg-white/60 backdrop-blur-sm flex flex-col">
        <div className="px-6 pt-7 pb-5 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-pop shrink-0">
            <GraduationCap size={20} className="text-white" strokeWidth={2.2} />
          </div>
          <div>
            <div className="font-display font-bold text-[15px] text-ink leading-none">PaperSense</div>
            <div className="text-[11px] text-ink-faint font-medium tracking-wide mt-0.5">AI GRADING STUDIO</div>
          </div>
        </div>

        <div className="px-4 mb-2 mt-1">
          <div className="mx-2 px-3 py-2.5 rounded-xl bg-primary-faint border border-primary-soft">
            <div className="text-[10px] uppercase tracking-wider text-primary-dark font-semibold">Ujian aktif</div>
            <div className="text-[13px] font-semibold text-ink leading-snug mt-0.5 line-clamp-2">{exam.name}</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2">
          {STAGES.map((s, idx) => {
            const Icon = s.icon;
            const active = location.pathname === s.path;
            const locked = !s.isHome && exam.stage < s.n;
            const isCorrectionGate = s.n === 6 && !correctionComplete;
            const content = (
              <div
                className={[
                  'group flex items-center gap-3 px-3 py-2.5 rounded-xl relative transition-colors',
                  active ? 'bg-primary text-white shadow-pop' : locked ? 'text-ink-faint' : 'text-ink-soft hover:bg-primary-faint',
                ].join(' ')}
              >
                {!s.isHome && (
                  <span
                    className={[
                      'text-[10px] font-bold tabular w-4 text-center shrink-0',
                      active ? 'text-white/80' : 'text-ink-faint',
                    ].join(' ')}
                  >
                    {s.n}
                  </span>
                )}
                <Icon size={17} strokeWidth={2} className="shrink-0" />
                <span className="text-[13.5px] font-medium flex-1">{s.label}</span>
                {locked && <Lock size={13} className="text-ink-faint shrink-0" />}
                {isCorrectionGate && exam.stage >= s.n && (
                  <span className="w-1.5 h-1.5 rounded-full bg-review shrink-0" title="Menunggu koreksi selesai" />
                )}
              </div>
            );
            return locked ? (
              <div key={s.path} className="cursor-not-allowed opacity-60">
                {content}
              </div>
            ) : (
              <NavLink key={s.path} to={s.path} className="block mb-0.5">
                {content}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-line">
          <div className="text-[11px] text-ink-faint leading-relaxed">
            Alur 8 tahap — dari setup ujian sampai export nilai. Tiap tahap tersimpan otomatis.
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-10 py-9">{children}</div>
      </main>
    </div>
  );
}
