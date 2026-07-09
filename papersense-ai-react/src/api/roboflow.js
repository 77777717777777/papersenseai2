// src/api/roboflow.js
const API_BASE = "http://localhost:5000";

export async function prosesLembar(file, structure, answerKey) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("structure", JSON.stringify(structure));
  if (answerKey) {
    formData.append("answerKey", JSON.stringify(answerKey));
  }

  const res = await fetch(`${API_BASE}/api/lembar/proses`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || err.error || "Gagal proses lembar");
  }

  const data = await res.json();
  data.imageUrl = `${API_BASE}${data.imageUrl}`; // biar langsung bisa dipakai <img src>
  return data;
}