"""
Wrapper pemanggil Roboflow.

Endpoint yang dipakai (terverifikasi jalan lewat DevTools Network dari
dashboard Roboflow sendiri, status 200):

    https://serverless.roboflow.com/{workspace}/{project}?api_key=...&confidence=...

Ini BUKAN endpoint "detect.roboflow.com/{project}/{version}" versi lama,
dan BUKAN "serverless.roboflow.com/infer/workflows/{workspace}/{workflow_id}"
(Workflow API) - workflow project ini ternyata punya bug internal
(parameter_bindings error di step "model"), jadi kita panggil modelnya
langsung tanpa lewat workflow.

Hasil dinormalisasi ke bentuk:
{"predictions": [{"x","y","width","height","confidence","class"}, ...], "image": {"width","height"}}
supaya detection_mapper.py ga perlu peduli detail endpoint yang dipakai.
"""

import os
import base64
import requests

ROBOFLOW_API_KEY = os.environ.get("ROBOFLOW_API_KEY", "")
ROBOFLOW_WORKSPACE = os.environ.get("ROBOFLOW_WORKSPACE", "")
ROBOFLOW_PROJECT = os.environ.get("ROBOFLOW_PROJECT", "")
ROBOFLOW_CONFIDENCE = os.environ.get("ROBOFLOW_CONFIDENCE", "0.01")

SERVERLESS_BASE_URL = "https://serverless.roboflow.com"

REQUEST_TIMEOUT = 30


class RoboflowConfigError(Exception):
    """Dipakai kalau env variable yang dibutuhkan belum diisi."""


def _encode_image_b64(image_path):
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def run_inference(image_path):
    if not ROBOFLOW_API_KEY:
        raise RoboflowConfigError("ROBOFLOW_API_KEY belum diisi di .env")
    if not ROBOFLOW_WORKSPACE:
        raise RoboflowConfigError("ROBOFLOW_WORKSPACE belum diisi di .env")
    if not ROBOFLOW_PROJECT:
        raise RoboflowConfigError("ROBOFLOW_PROJECT belum diisi di .env")

    url = f"{SERVERLESS_BASE_URL}/{ROBOFLOW_WORKSPACE}/{ROBOFLOW_PROJECT}"
    image_b64 = _encode_image_b64(image_path)

    resp = requests.post(
        url,
        params={"api_key": ROBOFLOW_API_KEY, "confidence": ROBOFLOW_CONFIDENCE},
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