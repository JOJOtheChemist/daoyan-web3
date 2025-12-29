from PIL import Image
import os

def remove_white_background(input_path, output_path, threshold=240):
    try:
        img = Image.open(input_path)
        img = img.convert("RGBA")
        datas = img.getdata()

        new_data = []
        for item in datas:
            # Check if pixel is white-ish
            if item[0] > threshold and item[1] > threshold and item[2] > threshold:
                new_data.append((255, 255, 255, 0))
            else:
                new_data.append(item)

        img.putdata(new_data)
        img.save(output_path, "PNG")
        print(f"Successfully saved to {output_path}")
    except Exception as e:
        print(f"Error processing image: {e}")

import sys

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python remove_bg.py <input_file> [output_file]")
        sys.exit(1)

    input_file = sys.argv[1]
    
    if len(sys.argv) >= 3:
        output_file = sys.argv[2]
    else:
        # Create output filename by appending _transparent
        base, ext = os.path.splitext(input_file)
        output_file = f"{base}_transparent{ext}"
    
    if os.path.exists(input_file):
        remove_white_background(input_file, output_file)
    else:
        print(f"Input file not found: {input_file}")
