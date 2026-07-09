from inference_sdk import InferenceHTTPClient

client = InferenceHTTPClient(
    api_url="https://serverless.roboflow.com",
    api_key="oXblswSzIR7o0oZPCh6g"
)

result = client.run_workflow(
    workspace_name="datmin-taco",
    workflow_id="pls-vpls-3sdon-5-yolo11n-t7-logic",
    images={
        "image": r"C:\Users\DELL\Downloads\WhatsApp Image 2026-07-07 at 19.57.27.jpeg"
    },
    use_cache=True
)

print(result)