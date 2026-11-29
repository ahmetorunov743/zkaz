// Движок: сцена = набор планов (shots) с персонажами, репликами, титрами, камерой и переходами.
'use strict';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function kf(keys, t) { // [[t, v], ...] с плавной интерполяцией
  if (!Array.isArray(keys)) return keys;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
    const p = ease((t - t0) / Math.max(1e-6, t1 - t0));
    return Array.isArray(v0) ? v0.map((x, k) => lerp(x, v1[k], p)) : lerp(v0, v1, p);
  }
  return keys[keys.length - 1][1];
}
const fadeIn = (t, t0, t1, f = .5) => clamp((t - t0) / f) * clamp((t1 - t) / f);

// --- позы ---
function armsFor(name, t, seed = 0) {
  const w = Math.sin(t * 7 + seed);
  switch (name) {
    case 'wave': return [[12, -8], [150 + w * 14, 25 + w * 15]];
    case 'wave2': return [[150 - w * 14, 25 - w * 15], [150 + w * 14, 25 + w * 15]];
    case 'shy': return [[12, -8], [155, 115]];
    case 'hold': return [[28, -105], [28, -105]];
    case 'hug': return [[40, -95], [40, -95]];
    case 'up': return [[155 + w * 6, 10], [155 - w * 6, 10]];
    case 'point': return [[12, -8], [80, 5]];
    case 'pointL': return [[80, 5], [12, -8]];
    case 'clap': { const c = Math.abs(Math.sin(t * 9 + seed)); return [[30, -(85 + c * 30)], [30, -(85 + c * 30)]]; }
    case 'dance': return [[130 + w * 25, 40 + w * 20], [130 - w * 25, 40 - w * 20]];
    case 'thumb': return [[12, -8], [60, 100]];
    case 'hips': return [[40, 95], [40, 95]];
    case 'work': { const c = Math.sin(t * 6 + seed); return [[30 + c * 8, -85], [35 - c * 10, -80]]; }
    case 'reach': return [[95, 0], [95, 0]];
    case 'handR': return [[10, -8], [32, -20]];
    case 'handL': return [[32, -20], [10, -8]];
    case 'holdR': return [[12, -8], [30, -95]];
    default: return [[10, -8], [10, -8]];
  }
}
function blinkAt(t, seed) {
  let tt = (seed * 1.7) % 3;
  while (tt < t + 5) { tt += 2.6 + ((Math.sin(tt * 12.9 + seed) + 1) * 1.1); if (t >= tt && t < tt + .16) return Math.sin((t - tt) / .16 * Math.PI); if (tt > t) break; }
  return 0;
}

// --- реквизит ---
const PROPS = {
  baby: (L) => `<g transform="translate(0,-330)"><ellipse rx="70" ry="44" fill="#fbf4e6" stroke="#e2d5bf" stroke-width="3"/><circle cx="-34" cy="-8" r="34" fill="#f3cfb2"/><path d="M-46,-12 q6,-4 10,0 M-28,-12 q6,-4 10,0" stroke="#5a3a2a" stroke-width="3" fill="none"/><path d="M-40,4 q6,4 12,0" stroke="#b55a50" stroke-width="3" fill="none"/><path d="M-10,-30 Q40,-50 66,-6" stroke="#e8c062" stroke-width="6" fill="none"/></g>`,
  flashlight: () => `<g transform="translate(40,-300) rotate(-20)"><rect x="-14" y="-60" width="28" height="80" rx="6" fill="#3a6fb5"/><rect x="-20" y="-80" width="40" height="26" rx="6" fill="#c9d3dc"/><path d="M-20,-80 L-110,-260 L110,-260 L20,-80Z" fill="#fff4b0" opacity=".45"/></g>`,
  speaker: () => `<g transform="translate(0,-310)"><rect x="-60" y="-50" width="120" height="100" rx="12" fill="#3a3a44"/><circle cx="-25" r="28" fill="#222"/><circle cx="-25" r="12" fill="#666"/><circle cx="32" cy="-15" r="14" fill="#222"/><circle cx="32" cy="26" r="9" fill="#e85a4f"/></g>`,
  rc: () => `<g transform="translate(0,-300)"><rect x="-70" y="-24" width="140" height="44" rx="14" fill="#e85a4f"/><rect x="-40" y="-50" width="80" height="34" rx="10" fill="#f28a7f"/><circle cx="-44" cy="22" r="18" fill="#222"/><circle cx="44" cy="22" r="18" fill="#222"/><path d="M60,-40 v-50" stroke="#333" stroke-width="4"/></g>`,
  disc: () => `<g transform="translate(0,-320)"><circle r="58" fill="#e9eef2"/><circle r="40" fill="#cfd6dc"/><circle r="14" fill="#8d97a1"/><path d="M-30,-34 Q-10,-48 10,-50" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/></g>`,
  flowers: () => `<g transform="translate(0,-330)">${[-30, 0, 30, -15, 15].map((x, i) => `<path d="M0,40 L${x},-20" stroke="#4f8a3a" stroke-width="5"/><circle cx="${x}" cy="${-24 - (i % 2) * 14}" r="16" fill="${['#e8506a', '#f7c84a', '#f28ab0'][i % 3]}"/>`).join('')}</g>`,
  suitcase: () => `<g transform="translate(90,-150)"><rect x="-40" y="-60" width="80" height="120" rx="12" fill="#3a6fb5"/><rect x="-20" y="-80" width="40" height="24" rx="8" fill="none" stroke="#2a4f85" stroke-width="7"/></g>`,
  book: () => `<g transform="translate(0,-320)"><rect x="-50" y="-36" width="100" height="70" rx="6" fill="#c8574b"/><rect x="-44" y="-30" width="88" height="58" rx="4" fill="#fff8e6"/><path d="M0,-30 V28" stroke="#c8574b" stroke-width="4"/></g>`,
  bag: () => `<g transform="translate(-70,-260)"><rect x="-40" y="-50" width="80" height="100" rx="18" fill="#e85a4f"/><rect x="-28" y="-20" width="56" height="30" rx="8" fill="#f28a7f"/></g>`,
};

