import React, { useState } from 'react';
import { BookOpen, Users, FileText } from 'lucide-react';
import { useExam } from '../context/ExamContext';
import { Card, PageHeader, StageFooterNav } from '../components/ui';

const EXAM_TYPES = ['Ulangan Harian', 'UTS', 'UAS', 'Kuis'];

export default function SetupUjian() {
  const { exam, updateExam, setStage, classes } = useExam();
  const [form, setForm] = useState({
    subject: exam.subject,
    classId: exam.classId,
    examType: exam.examType,
    name: exam.name,
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleNext = () => {
    const cls = classes.find((c) => c.id === form.classId);
    updateExam({ ...form, className: cls?.name || form.classId });
    setStage(1);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Tahap 0"
        title="Setup Ujian"
        description="Pilih mata pelajaran, kelas, dan jenis ujian. Ini jadi 'wadah' tempat kunci jawaban dan hasil scan nanti nyantol — jadi pastikan benar sebelum lanjut."
      />

      <Card className="p-7 max-w-2xl">
        <div className="grid grid-cols-2 gap-5">
          <Field icon={BookOpen} label="Mata Pelajaran">
            <input
              value={form.subject}
              onChange={set('subject')}
              placeholder="misal: Bahasa Indonesia"
              className="input"
            />
          </Field>

          <Field icon={Users} label="Kelas">
            <select value={form.classId} onChange={set('classId')} className="input">
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
              <option value="new">+ Buat kelas baru...</option>
            </select>
          </Field>

          <Field icon={FileText} label="Jenis Ujian">
            <select value={form.examType} onChange={set('examType')} className="input">
              {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>

          <Field icon={FileText} label="Nama Ujian" className="col-span-2">
            <input
              value={form.name}
              onChange={set('name')}
              placeholder='misal: "Bahasa Inggris — Sumatif Akhir Semester Genap"'
              className="input"
            />
          </Field>
        </div>

        {form.classId === 'new' && (
          <div className="mt-5 p-4 rounded-xl bg-primary-faint border border-primary-soft">
            <div className="text-[13px] font-semibold text-ink mb-2">Import daftar siswa</div>
            <p className="text-[12.5px] text-ink-soft mb-3">Upload CSV berisi nama siswa, atau tambahkan manual satu per satu.</p>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded-lg bg-white border border-line text-[12.5px] font-medium text-ink-soft hover:border-primary/40">
                Upload CSV
              </button>
              <button className="px-3 py-2 rounded-lg bg-white border border-line text-[12.5px] font-medium text-ink-soft hover:border-primary/40">
                + Tambah manual
              </button>
            </div>
          </div>
        )}
      </Card>

      <style>{`
        .input {
          width: 100%;
          padding: 0.65rem 0.85rem;
          border-radius: 0.75rem;
          border: 1.5px solid #D7E4F7;
          background: white;
          font-size: 13.5px;
          color: #1E2A4A;
          transition: border-color 0.15s;
        }
        .input:focus { outline: none; border-color: #3E6FDB; }
      `}</style>

      <StageFooterNav nextTo="/struktur" nextLabel="Lanjut ke Struktur Soal" onNext={handleNext} />
    </div>
  );
}

function Field({ icon: Icon, label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft mb-2">
        <Icon size={13} /> {label}
      </label>
      {children}
    </div>
  );
}
