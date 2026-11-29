"""Контактный лист кадров сцены: python3 src/preview.py scene01 7 20 70 110 128 140 150 170"""
import sys, importlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image
from engine import album_look
mod = importlib.import_module("scenes." + sys.argv[1])
ts = [float(x) for x in sys.argv[2:]]
cols = 3
sheet = Image.new("RGB", (640 * cols, 360 * ((len(ts) + cols - 1) // cols)))
for i, t in enumerate(ts):
    im = album_look(mod.frame(t), int(t * 30)).resize((640, 360))
    sheet.paste(im, ((i % cols) * 640, (i // cols) * 360))
out = sys.argv[0].replace("src/preview.py", "") or "."
sheet.save("preview.png")
print("preview.png")
