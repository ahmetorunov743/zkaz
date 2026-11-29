"""Мини-движок 2D-мультфильма на Pillow: персонажи с лицами из фото, фоны, титры, переходы."""
import math, random
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
W, H, FPS = 1920, 1080, 30

FONT_SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
FONT_SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


@lru_cache(None)
def font(path, size):
    return ImageFont.truetype(path, size)


# ---------- математика ----------
def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))

def lerp(a, b, t):
    return a + (b - a) * t

def ease(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)

def prog(t, t0, t1):
    """0..1 прогресс t внутри отрезка [t0, t1] со сглаживанием."""
    return ease((t - t0) / max(1e-6, t1 - t0))

def fade(t, t0, t1, f=0.5):
    """Видимость: плавно появляется в t0, исчезает к t1."""
    return clamp((t - t0) / f) * clamp((t1 - t) / f)


# ---------- персонажи ----------
SKIN = {"batya": (196, 150, 118), "mama": (232, 196, 170), "dyadya": (190, 145, 112)}

class Char:
    def __init__(self, key, label, shirt, pants, face=None, eyes=(), skin=(220, 180, 150),
                 kind="man", scale=1.0, hair=None, mustache=False):
        self.key, self.label, self.shirt, self.pants = key, label, shirt, pants
        self.face, self.eyes, self.skin = face, eyes, skin
        self.kind, self.scale, self.hair, self.mustache = kind, scale, hair, mustache
        self.seed = sum(map(ord, key))

    # моргание: раз в ~3–4.5 c, длительность 0.16 c
    def blink(self, t):
        r = random.Random(self.seed)
        tt = 0.0
        while tt < t + 5:
            tt += r.uniform(2.8, 4.6)
            if tt <= t < tt + 0.16:
                return math.sin((t - tt) / 0.16 * math.pi)
        return 0.0

    @lru_cache(None)
    def _face_img(self, w, h):
        if self.face:
            im = Image.open(ROOT / "faces" / f"{self.face}.png").convert("RGBA")
            return im.resize((w, h), Image.LANCZOS)
        return None

    def head(self, w, h, t, tilt, smile=0.0):
        im = self._face_img(w, h)
        if im is None:
            im = self._drawn_face(w, h, t, smile)
        else:
            b = self.blink(t)
            if b > 0.05 and self.eyes:
                im = im.copy()
                d = ImageDraw.Draw(im)
                sx, sy = w / 256, h / 320
                for ex, ey in self.eyes:
                    ex, ey = ex * sx, ey * sy
                    ew, eh = 26 * sx, 15 * sy * b
                    d.ellipse((ex - ew, ey - 15 * sy, ex + ew, ey - 15 * sy + 2 * eh + 4 * sy), fill=self.skin)
                    if b > 0.6:
                        d.arc((ex - ew, ey - 10 * sy, ex + ew, ey + 8 * sy), 20, 160, fill=(60, 40, 30), width=max(2, int(3 * sx)))
        if abs(tilt) > 0.2:
            im = im.rotate(tilt, resample=Image.BICUBIC, expand=True)
        return im

    def _drawn_face(self, w, h, t, smile):
        """Нарисованное лицо для персонажей без фото (дядя)."""
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.ellipse((w * .08, h * .12, w * .92, h * .98), fill=self.skin)
        d.ellipse((w * .02, h * .45, w * .16, h * .65), fill=self.skin)
        d.ellipse((w * .84, h * .45, w * .98, h * .65), fill=self.skin)
        hair = self.hair or (40, 30, 25)
        d.chord((w * .06, h * .04, w * .94, h * .62), 180, 360, fill=hair)
        b = self.blink(t)
        for ex in (w * .34, w * .66):
            if b > 0.5:
                d.line((ex - w * .06, h * .55, ex + w * .06, h * .55), fill=(40, 30, 25), width=4)
            else:
                d.ellipse((ex - w * .05, h * .5, ex + w * .05, h * .6), fill=(255, 255, 255))
                d.ellipse((ex - w * .028, h * .52, ex + w * .028, h * .59), fill=(50, 35, 25))
            d.line((ex - w * .08, h * .45, ex + w * .07, h * .44), fill=hair, width=6)
        d.line((w * .5, h * .58, w * .47, h * .72, w * .53, h * .72), fill=(150, 105, 80), width=3)
        if self.mustache:
            d.chord((w * .36, h * .73, w * .64, h * .82), 180, 360, fill=hair)
        d.arc((w * .38, h * .74, w * .62, h * .86 + h * .04 * smile), 15, 165, fill=(120, 60, 50), width=4)
        return im

    def draw(self, img, x, ground, t, s=1.0, walk=None, larm=None, rarm=None, tilt=None,
             coat=False, facing=1, smile=0.0, alpha=1.0):
        """x, ground — точка между ступнями. walk — фаза ходьбы (рад) или None.
        larm/rarm — угол руки в градусах от вертикали (вперёд = в сторону facing)."""
        s *= self.scale
        layer = Image.new("RGBA", (int(440 * s), int(720 * s)), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        cx, gy = layer.width / 2, layer.height - 12 * s
        child = self.kind in ("boy", "girl", "baby")
        breath = math.sin(t * 2.1 + self.seed) * 3 * s
        bob = abs(math.sin(walk)) * 8 * s if walk is not None else 0
        hip = gy - 175 * s + bob * 0.3
        sh_y = gy - 340 * s - bob + breath * 0.3
        # тень
        d.ellipse((cx - 85 * s, gy - 10 * s, cx + 85 * s, gy + 10 * s), fill=(0, 0, 0, 60))
        # ноги
        sw = math.sin(walk) * 26 if walk is not None else 0
        for i, sgn in enumerate((-1, 1)):
            a = math.radians(sw * sgn)
            hx = cx + sgn * 30 * s
            fx, fy = hx + math.sin(a) * 170 * s, hip + math.cos(a) * 170 * s
            col = self.pants if self.kind != "woman" else self.skin
            _limb(d, (hx, hip), (fx, fy), 40 * s, col)
            d.ellipse((fx - 30 * s + 12 * s * facing, fy - 12 * s, fx + 30 * s + 12 * s * facing, fy + 14 * s), fill=(55, 40, 35))
        # туловище
        body = self.shirt if not coat else (246, 246, 240)
        if self.kind == "woman":
            d.polygon([(cx - 70 * s, sh_y), (cx + 70 * s, sh_y), (cx + 112 * s, gy - 95 * s), (cx - 112 * s, gy - 95 * s)], fill=self.shirt)
            if coat:
                d.polygon([(cx - 74 * s, sh_y), (cx + 74 * s, sh_y), (cx + 100 * s, gy - 120 * s), (cx - 100 * s, gy - 120 * s)], fill=body)
                d.line((cx, sh_y + 20 * s, cx, gy - 120 * s), fill=(210, 210, 205), width=int(3 * s))
        else:
            d.rounded_rectangle((cx - 78 * s, sh_y - 5 * s, cx + 78 * s, hip + 18 * s), radius=int(42 * s), fill=body)
            if self.key == "batya":  # полосы на спортивке — как на фото
                for sgn in (-1, 1):
                    d.line((cx + sgn * 60 * s, sh_y + 30 * s, cx + sgn * 60 * s, hip), fill=(255, 255, 255), width=int(6 * s))
            if coat:
                d.line((cx, sh_y + 20 * s, cx, hip + 10 * s), fill=(210, 210, 205), width=int(3 * s))
        # шея
        d.rectangle((cx - 18 * s, sh_y - 30 * s, cx + 18 * s, sh_y + 5 * s), fill=self.skin)
        # руки
        aw = math.sin(walk) * 24 if walk is not None else 0
        for sgn, ang in ((-1, larm), (1, rarm)):
            a = ang if ang is not None else (-aw * sgn + 6)
            a = math.radians(a) * facing
            sx_ = cx + sgn * 74 * s
            hx, hy = sx_ + math.sin(a) * 165 * s * (1 if sgn * facing > -2 else 1), sh_y + 18 * s + math.cos(a) * 165 * s
            _limb(d, (sx_, sh_y + 18 * s), (hx, hy), 34 * s, body)
            d.ellipse((hx - 19 * s, hy - 19 * s, hx + 19 * s, hy + 19 * s), fill=self.skin)
        # голова
        hw, hh = int(232 * s), int(290 * s)
        if child:
            hw, hh = int(256 * s), int(320 * s)
        if tilt is None:
            tilt = math.sin(t * 1.3 + self.seed) * 2.2
        head = self.head(hw, hh, t, tilt, smile)
        layer.alpha_composite(head, (int(cx - head.width / 2), int(sh_y + 16 * s - hh - (head.height - hh) / 2)))
        if alpha < 1:
            a = layer.getchannel("A").point(lambda v: int(v * alpha))
            layer.putalpha(a)
        img.alpha_composite(layer, (int(x - layer.width / 2), int(ground - layer.height + 12 * s)))
        return (x, ground - (layer.height - 12 * s) + 40 * s * (0.6 if child else 1))  # точка над головой


def _limb(d, p0, p1, w, col):
    d.line((p0, p1), fill=col, width=int(w))
    r = w / 2
    for (px, py) in (p0, p1):
        d.ellipse((px - r, py - r, px + r, py + r), fill=col)


# ---------- текст ----------
def wrap(text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        test = (cur + " " + wd).strip()
        if f.getlength(test) <= maxw:
            cur = test
        else:
            lines.append(cur); cur = wd
    if cur:
        lines.append(cur)
    return lines

def bubble(img, text, x, y, alpha=1.0, maxw=620, size=40, side=1):
    """Облачко реплики; хвостик указывает в точку (x, y) — над головой говорящего."""
    if alpha <= 0:
        return
    f = font(FONT_SANS, size)
    lines = wrap(text, f, maxw)
    lh = int(size * 1.3)
    tw = max(f.getlength(l) for l in lines)
    bw, bh = int(tw + 70), int(lh * len(lines) + 46)
    bx = int(clamp(x - bw / 2 + side * 120, 40, W - bw - 40))
    by = int(max(30, y - bh - 60))
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    a = int(255 * alpha)
    tail = [(x + side * 10, y - 8), (bx + bw / 2 + side * 40 - 30, by + bh - 4), (bx + bw / 2 + side * 40 + 30, by + bh - 4)]
    d.polygon(tail, fill=(255, 251, 240, a), outline=(90, 60, 40, a))
    d.rounded_rectangle((bx, by, bx + bw, by + bh), radius=34, fill=(255, 251, 240, a), outline=(90, 60, 40, a), width=4)
    d.polygon([(p[0], p[1] - 6) for p in tail[1:]] + [(tail[0][0], tail[0][1] - 12)], fill=(255, 251, 240, a))
    for i, l in enumerate(lines):
        d.text((bx + 35, by + 22 + i * lh), l, font=f, fill=(60, 40, 30, a))
    img.alpha_composite(lay)

def name_tag(img, text, x, y, alpha):
    if alpha <= 0:
        return
    f = font(FONT_SANS_B, 34)
    tw = f.getlength(text)
    lay = Image.new("RGBA", (int(tw + 60), 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    a = int(235 * alpha)
    d.rounded_rectangle((0, 0, lay.width - 1, 58), radius=29, fill=(120, 40, 35, a))
    d.text((30, 10), text, font=f, fill=(255, 240, 215, int(255 * alpha)))
    img.alpha_composite(lay, (int(x - lay.width / 2), int(y - 70)))

def caption(img, text, alpha, y=H - 150, size=54):
    """Титр внизу экрана (вместо голоса за кадром)."""
    if alpha <= 0:
        return
    f = font(FONT_SERIF_B, size)
    tw = f.getlength(text)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle(((W - tw) / 2 - 50, y - 24, (W + tw) / 2 + 50, y + size + 30), radius=20, fill=(40, 25, 15, int(150 * alpha)))
    d.text(((W - tw) / 2, y), text, font=f, fill=(255, 238, 205, int(255 * alpha)))
    img.alpha_composite(lay)


def heart(d, x, y, r, col):
    d.ellipse((x - r, y - r, x, y), fill=col)
    d.ellipse((x, y - r, x + r, y), fill=col)
    d.polygon([(x - r, y - r / 2), (x + r, y - r / 2), (x, y + r)], fill=col)

def hearts(img, t, x, y, t0, n=5):
    if t < t0:
        return
    d = ImageDraw.Draw(img)
    for i in range(n):
        tt = (t - t0 - i * 0.45)
        if not 0 < tt < 2.5:
            continue
        a = int(220 * clamp(1 - tt / 2.5))
        heart(d, x + math.sin(tt * 3 + i) * 50 + (i - n / 2) * 45, y - tt * 110, 16 + i % 3 * 5, (220, 70, 80, a))


# ---------- альбомная обработка ----------
@lru_cache(None)
def _vignette():
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2)
    v = np.clip(1.08 - 0.45 * np.clip(r - 0.45, 0, None) ** 1.4, 0, 1)
    return v[..., None].astype(np.float32)

@lru_cache(None)
def _grain(i):
    rng = np.random.default_rng(i)
    return rng.normal(0, 5, (H // 2, W // 2, 1)).repeat(2, 0).repeat(2, 1).astype(np.float32)

def album_look(img, frame_no):
    a = np.asarray(img.convert("RGB"), dtype=np.float32)
    a = a * np.array([1.04, 1.0, 0.9], dtype=np.float32) + np.array([8, 4, -2], dtype=np.float32)  # тёплый тон
    a = a * _vignette() + _grain(frame_no % 6)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# ---------- заставки и переходы ----------
@lru_cache(None)
def paper():
    rng = np.random.default_rng(7)
    base = np.ones((H, W, 3), np.float32) * np.array([236, 222, 196], np.float32)
    n = rng.normal(0, 1, (H // 8, W // 8)).astype(np.float32)
    n = np.array(Image.fromarray(n).resize((W, H), Image.BICUBIC))
    base += n[..., None] * 6
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).convert("RGBA")

def gul(d, cx, cy, r, col, col2):
    """Простой восьмиугольный орнамент-гёль."""
    pts = [(cx + r * math.cos(math.radians(22.5 + 45 * i)), cy + r * math.sin(math.radians(22.5 + 45 * i))) for i in range(8)]
    d.polygon(pts, fill=col)
    r2 = r * 0.62
    d.polygon([(cx, cy - r2), (cx + r2, cy), (cx, cy + r2), (cx - r2, cy)], fill=col2)
    d.polygon([(cx, cy - r2 * .5), (cx + r2 * .5, cy), (cx, cy + r2 * .5), (cx - r2 * .5, cy)], fill=col)

def year_card(t, year, subtitle=""):
    img = paper().copy()
    d = ImageDraw.Draw(img)
    for i in range(14):
        gul(d, 90 + i * 135, 70, 38, (150, 45, 40), (230, 200, 150))
        gul(d, 90 + i * 135, H - 70, 38, (150, 45, 40), (230, 200, 150))
    a = int(255 * prog(t, 0.2, 1.2))
    f = font(FONT_SERIF_B, 230)
    tw = f.getlength(year)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.text(((W - tw) / 2, H / 2 - 190 - 20 * (1 - prog(t, 0.2, 1.2))), year, font=f, fill=(110, 45, 30, a))
    if subtitle:
        f2 = font(FONT_SERIF, 60)
        tw2 = f2.getlength(subtitle)
        ld.text(((W - tw2) / 2, H / 2 + 90), subtitle, font=f2, fill=(90, 60, 40, int(255 * prog(t, 0.9, 1.9))))
    img.alpha_composite(lay)
    return img

def page_flip(a, b, p):
    """Перелистывание страницы альбома: страница a уходит влево, открывая b."""
    p = ease(p)
    out = b.convert("RGBA").copy()
    edge = int(W * (1 - p))
    if edge > 0:
        sq = a.convert("RGBA").crop((W - edge, 0, W, H))
        out.alpha_composite(sq, (0, 0))
        # тень на открываемой странице
        sh = np.zeros((H, 120, 4), np.uint8)
        sh[..., 3] = (np.linspace(150 * (1 - p) + 30, 0, 120)).astype(np.uint8)[None, :]
        out.alpha_composite(Image.fromarray(sh), (min(edge, W - 1), 0))
        # блик загиба
        cw = int(90 * math.sin(p * math.pi)) + 4
        cl = np.zeros((H, cw, 4), np.uint8)
        cl[..., :3] = 255
        cl[..., 3] = (np.linspace(0, 140, cw)).astype(np.uint8)[None, :]
        out.alpha_composite(Image.fromarray(cl), (max(0, edge - cw), 0))
    return out

def crossfade(a, b, p):
    return Image.blend(a.convert("RGBA"), b.convert("RGBA"), ease(p))
