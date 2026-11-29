"""Фоны, нарисованные кодом. Каждый кэшируется и рисуется один раз."""
import math, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from engine import W, H, font, FONT_SANS_B, gul

GROUND = 940


def sky(top, bottom, h=H):
    g = np.linspace(0, 1, h)[:, None, None]
    a = np.array(top, np.float32) * (1 - g) + np.array(bottom, np.float32) * g
    a = np.broadcast_to(a, (h, W, 3))
    return Image.fromarray(a.astype(np.uint8)).convert("RGBA")

def soft(img, r=1.2):
    return img.filter(ImageFilter.GaussianBlur(r))

def tree(d, x, y, s=1.0, col=(96, 140, 70)):
    d.rectangle((x - 14 * s, y - 160 * s, x + 14 * s, y), fill=(110, 80, 55))
    for dx, dy, r in ((0, -230, 95), (-70, -180, 70), (70, -185, 72), (0, -300, 70)):
        d.ellipse((x + (dx - r) * s, y + (dy - r) * s, x + (dx + r) * s, y + (dy + r) * s), fill=col)

def cloud(d, x, y, s=1.0):
    for dx, dy, r in ((0, 0, 50), (55, -15, 60), (115, 0, 48), (60, 18, 45)):
        d.ellipse((x + (dx - r) * s, y + (dy - r) * s, x + (dx + r) * s, y + (dy + r) * s), fill=(255, 250, 240, 220))

def car(d, x, y, col=(200, 190, 160)):
    """Жигули-подобная машинка."""
    d.rounded_rectangle((x, y - 90, x + 330, y - 25), radius=18, fill=col)
    d.polygon([(x + 70, y - 90), (x + 110, y - 150), (x + 240, y - 150), (x + 275, y - 90)], fill=col)
    d.polygon([(x + 85, y - 92), (x + 117, y - 140), (x + 170, y - 140), (x + 170, y - 92)], fill=(170, 200, 215))
    d.polygon([(x + 180, y - 92), (x + 180, y - 140), (x + 234, y - 140), (x + 262, y - 92)], fill=(170, 200, 215))
    for wx in (x + 70, x + 260):
        d.ellipse((wx - 34, y - 60, wx + 34, y + 8), fill=(40, 40, 40))
        d.ellipse((wx - 15, y - 41, wx + 15, y - 11), fill=(170, 170, 170))
    d.rectangle((x + 315, y - 75, x + 330, y - 60), fill=(255, 230, 150))


@lru_cache(None)
def street():
    img = sky((150, 196, 225), (250, 225, 190))
    d = ImageDraw.Draw(img)
    cloud(d, 250, 160, 1.2); cloud(d, 1250, 120); cloud(d, 1650, 230, 0.8)
    # дома-пятиэтажки
    for i, (x, w, h, c) in enumerate(((60, 420, 470, (230, 214, 190)), (560, 360, 400, (214, 200, 180)), (1020, 460, 500, (236, 222, 200)), (1560, 380, 430, (222, 206, 184)))):
        d.rectangle((x, GROUND - 120 - h, x + w, GROUND - 120), fill=c)
        for wx in range(x + 30, x + w - 40, 70):
            for wy in range(GROUND - 100 - h, GROUND - 150, 80):
                d.rectangle((wx, wy, wx + 40, wy + 50), fill=(130, 165, 185))
                d.line((wx + 20, wy, wx + 20, wy + 50), fill=c, width=3)
    # тротуар и дорога
    d.rectangle((0, GROUND - 120, W, GROUND - 60), fill=(190, 180, 165))
    d.rectangle((0, GROUND - 60, W, H), fill=(205, 195, 175))
    for i in range(0, W, 160):
        d.line((i, GROUND - 60, i + 40, H), fill=(190, 180, 160), width=3)
    for x in (120, 950, 1800):
        tree(d, x, GROUND - 110, 1.15)
    car(d, 1350, GROUND - 40)
    # лавочка
    d.rectangle((300, GROUND - 160, 620, GROUND - 140), fill=(140, 95, 60))
    d.rectangle((300, GROUND - 200, 620, GROUND - 185), fill=(140, 95, 60))
    for lx in (320, 600):
        d.rectangle((lx, GROUND - 140, lx + 14, GROUND - 90), fill=(90, 70, 50))
    return soft(img)


