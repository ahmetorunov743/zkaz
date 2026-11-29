"""Сцена 1. Знакомство, 1993."""
import math
from engine import (W, H, prog, fade, lerp, clamp, bubble, name_tag, caption, hearts,
                    year_card, page_flip, crossfade, paper)
import backgrounds as bg
from backgrounds import GROUND
from characters import BATYA, MAMA, DYADYA, head_top
from config import SCENE01 as T

DURATION = 180


def say(img, ch, x, ground, text, t, t0, t1, s=1.0, side=1):
    a = fade(t, t0, t1, 0.35)
    if a > 0:
        bubble(img, text, x, head_top(ch, ground, s) - 10, a, side=side)

def tag(img, ch, x, ground, t, t0, s=1.0, dur=4.5):
    name_tag(img, ch.label, x, head_top(ch, ground, s) - 8, fade(t, t0, t0 + dur, 0.5))

def walk_x(t, t0, t1, x0, x1):
    """Позиция и фаза шагов при проходе x0→x1 за [t0, t1]."""
    p = clamp((t - t0) / (t1 - t0))
    moving = t0 <= t <= t1
    return lerp(x0, x1, p), ((t - t0) * 7.0 if moving else None)


# ---------- кадры ----------
def street(t):
    img = bg.street().copy()
    # батя ждёт у лавочки, дядя подходит справа
    bx = 700
    ux, uw = walk_x(t, 6.5, 11.5, 2150, 1180)
    if t > 45.5:
        ux, uw = walk_x(t, 45.5, 51.5, 1180, 2200)
    shy = prog(t, 28, 29) * (1 - prog(t, 33, 34))
    happy = prog(t, 40, 41)
    BATYA.draw(img, bx, GROUND, t, larm=lerp(6, -165, shy) if shy > 0.01 else None,
               tilt=lerp(2 * math.sin(t * 1.3), 8, shy), smile=happy)
    thumbs = prog(t, 34, 35) * (1 - prog(t, 39, 40))
    DYADYA.draw(img, ux, GROUND, t, walk=uw, rarm=lerp(6, -120, thumbs) if thumbs > 0.01 else None,
                larm=lerp(6, 40, prog(t, 14, 15) * (1 - prog(t, 27, 28))) if 14 < t < 28 else None,
                smile=thumbs)
    tag(img, BATYA, bx, GROUND, t, 7)
    tag(img, DYADYA, ux, GROUND, t, 11.8)
    say(img, DYADYA, ux, GROUND, "Слушай, у меня есть знакомая — она в больнице работает.", t, 16.5, 22, side=-1)
    say(img, DYADYA, ux, GROUND, "Хорошая девушка. Давай познакомлю?", t, 22.5, 27.5, side=-1)
    say(img, BATYA, bx, GROUND, "Ну... даже не знаю...", t, 28.5, 33.5)
    say(img, DYADYA, ux, GROUND, "Не бойся! Я всё устрою.", t, 34.5, 39.5, side=-1)
    say(img, BATYA, bx, GROUND, "Ладно... давай!", t, 40.5, 45)
    return img

def hosp_ext(t):
    img = bg.hospital_ext().copy()
    ux, uw = walk_x(t, 52.5, 63, -200, 960)
    s = lerp(1.0, 0.8, prog(t, 60, 63))
    DYADYA.draw(img, ux, GROUND - 30, t, walk=uw, s=s, alpha=1 - prog(t, 62.4, 63.4))
    caption(img, "Он идёт в больницу — якобы за лекарством", fade(t, 54, 63.5, 0.6))
    return img

