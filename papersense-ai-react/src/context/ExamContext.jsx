import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';

const ExamContext = createContext(null);

// ---- Seed data --------------------------------------------------------
// Mirrors the shape of the old Flask mock (students, answer key, classes)
// but extended to match the finalized 8-stage brainstorm: flexible question
// counts, 3 question types, correction separate from weighting.

const STUDENT_NAMES = [
  'Aaliyah Santoso', 'Bagas Wirawan', 'Citra Lestari', 'Dimas Prakoso',
  'Eka Purnama', 'Fadhil Rahman', 'Gita Anggraini', 'Hasan Nur Ihsan',
  'Intan Permata', 'Joko Susilo', 'Kartika Sari', 'Lutfi Hidayat',
  'Maya Puspita', 'Naufal Aditya',
];

const KKM = 60;

function seedStructure() {
  return { pilgan: 10, isian: 5, uraian: 3 };
}

function seedAnswerKey(structure) {
  const pilgan = Array.from({ length: structure.pilgan }, (_, i) => ({
    no: i + 1,
    correct: ['A', 'B', 'C', 'D'][i % 4],
  }));
  const isian = Array.from({ length: structure.isian }, (_, i) => ({
    no: i + 1,
    answers: [`Jawaban ${i + 1}`],
  }));
  const uraian = Array.from({ length: structure.uraian }, (_, i) => ({
    no: i + 1,
    keywords: [`kata kunci ${i + 1}a`, `kata kunci ${i + 1}b`],
    idealAnswer: '',
  }));
  return { pilgan, isian, uraian };
}

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function seedSheets(structure, answerKey) {
  const rand = seededRandom(42);
  return STUDENT_NAMES.map((name, idx) => {
    const pilgan = answerKey.pilgan.map((q) => {
      const missChance = idx % 4 === 3 ? 0.4 : 0.15;
      const isAmbiguous = rand() < 0.08;
      const isWrong = rand() < missChance;
      const opts = ['A', 'B', 'C', 'D'];
      const detected = isWrong ? opts[(opts.indexOf(q.correct) + 1) % 4] : q.correct;
      return {
        no: q.no,
        detected,
        status: isAmbiguous ? 'ragu' : 'auto',
        correct: !isAmbiguous && detected === q.correct,
        confidence: isAmbiguous ? 55 + rand() * 15 : 88 + rand() * 11,
        reviewed: false,
      };
    });
    const isian = answerKey.isian.map((q) => {
      const lowConf = rand() < 0.25;
      const isWrong = rand() < 0.2;
      return {
        no: q.no,
        detectedText: isWrong ? 'jawaban berbeda' : q.answers[0],
        status: lowConf ? 'ragu' : 'auto',
        correct: !isWrong,
        confidence: lowConf ? 50 + rand() * 20 : 85 + rand() * 14,
        reviewed: false,
      };
    });
    const uraian = answerKey.uraian.map((q) => ({
      no: q.no,
      detectedText: 'Jawaban siswa untuk soal uraian ini akan tampil di sini setelah OCR memindai tulisan tangan.',
      status: 'perlu-nilai',
      verdict: null, // 'benar' | 'sebagian' | 'salah'
      confidence: 40 + rand() * 30,
      reviewed: false,
    }));
    const identityConfident = rand() > 0.12;
    return {
      id: `STU-${String(idx + 1).padStart(3, '0')}`,
      studentName: identityConfident ? name : null,
      rawIdentityGuess: name,
      identityConfirmed: identityConfident,
      pilgan,
      isian,
      uraian,
      uploadedAt: new Date(Date.now() - idx * 3600_000).toISOString(),
    };
  });
}

const initialClasses = [
  { id: 'cls-1', name: 'Kelas 4 - Matematika' },
  { id: 'cls-2', name: 'Kelas 8 - Science' },
  { id: 'cls-3', name: 'Kelas 5 - Bahasa Indonesia' },
];

