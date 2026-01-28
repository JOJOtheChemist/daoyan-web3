
import cv2
import os

# Paths
source_path = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/老师新海报20260125/Alex个人海报.png"
output_path = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/guests_avatars/Alex个人海报_avatar_v5.jpg"
cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'

def reprocess_avatar():
    if not os.path.exists(source_path):
        print(f"Error: Source file not found at {source_path}")
        return

    # Load image
    img = cv2.imread(source_path)
    if img is None:
        print("Error: Failed to load image.")
        return

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Load face cascade
    face_cascade = cv2.CascadeClassifier(cascade_path)
    
    # Detect faces
    faces = face_cascade.detectMultiScale(gray, 1.1, 4)
    
    if len(faces) == 0:
        print("Error: No face detected.")
        return

    # Assume the largest face is the target if multiple found, or just take the first one
    # Heuristic: usually the subject is the main face.
    # We will pick the one with largest area.
    target_face = max(faces, key=lambda f: f[2] * f[3])
    x, y, w, h = target_face

    print(f"Face detected at: x={x}, y={y}, w={w}, h={h}")

    # Calculate new crop parameters
    # Strategy: Expand width by 2.5x, Height by 3.5x (more down)
    
    scale_w = 2.5
    scale_h_up = 0.8
    scale_h_down = 2.8 

    # Center x
    cx = x + w // 2
    
    new_w = int(w * scale_w)
    new_x = int(cx - new_w // 2)
    
    new_y = int(y - h * scale_h_up)
    new_h = int(h * (scale_h_up + scale_h_down)) # Total height from new_y
    
    # Boundary checks
    img_h, img_w, _ = img.shape
    
    new_x = max(0, new_x)
    new_y = max(0, new_y)
    
    if new_x + new_w > img_w:
        new_w = img_w - new_x
    
    if new_y + new_h > img_h:
        new_h = img_h - new_y

    print(f"Cropping to: x={new_x}, y={new_y}, w={new_w}, h={new_h}")

    crop_img = img[new_y:new_y+new_h, new_x:new_x+new_w]

    # Save
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    cv2.imwrite(output_path, crop_img)
    print(f"Successfully saved re-processed avatar to {output_path}")

if __name__ == "__main__":
    reprocess_avatar()
