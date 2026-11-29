// Векторные персонажи в мультяшном стиле (SVG). Начало координат — между ступнями.
// character(id, pose) -> строка SVG <g>.
'use strict';

const BODY = {
  adult: { leg: 250, torso: 200, sw: 150, hw: 118, headW: 205, headH: 232, neck: 26, limb: 36, eye: 1.0 },
  woman: { leg: 238, torso: 190, sw: 128, hw: 112, headW: 196, headH: 224, neck: 26, limb: 30, eye: 1.08 },
  teen:  { leg: 205, torso: 165, sw: 118, hw: 100, headW: 196, headH: 222, neck: 22, limb: 28, eye: 1.12 },
  kid:   { leg: 140, torso: 120, sw: 100, hw: 88,  headW: 190, headH: 212, neck: 14, limb: 25, eye: 1.25 },
  toddler:{ leg: 80, torso: 88,  sw: 82,  hw: 80,  headW: 170, headH: 182, neck: 6,  limb: 22, eye: 1.32 },
  baby:  { leg: 62,  torso: 80,  sw: 80,  hw: 80,  headW: 166, headH: 172, neck: 4,  limb: 22, eye: 1.32 },
};

const C = (r, g, b) => `rgb(${r|0},${g|0},${b|0})`;
const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const shade = (h, k) => { const [r,g,b] = hex(h); return k >= 1 ? C(r+(255-r)*(k-1), g+(255-g)*(k-1), b+(255-b)*(k-1)) : C(r*k, g*k, b*k); };
const rad = d => d * Math.PI / 180;
let UID = 0;

// ---------- семья ----------
const LOOKS = {
  batya:   { name: 'Папа Аттамурат', kind: 'adult', skin: '#c98e66', hair: '#3a3532', grey: .35, hairStyle: 'batya', eyes: '#4a2e1c',
             top: '#d4302b', topPattern: 'track', pants: '#b82722', shoes: '#2b2523', faceW: 1.07, jaw: 1.0, brow: 1.25, cheeks: .15 },
  mama:    { name: 'Мама Нигара', kind: 'woman', skin: '#efc6a6', hair: '#7a4a30', hairStyle: 'mama', eyes: '#4b3020',
             top: '#2d3550', topPattern: 'swirl', dress: true, shoes: '#3a2a25', faceW: 1.08, jaw: 1.0, cheeks: .45, lashes: true },
  sayara:  { name: 'Саяра', kind: 'woman', skin: '#efc8aa', hair: '#1d1716', hairStyle: 'ponytail', eyes: '#3b2418',
             top: '#93a3ba', pants: '#2f3a5c', shoes: '#2b2523', faceW: .95, jaw: .86, cheeks: .35, lashes: true, earrings: true },
  muhammet:{ name: 'Муххаммет', kind: 'adult', skin: '#d9a77f', hair: '#151314', hairStyle: 'quiff', eyes: '#2f1d14',
             top: '#1c1c22', topPattern: 'stripes', pants: '#1c1c22', shoes: '#f0f0f0', faceW: .98, jaw: .9, brow: 1.35 },
  ahmet:   { name: 'Ахмет', kind: 'adult', skin: '#f0cdb0', hair: '#171414', hairStyle: 'textured', eyes: '#2f1d14',
             top: '#4f97d6', pants: '#2b3654', shoes: '#3a3030', faceW: .96, jaw: .9, brow: 1.1, narrow: .85 },
  lili:    { name: 'Лили', kind: 'toddler', skin: '#dcac87', hair: '#3b2a20', hairStyle: 'topknot', eyes: '#3b2418',
             top: '#f2d23c', topPattern: 'atlas', dress: true, shoes: '#c0392b', faceW: 1.02, cheeks: .6, lashes: true, smile: 1 },
  arslan:  { name: 'Арслан', kind: 'baby', skin: '#f2cfb4', hair: '#8a5a38', hairStyle: 'babyswirl', eyes: '#3b2418',
             top: '#7fb0e6', bow: '#1e6fc9', pants: '#1f2a48', shoes: '#1f2a48', faceW: 1.05, cheeks: .5 },
  abubakr: { name: 'Абубакр', kind: 'baby', skin: '#f5d3bb', hair: '#b48a5c', hairStyle: 'babyfuzz', eyes: '#5d7487',
             top: '#fafafa', pants: '#f1f1f1', shoes: '#e6e6e6', faceW: 1.12, cheeks: .7 },
  dyadya:  { name: 'Дядя', kind: 'adult', skin: '#c48a62', hair: '#2c2624', grey: .2, hairStyle: 'cap', eyes: '#3b2418',
             top: '#6b7f55', pants: '#5a4535', shoes: '#2b2523', faceW: 1.0, jaw: .95, mustache: true, brow: 1.2 },
};
// детские версии
LOOKS.sayara_kid = { ...LOOKS.sayara, kind: 'kid', hairStyle: 'pigtails', top: '#e7799a', dress: true, earrings: false, cheeks: .5, pants: null };
LOOKS.muhammet_kid = { ...LOOKS.muhammet, kind: 'kid', hairStyle: 'kidspiky', top: '#3e78c2', topPattern: 'sweater', pants: '#283350', shoes: '#3a3030', cheeks: .35, brow: 1.2 };
LOOKS.muhammet_teen = { ...LOOKS.muhammet, kind: 'teen', cheeks: .2 };
LOOKS.ahmet_kid = { ...LOOKS.ahmet, kind: 'kid', hairStyle: 'bangs', top: '#f6f6f2', topPattern: 'turtleneck', pants: '#26315a', cheeks: .3 };
LOOKS.ahmet_teen = { ...LOOKS.ahmet, kind: 'teen', hairStyle: 'bangs', top: '#4f97d6', cheeks: .2 };
LOOKS.sayara_teen = { ...LOOKS.sayara, kind: 'teen', cheeks: .4 };
LOOKS.sayara_baby = { ...LOOKS.sayara, kind: 'baby', hairStyle: 'babyfuzz', hair: '#2a201c', top: '#f3b6c8', pants: '#f3b6c8', shoes: '#f3b6c8', earrings: false, cheeks: .6 };
LOOKS.muhammet_baby = { ...LOOKS.muhammet, kind: 'baby', hairStyle: 'babyfuzz', top: '#a9cdf0', pants: '#a9cdf0', shoes: '#a9cdf0', cheeks: .6 };
LOOKS.ahmet_baby = { ...LOOKS.ahmet, kind: 'baby', hairStyle: 'babyfuzz', top: '#fff3c4', pants: '#fff3c4', shoes: '#fff3c4', cheeks: .6 };
LOOKS.ahmet_toddler = { ...LOOKS.ahmet, kind: 'toddler', hairStyle: 'bangs', top: '#f6f6f2', pants: '#26315a', cheeks: .5 };
LOOKS.sayara_toddler = { ...LOOKS.sayara, kind: 'toddler', hairStyle: 'pigtails', top: '#e7799a', dress: true, earrings: false, cheeks: .6 };
// свадебные наряды
LOOKS.batya_groom = { ...LOOKS.batya, top: '#2a2a33', topPattern: 'suit', tie: '#d4302b', pants: '#2a2a33', grey: .05 };
LOOKS.mama_bride = { ...LOOKS.mama, top: '#b3202a', topPattern: 'bride', veil: true, hairStyle: 'mama' };
LOOKS.mama_doctor = { ...LOOKS.mama, coat: true };
LOOKS.batya_young = { ...LOOKS.batya, grey: .03, hair: '#221d1b' };
LOOKS.mama_young = { ...LOOKS.mama };
LOOKS.zyat = { name: 'Муж Саяры', kind: 'adult', skin: '#d6a07a', hair: '#1c1817', hairStyle: 'quiff', eyes: '#3b2418',
               top: '#2b3a55', topPattern: 'suit', tie: '#e8e2d0', pants: '#2b3a55', shoes: '#1d1d1d', faceW: 1.0, jaw: .92 };
