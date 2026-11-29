"""Нарисованные персонажи с объёмом (псевдо-3D): без вырезанных фото, похожесть — через причёску, форму лица, брови, одежду."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 2  # суперсэмплинг для гладких краёв


def _mask(size, fn):
    m = Image.new("L", size, 0)
    fn(ImageDraw.Draw(m))
    return m

def shade(size, mask, color, light=(0.35, 0.25), dark=0.55, spec=0.0, rim=0.0):
    """Заливка формы с объёмом: свет сверху-слева, тень внизу-справа, блик."""
    w, h = size
    m = np.asarray(mask, np.float32) / 255
    ys, xs = np.nonzero(m > 0.5)
    if len(xs) == 0:
        return Image.new("RGBA", size)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u = (xx - x0) / max(1, x1 - x0); v = (yy - y0) / max(1, y1 - y0)
    d = np.sqrt((u - light[0]) ** 2 + (v - light[1]) ** 2)
    k = 1.08 - dark * np.clip(d, 0, 1.2) ** 1.6
    # мягкое затемнение к краю формы
    edge = np.asarray(mask.filter(ImageFilter.GaussianBlur(float(max(2, (x1 - x0) * 0.06)))), np.float32) / 255
    k *= 0.78 + 0.22 * edge
    col = np.array(color, np.float32)[None, None, :] * k[..., None]
    if spec:
        sd = np.sqrt(((u - light[0] + .05) / .16) ** 2 + ((v - light[1] + .05) / .1) ** 2)
        col += (255 * spec * np.clip(1 - sd, 0, 1) ** 2)[..., None]
    if rim:
        col += (np.clip(1 - edge, 0, 1) * rim * 120)[..., None] * np.array([1, .9, .8])
    out = np.dstack([np.clip(col, 0, 255), m * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def layer(canvas, size, draw_fn, color, **kw):
    canvas.alpha_composite(shade(size, _mask(size, draw_fn), color, **kw))


class Look:
    def __init__(self, **kw):
        self.skin = (232, 190, 160); self.hair = (35, 28, 24); self.eye = (60, 40, 30)
        self.face_w = 1.0; self.face_h = 1.0; self.jaw = 0.85; self.cheeks = 0.0
        self.hair_style = "short"; self.brows = 1.0; self.mustache = False; self.grey = 0.0
        self.top = (200, 40, 40); self.top2 = (255, 255, 255); self.pattern = None
        self.bottom = (60, 60, 80); self.kind = "adult"; self.earrings = False
        self.smile = 0.4; self.bow = None; self.eye_open = 1.0; self.lashes = False
        self.dress = None
        self.__dict__.update(kw)
        if self.dress is None:
            self.dress = self.kind == "woman"

    def but(self, **kw):
        n = Look(**self.__dict__)
        n.__dict__.update(kw)
        return n


def draw_char(L: Look, height=900, blink=0.0, look_x=0.0, mouth_open=0.0, leg=0.0, arms=(8, 8)):
    """Персонаж в полный рост, RGBA. Голова крупная (мультяшная пропорция)."""
    child = L.kind in ("kid", "toddler", "baby")
    W_, H_ = int(height * 0.62) * SS, height * SS
    c = Image.new("RGBA", (W_, H_))
    s = H_ / 900
    cx = W_ / 2
    head_r = (175 if not child else 200) * s
    head_cy = head_r * 1.32
    body_top = head_cy + head_r * 0.9
    body_h = (330 if L.kind == "adult" else 250 if L.kind == "kid" else 190) * s
    leg_h = H_ - body_top - body_h - 10 * s
    sz = (W_, H_)

    # тень на полу
    sh = Image.new("RGBA", sz); ImageDraw.Draw(sh).ellipse((cx - 150 * s, H_ - 34 * s, cx + 150 * s, H_ - 4 * s), fill=(0, 0, 0, 70))
    c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8 * s)))
    # ноги и обувь
    lw = 62 * s
    hip_y = body_top + body_h - 40 * s
    foot_y = H_ - 40 * s
    for sg in (-1, 1):
        x = cx + sg * 52 * s
        a = math.radians(26 * leg * sg)
        fx, fy = x + math.sin(a) * (foot_y - hip_y), hip_y + math.cos(a) * (foot_y - hip_y)
        leg_col = L.bottom if not L.dress else L.skin
        layer(c, sz, lambda d, x=x, fx=fx, fy=fy: (d.line((x, hip_y, fx, fy), fill=255, width=int(lw)),
                                                     d.ellipse((x - lw / 2, hip_y - lw / 2, x + lw / 2, hip_y + lw / 2), fill=255),
                                                     d.ellipse((fx - lw / 2, fy - lw / 2, fx + lw / 2, fy + lw / 2), fill=255)), leg_col, dark=.45)
        layer(c, sz, lambda d, fx=fx, fy=fy: d.ellipse((fx - 48 * s + sg * 10 * s, fy - 22 * s, fx + 48 * s + sg * 10 * s, fy + 22 * s), fill=255), (55, 45, 42), spec=.25)
    # туловище
    bw = (215 if L.kind in ("adult", "woman") else 190) * s
    if L.dress:
        layer(c, sz, lambda d: d.polygon([(cx - bw * .45, body_top), (cx + bw * .45, body_top), (cx + bw * .75, body_top + body_h + 60 * s), (cx - bw * .75, body_top + body_h + 60 * s)], fill=255), L.top, dark=.5)
        layer(c, sz, lambda d: d.ellipse((cx - bw * .5, body_top - 20 * s, cx + bw * .5, body_top + 120 * s), fill=255), L.top, dark=.4)
    else:
        layer(c, sz, lambda d: d.rounded_rectangle((cx - bw / 2, body_top - 10 * s, cx + bw / 2, body_top + body_h), radius=int(80 * s), fill=255), L.top, dark=.5)
    tor = Image.new("RGBA", sz); td = ImageDraw.Draw(tor)
    if L.pattern == "track_red":  # спортивка бати: белый узор на груди
        for sg in (-1, 1):
            td.arc((cx + sg * 55 * s - 45 * s, body_top + 20 * s, cx + sg * 55 * s + 45 * s, body_top + 100 * s), 0, 360, fill=L.top2, width=int(12 * s))
            td.line((cx + sg * bw * .47, body_top + 60 * s, cx + sg * bw * .47, body_top + body_h - 20 * s), fill=L.top2, width=int(8 * s))
        td.line((cx, body_top, cx, body_top + body_h), fill=(150, 25, 25), width=int(5 * s))
    elif L.pattern == "track_black":  # брат: чёрно-белая олимпийка
        td.polygon([(cx - bw / 2, body_top + 40 * s), (cx - bw * .1, body_top + 130 * s), (cx - bw * .1, body_top + 160 * s), (cx - bw / 2, body_top + 80 * s)], fill=L.top2)
        td.polygon([(cx + bw / 2, body_top + 40 * s), (cx + bw * .1, body_top + 130 * s), (cx + bw * .1, body_top + 160 * s), (cx + bw / 2, body_top + 80 * s)], fill=L.top2)
        td.line((cx, body_top, cx, body_top + body_h), fill=(200, 200, 200), width=int(5 * s))
    elif L.pattern == "swirl":  # мама: платье с разводами
        rng = np.random.default_rng(4)
        for _ in range(40):
            x, y = cx + rng.uniform(-bw * .6, bw * .6), body_top + rng.uniform(10, body_h + 40) * 1
            r = rng.uniform(14, 30) * s
            td.arc((x - r, y - r, x + r, y + r), rng.uniform(0, 180), rng.uniform(200, 360), fill=(225, 225, 235, 200), width=int(4 * s))
    elif L.pattern == "atlas":  # Лили: жёлто-зелёный узор
        for i in range(-3, 4):
            td.line((cx + i * 36 * s, body_top, cx + i * 36 * s + 20 * s, body_top + body_h + 50 * s), fill=(30, 80, 40), width=int(10 * s))
    elif L.pattern == "sweater":
        for y in range(int(body_top + 30 * s), int(body_top + body_h), int(40 * s)):
            td.line((cx - bw / 2 + 10 * s, y, cx + bw / 2 - 10 * s, y), fill=(255, 255, 255, 60), width=int(4 * s))
    tm = _mask(sz, lambda d: (d.rounded_rectangle((cx - bw / 2, body_top - 10 * s, cx + bw / 2, body_top + body_h), radius=int(80 * s), fill=255)
                               if not L.dress else d.polygon([(cx - bw * .5, body_top - 20 * s), (cx + bw * .5, body_top - 20 * s), (cx + bw * .75, body_top + body_h + 60 * s), (cx - bw * .75, body_top + body_h + 60 * s)], fill=255)))
    tor.putalpha(Image.fromarray(np.minimum(np.asarray(tor.getchannel("A")), np.asarray(tm))))
    c.alpha_composite(tor)
    # руки: угол от вертикали наружу (0 — вниз, 90 — в сторону, 160 — вверх)
    alen = body_h - 30 * s
    for sg, ang in ((-1, arms[0]), (1, arms[1])):
        x0, y0 = cx + sg * bw * .5, body_top + 30 * s
        a = math.radians(ang)
        x1, y1 = x0 + sg * math.sin(a) * alen, y0 + math.cos(a) * alen
        layer(c, sz, lambda d, a=(x0, y0, x1, y1): (d.line(a, fill=255, width=int(56 * s)), d.ellipse((a[0] - 28 * s, a[1] - 28 * s, a[0] + 28 * s, a[1] + 28 * s), fill=255)), L.top, dark=.4)
        layer(c, sz, lambda d, x1=x1, y1=y1: d.ellipse((x1 - 30 * s, y1 - 28 * s, x1 + 30 * s, y1 + 28 * s), fill=255), L.skin, dark=.35)
    # шея
    layer(c, sz, lambda d: d.rectangle((cx - 34 * s, head_cy + head_r * .6, cx + 34 * s, body_top + 12 * s), fill=255), tuple(int(v * .85) for v in L.skin), dark=.2)
    if L.bow:
        layer(c, sz, lambda d: (d.polygon([(cx, body_top + 10 * s), (cx - 60 * s, body_top - 20 * s), (cx - 60 * s, body_top + 40 * s)], fill=255),
                                 d.polygon([(cx, body_top + 10 * s), (cx + 60 * s, body_top - 20 * s), (cx + 60 * s, body_top + 40 * s)], fill=255)), L.bow, spec=.2)
    # --- голова ---
    hw, hh = head_r * L.face_w, head_r * 1.08 * L.face_h
    def face_shape(d):
        d.ellipse((cx - hw, head_cy - hh, cx + hw, head_cy + hh * .7), fill=255)
        d.ellipse((cx - hw * L.jaw, head_cy - hh * .3, cx + hw * L.jaw, head_cy + hh), fill=255)
    # волосы сзади
    if L.hair_style == "long_tail":  # хвост сзади, свисает за плечо
        layer(c, sz, lambda d: d.ellipse((cx + hw * .45, head_cy - hh * .9, cx + hw * 1.25, head_cy + hh * 1.1), fill=255), L.hair, dark=.5, spec=.2)
    elif L.hair_style == "bun":  # пучок на затылке
        layer(c, sz, lambda d: d.ellipse((cx + hw * .5, head_cy - hh * 1.05, cx + hw * 1.15, head_cy - hh * .35), fill=255), L.hair, dark=.45, spec=.2)
    # уши
    for sg in (-1, 1):
        layer(c, sz, lambda d, sg=sg: d.ellipse((cx + sg * hw * .95 - 28 * s, head_cy - 10 * s, cx + sg * hw * .95 + 28 * s, head_cy + 62 * s), fill=255), L.skin, dark=.4)
        if L.earrings:
            layer(c, sz, lambda d, sg=sg: d.ellipse((cx + sg * hw * .95 - 9 * s, head_cy + 60 * s, cx + sg * hw * .95 + 9 * s, head_cy + 80 * s), fill=255), (235, 195, 90), spec=.6)
    layer(c, sz, face_shape, L.skin, light=(.35, .3), dark=.42, spec=.12)
    f = Image.new("RGBA", sz); d = ImageDraw.Draw(f)
    # щёки
    if L.cheeks:
        bl = Image.new("RGBA", sz); bd = ImageDraw.Draw(bl)
        for sg in (-1, 1):
            bd.ellipse((cx + sg * hw * .52 - 44 * s, head_cy + 40 * s, cx + sg * hw * .52 + 44 * s, head_cy + 90 * s), fill=(240, 120, 110, int(90 * L.cheeks)))
        c.alpha_composite(bl.filter(ImageFilter.GaussianBlur(14 * s)))
    # глаза
    ey = head_cy + 10 * s
    ex = hw * .38
    er = (24 if not child else 30) * s
    for sg in (-1, 1):
        x = cx + sg * ex
        op = L.eye_open * (1 - blink)
        if op < 0.15:
            d.arc((x - er, ey - er * .6, x + er, ey + er * .6), 20, 160, fill=(50, 35, 30), width=int(5 * s))
            continue
        d.ellipse((x - er * 1.15, ey - er * op, x + er * 1.15, ey + er * op), fill=(250, 248, 245))
        pr = er * .72
        d.ellipse((x - pr + look_x * 8 * s, ey - pr * min(1, op * 1.3), x + pr + look_x * 8 * s, ey + pr * min(1, op * 1.3)), fill=L.eye)
        d.ellipse((x - pr * .45 + look_x * 8 * s, ey - pr * .45, x + pr * .45 + look_x * 8 * s, ey + pr * .45), fill=(20, 15, 12))
        d.ellipse((x - pr * .55 + look_x * 8 * s, ey - pr * .7, x - pr * .05 + look_x * 8 * s, ey - pr * .2), fill=(255, 255, 255))
        d.arc((x - er * 1.2, ey - er * op * 1.05, x + er * 1.2, ey + er * op * 1.05), 190, 350, fill=(40, 28, 24), width=int((6 if L.lashes else 4) * s))
        # брови
        bt = int(10 * L.brows * s)
        by = ey - er * 1.7
        d.line((x - sg * er * 1.2, by - 2 * s, x + sg * er * 1.3, by + 6 * s), fill=L.hair if not L.grey else (70, 60, 55), width=max(3, bt))
    # нос
    d.arc((cx - 22 * s, head_cy + 40 * s, cx + 22 * s, head_cy + 82 * s), 20, 160, fill=tuple(int(v * .72) for v in L.skin), width=int(5 * s))
    # усы
    my = head_cy + hh * .48
    if L.mustache:
        d.chord((cx - 62 * s, my - 30 * s, cx + 62 * s, my + 18 * s), 180, 360, fill=(55, 45, 40))
    # рот
    mw = (46 if not child else 40) * s
    if mouth_open > 0.1 or L.smile > 0.8:
        d.chord((cx - mw, my - 6 * s, cx + mw, my + 34 * s * max(L.smile, mouth_open)), 0, 180, fill=(120, 40, 40))
        d.chord((cx - mw * .8, my - 4 * s, cx + mw * .8, my + 10 * s), 0, 180, fill=(255, 255, 255))
    else:
        d.arc((cx - mw, my - 20 * s, cx + mw, my + 20 * s * (0.4 + L.smile)), 20, 160, fill=(150, 70, 60), width=int(6 * s))
    c.alpha_composite(f)
    # волосы сверху: «шапка» минус лоб -> гладкая линия роста волос
    hc = tuple(int(a * (1 - L.grey) + b * L.grey) for a, b in zip(L.hair, (150, 145, 140)))
    st = L.hair_style
    line = {"short": .66, "swept": .52, "bangs": .22, "bun": .58, "long_tail": .55, "toddler_tail": .5, "baby_soft": .62}[st]
    puff = {"short": 1.04, "swept": 1.1, "bangs": 1.1, "bun": 1.08, "long_tail": 1.08, "toddler_tail": 1.06, "baby_soft": 1.0}[st]
    def cap(d):
        d.ellipse((cx - hw * puff, head_cy - hh * (1.0 + (puff - 1) * 2.2), cx + hw * puff, head_cy + hh * .45), fill=255)
        d.ellipse((cx - hw * .84, head_cy - hh * line, cx + hw * .84, head_cy + hh * 1.6), fill=0)
        d.rectangle((0, head_cy + hh * .12, W_, H_), fill=0)
    layer(c, sz, cap, hc, light=(.35, .1), dark=.5, spec=.22)
    if st == "swept":  # чёлка-зачёс набок
        layer(c, sz, lambda d: (d.ellipse((cx - hw * .9, head_cy - hh * .92, cx + hw * .5, head_cy - hh * .38), fill=255)), hc, light=(.3, .1), dark=.4, spec=.25)
    if st == "bun":  # пробор и прядь набок
        layer(c, sz, lambda d: d.chord((cx - hw * .95, head_cy - hh * .85, cx + hw * .2, head_cy - hh * .1), 180, 300, fill=255), hc, dark=.35, spec=.2)
    if st == "long_tail":
        layer(c, sz, lambda d: d.chord((cx - hw * .9, head_cy - hh * .9, cx + hw * .4, head_cy - hh * .05), 190, 320, fill=255), hc, dark=.35, spec=.25)
    if st == "toddler_tail":  # хвостик на макушке
        layer(c, sz, lambda d: d.ellipse((cx - 40 * s, head_cy - hh * 1.38, cx + 40 * s, head_cy - hh * 1.0), fill=255), hc, dark=.4, spec=.2)
        layer(c, sz, lambda d: d.ellipse((cx - 18 * s, head_cy - hh * 1.08, cx + 18 * s, head_cy - hh * .98), fill=255), (240, 120, 160), spec=.4)
    return c.resize((W_ // SS, H_ // SS), Image.LANCZOS)


# --- семья ---
BATYA = Look(skin=(205, 155, 120), hair=(40, 36, 34), grey=0.25, face_w=1.06, face_h=1.0, jaw=.95, 
             hair_style="short", brows=1.3, top=(205, 38, 36), top2=(255, 255, 255), pattern="track_red", bottom=(185, 35, 35), smile=.25)
MAMA = Look(skin=(240, 205, 182), hair=(120, 70, 45), face_w=1.06, face_h=1.0, jaw=.97, hair_style="bun", cheeks=.5,
            top=(52, 58, 80), pattern="swirl", kind="woman", smile=.5)
SESTRA = Look(skin=(238, 205, 182), hair=(25, 20, 20), face_w=.94, jaw=.82, hair_style="long_tail", earrings=True, lashes=True,
              top=(150, 165, 185), pattern="sweater", bottom=(40, 50, 90), kind="woman", smile=.45, cheeks=.3)
BRAT = Look(skin=(222, 178, 145), hair=(22, 20, 22), face_w=.98, jaw=.86, hair_style="swept", brows=1.5,
            top=(25, 25, 30), top2=(245, 245, 245), pattern="track_black", bottom=(30, 30, 40), smile=.35)
AHMET = Look(skin=(244, 214, 190), hair=(25, 22, 22), face_w=.95, jaw=.88, hair_style="bangs", kind="kid",
             top=(250, 250, 250), bottom=(30, 45, 90), smile=.2, eye_open=.75)
LILI = Look(skin=(222, 180, 150), hair=(45, 32, 26), face_w=1.0, jaw=.92, hair_style="toddler_tail", kind="toddler", lashes=True,
            top=(240, 215, 70), pattern="atlas", bottom=(240, 215, 70), smile=1.0, cheeks=.6, eye_open=.8)
ARSLAN = Look(skin=(240, 210, 190), hair=(150, 105, 70), face_w=1.05, jaw=.95, hair_style="baby_soft", kind="baby",
              top=(120, 165, 220), bow=(30, 110, 200), bottom=(30, 40, 70), smile=.1, cheeks=.4)
ABUBAKR = Look(skin=(245, 212, 192), hair=(185, 140, 95), eye=(90, 110, 125), face_w=1.12, jaw=1.0, hair_style="baby_soft", kind="baby",
               top=(250, 250, 250), bottom=(250, 250, 250), smile=.05, cheeks=.7)

# дети: сначала все маленькие
SESTRA_KID = SESTRA.but(kind="kid", top=(225, 110, 140), pattern=None, bottom=(225, 110, 140), dress=True, earrings=False, cheeks=.5)
BRAT_KID = BRAT.but(kind="kid", top=(60, 110, 170), pattern="sweater", bottom=(40, 45, 70), cheeks=.3)
AHMET_KID = AHMET
# взрослый Ахмет
AHMET_ADULT = AHMET.but(kind="adult", hair_style="swept", top=(70, 140, 200), pattern=None, bottom=(45, 55, 85), eye_open=.85, smile=.35)

NAMES = {"batya": "Папа Аттамурат", "mama": "Мама Нигара", "sestra": "Саяра", "brat": "Муххаммет", "ahmet": "Ахмет",
         "lili": "Лили", "arslan": "Арслан", "abubakr": "Абубакр"}

KIDS = [(NAMES["sestra"], SESTRA_KID), (NAMES["brat"], BRAT_KID), (NAMES["ahmet"], AHMET_KID)]
GROWN = [(NAMES["batya"], BATYA), (NAMES["mama"], MAMA), (NAMES["sestra"], SESTRA), (NAMES["brat"], BRAT), (NAMES["ahmet"], AHMET_ADULT)]
GRANDKIDS = [(NAMES["lili"], LILI), (NAMES["arslan"], ARSLAN), (NAMES["abubakr"], ABUBAKR)]
FAMILY = [("Батя", BATYA), ("Мама", MAMA), ("Сестра", SESTRA), ("Брат", BRAT), ("Ахмет", AHMET),
          ("Лили", LILI), ("Арслан", ARSLAN), ("Абубакр", ABUBAKR)]
