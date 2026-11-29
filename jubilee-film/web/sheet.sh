#!/bin/bash
# ./sheet.sh scene02 3 12 30 ... -> ../out/sheet_scene02.png
s=$1; shift
node render.js preview $s "$@" && python3 - "$s" "$@" <<'PY'
import sys
from PIL import Image
s, ts = sys.argv[1], sys.argv[2:]
sh = Image.new('RGB', (640 * 3, 360 * ((len(ts) + 2) // 3)))
for i, t in enumerate(ts):
    sh.paste(Image.open(f'../out/prev_{s}_{t}.jpg').resize((640, 360)), ((i % 3) * 640, (i // 3) * 360))
sh.save(f'../out/sheet_{s}.png')
PY