LOOKS.gelin = { name: 'Жена Муххаммета', kind: 'woman', skin: '#f0caa9', hair: '#2a1d18', hairStyle: 'mama', eyes: '#3b2418',
                top: '#a51d2a', topPattern: 'bride', veil: true, dress: true, shoes: '#3a2a25', faceW: .97, jaw: .88, cheeks: .45, lashes: true };
LOOKS.sayara_bride = { ...LOOKS.sayara, top: '#a51d2a', topPattern: 'bride', veil: true, dress: true, pants: null };
LOOKS.muhammet_groom = { ...LOOKS.muhammet, top: '#25252c', topPattern: 'suit', tie: '#c9a24a', pants: '#25252c', shoes: '#1d1d1d' };

// гости тоя — простые вариации
function guestLook(i) {
  const r = n => { const x = Math.sin(i * 91.7 + n * 13.1) * 43758.5453; return x - Math.floor(x); };
  const woman = r(1) > .5;
  const skins = ['#c98e66', '#e2b38f', '#d39b74', '#efc6a6', '#b98059'];
  const tops = woman ? ['#a51d2a', '#2e6b4f', '#7b2f6b', '#c9772b', '#284f8f', '#8f1f3a'] : ['#2a2a33', '#3d4b5f', '#5a4535', '#2c3e50', '#6b7f55'];
  const hairs = ['#1d1716', '#2c2624', '#3a3532', '#5a4a40'];
  return { kind: woman ? 'woman' : 'adult', skin: skins[(r(2) * 5) | 0], hair: hairs[(r(3) * 4) | 0], grey: r(4) > .6 ? .5 : 0,
    hairStyle: woman ? (r(5) > .4 ? 'scarf' : 'mama') : (r(5) > .5 ? 'telpek' : 'batya'), eyes: '#3b2418',
    top: tops[(r(6) * tops.length) | 0], topPattern: woman ? 'bride' : null, dress: woman, pants: '#2a2a33', shoes: '#2b2523',
    scarf: ['#d9b44a', '#b3202a', '#f2f2f2', '#3f7f5f'][(r(7) * 4) | 0], faceW: .95 + r(8) * .12, jaw: .85 + r(9) * .15,
    mustache: !woman && r(10) > .6, cheeks: .3, lashes: woman };
}

