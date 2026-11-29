// node render.js preview scene01 5 20 70 ...   -> ../out/prev_<t>.jpg
// node render.js video scene01 [t0 t1]          -> ../out/scene01.mp4 (параллельно, N вкладок)
'use strict';
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(__dirname, '../out'); fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, K = +(process.env.K || 1), W = Math.round(1920 * K), H = Math.round(1080 * K);
const URL = 'file://' + path.resolve(__dirname, 'film.html') + '?k=' + K;

async function openPage(browser) {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.error('PAGE ERR', e.message));
  await p.goto(URL); await p.evaluate(() => document.fonts.ready);
  return p;
}
async function frame(p, scene, t, n) {
  await p.evaluate(([s, t, n]) => renderFrame(SCENES[s], t, n), [scene, t, n]);
  return p.screenshot({ type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: W, height: H } });
}

async function preview(scene, ts) {
  const b = await chromium.launch(); const p = await openPage(b);
  for (const t of ts) fs.writeFileSync(`${OUT}/prev_${scene}_${t}.jpg`, await frame(p, scene, +t, Math.round(t * FPS)));
  await b.close();
}

async function video(scene, t0, t1, workers) {
  const b = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const dur = await (async () => { const p = await openPage(b); const d = await p.evaluate(s => SCENES[s].dur, scene); await p.close(); return d; })();
  t0 = t0 || 0; t1 = t1 || dur;
  const f0 = Math.round(t0 * FPS), f1 = Math.round(t1 * FPS);
  const n = workers, per = Math.ceil((f1 - f0) / n);
  const tmp = `${OUT}/_${scene}`; fs.mkdirSync(tmp, { recursive: true });
  const started = Date.now(); let done = 0;
  const parts = await Promise.all(Array.from({ length: n }, async (_, k) => {
    const a = f0 + k * per, z = Math.min(f1, a + per), file = `${tmp}/${String(k).padStart(2, '0')}.mp4`;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const p = await openPage(b);
    for (let f = a; f < z; f++) {
      const buf = await frame(p, scene, f / FPS, f);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++done % 300 === 0) console.log(`${scene}: ${done}/${f1 - f0} кадров, ${((Date.now() - started) / done).toFixed(0)} мс/кадр`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close();
    return file;
  }));
  await b.close();
  fs.writeFileSync(`${tmp}/list.txt`, parts.map(f => `file '${f}'`).join('\n'));
  const out = t0 === 0 && t1 === dur ? `${OUT}/${scene}_v.mp4` : `${OUT}/${scene}_${t0}-${t1}_v.mp4`;
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${tmp}/list.txt`, '-c', 'copy', out], { stdio: 'inherit' }).on('close', r));
  parts.forEach(f => fs.unlinkSync(f));
  console.log('готово', out, `${((Date.now() - started) / 1000).toFixed(0)} c`);
}

(async () => {
  const [mode, scene, ...rest] = process.argv.slice(2);
  if (mode === 'preview') await preview(scene, rest);
  else await video(scene, +rest[0] || 0, +rest[1] || 0, +(process.env.WORKERS || 4));
})();
