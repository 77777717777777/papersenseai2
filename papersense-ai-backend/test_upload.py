import requests

url = "http://127.0.0.1:5000/api/lembar/proses"
filepath = r"C:\Users\DELL\Downloads\WhatsApp Image 2026-07-07 at 19.57.27.jpeg"

with open(filepath, "rb") as f:
    files = {"file": (filepath.split("\\")[-1], f, "image/jpeg")}
    data = {
        "structure": '{"pilgan":10,"isian":5,"uraian":2}'
    }
    resp = requests.post(url, files=files, data=data)

print("Status code:", resp.status_code)
print(resp.text)