// ---------- градиенты ----------
function defsFor(L, id) {
  const sk = L.skin;
  return `<defs>
  <radialGradient id="sk${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${shade(sk, 1.12)}"/><stop offset=".55" stop-color="${sk}"/><stop offset="1" stop-color="${shade(sk, .78)}"/></radialGradient>
  <radialGradient id="skl${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(sk, 1.08)}"/><stop offset="1" stop-color="${shade(sk, .82)}"/></radialGradient>
  <linearGradient id="hr${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${shade(hairCol(L), 1.25)}"/><stop offset=".45" stop-color="${hairCol(L)}"/><stop offset="1" stop-color="${shade(hairCol(L), .7)}"/></linearGradient>
  <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(L.coat ? '#f4f4f0' : L.top, 1.12)}"/><stop offset=".55" stop-color="${L.coat ? '#f4f4f0' : L.top}"/><stop offset="1" stop-color="${shade(L.coat ? '#f4f4f0' : L.top, .72)}"/></linearGradient>
  <linearGradient id="dr${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(L.top, 1.1)}"/><stop offset=".5" stop-color="${L.top}"/><stop offset="1" stop-color="${shade(L.top, .7)}"/></linearGradient>
  <linearGradient id="pt${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(L.pants || L.skin, 1.1)}"/><stop offset="1" stop-color="${shade(L.pants || L.skin, .75)}"/></linearGradient>
  <radialGradient id="ir${id}" cx="50%" cy="60%" r="55%"><stop offset="0" stop-color="${shade(L.eyes, 1.6)}"/><stop offset=".6" stop-color="${L.eyes}"/><stop offset="1" stop-color="${shade(L.eyes, .45)}"/></radialGradient>
  <radialGradient id="bl${id}"><stop offset="0" stop-color="#ff7a7a" stop-opacity="${.38 * (L.cheeks || 0)}"/><stop offset="1" stop-color="#ff7a7a" stop-opacity="0"/></radialGradient>
  <linearGradient id="sc${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d4cc"/><stop offset=".35" stop-color="#ffffff"/></linearGradient>
  </defs>`;
}
function hairCol(L) {
  if (!L.grey) return L.hair;
  const [r, g, b] = hex(L.hair); const k = L.grey;
  return C(r + (160 - r) * k, g + (156 - g) * k, b + (152 - b) * k);
}

