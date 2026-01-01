import os
from PIL import Image

def compress_image(file_path, quality=80, max_size=(1024, 1024)):
    try:
        with Image.open(file_path) as img:
            # Convert RGBA to RGB if necessary (for saving as JPEG if we wanted, but keeping PNG/JPG format)
            # if img.mode == 'RGBA':
            #     img = img.convert('RGB')
            
            # Resize if too large
            if img.width > max_size[0] or img.height > max_size[1]:
                img.thumbnail(max_size, Image.Resampling.LANCZOS)
            
            # Save back to the same path
            img.save(file_path, optimize=True, quality=quality)
            print(f"Compressed: {file_path}")
            return True
    except Exception as e:
        print(f"Error compressing {file_path}: {e}")
        return False

def process_directory(directory):
    if not os.path.exists(directory):
        print(f"Directory not found: {directory}")
        return

    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                full_path = os.path.join(root, file)
                compress_image(full_path)

if __name__ == "__main__":
    base_dir = os.getcwd()
    
    # Target directories
    dirs_to_compress = [
        os.path.join(base_dir, 'static/activity-temp'),
        os.path.join(base_dir, 'static/guests-temp')
    ]
    
    print("Starting batch compression...")
    for d in dirs_to_compress:
        print(f"Processing {d}...")
        process_directory(d)
    print("Batch compression completed.")
