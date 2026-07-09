// src/utils/mapToSheet.js
let counter = 0;

export function mapDetectionResultToSheet(result) {
  counter += 1;
  return {
    id: `STU-${String(counter).padStart(3, '0')}`,
    studentName: null,               // belum ada OCR nama
    rawIdentityGuess: result.rawIdentityGuess,
    identityConfirmed: result.identityConfirmed,
    pilgan: result.pilgan,
    isian: result.isian,
    uraian: result.uraian,
    imageUrl: result.imageUrl,
    uploadedAt: new Date().toISOString(),
  };
}