// ---------- конечность из двух сегментов ----------
function limb(x, y, len1, len2, a1, a2, w, col, dark) {
  const x1 = x + Math.sin(rad(a1)) * len1, y1 = y + Math.cos(rad(a1)) * len1;
  const a = a1 + a2;
  const x2 = x1 + Math.sin(rad(a)) * len2, y2 = y1 + Math.cos(rad(a)) * len2;
  const d = `M${x},${y} L${x1},${y1} L${x2},${y2}`;
  return { svg: `<path d="${d}" stroke="${dark}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${x - w * .18},${y} L${x1 - w * .18},${y1} L${x2 - w * .18},${y2}" stroke="#fff" stroke-opacity=".13" stroke-width="${w * .3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    end: [x2, y2], ang: a };
}

function hand(x, y, ang, r, id, side) {
  return `<g transform="translate(${x},${y}) rotate(${-ang})">
    <ellipse cx="0" cy="${r * .35}" rx="${r * .95}" ry="${r * 1.1}" fill="url(#skl${id})"/>
    <ellipse cx="${side * r * .8}" cy="${-r * .1}" rx="${r * .38}" ry="${r * .6}" fill="url(#skl${id})" transform="rotate(${side * 25})"/></g>`;
}

// ---------- голова ----------
function head(L, B, id, P) {
  const W = B.headW * (L.faceW || 1), H = B.headH, jaw = L.jaw || .95;
  const eyeK = B.eye;
  const ex = W * .205 * (L.narrow ? 1.02 : 1), ey = H * .06;
  const ew = W * .118 * eyeK, eh = W * .092 * eyeK * (L.narrow || 1);
  const blink = P.blink || 0, look = P.look || 0, lookY = P.lookY || 0;
  const smile = P.smile != null ? P.smile : (L.smile != null ? L.smile : .5);
  const talk = P.talk || 0;
  let s = '';
  // задние волосы
  s += hairBack(L, W, H, id);
  // уши
  for (const sg of [-1, 1]) {
    s += `<ellipse cx="${sg * W * .47}" cy="${H * .06}" rx="${W * .075}" ry="${H * .1}" fill="url(#skl${id})"/>
      <ellipse cx="${sg * W * .475}" cy="${H * .06}" rx="${W * .035}" ry="${H * .055}" fill="${shade(L.skin, .8)}"/>`;
    if (L.earrings) s += `<circle cx="${sg * W * .47}" cy="${H * .17}" r="${W * .028}" fill="#e8c062" stroke="#a8803a" stroke-width="1.5"/><circle cx="${sg * W * .465}" cy="${H * .165}" r="${W * .01}" fill="#fff"/>`;
  }
  // лицо
  const face = `M0,${-H * .5} C${W * .56},${-H * .5} ${W * .53},${H * .02} ${W * .44 * jaw},${H * .27}
    C${W * .33 * jaw},${H * .47} ${W * .14},${H * .5} 0,${H * .5}
    C${-W * .14},${H * .5} ${-W * .33 * jaw},${H * .47} ${-W * .44 * jaw},${H * .27}
    C${-W * .53},${H * .02} ${-W * .56},${-H * .5} 0,${-H * .5}Z`;
  s += `<path d="${face}" fill="url(#sk${id})"/>`;
  s += `<path d="${face}" fill="none" stroke="${shade(L.skin, .7)}" stroke-opacity=".35" stroke-width="2"/>`;
  // румянец
  s += `<ellipse cx="${-W * .27}" cy="${H * .2}" rx="${W * .13}" ry="${H * .07}" fill="url(#bl${id})"/><ellipse cx="${W * .27}" cy="${H * .2}" rx="${W * .13}" ry="${H * .07}" fill="url(#bl${id})"/>`;
  // глаза
  for (const sg of [-1, 1]) {
    const cx = sg * ex, cy = ey;
    const top = cy - eh, bot = cy + eh * .85;
    const eye = `M${cx - ew},${cy} C${cx - ew * .7},${top - eh * .15} ${cx + ew * .6},${top - eh * .1} ${cx + ew},${cy - eh * .1}
      C${cx + ew * .7},${bot} ${cx - ew * .6},${bot + eh * .05} ${cx - ew},${cy}Z`;
    const cid = `e${id}${sg > 0 ? 'r' : 'l'}`;
    s += `<clipPath id="${cid}"><path d="${eye}"/></clipPath>`;
    s += `<path d="${eye}" fill="url(#sc${id})"/>`;
    const ir = eh * .92, ix = cx + look * ew * .35, iy = cy + eh * .05 + lookY * eh * .25;
    s += `<g clip-path="url(#${cid})">
      <circle cx="${ix}" cy="${iy}" r="${ir}" fill="url(#ir${id})"/>
      <circle cx="${ix}" cy="${iy}" r="${ir * .48}" fill="#120c0a"/>
      <circle cx="${ix - ir * .35}" cy="${iy - ir * .4}" r="${ir * .27}" fill="#fff"/>
      <circle cx="${ix + ir * .38}" cy="${iy + ir * .3}" r="${ir * .11}" fill="#fff" fill-opacity=".85"/>
      <rect x="${cx - ew * 1.1}" y="${top - eh * .4}" width="${ew * 2.2}" height="${(bot - top + eh * .6) * blink}" fill="url(#skl${id})"/>
    </g>`;
    // верхнее веко и ресницы
    const lidY = top + (bot - top) * blink * .95;
    s += `<path d="M${cx - ew * 1.05},${cy + (blink > .5 ? eh * .3 : 0)} C${cx - ew * .7},${lidY - eh * .25} ${cx + ew * .6},${lidY - eh * .2} ${cx + ew * 1.05},${cy - eh * .1 + (blink > .5 ? eh * .3 : 0)}"
      fill="none" stroke="#2a1a14" stroke-width="${L.lashes ? 5.5 : 4}" stroke-linecap="round"/>`;
    if (L.lashes) s += `<path d="M${cx + sg * ew},${cy - eh * .1} l${sg * ew * .3},${-eh * .35}" stroke="#2a1a14" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M${cx - ew * .7},${bot - eh * .05} Q${cx},${bot + eh * .2} ${cx + ew * .7},${bot - eh * .1}" fill="none" stroke="${shade(L.skin, .72)}" stroke-width="2" stroke-opacity=".22"/>`;
    // брови
    const by = cy - eh * 1.75 - (P.brow || 0) * eh * .4, bw = ew * 1.25, bk = (L.brow || 1);
    s += `<path d="M${cx - sg * bw * .9},${by + eh * .25} Q${cx - sg * bw * .1},${by - eh * .35} ${cx + sg * bw},${by + eh * .1}
      Q${cx - sg * bw * .1},${by - eh * .35 + 10 * bk} ${cx - sg * bw * .9},${by + eh * .25 + 6 * bk}Z" fill="${L.grey > .2 ? shade(hairCol(L), .7) : shade(L.hair, .9)}"/>`;
  }
  // нос
  const ny = H * .2;
  s += `<path d="M${-W * .05},${ny} Q0,${ny + H * .04} ${W * .05},${ny}" fill="none" stroke="${shade(L.skin, .66)}" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="${-W * .015}" cy="${ny - H * .05}" rx="${W * .025}" ry="${H * .035}" fill="#fff" fill-opacity=".22"/>`;
  // усы
  if (L.mustache) s += `<path d="M${-W * .16},${H * .29} Q0,${H * .2} ${W * .16},${H * .29} Q${W * .08},${H * .27} 0,${H * .275} Q${-W * .08},${H * .27} ${-W * .16},${H * .29}Z" fill="${shade(hairCol(L), .8)}"/>`;
  // рот
  const my = H * .32, mw = W * (.1 + .03 * smile);
  if (talk > .05 || smile > .85) {
    const o = Math.max(talk, smile > .85 ? .55 : 0);
    s += `<path d="M${-mw},${my - 2} Q0,${my + H * .03} ${mw},${my - 2} Q${mw * .6},${my + H * .1 * o + 4} 0,${my + H * .11 * o + 4} Q${-mw * .6},${my + H * .1 * o + 4} ${-mw},${my - 2}Z" fill="#6b2323"/>
      <path d="M${-mw * .8},${my} Q0,${my + H * .025} ${mw * .8},${my} L${mw * .7},${my + H * .025 * o + 2} Q0,${my + H * .04 * o + 2} ${-mw * .7},${my + H * .025 * o + 2}Z" fill="#fff"/>
      <ellipse cx="0" cy="${my + H * .085 * o}" rx="${mw * .45}" ry="${H * .02 * o + 1}" fill="#d0606a"/>`;
  } else {
    s += `<path d="M${-mw},${my - smile * 3} Q0,${my + H * .045 * smile + 2} ${mw},${my - smile * 3}" fill="none" stroke="#8a3d36" stroke-width="4" stroke-linecap="round"/>
      <path d="M${-mw * .5},${my + H * .05 + smile * 2} Q0,${my + H * .065 + smile * 2} ${mw * .5},${my + H * .05 + smile * 2}" fill="none" stroke="${shade(L.skin, .75)}" stroke-width="2.5" stroke-opacity=".45" stroke-linecap="round"/>`;
  }
  // волосы спереди
  s += hairFront(L, W, H, id);
  if (L.veil) s += `<path d="M${-W * .62},${-H * .25} Q0,${-H * .78} ${W * .62},${-H * .25} L${W * .7},${H * .9} Q0,${H * 1.0} ${-W * .7},${H * .9}Z" fill="#fff" fill-opacity=".28"/>
    <path d="M${-W * .48},${-H * .36} Q0,${-H * .62} ${W * .48},${-H * .36}" fill="none" stroke="#e8c062" stroke-width="9"/>`;
  return s;
}

