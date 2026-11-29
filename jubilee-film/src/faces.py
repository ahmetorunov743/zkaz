"""Вырезает лица из фото в faces/*.png с мягкой овальной маской.
Координаты подобраны вручную: (файл, центр x, центр y, ширина, высота) в пикселях исходника."""
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
FACES = {
    "batya":   ("family_2013.jpg", 470, 378, 150, 192),
    "mama":    ("family_2013.jpg", 753, 405, 140, 184),
    "sestra":  ("family_2013.jpg", 510, 168, 128, 166),
    "brat":    ("family_2013.jpg", 742, 145, 124, 168),
    "ahmet":   ("family_2013.jpg", 645, 487, 124, 156),
    "arslan":  ("arslan_2022.webp", 560, 470, 440, 560),
    "lili":    ("lili_2022.webp", 575, 500, 640, 800),
    "abubakr": ("abubakr_2026.jpg", 1290, 2080, 1300, 1660),
}
SIZE = (256, 320)

def cut(name, src, cx, cy, w, h, young=False):
    im = ImageOps.exif_transpose(Image.open(ROOT / "photos" / src)).convert("RGB")
    box = (cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2)
    face = im.crop(box).resize(SIZE, Image.LANCZOS)
    # лёгкая стилизация: сглаживание + тёплый тон "старого альбома"
    face = face.filter(ImageFilter.SMOOTH_MORE)
    face = ImageEnhance.Color(face).enhance(0.9)
    r, g, b = face.split()
    face = Image.merge("RGB", (r.point(lambda v: min(255, v + 10)), g, b.point(lambda v: max(0, v - 8))))
    if young:  # "омоложение" для 1993: мягче и светлее
        face = face.filter(ImageFilter.GaussianBlur(0.8))
        face = ImageEnhance.Brightness(face).enhance(1.06)
    mask = Image.new("L", SIZE, 0)
    ImageDraw.Draw(mask).ellipse((10, 6, SIZE[0] - 10, SIZE[1] - 6), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(7))
    face.putalpha(mask)
    face.save(ROOT / "faces" / f"{name}.png")
    return face

if __name__ == "__main__":
    (ROOT / "faces").mkdir(exist_ok=True)
    sheet = Image.new("RGB", (SIZE[0] * 5, SIZE[1] * 2 + 40), (240, 230, 210))
    out = []
    for n, a in FACES.items():
        out.append((n, cut(n, *a)))
    for n in ("batya", "mama"):
        cut(n + "_young", *FACES[n], young=True)
    for i, (n, f) in enumerate(out):
        sheet.paste(f, ((i % 5) * SIZE[0], (i // 5) * (SIZE[1] + 20)), f)
    sheet.save(ROOT / "faces" / "_sheet.png")
    print("ok", len(out))
