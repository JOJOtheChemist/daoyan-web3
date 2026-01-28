import os
import sys
import json
import base64
import subprocess
from pathlib import Path

# Auto-install dependencies
def install_dependencies():
    """Install required packages if missing."""
    packages = ["zhipuai", "pillow", "sniffio", "anyio", "rembg", "onnxruntime"]
    for package in packages:
        try:
            __import__(package if package != "pillow" else "PIL")
        except ImportError:
            print(f"Installing {package}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])

try:
    install_dependencies()
except Exception as e:
    print(f"Failed to install dependencies: {e}")
    sys.exit(1)

from zhipuai import ZhipuAI
from PIL import Image
from rembg import remove

def extract_avatar(image_path, output_dir):
    """
    Uses rembg to remove background and crop to the person's bounding box.
    Returns the relative path to the avatar if successful, else None.
    """
    try:
        img = Image.open(image_path).convert("RGBA")
        
        # Remove background
        # This returns an RGBA image with background removed
        out = remove(img)
        
        # Get bounding box of the non-transparent content
        bbox = out.getbbox()
        
        if bbox:
            # Crop to the content
            crop = out.crop(bbox)
            
            # Save as PNG to preserve transparency
            avatar_filename = f"{image_path.stem}_avatar.png"
            avatar_path = output_dir / avatar_filename
            
            crop.save(avatar_path)
            print(f"Avatar saved to {avatar_path}")
            return avatar_filename
        else:
            print(f"No person detected in {image_path.name}")
            return None
        
    except Exception as e:
        print(f"Error extracting avatar from {image_path.name}: {e}")
        return None

def encode_image(image_path):
    with Image.open(image_path) as img:
        # Resize if too large (max 1024 on long side)
        max_size = 1024
        if max(img.size) > max_size:
            ratio = max_size / max(img.size)
            new_size = (int(img.size[0] * ratio), int(img.size[1] * ratio))
            img = img.resize(new_size, Image.Resampling.LANCZOS)
        
        # Convert to RGB if needed (e.g. for PNG with alpha)
        if img.mode in ('RGBA', 'P'):
            img = img.convert('RGB')
            
        # Save to bytes
        from io import BytesIO
        buffered = BytesIO()
        img.save(buffered, format="JPEG")
        return base64.b64encode(buffered.getvalue()).decode('utf-8')

def extract_info(client, image_path):
    print(f"Processing: {image_path.name}")
    
    base64_image = encode_image(image_path)
    
    response = client.chat.completions.create(
        model="glm-4v",
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "请提取这张海报中的嘉宾信息，包括：姓名(name)、头衔/职位(title)、详细介绍(bio)。请直接返回JSON格式，不要包含markdown标记。格式如：{\"name\": \"...\", \"title\": \"...\", \"bio\": \"...\"}"
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": base64_image
                        }
                    }
                ]
            }
        ],
    )
    
    content = response.choices[0].message.content
    # Clean up markdown code blocks if present
    content = content.replace("```json", "").replace("```", "").strip()
    return json.loads(content)

def main():
    api_key = "073c3d9b687d4d35ba856d0459028763.R2bvcZ8z3FDQ1cty"
    if not api_key:
        print("Error: ZHIPU_AI_API_KEY environment variable is not set.")
        print("Please set it with: export ZHIPU_AI_API_KEY='your_key_here'")
        return

    client = ZhipuAI(api_key=api_key)
    
    base_dir = Path("/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料")
    source_dir = base_dir / "老师新海报20260125"
    output_file = base_dir / "guests_data.json"
    
    if not source_dir.exists():
        print(f"Error: Source directory not found: {source_dir}")
        return

    # Image extensions to look for
    extensions = {'.jpg', '.jpeg', '.png', '.webp'}
    image_files = [f for f in source_dir.iterdir() if f.suffix.lower() in extensions]
    
    if not image_files:
        print("No image files found.")
        return

    print(f"Found {len(image_files)} images.")
    
    # Remove limit to process all files
    # image_files = image_files[:1]
    
    results = []
    
    for img_path in image_files:
        try:
            print(f"Processing: {img_path.name}")
            base64_image = encode_image(img_path)
            print("Image encoded.")
            
            print("Sending request to GLM-4V-Flash...")
            response = client.chat.completions.create(
                model="glm-4v-flash",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": "请提取这张海报中的嘉宾信息，包括：姓名(name)、头衔/职位(title)、详细介绍(bio)。请直接返回JSON格式，不要包含markdown标记。格式如：{\"name\": \"...\", \"title\": \"...\", \"bio\": \"...\"}"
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
            )
            print("Response received.")
            
            content = response.choices[0].message.content
            # Clean up markdown code blocks if present
            content = content.replace("```json", "").replace("```", "").strip()
            info = json.loads(content)
            
            # Add filename for reference
            info['source_image'] = img_path.name
            
            # Link to pre-processed Avatar (v5 logic)
            # Naming convention: {stem}_avatar.jpg
            avatar_filename = f"{img_path.stem}_avatar.jpg"
            avatars_dir = base_dir / "guests_avatars"
            avatar_path = avatars_dir / avatar_filename
            
            if avatar_path.exists():
                info['avatar'] = avatar_filename
                print(f"Linked avatar: {avatar_filename}")
            else:
                print(f"Warning: Avatar not found at {avatar_path}")
                # Fallback or leave empty? Leaving empty for now.
                
            results.append(info)
            print(f"Successfully extracted info for {info.get('name', 'Unknown')}")
        except Exception as e:
            print(f"Failed to process {img_path.name}: {e}")
            import traceback
            traceback.print_exc()
            
    # Save results
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
        
    print(f"\nExtraction complete. Saved data to {output_file}")

if __name__ == "__main__":
    main()