function sheen(d, k = .25) { return `<path d="${d}" fill="#fff" fill-opacity="${k}"/>`; }

function hairBack(L, W, H, id) {
  const f = `url(#hr${id})`;
  switch (L.hairStyle) {
    case 'mama': return `<ellipse cx="${W * .3}" cy="${-H * .38}" rx="${W * .2}" ry="${H * .17}" fill="${f}"/>`;
    case 'ponytail': return `<path d="M${W * .25},${-H * .42} C${W * .75},${-H * .55} ${W * .78},${H * .1} ${W * .6},${H * .55} C${W * .52},${H * .3} ${W * .45},${-H * .05} ${W * .25},${-H * .25}Z" fill="${f}"/>`;
    case 'pigtails': return [-1, 1].map(sg => `<path d="M${sg * W * .42},${-H * .1} C${sg * W * .78},${-H * .05} ${sg * W * .8},${H * .35} ${sg * W * .62},${H * .5} C${sg * W * .6},${H * .3} ${sg * W * .5},${H * .1} ${sg * W * .4},${H * .05}Z" fill="${f}"/>
      <circle cx="${sg * W * .47}" cy="${-H * .06}" r="${W * .06}" fill="#ff8fb0"/>`).join('');
    case 'scarf': return `<path d="M${-W * .62},${-H * .2} Q0,${-H * .85} ${W * .62},${-H * .2} L${W * .66},${H * .55} Q0,${H * .65} ${-W * .66},${H * .55}Z" fill="${L.scarf}"/>`;
    default: return '';
  }
}

