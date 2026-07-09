// src/components/UploadLembar.jsx
import { useState } from "react";
import { prosesLembar } from "../api/roboflow";
import { mapDetectionResultToSheet } from "../utils/mapToSheet";
import { useExam } from "../context/ExamContext";

export default function UploadLembar() {
  const { exam, setSheetsFromUploads } = useExam();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [errors, setErrors] = useState([]);

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList);
    setLoading(true);
    setProgress({ done: 0, total: files.length });
    setErrors([]);

    const newSheets = [];
    const failedFiles = [];

    for (const file of files) {
      try {
        const result = await prosesLembar(file, exam.structure, exam.answerKey);
        newSheets.push(mapDetectionResultToSheet(result));
      } catch (err) {
        failedFiles.push({ name: file.name, message: err.message });
      }
      setProgress((p) => ({ ...p, done: p.done + 1 }));
    }

    setSheetsFromUploads(newSheets);
    setErrors(failedFiles);
    setLoading(false);
  };

  return (
    <div>
      <input
        type="file"
        accept="image/jpeg,image/png"
        multiple
        onChange={(e) => handleFilesSelected(e.target.files)}
        disabled={loading}
      />
      {loading && <p>Memproses {progress.done}/{progress.total} lembar...</p>}
      {errors.length > 0 && (
        <div style={{ color: "red" }}>
          {errors.map((e, i) => <p key={i}>{e.name}: {e.message}</p>)}
        </div>
      )}
    </div>
  );
}