from inference_sdk import InferenceHTTPClient

client = InferenceHTTPClient(
    api_url="https://detect.roboflow.com",
    api_key="oXblswSzIR7o0oZPCh6g"
)

result = client.infer(
    r"C:\Users\DELL\Downloads\WhatsApp Image 2026-07-07 at 19.57.27.jpeg",
    model_id="pls-3sdon-5-yolo11n-t7/5"  # coba versi 1 dulu, ganti ke 2/3 kalau gagal
)

print(result)