function hairFront(L, W, H, id) {
  const f = `url(#hr${id})`;
  const cap = (line, puff = 1.04, side = .3) => `M${-W * .5 * puff},${H * side * .2} C${-W * .6 * puff},${-H * .74 * puff} ${W * .6 * puff},${-H * .74 * puff} ${W * .5 * puff},${H * side * .2}
      C${W * .46},${-H * .05} ${W * .4},${-H * line} ${W * .2},${-H * line} C${W * .05},${-H * (line + .03)} ${-W * .05},${-H * (line + .03)} ${-W * .2},${-H * line} C${-W * .4},${-H * line} ${-W * .46},${-H * .05} ${-W * .5 * puff},${H * side * .2}Z`;
  switch (L.hairStyle) {
    case 'batya': return `<path d="${cap(.3, 1.03, .1)}" fill="${f}"/>
      ${sheen(`M${-W * .3},${-H * .44} Q0,${-H * .53} ${W * .25},${-H * .45} Q0,${-H * .49} ${-W * .3},${-H * .44}Z`, .25)}`;
    case 'mama': return `<path d="${cap(.28, 1.05, .35)}" fill="${f}"/>
      <path d="M${-W * .48},${-H * .05} C${-W * .5},${-H * .45} ${-W * .1},${-H * .52} ${W * .2},${-H * .4} C${W * .05},${-H * .33} ${-W * .25},${-H * .3} ${-W * .4},${-H * .02}Z" fill="${f}"/>
      ${sheen(`M${-W * .35},${-H * .35} Q${-W * .1},${-H * .5} ${W * .15},${-H * .42} Q${-W * .1},${-H * .45} ${-W * .35},${-H * .35}Z`, .3)}`;
    case 'ponytail': return `<path d="${cap(.32, 1.04, .25)}" fill="${f}"/>
      <path d="M${-W * .1},${-H * .47} C${-W * .3},${-H * .4} ${-W * .45},${-H * .2} ${-W * .47},${H * .05} C${-W * .42},${-H * .15} ${-W * .3},${-H * .3} ${-W * .05},${-H * .34}Z" fill="${f}"/>
      <path d="M${-W * .43},${-H * .05} q${-W * .03},${H * .18} ${W * .02},${H * .3}" stroke="${hairCol(L)}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${sheen(`M${-W * .28},${-H * .42} Q0,${-H * .54} ${W * .28},${-H * .42} Q0,${-H * .48} ${-W * .28},${-H * .42}Z`, .28)}`;
    case 'pigtails': return `<path d="${cap(.25, 1.04, .2)}" fill="${f}"/>
      <path d="M0,${-H * .48} L0,${-H * .3}" stroke="${shade(L.skin, .9)}" stroke-width="3"/>
      ${sheen(`M${-W * .3},${-H * .4} Q0,${-H * .52} ${W * .3},${-H * .4} Q0,${-H * .46} ${-W * .3},${-H * .4}Z`, .28)}`;
    case 'quiff': return `<path d="${cap(.3, 1.04, .05)}" fill="${f}"/>
      <path d="M${-W * .38},${-H * .3} C${-W * .4},${-H * .62} ${W * .2},${-H * .72} ${W * .42},${-H * .4} C${W * .2},${-H * .5} ${-W * .1},${-H * .48} ${-W * .38},${-H * .3}Z" fill="${f}"/>
      ${sheen(`M${-W * .2},${-H * .52} Q${W * .05},${-H * .64} ${W * .3},${-H * .47} Q${W * .05},${-H * .57} ${-W * .2},${-H * .52}Z`, .3)}`;
    case 'textured': return `<path d="${cap(.3, 1.05, .05)}" fill="${f}"/>
      <path d="M${-W * .42},${-H * .28} l${W * .08},${-H * .22} l${W * .06},${H * .12} l${W * .1},${-H * .2} l${W * .06},${H * .14} l${W * .12},${-H * .16} l${W * .04},${H * .14} l${W * .14},${-H * .08} l${-W * .02},${H * .18}Z" fill="${f}"/>
      ${sheen(`M${-W * .25},${-H * .48} Q0,${-H * .58} ${W * .25},${-H * .48} Q0,${-H * .53} ${-W * .25},${-H * .48}Z`, .25)}`;
    case 'kidspiky': return `<path d="${cap(.3, 1.06, .1)}" fill="${f}"/>
      <path d="M${-W * .3},${-H * .45} l${-W * .05},${-H * .12} l${W * .14},${H * .06} l${W * .05},${-H * .12} l${W * .1},${H * .1} l${W * .12},${-H * .1} l${W * .02},${H * .12}Z" fill="${f}"/>
      ${sheen(`M${-W * .25},${-H * .45} Q0,${-H * .56} ${W * .25},${-H * .45} Q0,${-H * .5} ${-W * .25},${-H * .45}Z`, .25)}`;
    case 'bangs': { // густая чёлка прядями
      let p = `<path d="${cap(.12, 1.07, .25)}" fill="${f}"/>`;
      for (let i = -3; i <= 3; i++) p += `<path d="M${i * W * .12 - W * .07},${-H * .25} Q${i * W * .12},${-H * .02} ${i * W * .12 + W * .08},${-H * .25}Z" fill="${f}"/>`;
      return p + sheen(`M${-W * .3},${-H * .4} Q0,${-H * .53} ${W * .3},${-H * .4} Q0,${-H * .46} ${-W * .3},${-H * .4}Z`, .3);
    }
    case 'topknot': return `<path d="${cap(.3, 1.03, .2)}" fill="${f}"/>
      <ellipse cx="0" cy="${-H * .6}" rx="${W * .14}" ry="${H * .1}" fill="${f}"/>
      <ellipse cx="0" cy="${-H * .5}" rx="${W * .09}" ry="${H * .03}" fill="#ff6fa0"/>
      <path d="M${-W * .1},${-H * .3} q${W * .05},${H * .08} ${W * .1},${H * .02}" stroke="${hairCol(L)}" stroke-width="5" fill="none"/>`;
    case 'babyswirl': return `<path d="${cap(.38, 1.0, -.1)}" fill="${f}" fill-opacity=".9"/>
      <path d="M${W * .05},${-H * .36} q${W * .08},${H * .05} ${W * .02},${H * .1} q${-W * .06},${H * .03} ${-W * .06},${-H * .03}" stroke="${hairCol(L)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'babyfuzz': return `<path d="${cap(.4, .98, -.2)}" fill="${f}" fill-opacity=".75"/>
      <path d="M${-W * .02},${-H * .42} q${W * .05},${H * .06} ${-W * .02},${H * .09}" stroke="${hairCol(L)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'cap': return `<path d="${cap(.32, 1.03, .1)}" fill="${f}"/>
      <path d="M${-W * .53},${-H * .25} C${-W * .55},${-H * .62} ${W * .55},${-H * .62} ${W * .53},${-H * .25}Z" fill="#4a4a52"/>
      <path d="M${-W * .2},${-H * .26} Q${W * .2},${-H * .32} ${W * .62},${-H * .2} Q${W * .2},${-H * .18} ${-W * .2},${-H * .22}Z" fill="#3a3a42"/>`;
    case 'telpek': return `<path d="${cap(.32, 1.03, .1)}" fill="${f}"/>
      <path d="M${-W * .56},${-H * .25} C${-W * .7},${-H * .95} ${W * .7},${-H * .95} ${W * .56},${-H * .25} Q0,${-H * .3} ${-W * .56},${-H * .25}Z" fill="#f2eee6"/>
      ${[-.4, -.2, 0, .2, .4].map(k => `<path d="M${W * k},${-H * .3} q${W * .05},${-H * .25} 0,${-H * .5}" stroke="#d8d2c6" stroke-width="5" fill="none"/>`).join('')}`;
    case 'scarf': return `<path d="M${-W * .56},${-H * .1} C${-W * .62},${-H * .75} ${W * .62},${-H * .75} ${W * .56},${-H * .1} C${W * .45},${-H * .35} ${-W * .45},${-H * .35} ${-W * .56},${-H * .1}Z" fill="${L.scarf}"/>
      <path d="M${-W * .4},${-H * .42} Q0,${-H * .55} ${W * .4},${-H * .42}" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none"/>`;
  }
  return '';
}