function makeExam(overrides = {}) {
  const structure = seedStructure();
  const answerKey = seedAnswerKey(structure);
  const sheets = seedSheets(structure, answerKey);
  return {
    id: 'exam-1',
    subject: 'Bahasa Indonesia',
    classId: 'cls-3',
    className: 'Kelas 5 - Bahasa Indonesia',
    examType: 'UAS',
    name: 'UAS Bahasa Indonesia — Sumatif Akhir Semester Genap',
    date: '2026-06-28',
    stage: 6, // furthest unlocked stage (1-indexed)
    structure,
    answerKey,
    sheets,
    weights: {
      pilganPoint: 2,
      isianPoint: 3,
      uraianPoint: 5,
      sebagianPercent: 50,
      perNomorOverride: {},
    },
    computed: false,
    ...overrides,
  };
}

export function ExamProvider({ children }) {
  const [classes] = useState(initialClasses);
  const [exam, setExam] = useState(makeExam());

  const updateExam = useCallback((patch) => {
    setExam((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }));
  }, []);

  const setStage = useCallback((n) => {
    setExam((prev) => ({ ...prev, stage: Math.max(prev.stage, n) }));
  }, []);

  const updateSheet = useCallback((sheetId, patch) => {
    setExam((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) => (s.id === sheetId ? { ...s, ...(typeof patch === 'function' ? patch(s) : patch) } : s)),
    }));
  }, []);

  // Ganti seed data dengan hasil upload asli dari backend Flask + Roboflow.
  const setSheetsFromUploads = useCallback((newSheets) => {
    setExam((prev) => ({ ...prev, sheets: newSheets }));
  }, []);

  // Derived: correction queues
  const reviewQueues = useMemo(() => {
    const identity = exam.sheets.filter((s) => !s.identityConfirmed);
    const pilganRagu = [];
    const isianUraian = [];
    exam.sheets.forEach((s) => {
      s.pilgan.forEach((q) => {
        if (q.status === 'ragu' && !q.reviewed) pilganRagu.push({ sheetId: s.id, no: q.no });
      });
      s.isian.forEach((q) => {
        if (q.status === 'ragu' && !q.reviewed) isianUraian.push({ sheetId: s.id, no: q.no, type: 'isian' });
      });
      s.uraian.forEach((q) => {
        if (!q.reviewed) isianUraian.push({ sheetId: s.id, no: q.no, type: 'uraian' });
      });
    });
    return { identity, pilganRagu, isianUraian };
  }, [exam.sheets]);

  const correctionComplete = useMemo(() => {
    return (
      reviewQueues.identity.length === 0 &&
      reviewQueues.pilganRagu.length === 0 &&
      reviewQueues.isianUraian.filter((i) => i.type === 'uraian').length === 0 &&
      exam.sheets.every((s) => s.uraian.every((q) => q.verdict !== null))
    );
  }, [reviewQueues, exam.sheets]);

  const scoredSheets = useMemo(() => {
    const { pilganPoint, isianPoint, uraianPoint, sebagianPercent, perNomorOverride } = exam.weights;
    return exam.sheets.map((s) => {
      let earned = 0;
      let total = 0;
      s.pilgan.forEach((q) => {
        const pt = perNomorOverride[`pilgan-${q.no}`] ?? pilganPoint;
        total += pt;
        if (q.correct) earned += pt;
      });
      s.isian.forEach((q) => {
        const pt = perNomorOverride[`isian-${q.no}`] ?? isianPoint;
        total += pt;
        if (q.correct) earned += pt;
      });
      s.uraian.forEach((q) => {
        const pt = perNomorOverride[`uraian-${q.no}`] ?? uraianPoint;
        total += pt;
        if (q.verdict === 'benar') earned += pt;
        else if (q.verdict === 'sebagian') earned += pt * (sebagianPercent / 100);
      });
      const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
      return {
        ...s,
        pointsEarned: Math.round(earned * 10) / 10,
        pointsTotal: total,
        scorePct: pct,
        passing: pct >= KKM,
      };
    });
  }, [exam.sheets, exam.weights]);

  const value = {
    classes,
    exam,
    updateExam,
    setStage,
    updateSheet,
    setSheetsFromUploads,
    reviewQueues,
    correctionComplete,
    scoredSheets,
    KKM,
    makeExam,
    setExamFull: setExam,
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
}

export function useExam() {
  const ctx = useContext(ExamContext);
  if (!ctx) throw new Error('useExam must be used within ExamProvider');
  return ctx;
}
