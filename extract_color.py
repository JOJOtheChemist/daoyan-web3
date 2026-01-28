
from PIL import Image
import collections

def get_dominant_colors(infile, num_colors=5):
    image = Image.open(infile)
    # Resize for speed
    image = image.resize((150, 150))
    result = image.convert('P', palette=Image.ADAPTIVE, colors=num_colors)
    result = result.convert('RGB')
    main_colors = result.getcolors(150*150)
    
    print("Dominant Colors found:")
    for count, (r, g, b) in sorted(main_colors, reverse=True):
        print(f"#{r:02x}{g:02x}{b:02x} (Count: {count})")

if __name__ == '__main__':
    try:
        get_dominant_colors('/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/logo/logo.png')
    except Exception as e:
        print(f"Error: {e}")