@lru_cache(None)
def hospital_ext():
    img = sky((160, 200, 230), (245, 230, 200))
    d = ImageDraw.Draw(img)
    cloud(d, 300, 140); cloud(d, 1500, 180, 1.3)
    x0, x1, top = 360, 1560, 300
    d.rectangle((x0, top, x1, GROUND - 100), fill=(240, 236, 226))
    d.rectangle((x0 - 20, top - 30, x1 + 20, top), fill=(190, 80, 70))
    for wx in range(x0 + 50, x1 - 80, 130):
        for wy in (top + 70, top + 260):
            d.rectangle((wx, wy, wx + 80, wy + 110), fill=(150, 185, 205))
            d.line((wx + 40, wy, wx + 40, wy + 110), fill=(240, 236, 226), width=4)
    # вход
    d.rectangle((860, GROUND - 330, 1060, GROUND - 100), fill=(150, 110, 80))
    d.rectangle((870, GROUND - 320, 955, GROUND - 100), fill=(165, 200, 215))
    d.rectangle((965, GROUND - 320, 1050, GROUND - 100), fill=(165, 200, 215))
    # вывеска и крест
    d.rounded_rectangle((760, top + 400 - 230, 1160, top + 400 - 150), radius=12, fill=(255, 255, 255), outline=(190, 60, 55), width=5)
    f = font(FONT_SANS_B, 52)
    d.text((960 - f.getlength("БОЛЬНИЦА") / 2, top + 400 - 222), "БОЛЬНИЦА", font=f, fill=(190, 60, 55))
    d.rectangle((935, top + 30, 985, top + 140), fill=(210, 55, 50))
    d.rectangle((905, top + 60, 1015, top + 110), fill=(210, 55, 50))
    d.rectangle((0, GROUND - 100, W, H), fill=(200, 190, 170))
    for x in (150, 1760):
        tree(d, x, GROUND - 90, 1.3)
    return soft(img)


@lru_cache(None)
def hospital_int():
    img = Image.new("RGBA", (W, H), (226, 236, 228))
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 520), fill=(232, 240, 232))
    d.rectangle((0, 520, W, GROUND - 60), fill=(170, 205, 190))  # кафель-панель
    for x in range(0, W, 80):
        d.line((x, 520, x, GROUND - 60), fill=(155, 190, 175), width=2)
    d.rectangle((0, GROUND - 60, W, H), fill=(196, 180, 150))
    for x in range(0, W, 140):
        d.line((x, GROUND - 60, x - 60, H), fill=(180, 165, 135), width=3)
    # окно
    d.rectangle((140, 140, 560, 470), fill=(255, 255, 255))
    d.rectangle((158, 158, 542, 452), fill=(180, 215, 235))
    tree(d, 300, 470, 0.7, (120, 160, 90))
    d.line((350, 158, 350, 452), fill=(255, 255, 255), width=10)
    # шкаф с лекарствами
    d.rectangle((1500, 210, 1820, GROUND - 60), fill=(245, 245, 240), outline=(200, 200, 195), width=4)
    for sy in range(260, GROUND - 120, 110):
        d.line((1510, sy + 70, 1810, sy + 70), fill=(200, 200, 195), width=4)
        for k in range(6):
            c = random.Random(sy * 7 + k).choice([(230, 120, 110), (110, 160, 210), (240, 210, 120), (150, 200, 140)])
            d.rounded_rectangle((1530 + k * 46, sy + 18, 1560 + k * 46, sy + 68), radius=6, fill=c)
    d.rectangle((1640, 160, 1680, 200), fill=(210, 55, 50)); d.rectangle((1620, 172, 1700, 188), fill=(210, 55, 50))
    # стойка регистрации
    d.rounded_rectangle((980, GROUND - 300, 1440, GROUND - 60), radius=10, fill=(200, 160, 120))
    d.rectangle((960, GROUND - 320, 1460, GROUND - 290), fill=(170, 125, 90))
    d.rectangle((1030, GROUND - 380, 1140, GROUND - 320), fill=(250, 250, 245))  # журнал
    d.ellipse((1330, GROUND - 400, 1400, GROUND - 320), fill=(110, 160, 90)); d.rectangle((1345, GROUND - 340, 1385, GROUND - 320), fill=(170, 100, 70))
    # плакат
    d.rectangle((700, 180, 900, 440), fill=(255, 252, 240), outline=(170, 170, 160), width=3)
    f = font(FONT_SANS_B, 34)
    d.text((725, 200), "Мойте", font=f, fill=(60, 110, 160)); d.text((725, 240), "руки!", font=f, fill=(60, 110, 160))
    d.ellipse((740, 300, 860, 420), fill=(240, 210, 180))
    return soft(img, 1.0)


