import sys, os
from PIL import Image, ImageDraw
out, fs = sys.argv[1], sys.argv[2:]
cols = min(5, len(fs)); rows = (len(fs) + cols - 1) // cols; w, h = 360, 640
im = Image.new('RGB', (cols * w, rows * h), 'black'); d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    x, y = (i % cols) * w, (i // cols) * h
    im.paste(Image.open(f).convert('RGB').resize((w, h)), (x, y))
    d.rectangle([x, y + h // 4 - 1, x + w, y + h // 4], fill=(255, 0, 0))  # telop zone line
    d.text((x + 4, y + 4), os.path.basename(f), fill=(255, 255, 0))
im.save(out, quality=85)
