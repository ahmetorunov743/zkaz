"""Временная музыка-заглушка: тёплый «дутар» (щипковые ноты) в ладу с туркменским колоритом + мягкий бурдон.
Замени music/sceneNN.wav на настоящий трек — рендер подхватит его автоматически.
python3 src/music.py scene01 180 [festive]"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent

def pluck(freq, dur, amp=0.3):
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 3.2) * (1 - np.exp(-t * 400))
    sig = sum((0.6 ** k) * np.sin(2 * np.pi * freq * (k + 1) * t + k) for k in range(6))
    return amp * env * sig

def make(name, seconds, festive=False, seed=1):
    rng = np.random.default_rng(seed)
    n = int(SR * seconds)
    out = np.zeros(n + SR * 4)
    root = 146.83  # D3
    # D-фригийский/дорийский колорит
    scale = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15]
    bpm = 132 if festive else 84
    beat = 60 / bpm
    t, deg = 0.0, 4
    pattern = [1, .5, .5, 1, 1] if not festive else [.5, .5, .5, .5, 1]
    k = 0
    while t < seconds:
        step = pattern[k % len(pattern)] * beat
        deg = int(np.clip(deg + rng.choice([-2, -1, -1, 0, 1, 1, 2]), 0, len(scale) - 1))
        f = root * 2 ** (scale[deg] / 12) * 2
        i = int(t * SR)
        p = pluck(f, 2.5, 0.22)
        out[i:i + len(p)] += p
        if k % 4 == 0:  # бурдон-квинта нижней струны
            d = pluck(root, 3.0, 0.16) + pluck(root * 1.5, 3.0, 0.08)
            out[i:i + len(d)] += d
        if festive and k % 2 == 0:  # бубен
            nb = rng.normal(0, 1, int(SR * .08)) * np.exp(-np.arange(int(SR * .08)) / SR * 60) * 0.12
            out[i:i + len(nb)] += nb
        t += step; k += 1
    # мягкий пэд
    tt = np.arange(len(out)) / SR
    pad = 0.05 * (np.sin(2 * np.pi * root / 2 * tt) + 0.5 * np.sin(2 * np.pi * root * 0.75 * tt)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.08 * tt))
    out += pad
    # простая реверберация
    ir = np.random.default_rng(9).normal(0, 1, int(SR * 1.6)) * np.exp(-np.arange(int(SR * 1.6)) / SR * 3.5) * 0.02
    m = len(out) + len(ir) - 1
    L = 1 << (m - 1).bit_length()
    out = out + np.fft.irfft(np.fft.rfft(out, L) * np.fft.rfft(ir, L), L)[:len(out)]
    out = out[:n]
    fl = int(SR * 3)
    out[:fl] *= np.linspace(0, 1, fl); out[-fl:] *= np.linspace(1, 0, fl)
    out = out / (np.abs(out).max() + 1e-9) * 0.7
    st = np.stack([out, np.roll(out, 300)], 1)
    (ROOT / "music").mkdir(exist_ok=True)
    with wave.open(str(ROOT / "music" / f"{name}.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

if __name__ == "__main__":
    make(sys.argv[1], float(sys.argv[2]), festive=len(sys.argv) > 3 and sys.argv[3] == "festive")
    print("ok")
