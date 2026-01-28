import os
import sys
import subprocess

def install_dependencies():
    """Install required packages if missing."""
    packages = ["rembg", "pillow", "onnxruntime"]
    for package in packages:
        try:
            __import__(package if package != "pillow" else "PIL")
        except ImportError:
            print(f"Installing {package}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])

def process_directory(input_dir, output_dir):
    # Imports inside function to ensure they are available after install
    from rembg import remove
    from PIL import Image

    # Create output directory if it doesn't exist
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        print(f"Created output directory: {output_dir}")

    # Supported extensions
    extensions = {'.jpg', '.jpeg', '.png', '.webp', '.bmp'}

    if not os.path.exists(input_dir):
        print(f"Error: Input directory not found: {input_dir}")
        return

    files = [f for f in os.listdir(input_dir) if os.path.isfile(os.path.join(input_dir, f))]
    
    if not files:
        print("No files found in the source directory.")
        return

    count = 0
    total = 0
    for filename in files:
        file_ext = os.path.splitext(filename)[1].lower()
        if file_ext in extensions:
            total += 1
            input_path = os.path.join(input_dir, filename)
            # Output filename with .png extension for transparency
            output_filename = os.path.splitext(filename)[0] + ".png"
            output_path = os.path.join(output_dir, output_filename)

            print(f"Processing ({total}): {filename} -> {output_filename}")
            
            try:
                input_image = Image.open(input_path)
                output_image = remove(input_image)
                output_image.save(output_path)
                count += 1
            except Exception as e:
                print(f"Error processing {filename}: {e}")

    print(f"Finished. Successfully processed {count} out of {total} images.")

if __name__ == "__main__":
    try:
        install_dependencies()
    except Exception as e:
        print(f"Failed to install dependencies: {e}")
        print("Please manually run: python3 -m pip install rembg pillow onnxruntime")
        sys.exit(1)

    # Paths
    base_dir = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/嘉宾资料"
    source_dir = os.path.join(base_dir, "合作logo")
    target_dir = os.path.join(base_dir, "合作logo_去底")
    
    print(f"Source Directory: {source_dir}")
    print(f"Target Directory: {target_dir}")
    
    process_directory(source_dir, target_dir)