function propDY(look) { const L = typeof look === 'string' ? LOOKS[look] : look; const B = BODY[L.kind]; return 320 - (B.leg + B.torso * .35); }

function hearts(t, t0, x, y, n = 6) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const tt = t - t0 - i * .4; if (tt < 0 || tt > 3) continue;
    const hx = x + Math.sin(tt * 2.5 + i * 2) * 50 + (i - n / 2) * 40, hy = y - tt * 120, r = 14 + (i % 3) * 6, o = clamp(1 - tt / 3) * .9;
    s += `<path transform="translate(${hx},${hy}) scale(${r / 20})" d="M0,6 C-4,-4 -20,-4 -20,8 C-20,18 -6,26 0,32 C6,26 20,18 20,8 C20,-4 4,-4 0,6Z" fill="#e8506a" opacity="${o}"/>`;
  }
  return s;
}
function confetti(t, t0, t1, n = 90) {
  if (t < t0 || t > t1 + 4) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const st = t0 + (i % 30) * .12, tt = t - st; if (tt < 0) continue;
    const x = (Math.sin(i * 91.3) * .5 + .5) * 1920 + Math.sin(tt * 2 + i) * 40, y = -40 + tt * (140 + (i % 5) * 30);
    if (y > 1100) continue;
    s += `<rect x="${x}" y="${y}" width="14" height="8" rx="2" fill="${['#e8506a', '#f7c84a', '#5ab0e0', '#7fc17a', '#f28ab0'][i % 5]}" transform="rotate(${tt * 200 + i * 40} ${x + 7} ${y + 4})"/>`;
  }
  return s;
}
function sparkles(t, x, y, w, h, n = 20) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const ph = (t * .8 + i * .37) % 1, a = Math.sin(ph * Math.PI);
    const sx = x + (Math.sin(i * 12.3) * .5 + .5) * w, sy = y + (Math.sin(i * 7.7) * .5 + .5) * h;
    s += `<path transform="translate(${sx},${sy}) scale(${a * .9})" d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4Z" fill="#fff8d0" opacity="${a}"/>`;
  }
  return s;
}

