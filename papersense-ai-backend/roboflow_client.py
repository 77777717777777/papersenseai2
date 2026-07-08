"""
Wrapper pemanggil Roboflow. Support 2 arsitektur deploy yang beda:

- mode="model"    -> Hosted Inference API, panggil model YOLO langsung ke
                     https://detect.roboflow.com/{project}/{version}
- mode="workflow" -> Workflow API, panggil ke
                     https://serverless.roboflow.com/infer/workflows/{workspace}/{workflow_id}

Kenapa dua-duanya: dashboard Roboflow kadang kasih snippet "Deploy" dalam
bentuk Workflow meskipun project-nya cuma model deteksi biasa. Daripada
nebak-nebak & muter-muter debug 403, tinggal ganti ROBOFLOW_MODE di .env
tanpa ubah kode.

Hasil dari kedua mode dinormalisasi ke bentuk yang sama:
{"predictions": [{"x","y","width","height","confidence","class"}, ...], "image": {"width","height"}}
supaya detection_mapper.py ga perlu peduli mode mana yang dipakai.
"""

import os
import base64
import requests

ROBOFLOW_MODE = os.environ.get("ROBOFLOW_MODE", "model")
ROBOFLOW_API_KEY = os.environ.get("ROBOFLOW_API_KEY", "")
ROBOFLOW_PROJECT = os.environ.get("ROBOFLOW_PROJECT", "")
ROBOFLOW_VERSION = os.environ.get("ROBOFLOW_VERSION", "1")
ROBOFLOW_WORKSPACE = os.environ.get("ROBOFLOW_WORKSPACE", "")
ROBOFLOW_WORKFLOW_ID = os.environ.get("ROBOFLOW_WORKFLOW_ID", "")

DETECT_BASE_URL = "https://detect.roboflow.com"
WORKFLOW_BASE_URL = "https://serverless.roboflow.com"

REQUEST_TIMEOUT = 30


class RoboflowConfigError(Exception):
    """Dipakai kalau env variable yang dibutuhkan mode aktif belum diisi."""


def _encode_image_b64(image_path):
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def _call_model_endpoint(image_path):
    if not ROBOFLOW_PROJECT:
        raise RoboflowConfigError("ROBOFLOW_PROJECT belum diisi di .env (mode=model butuh ini)")

    url = f"{DETECT_BASE_URL}/{ROBOFLOW_PROJECT}/{ROBOFLOW_VERSION}"
    image_b64 = _encode_image_b64(image_path)

    resp = requests.post(
        url,
        params={"api_key": ROBOFLOW_API_KEY},
        data=image_b64,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        timeout=REQUEST_TIMEOUT,
    )
    resp.raise_for_status()
    data = resp.json()
    return {
        "predictions": data.get("predictions", []),
        "image": data.get("image", {}),
    }


def _call_workflow_endpoint(image_path):
    if not ROBOFLOW_WORKSPACE or not ROBOFLOW_WORKFLOW_ID:
        raise RoboflowConfigError(
            "ROBOFLOW_WORKSPACE / ROBOFLOW_WORKFLOW_ID belum diisi di .env (mode=workflow butuh ini)"
        )

    url = f"{WORKFLOW_BASE_URL}/infer/workflows/{ROBOFLOW_WORKSPACE}/{ROBOFLOW_WORKFLOW_ID}"
    image_b64 = _encode_image_b64(image_path)

    resp = requests.post(
        url,
        json={
            "api_key": ROBOFLOW_API_KEY,
            "inputs": {"image": {"type": "base64", "value": image_b64}},
        },
        timeout=REQUEST_TIMEOUT,
    )
    resp.raise_for_status()
    data = resp.json()

    outputs = data.get("outputs", [])
    first = outputs[0] if outputs else {}

    # Nama key di dalam output workflow tergantung konfigurasi workflow itu sendiri
    # di editor Roboflow-mu, jadi dicoba beberapa kemungkinan key yang umum dipakai.
    predictions = []
    for key in ("predictions", "model_predictions", "output", "detections"):
        val = first.get(key)
        if isinstance(val, dict) and "predictions" in val:
            predictions = val["predictions"]
            break
        if isinstance(val, list):
            predictions = val
            break

    return {
        "predictions": predictions,
        "image": first.get("image", {}),
    }


def run_inference(image_path):
    if not ROBOFLOW_API_KEY:
        raise RoboflowConfigError("ROBOFLOW_API_KEY belum diisi di .env")

    if ROBOFLOW_MODE == "workflow":
        return _call_workflow_endpoint(image_path)
    return _call_model_endpoint(image_path)
