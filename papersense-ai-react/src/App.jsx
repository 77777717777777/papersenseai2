import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { ExamProvider } from './context/ExamContext';
import AppShell from './components/AppShell';

import Dashboard from './pages/Dashboard';
import SetupUjian from './pages/SetupUjian';
import StrukturSoal from './pages/StrukturSoal';
import KunciJawaban from './pages/KunciJawaban';
import UploadLembar from './pages/UploadLembar';
import Koreksi from './pages/Koreksi';
import Pembobotan from './pages/Pembobotan';
import HasilAnalitik from './pages/HasilAnalitik';
import ExportPage from './pages/ExportPage';

export default function App() {
  return (
    <ExamProvider>
      <HashRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/setup" element={<SetupUjian />} />
            <Route path="/struktur" element={<StrukturSoal />} />
            <Route path="/kunci-jawaban" element={<KunciJawaban />} />
            <Route path="/upload" element={<UploadLembar />} />
            <Route path="/koreksi" element={<Koreksi />} />
            <Route path="/pembobotan" element={<Pembobotan />} />
            <Route path="/hasil" element={<HasilAnalitik />} />
            <Route path="/export" element={<ExportPage />} />
          </Routes>
        </AppShell>
      </HashRouter>
    </ExamProvider>
  );
}
