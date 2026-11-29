"""Рендер сцены в out/sceneNN.mp4 (1920×1080, 30 fps) параллельно на всех ядрах.
python3 src/render.py scene01            — вся сцена
python3 src/render.py scene01 0 20       — кусок (для проверки)
python3 src/render.py final              — склеить все готовые сцены в out/final.mp4"""
import sys, os, importlib, subprocess
from multiprocessing import Pool
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from engine import W, H, FPS, album_look
from config import SCENES

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"

def chunk(args):
    name, f0, f1, path = args
    mod = importlib.import_module("scenes." + name)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                           "-crf", "18", "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        ff.stdin.write(album_look(mod.frame(f / FPS), f).tobytes())
    ff.stdin.close(); ff.wait()
    return path

def render_scene(name, t0=None, t1=None):
    mod = importlib.import_module("scenes." + name)
    t0 = t0 or 0; t1 = t1 or mod.DURATION
    f0, f1 = int(t0 * FPS), int(t1 * FPS)
    tmp = OUT / f"_{name}"; tmp.mkdir(parents=True, exist_ok=True)
    n = os.cpu_count() or 2
    step = (f1 - f0 + n * 4 - 1) // (n * 4)
    jobs = [(name, a, min(a + step, f1), str(tmp / f"{i:03d}.mp4")) for i, a in enumerate(range(f0, f1, step))]
    with Pool(n) as p:
        parts = p.map(chunk, jobs)
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{x}'\n" for x in parts))
    music = next((ROOT / "music" / m for s, *_, m in SCENES if s == name), None)
    out = OUT / (f"{name}.mp4" if t0 == 0 and t1 == mod.DURATION else f"{name}_{t0:g}-{t1:g}.mp4")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst)]
    if music and music.exists():
        cmd += ["-ss", str(t0), "-i", str(music), "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "copy", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    for x in parts: os.remove(x)
    print(out)

def final():
    parts = [OUT / f"{s[0]}.mp4" for s in SCENES if (OUT / f"{s[0]}.mp4").exists()]
    lst = OUT / "final_list.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-c", "copy", "-movflags", "+faststart", str(OUT / "final.mp4")], check=True)
    print(OUT / "final.mp4", f"({len(parts)} сцен)")

if __name__ == "__main__":
    if sys.argv[1] == "final":
        final()
    else:
        a = [float(x) for x in sys.argv[2:4]]
        render_scene(sys.argv[1], *a)
