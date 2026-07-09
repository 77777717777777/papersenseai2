import requests

api_key = "oXblswSzIR7o0oZPCh6g"
workspace = "datmin-taco"
project = "pls-3sdon-5-yolo11n-t7"

url = f"https://api.roboflow.com/{workspace}/{project}"
resp = requests.get(url, params={"api_key": api_key})

print("Status:", resp.status_code)
print(resp.text)