// --- отрисовка плана ---
function actorSVG(a, t, shot) {
  const look = typeof a.look === 'function' ? a.look(t) : a.look;
  const x = kf(a.x, t), y = a.y != null ? kf(a.y, t) : 980, s = a.s != null ? kf(a.s, t) : 1;
  if (a.show && (t < a.show[0] || t > a.show[1])) return '';
  // ходьба — если x меняется
  let walk = null;
  if (Array.isArray(a.x)) {
    const dx = kf(a.x, t + .05) - kf(a.x, t - .05);
    if (Math.abs(dx) > .4) walk = (t * 8.5) % (Math.PI * 2);
  }
  let poseName = 'idle';
  if (a.pose) { if (typeof a.pose === 'string') poseName = a.pose; else for (const [pt, pn] of a.pose) if (t >= pt) poseName = pn; }
  const seed = (a.id || 'x').length * 1.37 + x * .001;
  let talk = 0;
  for (const l of shot.lines || []) if (l[2] === a.id && t >= l[0] + .2 && t <= l[1] - .3) talk = .35 + .35 * Math.abs(Math.sin(t * 11 + seed));
  const smile = a.smile != null ? kf(a.smile, t) : .5;
  const pose = {
    t, walk: a.noWalk ? null : walk, blink: blinkAt(t, seed * 7), talk, smile,
    look: a.look_ != null ? kf(a.look_, t) : Math.sin(t * .3 + seed) * .3,
    tilt: a.tilt != null ? kf(a.tilt, t) : undefined,
    arms: poseName === 'idle' && walk != null ? null : armsFor(poseName, t, seed),
  };
  let hop = 0;
  if (a.jump) for (const j of a.jump) if (t > j && t < j + .6) hop = Math.sin((t - j) / .6 * Math.PI) * 50;
  if (poseName === 'dance') hop = Math.abs(Math.sin(t * 5 + seed)) * 18;
  const prop = a.prop ? (typeof a.prop === 'string' ? a.prop : (() => { let p = null; for (const [pt, pn] of a.prop) if (t >= pt) p = pn; return p; })()) : null;
  const flip = a.flip ? -1 : 1;
  const rot = a.rot ? kf(a.rot, t) : 0;
  let g = `<g transform="translate(${x},${y - hop}) rotate(${rot}) scale(${s * flip},${s})" opacity="${a.alpha != null ? kf(a.alpha, t) : 1}">${character(look, pose)}${prop && PROPS[prop] ? `<g transform="translate(0,${propDY(look)})">${PROPS[prop](look)}</g>` : ''}</g>`;
  return g;
}

function tagHTML(a, t) {
  if (!a.tag) return '';
  const [t0, t1] = a.tag; const o = fadeIn(t, t0, t1, .5); if (o <= 0) return '';
  const lv = typeof a.look === 'function' ? a.look(t) : a.look; const look = typeof lv === 'string' ? LOOKS[lv] : lv;
  const x = kf(a.x, t), s = a.s != null ? kf(a.s, t) : 1, y = (a.y != null ? kf(a.y, t) : 980) - charHeight(look) * s - 70;
  return { x, y, o, text: a.tagText || look.name };
}

