"""Все персонажи в ряд -> lineup.png"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image, ImageDraw
from toon import FAMILY, draw_char
from engine import paper, font, FONT_SANS_B, album_look
img = paper().copy()
hs = {"adult": 640, "woman": 610, "kid": 470, "toddler": 340, "baby": 300}
x = 40
d = ImageDraw.Draw(img)
for name, L in FAMILY:
    ch = draw_char(L, hs[L.kind])
    img.alpha_composite(ch, (x, 960 - ch.height))
    f = font(FONT_SANS_B, 34)
    d.text((x + ch.width / 2 - f.getlength(name) / 2, 975), name, font=f, fill=(110, 45, 30))
    x += ch.width - (90 if L.kind in ("adult", "woman") else 40)
album_look(img, 0).save("lineup.png")
print(x)
