#!/bin/bash
# Полная сборка фильма: рендер всех глав -> звук -> склейка в out/final.mp4
# K=1 ./build.sh  — 1080p (дольше);  по умолчанию 720p (легко идёт на слабых телефонах)
set -e
cd "$(dirname "$0")"
export K=${K:-0.6667}
for s in scene01 scene02 scene03 scene04 scene05 scene06 scene07 scene08 scene09; do
  if [ ! -f out/$s.mp4 ]; then
    (cd web && node render.js video $s)
    ffmpeg -y -loglevel error -i out/${s}_v.mp4 -i music/$s.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest out/$s.mp4
    rm out/${s}_v.mp4
    echo "== $s готово"
  fi
done
ls out/scene0?.mp4 | sed "s#^out/#file '#; s#\$#'#" > out/final_list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/final_list.txt -c:v libx264 -profile:v main -level 4.0 -preset medium -crf 23 \
  -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out/final.mp4
echo "ИТОГ: out/final.mp4"; ls -la out/final.mp4
