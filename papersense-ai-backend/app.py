import os
import json
import uuid

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

import roboflow_client
from detection_mapper import group_detections

app = Flask(__name__)
CORS(app, origins=[os.environ.get("CORS_ORIGIN", "http://localhost:5173")])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXT = {"jpg", "jpeg", "png"}


def _allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXT


@app.route("/api/health", methods=["GET"])
def health():
    """Cek config terbaca dengan benar (tidak manggil Roboflow)."""
    return jsonify({
        "status": "ok",
        "roboflow_mode": roboflow_client.ROBOFLOW_MODE,
        "roboflow_key_set": bool(roboflow_client.ROBOFLOW_API_KEY),
        "roboflow_project": roboflow_client.ROBOFLOW_PROJECT,
        "roboflow_version": roboflow_client.ROBOFLOW_VERSION,
        "roboflow_workspace": roboflow_client.ROBOFLOW_WORKSPACE,
        "roboflow_workflow_id": roboflow_client.ROBOFLOW_WORKFLOW_ID,
    })


@app.route("/api/health/roboflow", methods=["GET"])
def health_roboflow():
    """Ping asli ke Roboflow pakai gambar 2x2px buat diagnosis cepat.
    Jalankan ini pertama kali setelah setup .env, sebelum coba upload sungguhan."""
    test_path = os.path.join(UPLOAD_DIR, "_healthcheck.png")
    if not os.path.exists(test_path):
        from PIL import Image
        Image.new("RGB", (2, 2), color=(255, 255, 255)).save(test_path)

    try:
        result = roboflow_client.run_inference(test_path)
        return jsonify({
            "status": "ok",
            "reachable": True,
            "mode": roboflow_client.ROBOFLOW_MODE,
            "raw_predictions_count": len(result.get("predictions", [])),
        })
    except roboflow_client.RoboflowConfigError as e:
        return jsonify({"status": "error", "reachable": False, "reason": "config", "detail": str(e)}), 400
    except Exception as e:
        return jsonify({"status": "error", "reachable": False, "reason": "request_failed", "detail": str(e)}), 502


@app.route("/api/lembar/proses", methods=["POST"])
def proses_lembar():
    """
    Terima 1 file gambar lembar jawaban + struktur soal (+ kunci jawaban opsional),
    jalankan deteksi Roboflow, kembalikan hasil dalam bentuk siap pakai frontend.

    Form-data:
      file       : gambar (JPG/PNG) - wajib
      structure  : JSON string {"pilgan": n, "isian": n, "uraian": n} - wajib
      answerKey  : JSON string kunci jawaban - opsional (kalau ada, pilgan langsung dinilai benar/salah)
    """
    if "file" not in request.files:
        return jsonify({"error": "missing_file", "detail": "Field 'file' wajib diisi"}), 400

    file = request.files["file"]
    if file.filename == "" or not _allowed_file(file.filename):
        return jsonify({"error": "invalid_file", "detail": "File harus JPG atau PNG"}), 400

    try:
        structure = json.loads(request.form.get("structure", "{}"))
        answer_key = json.loads(request.form.get("answerKey", "null"))
    except json.JSONDecodeError:
        return jsonify({"error": "invalid_json", "detail": "structure/answerKey bukan JSON valid"}), 400

    ext = file.filename.rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    file.save(filepath)

    try:
        raw = roboflow_client.run_inference(filepath)
    except roboflow_client.RoboflowConfigError as e:
        return jsonify({"error": "config_error", "detail": str(e)}), 400
    except Exception as e:
        return jsonify({"error": "roboflow_request_failed", "detail": str(e)}), 502

    mapped = group_detections(raw.get("predictions", []), structure, answer_key)
    mapped["imageUrl"] = f"/uploads/{filename}"
    mapped["rawPredictionsCount"] = len(raw.get("predictions", []))

    return jsonify(mapped)


@app.route("/uploads/<path:filename>")
def serve_upload(filename):
    return send_from_directory(UPLOAD_DIR, filename)


if __name__ == "__main__":
    port = int(os.environ.get("FLASK_PORT", 5000))
    app.run(debug=True, port=port)