// ---------- туловище ----------
function torso(L, B, id, top, hip) {
  const sw = B.sw, hw = B.hw;
  let s = '';
  if (L.dress || L.coat) {
    const hem = hip + B.leg * .55;
    const col = L.coat ? `url(#tp${id})` : `url(#dr${id})`;
    if (L.coat) s += `<path d="M${-sw * .5},${top + 25} Q${-sw * .55},${top} ${-sw * .3},${top} L${sw * .3},${top} Q${sw * .55},${top} ${sw * .5},${top + 25} L${hw * .95},${hem} L${-hw * .95},${hem}Z" fill="url(#dr${id})"/>`;
    s += `<path d="M${-sw * .5},${top + 25} Q${-sw * .55},${top} ${-sw * .3},${top} L${sw * .3},${top} Q${sw * .55},${top} ${sw * .5},${top + 25}
      L${sw * .42},${hip - 20} C${hw * .9},${hip + 20} ${hw * 1.1},${hem - 30} ${hw * 1.12},${hem} Q0,${hem + 16} ${-hw * 1.12},${hem} C${-hw * 1.1},${hem - 30} ${-hw * .9},${hip + 20} ${-sw * .42},${hip - 20}Z" fill="${col}"/>`;
    if (L.coat) s += `<path d="M0,${top + 10} L0,${hem}" stroke="#cfcfc8" stroke-width="3"/><path d="M${-sw * .25},${top} L0,${top + 60} L${sw * .25},${top}" fill="none" stroke="#cfcfc8" stroke-width="4"/>
      <rect x="${sw * .12}" y="${top + 70}" width="${sw * .22}" height="${sw * .16}" rx="4" fill="#e9e9e2"/><path d="M${sw * .18},${top + 72} v-14" stroke="#3b6fb5" stroke-width="4"/>`;
    s += `<clipPath id="dc${id}"><path d="M${-sw * .5},${top + 25} Q${-sw * .55},${top} ${-sw * .3},${top} L${sw * .3},${top} Q${sw * .55},${top} ${sw * .5},${top + 25} L${sw * .42},${hip - 20} C${hw * .9},${hip + 20} ${hw * 1.1},${hem - 30} ${hw * 1.12},${hem} Q0,${hem + 16} ${-hw * 1.12},${hem} C${-hw * 1.1},${hem - 30} ${-hw * .9},${hip + 20} ${-sw * .42},${hip - 20}Z"/></clipPath><g clip-path="url(#dc${id})">`;
    if (!L.coat && L.topPattern === 'swirl') for (let i = 0; i < 26; i++) {
      const x = Math.sin(i * 12.9) * hw * .8, y = top + 30 + ((i * 37) % (hem - top - 40)), r = 8 + (i % 4) * 4;
      s += `<path d="M${x - r},${y} a${r},${r} 0 1,1 ${r},${r}" fill="none" stroke="#e8e6f0" stroke-opacity=".55" stroke-width="3"/>`;
    }
    if (!L.coat && L.topPattern === 'atlas') for (let i = -3; i <= 3; i++) s += `<path d="M${i * hw * .26},${top + 10} Q${i * hw * .26 + 12},${(top + hem) / 2} ${i * hw * .34},${hem}" stroke="#2d6b3a" stroke-width="7" fill="none"/>`;
    if (!L.coat && L.topPattern === 'bride') {
      s += `<path d="M${-sw * .3},${top + 4} L0,${top + 70} L${sw * .3},${top + 4}" fill="none" stroke="#e8c062" stroke-width="6"/>`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${-hw * .7 + i * hw * .35}" cy="${hem - 18}" r="7" fill="#e8c062"/>`;
      s += `<path d="M${-hw * 1.08},${hem - 34} Q0,${hem - 18} ${hw * 1.08},${hem - 34}" stroke="#e8c062" stroke-width="5" fill="none"/>`;
    }
    return s + '</g>';
  }
  s += `<path d="M${-sw * .5},${top + 28} Q${-sw * .55},${top} ${-sw * .28},${top} L${sw * .28},${top} Q${sw * .55},${top} ${sw * .5},${top + 28}
    L${hw * .55},${hip + 8} Q0,${hip + 18} ${-hw * .55},${hip + 8}Z" fill="url(#tp${id})"/>`;
  switch (L.topPattern) {
    case 'track': // спортивка бати с белым орнаментом
      s += `<path d="M0,${top + 4} L0,${hip + 12}" stroke="${shade(L.top, .65)}" stroke-width="4"/>`;
      for (const sg of [-1, 1]) s += `<path d="M${sg * 10},${top + 30} q${sg * 30},${-22} ${sg * 52},${4} q${-sg * 18},${8} ${-sg * 10},${30} q${-sg * 14},${-16} ${-sg * 42},${-6}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
        <circle cx="${sg * 38}" cy="${top + 58}" r="10" fill="none" stroke="#fff" stroke-width="5"/>`;
      s += `<path d="M${-sw * .28},${top} Q0,${top + 22} ${sw * .28},${top}" fill="none" stroke="#fff" stroke-width="6"/>`;
      break;
    case 'stripes': // олимпийка брата
      s += `<path d="M0,${top + 4} L0,${hip + 12}" stroke="#cfcfcf" stroke-width="4"/>
        <path d="M${-sw * .5},${top + 60} L${-sw * .08},${top + 105} L${-sw * .08},${top + 122} L${-sw * .5},${top + 82}Z" fill="#f2f2f2"/>
        <path d="M${sw * .5},${top + 60} L${sw * .08},${top + 105} L${sw * .08},${top + 122} L${sw * .5},${top + 82}Z" fill="#f2f2f2"/>
        <path d="M${-sw * .28},${top} Q0,${top + 30} ${sw * .28},${top}" fill="#7a6a62"/>`;
      break;
    case 'suit':
      s += `<path d="M${-sw * .26},${top} L0,${top + 90} L${sw * .26},${top}Z" fill="#fafafa"/>
        <path d="M-9,${top + 12} L9,${top + 12} L6,${top + 95} L0,${top + 108} L-6,${top + 95}Z" fill="${L.tie}"/>
        <path d="M${-sw * .3},${top} L${-sw * .05},${top + 100} L${-sw * .18},${top + 40}Z M${sw * .3},${top} L${sw * .05},${top + 100} L${sw * .18},${top + 40}Z" fill="${shade(L.top, .7)}"/>`;
      break;
    case 'turtleneck':
      s += `<rect x="${-sw * .2}" y="${top - 14}" width="${sw * .4}" height="22" rx="10" fill="${shade(L.top, .92)}"/>`;
      for (let y = top + 30; y < hip; y += 22) s += `<path d="M${-sw * .4},${y} Q0,${y + 5} ${sw * .4},${y}" stroke="${shade(L.top, .9)}" stroke-width="2" fill="none"/>`;
      break;
    case 'sweater':
      for (let y = top + 26; y < hip; y += 20) s += `<path d="M${-sw * .42},${y} Q0,${y + 6} ${sw * .42},${y}" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>`;
      s += `<path d="M${-sw * .25},${top} Q0,${top + 18} ${sw * .25},${top}" fill="none" stroke="${shade(L.top, .7)}" stroke-width="6"/>`;
      break;
    default:
      s += `<path d="M${-sw * .22},${top} L0,${top + 26} L${sw * .22},${top}" fill="${shade(L.top, .85)}"/>`;
  }
  if (L.bow) s += `<path d="M0,${top + 4} L-26,${top - 10} L-26,${top + 18}Z M0,${top + 4} L26,${top - 10} L26,${top + 18}Z" fill="${L.bow}"/><circle cy="${top + 4}" r="7" fill="${shade(L.bow, .8)}"/>`;
  return s;
}

