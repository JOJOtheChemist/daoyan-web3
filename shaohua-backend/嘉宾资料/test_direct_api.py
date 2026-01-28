import os
import requests
import base64
import json
import time

def encode_image(image_path):
    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode('utf-8')

def test_single_image():
    api_key = "073c3d9b687d4d35ba856d0459028763.R2bvcZ8z3FDQ1cty"
    url = "https://open.bigmodel.cn/api/paas/v4/chat/completions"
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    # Find first image
    base_dir = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/老师新海报20260125"
    image_files = [f for f in os.listdir(base_dir) if f.lower().endswith(('.jpg', '.png'))]
    if not image_files:
        print("No images found")
        return

    img_path = os.path.join(base_dir, image_files[0])
    print(f"Testing with: {img_path}")
    
    base64_img = encode_image(img_path)
    
    payload = {
        "model": "glm-4v",
        "messages": [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "extract name"
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": base64_img
                        }
                    }
                ]
            }
        ]
    }

    print("Sending request...")
    start_time = time.time()
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=60)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        print(f"Time taken: {time.time() - start_time}s")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_single_image()