def hosp_int(t, meet=False):
    img = bg.hospital_int().copy()
    mx = 1250
    if not meet:
        ux, uw = walk_x(t, 66, 70, -200, 760)
        lean = prog(t, 85, 86) * (1 - prog(t, 91, 92))
        MAMA.draw(img, mx, GROUND, t, coat=True, smile=prog(t, 92, 93))
        DYADYA.draw(img, ux, GROUND, t, walk=uw, rarm=lerp(6, -60, lean) if lean > 0.01 else None,
                    larm=-150 if 74 < t < 77 else None)
        tag(img, MAMA, mx, GROUND, t, 67.5, s=1.0)
        say(img, DYADYA, ux, GROUND, "Здравствуйте! Мне бы... э-э... лекарство от головы.", t, 71, 77.5)
        say(img, MAMA, mx, GROUND, "Сейчас посмотрю. Какое именно?", t, 78, 83.5, side=-1)
        say(img, DYADYA, ux, GROUND, "А знаете... у меня друг есть. Хороший парень!", t, 84.5, 91)
        say(img, MAMA, mx, GROUND, "Друг?..", t, 91.5, 96, side=-1)
        caption(img, "Лекарство, конечно, было только поводом", fade(t, 96, 100.5, 0.5))
        return img
    # первая встреча
    ux = lerp(760, 360, prog(t, 101, 104))
    bx, bw = walk_x(t, 102, 107.5, -250, 760)
    shy = prog(t, 114, 115) * (1 - prog(t, 120, 121))
    DYADYA.draw(img, ux, GROUND, t, walk=(t - 101) * 7 if 101 < t < 104 else None,
                rarm=-95 if 108 < t < 113 else None, larm=-95 if 108 < t < 113 else None, smile=1)
    BATYA.draw(img, bx, GROUND, t, walk=bw, larm=lerp(6, -165, shy) if shy > 0.01 else None,
               tilt=lerp(2 * math.sin(t * 1.3), 9, shy) if t < 125 else 7 * math.sin(t * 0.9), smile=prog(t, 121, 123))
    MAMA.draw(img, mx, GROUND, t, coat=True, smile=prog(t, 120, 122),
              tilt=-7 * math.sin(t * 0.9 + 1) if t > 125 else None)
    say(img, DYADYA, ux, GROUND, "Знакомьтесь!", t, 108, 113)
    say(img, BATYA, bx, GROUND, "Здравствуйте...", t, 114, 119)
    say(img, MAMA, mx, GROUND, "Здравствуйте.", t, 119.5, 124.5, side=-1)
    hearts(img, t, (bx + mx) / 2, head_top(BATYA, GROUND) + 40, 125.5, n=7)
    caption(img, "Неловкие улыбки... и всё уже понятно", fade(t, 126, 133.5, 0.6))
    return img

def couple(img, t, x, ground=GROUND, s=1.0, walking=False, gap=230):
    w = t * 6.0 if walking else None
    BATYA.draw(img, x - gap / 2, ground, t, s=s, walk=w, rarm=-35 if not walking else None, smile=1)
    MAMA.draw(img, x + gap / 2, ground, t, s=s, walk=(w + 1.2) if walking else None, larm=-35 if not walking else None, smile=1)

def montage(t):
    # четыре коротких встречи по ~10 c с наплывами
    t0 = T["montage"][0]
    shots = [
        (t0, t0 + 11, "park_walk"),
        (t0 + 10, t0 + 21, "chai"),
        (t0 + 20, t0 + 31, "park_bench"),
        (t0 + 30, t0 + 42, "sunset"),
    ]
    def shot(kind, tt):
        if kind == "park_walk":
            img = bg.park().copy()
            x = lerp(300, 1600, (tt - t0) / 11)
            couple(img, tt, x, walking=True, gap=280)
            return img
        if kind == "chai":
            img = bg.chaikhana().copy()
            couple(img, tt, 960, gap=520)
            say(img, MAMA, 960 + 260, GROUND, "Ещё чаю?", tt, t0 + 12, t0 + 15.5, side=-1)
            say(img, BATYA, 960 - 260, GROUND, "Конечно! И ещё раз встретимся?", tt, t0 + 15.5, t0 + 20)
            return img
        if kind == "park_bench":
            img = bg.park().copy()
            couple(img, tt, 720, gap=280)
            hearts(img, tt, 720, head_top(BATYA, GROUND) + 30, t0 + 23, n=5)
            return img
        img = bg.sunset().copy()
        couple(img, tt, 960, gap=250, s=0.85)
        hearts(img, tt, 960, head_top(BATYA, GROUND, 0.85) + 30, t0 + 33, n=6)
        return img
    frames = [(a, b, k) for a, b, k in shots if a <= t <= b]
    if len(frames) == 2:
        (a1, b1, k1), (a2, b2, k2) = frames
        img = crossfade(shot(k1, t), shot(k2, t), (t - a2) / (b1 - a2))
    else:
        img = shot(frames[0][2], t)
    caption(img, "Прошло 2–3 месяца", fade(t, t0 + 31, t0 + 41.5, 0.8), y=120, size=64)
    return img


def frame(t):
    if t < 5:
        return year_card(t, "1993", "Глава 1. Знакомство")
    if t < 6.5:
        return page_flip(year_card(5, "1993", "Глава 1. Знакомство"), street(t), (t - 5) / 1.5)
    if t < 52:
        return street(t)
    if t < 53.2:
        return crossfade(street(t), hosp_ext(t), (t - 52) / 1.2)
    if t < 64.5:
        return hosp_ext(t)
    if t < 65.7:
        return crossfade(hosp_ext(t), hosp_int(t), (t - 64.5) / 1.2)
    if t < 100:
        return hosp_int(t)
    if t < 101:
        return crossfade(hosp_int(t), hosp_int(t, meet=True), t - 100)
    if t < 134:
        return hosp_int(t, meet=True)
    if t < 135:
        return crossfade(hosp_int(t, meet=True), montage(t), t - 134)
    if t < 177:
        return montage(t)
    return page_flip(montage(min(t, 176)), paper(), (t - 177) / 2.5)
