
import cv2
import os
from pathlib import Path

# Configuration
SOURCE_DIR = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/老师新海报20260125"
OUTPUT_DIR = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/guests_avatars"
SUCCESS_DIR = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/guests_avatars/提取成功的"
CASCADE_PATH = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'

# Crop Parameters (v7 - Refined further)
SCALE_W = 2.5
SCALE_H_UP = 0.8
SCALE_H_DOWN = 1.8  # Reduced from 2.2 to avoid text

def process_image(image_path, output_dir):
    try:
        filename = image_path.name
        base_name = os.path.splitext(filename)[0]
        output_filename = f"{base_name}_avatar.jpg"
        
        # Check extraction success folder
        success_path = os.path.join(SUCCESS_DIR, output_filename)
        if os.path.exists(success_path):
            print(f"Skipping {filename} (Already in '提取成功的')")
            return True

        print(f"Processing: {filename}")
        
        # Load image
        img = cv2.imread(str(image_path))
        if img is None:
            print(f"  Error: Failed to load {filename}")
            return False

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Detect faces
        face_cascade = cv2.CascadeClassifier(CASCADE_PATH)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        
        if len(faces) == 0:
            print(f"  Warning: No face detected in {filename}")
            return False

        # Find largest face
        target_face = max(faces, key=lambda f: f[2] * f[3])
        x, y, w, h = target_face
        
        # Calculate crop coordinates
        cx = x + w // 2
        
        new_w = int(w * SCALE_W)
        new_x = int(cx - new_w // 2)
        
        new_y = int(y - h * SCALE_H_UP)
        new_h = int(h * (SCALE_H_UP + SCALE_H_DOWN))
        
        # Boundary checks
        img_h, img_w, _ = img.shape
        new_x = max(0, new_x)
        new_y = max(0, new_y)
        
        if new_x + new_w > img_w:
            new_w = img_w - new_x
        if new_y + new_h > img_h:
            new_h = img_h - new_y
            
        # Crop
        crop_img = img[new_y:new_y+new_h, new_x:new_x+new_w]
        
        # Save (using _avatar.jpg naming convention)
        output_path = os.path.join(output_dir, output_filename)
        
        cv2.imwrite(output_path, crop_img)
        print(f"  Saved to {output_filename}")
        return True
        
    except Exception as e:
        print(f"  Error processing {filename}: {e}")
        return False

def main():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)
        
    source_path = Path(SOURCE_DIR)
    extensions = {'.jpg', '.jpeg', '.png', '.webp'}
    images = [f for f in source_path.iterdir() if f.suffix.lower() in extensions]
    
    print(f"Found {len(images)} images in source directory.")
    
    success_count = 0
    for img in images:
        if process_image(img, OUTPUT_DIR):
            success_count += 1
            
    print(f"\nBatch processing complete. Successfully processed {success_count}/{len(images)} images.")

if __name__ == "__main__":
    main()