const STATE = { bgKey: {} };
function uniq(html, sfx) { return html.replace(/id="([^"]+)"/g, `id="$1_${sfx}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${sfx})`); }
function setBG(layer, key) {
  if (STATE.bgKey[layer.id] === key) return;
  STATE.bgKey[layer.id] = key;
  const [name, ...args] = key.split(':');
  layer.querySelector('.bg').innerHTML = uniq(BG[name](...args), layer.id);
}

function drawShot(layer, shot, t) {
  layer.style.display = 'block';
  if (shot.card) { layer.querySelector('.world').style.display = 'none'; layer.querySelector('.card').style.display = 'flex'; drawCard(layer.querySelector('.card'), shot.card, t - shot.t0); return; }
  layer.querySelector('.world').style.display = 'block'; layer.querySelector('.card').style.display = 'none';
  setBG(layer, shot.bg);
  const cam = shot.cam ? kf(shot.cam, t) : [1, 960, 540];
  let [z, cx, cy] = cam; z = Math.max(1, z);
  cx = clamp(cx, 960 / z, 1920 - 960 / z); cy = clamp(cy, 540 / z, 1080 - 540 / z);
  layer.querySelector('.world').style.transform = `translate(${960 - cx * z}px,${540 - cy * z}px) scale(${z})`;
  if (shot.par) { const p = layer.querySelector('[id^=par]'); if (p) p.setAttribute('transform', `translate(${-((t * shot.par) % 1600)},0)`); }
  let svg = '';
  const actors = [...(shot.actors || [])].sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const a of actors) svg += actorSVG(a, t, shot);
  for (const h of shot.hearts || []) svg += hearts(t, h[0], h[1], h[2], h[3]);
  if (shot.sparkle) svg += sparkles(t, ...shot.sparkle);
  if (shot.extra) svg += shot.extra(t);
  layer.querySelector('.actors').innerHTML = svg;
  // поверх: конфетти без камеры
  let top = '';
  for (const c of shot.confetti || []) top += confetti(t, c[0], c[1]);
  layer.querySelector('.fxtop').innerHTML = top;
  // плашки имён
  let tags = '';
  for (const a of shot.actors || []) { const tg = tagHTML(a, t); if (tg) { const sx = 960 + (tg.x - cx) * z, sy = 540 + (tg.y - cy) * z; tags += `<div class="tag" style="left:${sx}px;top:${sy}px;opacity:${tg.o}">${tg.text}</div>`; } }
  layer.querySelector('.tags').innerHTML = tags;
}

function drawCard(el, card, tl) {
  if (!el.dataset.init) { el.dataset.init = 1; const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;z-index:0'; d.innerHTML = uniq(BG.paper(), 'card' + el.parentNode.id); el.prepend(d); el.querySelector('.year').style.zIndex = 1; el.querySelector('.title').style.zIndex = 1; el.querySelector('.year').style.position = 'relative'; el.querySelector('.title').style.position = 'relative'; }
  el.querySelector('.year').textContent = card.year;
  el.querySelector('.title').textContent = card.title || '';
  el.querySelector('.year').style.opacity = ease(tl / 1.2);
  el.querySelector('.year').style.transform = `translateY(${(1 - ease(tl / 1.2)) * 30}px) scale(${1 + tl * .01})`;
  el.querySelector('.title').style.opacity = ease((tl - .8) / 1.2);
}

function overlay(scene, t) {
  let sub = '';
  const shot = scene.shots.find(s => t >= s.t0 && t < s.t1);
  if (shot) for (const [t0, t1, who, text] of shot.lines || []) {
    const o = fadeIn(t, t0, t1, .3); if (o <= 0) continue;
    const a = (shot.actors || []).find(a => a.id === who);
    const lv = a ? (typeof a.look === 'function' ? a.look(t) : a.look) : null; const lk = lv ? (typeof lv === 'string' ? LOOKS[lv] : lv) : null;
    const nm = a ? (a.speaker || lk.name) : who;
    sub = `<div class="sub" style="opacity:${o}"><span class="who">${nm}</span>${text}</div>`;
  }
  document.getElementById('sub').innerHTML = sub;
  let cap = '';
  for (const c of scene.captions || []) { const o = fadeIn(t, c[0], c[1], .7); if (o > 0) cap += `<div class="cap ${c[3] || ''}" style="opacity:${o}">${c[2]}</div>`; }
  document.getElementById('cap').innerHTML = cap;
}

function renderFrame(scene, t, frameNo) {
  const shots = scene.shots;
  let i = shots.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = shots.length - 1;
  const cur = shots[i], nxt = shots[i + 1];
  const A = document.getElementById('A'), Bl = document.getElementById('B');
  const tr = nxt ? (nxt.trans || 'fade') : null, td = nxt ? (nxt.tdur || (tr === 'flip' ? 1.6 : 1.0)) : 0;
  drawShot(A, cur, t);
  A.style.opacity = 1; A.style.clipPath = 'none'; A.style.zIndex = 2;
  document.getElementById('flipshade').style.opacity = 0;
  if (nxt && tr !== 'cut' && t > cur.t1 - td) {
    const p = ease((t - (cur.t1 - td)) / td);
    drawShot(Bl, nxt, t);
    Bl.style.zIndex = 1; Bl.style.opacity = 1;
    if (tr === 'flip') {
      const edge = (1 - p) * 100;
      A.style.clipPath = `inset(0 ${100 - edge}% 0 0)`;
      const fs = document.getElementById('flipshade'); fs.style.opacity = Math.sin(p * Math.PI); fs.style.left = `${edge * 19.2 - 140}px`;
    } else A.style.opacity = 1 - p;
  } else Bl.style.display = 'none';
  overlay(scene, t);
  document.getElementById('grain').style.backgroundPosition = `${(frameNo * 37) % 256}px ${(frameNo * 91) % 256}px`;
  const fo = scene.fadeOut ? clamp((t - (scene.dur - scene.fadeOut)) / scene.fadeOut) : 0, fi = scene.fadeIn ? 1 - clamp(t / scene.fadeIn) : 0;
  document.getElementById('black').style.opacity = Math.max(fo, fi);
}

if (typeof window !== 'undefined') window.renderFrame = renderFrame;