// ---------- персонаж целиком ----------
// pose: { walk (фаза, рад) | null, arms: [[плечо, локоть],[..]], tilt, blink, look, smile, talk, lean, sit, hold }
function character(look, pose = {}) {
  const L = typeof look === 'string' ? LOOKS[look] : look;
  const B = BODY[L.kind];
  const id = 'c' + (UID++);
  const P = pose;
  const w = P.walk;
  const walking = w != null;
  const bob = walking ? Math.abs(Math.sin(w)) * 7 : Math.sin((P.t || 0) * 2 + (L.name || '').length) * 2;
  const sit = P.sit || 0;
  const hipY = -B.leg + bob * .3 + sit * B.leg * .45;
  const topY = hipY - B.torso - bob * .2;
  const shoulderY = topY + 22;
  let s = defsFor(L, id);
  // тень
  s += `<ellipse cx="0" cy="0" rx="${B.sw * .85}" ry="${B.sw * .13}" fill="#000" fill-opacity=".18"/>`;
  // ноги
  const legW = B.limb * 1.5;
  const legCol = L.dress && !L.pants ? `url(#skl${id})` : `url(#pt${id})`;
  const legDark = L.dress && !L.pants ? shade(L.skin, .75) : shade(L.pants || L.skin, .6);
  for (const sg of [-1, 1]) {
    let a1 = walking ? Math.sin(w) * 24 * sg : 0, a2 = walking ? Math.max(0, -Math.sin(w + .6) * sg) * 30 : 0;
    if (sit) { a1 = -80 * sit * 1 + sg * 4; a2 = 80 * sit; }
    const x = sg * B.hw * .3;
    const l1 = B.leg * .5, l2 = B.leg * .5 - legW * .3;
    const lg = limb(x, hipY, l1, l2, -a1 * (sit ? -1 : 1) * (sit ? 1 : 1), a2 * (sit ? -1 : 1), legW, legCol, legDark);
    // для сидения направим ноги вперёд (вниз-вбок незаметно во фронтальном виде): укорачиваем
    s += lg.svg;
    const [fx, fy] = lg.end;
    s += `<path d="M${fx - legW * .75},${fy + 6} Q${fx - legW * .8},${fy - legW * .55} ${fx},${fy - legW * .5} Q${fx + legW * .9},${fy - legW * .5} ${fx + legW * .95},${fy + 6}Z" fill="${L.shoes}"/>
      <path d="M${fx - legW * .5},${fy - legW * .25} Q${fx},${fy - legW * .45} ${fx + legW * .4},${fy - legW * .3}" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none"/>`;
  }
  // руки сзади (если подняты назад) — рисуем после туловища
  s += torso(L, B, id, topY, hipY);
  // шея
  s += `<rect x="${-B.headW * .1}" y="${topY - B.neck - 12}" width="${B.headW * .2}" height="${B.neck + 22}" rx="10" fill="url(#skl${id})"/>
    <ellipse cx="0" cy="${topY - 2}" rx="${B.headW * .11}" ry="7" fill="${shade(L.skin, .7)}" fill-opacity=".5"/>`;
  // руки
  const arms = P.arms || [[10, -8], [10, -8]];
  for (const [i, sg] of [[0, -1], [1, 1]]) {
    let [a1, a2] = arms[i];
    if (walking && !P.arms) { a1 = 8 - Math.sin(w) * 22 * sg; a2 = 14; }
    const x = sg * B.sw * .45;
    const sleeve = L.coat ? '#f4f4f0' : L.top;
    const lm = limb(x, shoulderY, B.torso * .52, B.torso * .5, sg * a1, sg * a2, B.limb * 1.15, sleeve, shade(sleeve, .65));
    s += lm.svg;
    s += hand(lm.end[0], lm.end[1], lm.ang, B.limb * .7, id, sg);
  }
  // голова
  const headY = topY - B.neck - B.headH * .42;
  const tilt = P.tilt != null ? P.tilt : Math.sin((P.t || 0) * 1.1 + (L.name || '').length) * 1.8;
  s += `<g transform="translate(0,${headY}) rotate(${tilt})">${head(L, B, id, P)}</g>`;
  const lean = P.lean || 0;
  return `<g transform="rotate(${lean})">${s}</g>`;
}

function charHeight(look) { const L = typeof look === 'string' ? LOOKS[look] : look; const B = BODY[L.kind]; return B.leg + B.torso + B.neck + B.headH * .92; }

if (typeof module !== 'undefined') module.exports = { character, LOOKS, BODY, guestLook, charHeight };
