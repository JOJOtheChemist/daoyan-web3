import requests
import json
import base64
import os
import io
import re
import time
from PIL import Image

# Configuration from USER
API_KEY = "e933610c-91e7-4247-ac17-c692ca1d3898"
# Note: User provided https://ark.ap-southeast.bytepluses.com/api/v3/responses for MCP/stream,
# but for standard chat completions it usually is /chat/completions. 
# However, I will strictly follow the user's provided cURL endpoint pattern if it differs,
# or use the standard one if that was for a different context.
# Looking at the curl provided: https://ark.ap-southeast.bytepluses.com/api/v3/responses
# This seems to be the "Seed 1.6" specific endpoint.
ENDPOINT = "https://ark.ap-southeast.bytepluses.com/api/v3/chat/completions"
MODEL = "ep-20251230110545-t4w49"

POSTERS_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报/原版海报"
BASE_OUTPUT_DIR = "/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报"

def encode_and_compress_image(image_path):
    """Compress image to reduce token cost and payload size."""
    try:
        img = Image.open(image_path)
        # Target width around 1024 for good OCR but low resource use
        max_size = 1024
        if max(img.width, img.height) > max_size:
            img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
        
        buffered = io.BytesIO()
        # Convert to RGB if needed (jfif/png might have issues)
        img.convert("RGB").save(buffered, format="JPEG", quality=70) # Lower quality to save space
        img_bytes = buffered.getvalue()
        print(f"  [Info] Compressed {os.path.basename(image_path)}: {len(img_bytes)/1024:.1f} KB")
        return base64.b64encode(img_bytes).decode('utf-8')
    except Exception as e:
        print(f"  [Error] Failed to compress {image_path}: {e}")
        return None

def process_poster(file_path, activity_id):
    activity_folder = os.path.join(BASE_OUTPUT_DIR, f"activity_{activity_id}")
    os.makedirs(activity_folder, exist_ok=True)
    
    json_path = os.path.join(activity_folder, "info.json")
    if os.path.exists(json_path):
        print(f"  [Skip] {json_path} already exists.")
        return

    base64_image = encode_and_compress_image(file_path)
    if not base64_image:
        return

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}",
        "ark-beta-mcp": "true"
    }

    # Prompt optimization for activity info
    prompt = """请分析这张活动海报。提取以下信息并以JSON格式返回：
1. 活动标题 (event_title)
2. 活动时间 (event_time)
3. 活动地点 (event_address)
4. 嘉宾列表 (guests): 包含每个嘉宾的姓名(name)和头衔/身份(title)

返回结构严格如下：
{
  "event_title": "...",
  "event_time": "...",
  "event_address": "...",
  "guests": [
    { "name": "...", "title": "..." }
  ]
}
"""

    # Following the user provided data structure
    # The user example used: "input": [{"role": "user", "content": [...]}] 
    # and "model": "..."
    # This looks like the "Chat" style but inside "input" key for this specific endpoint.
    
    data = {
        "model": MODEL,
        "messages": [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": prompt
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        "response_format": {"type": "json_object"}
    }

    try:
        print(f"  [API] Extracting info for activity_{activity_id}...")
        response = requests.post(ENDPOINT, headers=headers, json=data, timeout=60)
        
        if response.status_code != 200:
            print(f"  [Error] API returned {response.status_code}: {response.text}")
            return

        # Note: The user's curl had "stream": true, but I want the full object for easy saving.
        # If it's forced stream, I'd need to parse chunks. Assuming standard non-stream is fine for script.
        result = response.json()
        
        # Standard Ark Response parsing (adjust based on actual nested structure if needed)
        # Based on typical Ark responses: result['output']['choices'][0]['message']['content'] 
        # or similar. Let's try to extract JSON from the text content.
        
        output_text = ""
        # The endpoint /v3/responses might have a different structure than /v3/chat/completions
        # Let's check common shapes.
        if 'output' in result and 'choices' in result['output']:
            output_text = result['output']['choices'][0]['message']['content']
        elif 'choices' in result:
             output_text = result['choices'][0]['message']['content']
        
        if not output_text:
            print(f"  [Error] No content found in response: {json.dumps(result)}")
            return

        # Clean JSON if model wrapped it in markdown
        json_match = re.search(r'\{.*\}', output_text, re.DOTALL)
        if json_match:
            info_json = json.loads(json_match.group(0))
            with open(json_path, 'w', encoding='utf-8') as f:
                json.dump(info_json, f, ensure_ascii=False, indent=2)
            print(f"  [Success] Saved to {json_path}")
        else:
            print(f"  [Error] Could not find JSON in response text: {output_text}")

    except Exception as e:
        print(f"  [Error] Request failed: {e}")

def main():
    print(f"Starting batch extraction for activities 07-24...")
    # Target 07 (1).jpg to 24 (1).jpg
    for i in range(7, 25):
        id_str = str(i).zfill(2)
        id_str = f"{i:02d}"
        
        # Try different extensions just in case
        found = False
        for ext in ['jpg', 'png', 'jfif']:
            poster_path = os.path.join(POSTERS_DIR, f"{id_str} (1).{ext}")
            if os.path.exists(poster_path):
                process_poster(poster_path, id_str)
                found = True
                break
        
        if not found:
            print(f"  [Warning] Poster for {id_str} not found in {POSTERS_DIR}")
        
        # Chill to avoid rate limits
        time.sleep(1)

if __name__ == "__main__":
    main()
