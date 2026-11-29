"""Персонажи: дети и взрослые -> lineup.png"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image, ImageDraw
from toon import KIDS, GROWN, GRANDKIDS, draw_char
from engine import font, FONT_SANS_B, FONT_SERIF_B, paper
W, H = 1920, 1500
img = paper().resize((W, H))
d = ImageDraw.Draw(img)
hs = {"adult": 600, "woman": 575, "kid": 430, "toddler": 320, "baby": 280}
f, ft = font(FONT_SANS_B, 30), font(FONT_SERIF_B, 46)

def row(items, y_ground, title, x0, gap):
    d.text((x0, max(20, y_ground - 690)), title, font=ft, fill=(110, 45, 30))
    x = x0
    for name, L in items:
        ch = draw_char(L, hs[L.kind])
        img.alpha_composite(ch, (int(x), y_ground - ch.height))
        d.text((x + ch.width / 2 - f.getlength(name) / 2, y_ground + 12), name, font=f, fill=(110, 45, 30))
        x += ch.width + gap

row(KIDS, 560, "Сначала — дети", 60, 20)
row(GRANDKIDS, 560, "Внуки", 1180, 10)
row(GROWN, 1380, "Потом — взрослые", 60, 10)
img.convert("RGB").save("lineup.png")
