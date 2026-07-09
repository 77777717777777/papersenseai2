import requests
import base64

api_key = "oXblswSzIR7o0oZPCh6g"
workspace = "datmin-taco"
project = "pls-3sdon-5-yolo11n-t7"
filepath = r"C:\Users\DELL\Downloads\WhatsApp Image 2026-07-07 at 19.57.27.jpeg"

with open(filepath, "rb") as f:
    image_b64 = base64.b64encode(f.read()).decode("utf-8")

url = f"https://serverless.roboflow.com/{workspace}/{project}"
resp = requests.post(
    url,
    params={"api_key": api_key, "confidence": 0.01},
    data=image_b64,
    headers={"Content-Type": "application/x-www-form-urlencoded"},
)

print("Status:", resp.status_code)
print(resp.text[:2000])
