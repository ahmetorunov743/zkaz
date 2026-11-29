"""Персонажи. У каждого постоянный цвет одежды. Глаза — координаты в faces/*.png (256×320) для моргания."""
from engine import Char

BATYA = Char("batya", "Батя", shirt=(200, 42, 40), pants=(160, 32, 32), face="batya_young",
             eyes=((105, 140), (185, 154)), skin=(200, 152, 120))
MAMA = Char("mama", "Мама", shirt=(55, 72, 118), pants=(55, 72, 118), face="mama_young",
            eyes=((88, 150), (172, 160)), skin=(236, 200, 176), kind="woman", scale=0.94)
DYADYA = Char("dyadya", "Дядя — муж сестры бати", shirt=(92, 122, 78), pants=(90, 70, 55),
              skin=(196, 150, 116), hair=(45, 35, 30), mustache=True)
SESTRA = Char("sestra", "Сестра", shirt=(220, 120, 150), pants=(220, 120, 150), face="sestra",
              eyes=((118, 195), (203, 208)), skin=(236, 200, 176), kind="woman", scale=0.9)
BRAT = Char("brat", "Брат", shirt=(40, 50, 70), pants=(40, 40, 50), face="brat",
            eyes=((88, 175), (182, 148)), skin=(214, 170, 140))
AHMET = Char("ahmet", "Ахмет", shirt=(70, 140, 200), pants=(50, 60, 90), face="ahmet",
             eyes=((76, 178), (176, 186)), skin=(240, 210, 185))
LILI = Char("lili", "Лили", shirt=(240, 200, 60), pants=(240, 200, 60), face="lili",
            skin=(220, 180, 150), kind="girl", scale=0.5)
ARSLAN = Char("arslan", "Арслан", shirt=(110, 160, 220), pants=(30, 40, 70), face="arslan",
              eyes=((110, 163), (205, 155)), skin=(236, 205, 185), kind="baby", scale=0.45)
ABUBAKR = Char("abubakr", "Абубакр", shirt=(250, 250, 250), pants=(200, 210, 230), face="abubakr",
               eyes=((88, 165), (188, 178)), skin=(240, 205, 185), kind="baby", scale=0.4)


def head_top(ch, ground, s=1.0):
    k = 660 if ch.kind in ("boy", "girl", "baby") else 610
    return ground - k * s * ch.scale