@lru_cache(None)
def park():
    img = sky((175, 210, 225), (250, 232, 200))
    d = ImageDraw.Draw(img)
    cloud(d, 900, 150, 1.1)
    d.ellipse((-300, GROUND - 330, 1000, GROUND + 200), fill=(150, 185, 110))
    d.ellipse((700, GROUND - 280, 2300, GROUND + 260), fill=(140, 178, 100))
    d.rectangle((0, GROUND - 60, W, H), fill=(165, 195, 115))
    d.polygon([(760, H), (1160, H), (1020, GROUND - 120), (900, GROUND - 120)], fill=(225, 205, 165))
    for x, s in ((120, 1.2), (420, 1.0), (1500, 1.25), (1800, 1.05)):
        tree(d, x, GROUND - 40, s, (100 + int(s * 10), 150, 80))
    # фонтан
    d.ellipse((1180, GROUND - 170, 1420, GROUND - 110), fill=(150, 190, 215), outline=(200, 195, 185), width=10)
    # лавочка
    d.rectangle((560, GROUND - 120, 880, GROUND - 100), fill=(140, 95, 60))
    d.rectangle((560, GROUND - 165, 880, GROUND - 148), fill=(140, 95, 60))
    for lx in (575, 855):
        d.rectangle((lx, GROUND - 100, lx + 14, GROUND - 45), fill=(80, 70, 60))
    # цветы
    r = random.Random(3)
    for _ in range(60):
        x, y = r.randint(0, W), r.randint(GROUND - 40, H - 20)
        d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=r.choice([(240, 120, 120), (250, 220, 110), (255, 255, 255)]))
    return soft(img)


@lru_cache(None)
def chaikhana():
    img = sky((240, 200, 150), (250, 225, 185))
    d = ImageDraw.Draw(img)
    # навес и колонны
    d.rectangle((0, 0, W, 120), fill=(150, 90, 55))
    for i in range(15):
        gul(d, 70 + i * 135, 60, 34, (190, 60, 45), (235, 200, 150))
    for x in (100, 700, 1220, 1820):
        d.rectangle((x - 22, 120, x + 22, GROUND - 60), fill=(160, 105, 65))
    # виноградник
    r = random.Random(5)
    for _ in range(140):
        x, y = r.randint(0, W), r.randint(120, 260)
        d.ellipse((x - 26, y - 20, x + 26, y + 20), fill=r.choice([(110, 150, 70), (90, 130, 60), (130, 165, 80)]))
    d.rectangle((0, GROUND - 60, W, H), fill=(210, 180, 140))
    # топчан с ковром
    d.rectangle((560, GROUND - 210, 1360, GROUND - 160), fill=(150, 95, 55))
    d.rectangle((580, GROUND - 160, 610, GROUND - 60), fill=(120, 75, 45)); d.rectangle((1310, GROUND - 160, 1340, GROUND - 60), fill=(120, 75, 45))
    d.rectangle((580, GROUND - 235, 1340, GROUND - 205), fill=(165, 40, 40))
    for i in range(7):
        gul(d, 640 + i * 108, GROUND - 220, 13, (240, 210, 160), (120, 30, 30))
    # дастархан: чайник и пиалы
    d.ellipse((900, GROUND - 300, 980, GROUND - 238), fill=(245, 245, 250), outline=(60, 90, 160), width=5)
    d.line((975, GROUND - 270, 1005, GROUND - 290), fill=(60, 90, 160), width=8)
    for px in (1020, 1070):
        d.chord((px, GROUND - 268, px + 40, GROUND - 232), 0, 180, fill=(245, 245, 250), outline=(60, 90, 160), width=3)
    d.ellipse((840, GROUND - 262, 890, GROUND - 238), fill=(200, 150, 90))  # лепёшка
    return soft(img)


@lru_cache(None)
def sunset():
    img = sky((240, 150, 110), (255, 215, 150))
    d = ImageDraw.Draw(img)
    d.ellipse((W / 2 - 150, 520, W / 2 + 150, 820), fill=(255, 235, 170))
    for i, c in enumerate(((200, 120, 100), (170, 95, 85), (130, 70, 70))):
        pts = [(x, 640 + i * 90 + 40 * math.sin(x / (240 + i * 60) + i)) for x in range(0, W + 40, 40)]
        d.polygon(pts + [(W, H), (0, H)], fill=c)
    d.rectangle((0, GROUND - 40, W, H), fill=(110, 60, 60))
    return soft(img)
