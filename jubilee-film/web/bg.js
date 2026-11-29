// Фоны (SVG 1920×1080). Пол/земля на уровне ~ y=980 (там стоят персонажи).
'use strict';
const GW = 1920, GH = 1080;
let BGID = 0;
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function skyGrad(id, a, b, c) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c || b}"/></linearGradient>`;
}
function softDefs(k) {
  return `<filter id="blur${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blurL${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="shadow${k}" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#3a2410" flood-opacity=".25"/></filter>
  <radialGradient id="sun${k}"><stop offset="0" stop-color="#fff8dc"/><stop offset=".3" stop-color="#ffe3a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>`;
}
function cloud(x, y, s = 1, o = .9) {
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="0" rx="90" ry="40" fill="#fff"/><ellipse cx="60" cy="-25" rx="70" ry="50" fill="#fff"/><ellipse cx="-50" cy="-15" rx="55" ry="38" fill="#fff"/><ellipse cx="120" cy="5" rx="60" ry="32" fill="#fff"/><ellipse cx="30" cy="18" rx="120" ry="22" fill="#e9eef5"/></g>`;
}
function tree(x, y, s = 1, c = '#6fa055', k = 0) {
  const d = shadeHex(c, .72), l = shadeHex(c, 1.18);
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-14,0 Q-10,-90 -6,-170 L8,-170 Q12,-90 16,0Z" fill="#7a5638"/>
    <circle cx="0" cy="-230" r="105" fill="${d}"/><circle cx="-70" cy="-190" r="70" fill="${d}"/><circle cx="72" cy="-195" r="72" fill="${d}"/>
    <circle cx="-15" cy="-245" r="90" fill="${c}"/><circle cx="-60" cy="-205" r="58" fill="${c}"/><circle cx="55" cy="-215" r="62" fill="${c}"/>
    <circle cx="-35" cy="-275" r="48" fill="${l}"/><circle cx="25" cy="-260" r="30" fill="${l}" opacity=".7"/></g>`;
}
function shadeHex(h, k) {
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  const f = v => Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function gul(x, y, r, a = '#a8332b', b = '#f1d9a6') {
  const p = []; for (let i = 0; i < 8; i++) { const t = (22.5 + 45 * i) * Math.PI / 180; p.push(`${x + r * Math.cos(t)},${y + r * Math.sin(t)}`); }
  const q = r * .58;
  return `<polygon points="${p.join(' ')}" fill="${a}"/><polygon points="${x},${y - q} ${x + q},${y} ${x},${y + q} ${x - q},${y}" fill="${b}"/><polygon points="${x},${y - q * .5} ${x + q * .5},${y} ${x},${y + q * .5} ${x - q * .5},${y}" fill="${a}"/>`;
}
function carpet(x, y, w, h, base = '#9c2a24') {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${base}"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="none" stroke="#e9c98f" stroke-width="5"/>`;
  const n = Math.max(1, Math.round(w / 150));
  for (let i = 0; i < n; i++) s += gul(x + w * (i + .5) / n, y + h / 2, Math.min(h * .3, 50), '#5b1612', '#e9c98f');
  return s;
}
function windowFrame(x, y, w, h, sky = '#bfe0f2') {
  return `<rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" rx="8" fill="#f6efe2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky}"/>
    <rect x="${x + w / 2 - 6}" y="${y}" width="12" height="${h}" fill="#f6efe2"/><rect x="${x}" y="${y + h * .4}" width="${w}" height="10" fill="#f6efe2"/>
    <path d="M${x},${y} L${x + w * .35},${y} L${x},${y + h * .5}Z" fill="#fff" opacity=".25"/>`;
}
function blockHouse(x, w, h, col, ground = 900) {
  let s = `<rect x="${x}" y="${ground - h}" width="${w}" height="${h}" rx="6" fill="${col}"/><rect x="${x}" y="${ground - h}" width="${w}" height="14" fill="#000" opacity=".07"/>`;
  for (let wx = x + 28; wx < x + w - 50; wx += 72) for (let wy = ground - h + 40; wy < ground - 90; wy += 84) {
    s += `<rect x="${wx}" y="${wy}" width="42" height="54" rx="3" fill="#8fb3c6"/><rect x="${wx}" y="${wy}" width="42" height="18" fill="#fff" opacity=".25"/>`;
    if (rnd(wx * 3 + wy) > .75) s += `<rect x="${wx}" y="${wy}" width="42" height="54" rx="3" fill="#f3d88a" opacity=".8"/>`;
  }
  s += `<rect x="${x}" y="${ground - h}" width="${w}" height="${h}" rx="6" fill="url(#hz)" />`;
  return s;
}
function lada(x, y, col = '#d9cfa8') {
  return `<g transform="translate(${x},${y})" filter="url(#shadowB)">
    <path d="M0,-30 Q0,-80 30,-84 L80,-88 L120,-140 L260,-140 L300,-90 L360,-84 Q380,-80 380,-30Z" fill="${col}"/>
    <path d="M130,-132 L170,-132 L170,-92 L102,-92Z M182,-132 L252,-132 L285,-92 L182,-92Z" fill="#a9cde0"/>
    <rect x="0" y="-48" width="380" height="16" fill="#8a8574"/><rect x="350" y="-76" width="26" height="14" rx="4" fill="#fff6c8"/>
    ${[80, 300].map(cx => `<circle cx="${cx}" cy="-24" r="36" fill="#262626"/><circle cx="${cx}" cy="-24" r="16" fill="#bdbdbd"/>`).join('')}</g>`;
}
function person(x, y, s, col, head = '#d8a57e') { // силуэт для фона толпы
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,0 L-26,-90 Q0,-110 26,-90 L30,0Z" fill="${col}"/><circle cx="0" cy="-122" r="24" fill="${head}"/></g>`;
}

const BG = {};
function svgWrap(k, defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}"><defs>${softDefs(k)}
    <linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/></linearGradient>${defs}</defs>${body}</svg>`;
}

BG.street = () => svgWrap('B', skyGrad('sk', '#8ec5e8', '#f6dcb4'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>
  <circle cx="1600" cy="180" r="260" fill="url(#sunB)"/>
  ${cloud(300, 170, 1.1)}${cloud(1100, 120, .8, .8)}${cloud(1500, 260, .7, .7)}
  <g filter="url(#blurB)" opacity=".85">${blockHouse(-40, 460, 520, '#e7d9c2')}${blockHouse(480, 380, 440, '#dccab0')}${blockHouse(930, 520, 560, '#ebdfca')}${blockHouse(1500, 460, 480, '#ddcdb4')}</g>
  <rect x="0" y="880" width="1920" height="200" fill="#cdbfa6"/><rect x="0" y="880" width="1920" height="16" fill="#b9a98e"/>
  <path d="M0,960 L1920,960" stroke="#bfae92" stroke-width="3"/>
  ${tree(150, 900, 1.2)}${tree(1010, 900, 1.05, '#79a85c')}${tree(1830, 900, 1.25, '#6c9d52')}
  <g transform="translate(340,900)"><rect x="0" y="-70" width="300" height="16" rx="6" fill="#9b6b45"/><rect x="0" y="-110" width="300" height="14" rx="6" fill="#9b6b45"/><rect x="18" y="-56" width="12" height="56" fill="#5c4632"/><rect x="270" y="-56" width="12" height="56" fill="#5c4632"/></g>
  ${lada(1300, 905)}
  <rect width="1920" height="1080" fill="#ffcf8a" opacity=".08"/>`);

BG.hospitalExt = () => svgWrap('B', skyGrad('sk', '#9ccbe9', '#f8e2bf'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>${cloud(260, 150)}${cloud(1500, 200, 1.2, .8)}
  <circle cx="300" cy="140" r="200" fill="url(#sunB)"/>
  <g filter="url(#shadowB)"><rect x="340" y="300" width="1240" height="600" rx="10" fill="#f4efe4"/>
  <rect x="320" y="270" width="1280" height="40" rx="8" fill="#c8574b"/></g>
  ${Array.from({ length: 9 }, (_, i) => [0, 1].map(j => `<rect x="${400 + i * 130}" y="${360 + j * 190}" width="80" height="120" rx="6" fill="#9cc2d6"/><rect x="${400 + i * 130}" y="${360 + j * 190}" width="80" height="34" fill="#fff" opacity=".3"/>`).join('')).join('')}
  <rect x="840" y="660" width="240" height="240" rx="10" fill="#8a5d3c"/><rect x="858" y="676" width="98" height="224" fill="#b4d6e6"/><rect x="964" y="676" width="98" height="224" fill="#b4d6e6"/>
  <rect x="760" y="560" width="400" height="80" rx="14" fill="#fff" stroke="#c8574b" stroke-width="6"/>
  <text x="960" y="616" font-family="Nunito" font-weight="800" font-size="50" text-anchor="middle" fill="#c8574b">БОЛЬНИЦА</text>
  <rect x="935" y="330" width="50" height="130" rx="8" fill="#d8453b"/><rect x="895" y="370" width="130" height="50" rx="8" fill="#d8453b"/>
  <rect x="0" y="900" width="1920" height="180" fill="#d2c4ab"/>
  ${tree(160, 910, 1.3)}${tree(1770, 910, 1.3, '#79a85c')}`);

BG.hospitalInt = () => svgWrap('B', '', `
  <rect width="1920" height="1080" fill="#eef3ec"/><rect y="520" width="1920" height="420" fill="#b9d8c9"/>
  ${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 80},520 V940" stroke="#a6c9b8" stroke-width="2"/>`).join('')}
  <rect y="510" width="1920" height="14" fill="#9cc2b0"/>
  <rect y="940" width="1920" height="140" fill="#d9c7a5"/>
  ${windowFrame(130, 140, 420, 320)}${tree(330, 470, .6)}
  <g filter="url(#shadowB)"><rect x="1460" y="200" width="360" height="740" rx="10" fill="#fbfbf8"/></g>
  ${[0, 1, 2, 3, 4].map(j => `<path d="M1470,${320 + j * 130} H1810" stroke="#ddd" stroke-width="5"/>` + Array.from({ length: 6 }, (_, k) => `<rect x="${1490 + k * 52}" y="${255 + j * 130}" width="34" height="60" rx="8" fill="${['#e87d6f', '#6fa3d8', '#f2cf6b', '#88c18a'][(j + k) % 4]}"/>`).join('')).join('')}
  <rect x="1615" y="150" width="40" height="40" fill="#d8453b"/><rect x="1600" y="162" width="70" height="16" fill="#d8453b"/>
  <g filter="url(#shadowB)"><rect x="980" y="680" width="420" height="260" rx="14" fill="#c99a6c"/><rect x="960" y="660" width="460" height="34" rx="8" fill="#a87a50"/></g>
  <rect x="1040" y="604" width="110" height="60" rx="4" fill="#fff"/><circle cx="1330" cy="620" r="40" fill="#7fb36a"/><rect x="1312" y="640" width="36" height="24" fill="#a8663e"/>
  <rect x="660" y="170" width="220" height="280" rx="6" fill="#fffaf0" stroke="#ccc" stroke-width="3"/>
  <text x="770" y="230" font-family="Nunito" font-weight="800" font-size="34" text-anchor="middle" fill="#3b6fb5">Будьте</text><text x="770" y="270" font-family="Nunito" font-weight="800" font-size="34" text-anchor="middle" fill="#3b6fb5">здоровы!</text>
  <circle cx="770" cy="360" r="55" fill="#f3d3b5"/><path d="M745,365 Q770,390 795,365" stroke="#8a3d36" stroke-width="5" fill="none"/>`);

BG.park = () => svgWrap('B', skyGrad('sk', '#a6d2ea', '#fbe6c3'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>${cloud(900, 150, 1.2)}<circle cx="1500" cy="200" r="240" fill="url(#sunB)"/>
  <ellipse cx="400" cy="900" rx="900" ry="260" fill="#9cc27a" filter="url(#blurB)"/><ellipse cx="1500" cy="920" rx="900" ry="240" fill="#8db86d" filter="url(#blurB)"/>
  <rect y="900" width="1920" height="180" fill="#a2c77e"/>
  <path d="M760,1080 L1160,1080 L1010,900 L910,900Z" fill="#e8d6b0"/>
  ${tree(120, 920, 1.3)}${tree(430, 905, 1.0, '#7aac5c')}${tree(1500, 915, 1.35, '#6c9d52')}${tree(1820, 905, 1.1)}
  <ellipse cx="1280" cy="880" rx="140" ry="36" fill="#9fcbe0" stroke="#e6dfd2" stroke-width="12"/><path d="M1280,870 Q1270,800 1280,780 Q1290,800 1280,870" fill="#cfe8f3"/>
  <g transform="translate(560,925)"><rect x="0" y="-72" width="320" height="18" rx="6" fill="#9b6b45"/><rect x="0" y="-118" width="320" height="16" rx="6" fill="#9b6b45"/><rect x="18" y="-58" width="12" height="58" fill="#5c4632"/><rect x="290" y="-58" width="12" height="58" fill="#5c4632"/></g>
  ${Array.from({ length: 70 }, (_, i) => `<circle cx="${rnd(i) * 1920}" cy="${920 + rnd(i + 99) * 150}" r="${5 + rnd(i + 7) * 5}" fill="${['#f28b8b', '#f7d76b', '#fff'][i % 3]}"/>`).join('')}`);

BG.chaikhana = () => svgWrap('B', skyGrad('sk', '#f3c58f', '#fbe2bd'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>
  <rect width="1920" height="130" fill="#8a5434"/>${Array.from({ length: 15 }, (_, i) => gul(70 + i * 135, 65, 34)).join('')}
  ${[100, 700, 1220, 1820].map(x => `<rect x="${x - 22}" y="130" width="44" height="800" fill="#9a6440"/><rect x="${x - 22}" y="130" width="12" height="800" fill="#fff" opacity=".12"/>`).join('')}
  ${Array.from({ length: 160 }, (_, i) => `<ellipse cx="${rnd(i) * 1920}" cy="${135 + rnd(i + 3) * 120}" rx="28" ry="20" fill="${['#78a95a', '#5f9148', '#8cbc66'][i % 3]}"/>`).join('')}
  ${Array.from({ length: 12 }, (_, i) => `<circle cx="${80 + i * 160}" cy="${250 + rnd(i) * 20}" r="10" fill="#ffd98a"/><circle cx="${80 + i * 160}" cy="${250 + rnd(i) * 20}" r="26" fill="#ffd98a" opacity=".3"/>`).join('')}
  <rect y="920" width="1920" height="160" fill="#d7b88f"/>
  <g filter="url(#shadowB)"><rect x="540" y="740" width="840" height="56" fill="#8a5434"/><rect x="560" y="796" width="34" height="130" fill="#6b3f26"/><rect x="1326" y="796" width="34" height="130" fill="#6b3f26"/>
  ${carpet(560, 700, 800, 50)}</g>
  <g transform="translate(940,660)"><ellipse cx="0" cy="0" rx="46" ry="40" fill="#fafafa" stroke="#2f5fa8" stroke-width="5"/><path d="M40,-10 L80,-34" stroke="#2f5fa8" stroke-width="9" stroke-linecap="round"/><ellipse cx="0" cy="-40" rx="16" ry="8" fill="#2f5fa8"/></g>
  ${[1040, 1100].map(x => `<path d="M${x},680 a26,22 0 0,0 52,0Z" fill="#fafafa" stroke="#2f5fa8" stroke-width="4"/>`).join('')}
  <ellipse cx="830" cy="690" rx="44" ry="16" fill="#d79a52"/><ellipse cx="830" cy="684" rx="30" ry="9" fill="#e9b56c"/>`);

BG.sunset = () => svgWrap('B', skyGrad('sk', '#f29e7c', '#ffd79a', '#ffe7b8'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>
  <circle cx="960" cy="690" r="420" fill="url(#sunB)"/><circle cx="960" cy="690" r="130" fill="#fff1c4"/>
  ${[['#d98a73', 700], ['#bd6f63', 780], ['#97575a', 860]].map(([c, y], i) => `<path d="M0,${y} ${Array.from({ length: 50 }, (_, k) => `L${k * 40},${y + 30 * Math.sin(k / (3 + i) + i)}`).join(' ')} L1920,1080 L0,1080Z" fill="${c}"/>`).join('')}
  <rect y="940" width="1920" height="140" fill="#7c4650"/>`);

BG.toy = (night = true) => svgWrap('B', skyGrad('sk', night ? '#2a2a52' : '#9ccbe9', night ? '#7a4a6a' : '#f8e2bf'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>
  ${night ? Array.from({ length: 60 }, (_, i) => `<circle cx="${rnd(i) * 1920}" cy="${rnd(i + 50) * 300}" r="${1 + rnd(i + 3) * 2}" fill="#fff" opacity=".8"/>`).join('') : ''}
  <path d="M-50,420 Q960,260 1970,420 L1970,470 Q960,320 -50,470Z" fill="#f2e6cf"/>
  ${Array.from({ length: 4 }, (_, j) => `<path d="M0,${250 + j * 40} Q960,${330 + j * 40} 1920,${250 + j * 40}" stroke="#4a3a2a" stroke-width="2" fill="none"/>` + Array.from({ length: 30 }, (_, i) => { const x = i * 66 + 10, y = 250 + j * 40 + 80 * Math.sin(Math.PI * x / 1920) - 0; return `<circle cx="${x}" cy="${y + 2}" r="7" fill="${['#ffd76a', '#ff9a6a', '#fff2b0'][(i + j) % 3]}"/><circle cx="${x}" cy="${y + 2}" r="18" fill="#ffd76a" opacity=".25"/>`; }).join('')).join('')}
  <rect y="560" width="1920" height="520" fill="#6b3a2e"/>
  ${carpet(0, 600, 1920, 120, '#8c2420')}
  ${[0, 1, 2].map(r => `<g filter="url(#shadowB)"><rect x="${-40}" y="${640 + r * 110}" width="2000" height="40" rx="10" fill="#f6ecd8"/></g>` + Array.from({ length: 26 }, (_, i) => `<ellipse cx="${40 + i * 75}" cy="${650 + r * 110}" rx="24" ry="9" fill="#e9b56c"/><ellipse cx="${40 + i * 75}" cy="${646 + r * 110}" rx="16" ry="5" fill="#f3d39a"/>`).join('')).join('')}
  ${Array.from({ length: 70 }, (_, i) => person(rnd(i * 3) * 1920, 640 + ((i % 3) * 110) - 2, .55 + (i % 3) * .08, ['#8c2420', '#2e6b4f', '#2a2a33', '#7b2f6b', '#c9772b', '#284f8f'][i % 6], ['#c98e66', '#e2b38f', '#d39b74'][i % 3])).join('')}
  <rect y="980" width="1920" height="100" fill="#5a2e24"/>`);

BG.home = () => svgWrap('B', '', `
  <rect width="1920" height="1080" fill="#cfe6c8"/><rect y="0" width="1920" height="70" fill="#bcd8b4"/>
  ${windowFrame(1350, 180, 380, 330, '#cfe6f2')}<rect x="1320" y="160" width="60" height="420" fill="#d8a7a0" opacity=".8"/><rect x="1700" y="160" width="60" height="420" fill="#d8a7a0" opacity=".8"/>
  ${carpet(300, 150, 760, 440, '#8f2a22')}
  <rect y="900" width="1920" height="180" fill="#8a4a3a"/>${carpet(150, 920, 1620, 150, '#a33a2c')}
  <g filter="url(#shadowB)"><path d="M380,900 L380,700 Q380,640 440,640 L1000,640 Q1060,640 1060,700 L1060,900Z" fill="#efe0bd"/>
  <rect x="330" y="700" width="90" height="200" rx="40" fill="#e6d3aa"/><rect x="1020" y="700" width="90" height="200" rx="40" fill="#e6d3aa"/>
  <rect x="420" y="780" width="600" height="80" rx="20" fill="#f4e8cc"/></g>
  <circle cx="1220" cy="120" r="30" fill="#e8c062"/><path d="M1220,150 V230" stroke="#c9a04a" stroke-width="4"/><circle cx="1220" cy="250" r="22" fill="#e8c062"/>`);

BG.homeNight = () => BG.home().replace('#cfe6f2', '#2b3a66').replace('#cfe6c8', '#b9cbb2');

BG.beshik = () => svgWrap('B', '', `
  <rect width="1920" height="1080" fill="#f1e4c8"/><rect y="0" width="1920" height="200" fill="#e7d4ae"/>
  ${carpet(200, 130, 1520, 420, '#8f2a22')}
  <rect y="880" width="1920" height="200" fill="#8a4a3a"/>${carpet(100, 900, 1720, 170, '#a33a2c')}
  <g transform="translate(960,880)" filter="url(#shadowB)">
    <path d="M-260,0 Q-260,-60 -230,-90 L230,-90 Q260,-60 260,0" fill="none" stroke="#8a5434" stroke-width="16"/>
    <path d="M-240,-90 Q0,-20 240,-90 L230,-190 L-230,-190Z" fill="#c9773a"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${-220 + i * 55}" y="-190" width="10" height="100" fill="#8a5434"/>`).join('')}
    <path d="M-230,-190 Q0,-260 230,-190" fill="none" stroke="#8a5434" stroke-width="18"/>
    <path d="M-240,-150 L240,-150" stroke="#e8c062" stroke-width="10"/></g>`);

BG.school = () => svgWrap('B', skyGrad('sk', '#a6d2ea', '#fbe6c3'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>${cloud(500, 140)}${cloud(1400, 110, .9)}
  ${[[90, '11', '#e9d2a6'], [1150, '17', '#cfe0ea']].map(([x, n, c]) => `<g filter="url(#shadowB)"><rect x="${x}" y="360" width="680" height="540" rx="10" fill="${c}"/><rect x="${x - 20}" y="330" width="720" height="40" rx="8" fill="#b65a44"/></g>
    ${Array.from({ length: 5 }, (_, i) => [0, 1].map(j => `<rect x="${x + 40 + i * 128}" y="${420 + j * 170}" width="88" height="120" rx="6" fill="#9cc2d6"/>`).join('')).join('')}
    <rect x="${x + 270}" y="740" width="140" height="160" rx="8" fill="#8a5d3c"/>
    <g><rect x="${x + 200}" y="370" width="280" height="96" rx="16" fill="#fff" stroke="#3a6fb5" stroke-width="6"/><text x="${x + 340}" y="438" font-family="Nunito" font-weight="800" font-size="56" text-anchor="middle" fill="#3a6fb5">Школа №${n}</text></g>`).join('')}
  <rect y="900" width="1920" height="180" fill="#c9bfa8"/>
  <path d="M440,900 C700,1000 1200,860 1490,900" stroke="#efe6d2" stroke-width="60" fill="none" stroke-linecap="round"/>
  ${tree(960, 900, 1.1)}`);

BG.workshop = () => svgWrap('B', '', `
  <rect width="1920" height="1080" fill="#6e6255"/><rect width="1920" height="560" fill="#7d7062"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 170}" y="0" width="8" height="560" fill="#5f5448"/>`).join('')}
  <rect x="120" y="130" width="560" height="300" rx="8" fill="#9a8466"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${170 + i * 58},170 v${60 + (i % 3) * 30}" stroke="#3e3e44" stroke-width="10" stroke-linecap="round"/><circle cx="${170 + i * 58}" cy="${240 + (i % 3) * 30}" r="${10 + (i % 2) * 6}" fill="#9a9aa4"/>`).join('')}
  <circle cx="1000" cy="90" r="40" fill="#fff4c0"/><path d="M1000,0 V50" stroke="#333" stroke-width="5"/><path d="M800,1080 L1000,130 L1200,1080Z" fill="#fff4c0" opacity=".12"/>
  <rect y="900" width="1920" height="180" fill="#4e463e"/>
  <g filter="url(#shadowB)"><rect x="1250" y="680" width="560" height="40" rx="6" fill="#8a6a4a"/><rect x="1270" y="720" width="30" height="180" fill="#5a4432"/><rect x="1760" y="720" width="30" height="180" fill="#5a4432"/></g>
  <g transform="translate(1420,640)"><circle r="70" fill="#d8dde3"/><circle r="52" fill="#f2f5f8"/><circle r="18" fill="#9aa3ad"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${36 * Math.cos(i * .785)}" cy="${36 * Math.sin(i * .785)}" r="6" fill="#9aa3ad"/>`).join('')}<path d="M-40,-40 L-10,-55" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>
  <g transform="translate(1660,650)"><rect x="-60" y="-12" width="120" height="24" rx="12" fill="#cfd5da"/><rect x="-50" y="-8" width="40" height="8" fill="#fff"/></g>`);

BG.truck = () => svgWrap('B', skyGrad('sk', '#9ccbe9', '#f8e2bf'), `
  <rect width="1920" height="1080" fill="url(#sk)"/><circle cx="1500" cy="200" r="240" fill="url(#sunB)"/>
  <rect y="880" width="1920" height="200" fill="#a79a86"/>
  <g filter="url(#shadowB)"><rect x="60" y="420" width="1050" height="380" rx="10" fill="#e9e2d4"/>
  <rect x="1110" y="520" width="380" height="280" rx="30" fill="#c8574b"/><rect x="1160" y="560" width="240" height="120" rx="12" fill="#a9cde0"/><rect x="1450" y="700" width="60" height="60" rx="10" fill="#f6e6a8"/></g>
  ${[260, 460, 900, 1340].map(x => `<g transform="translate(${x},820)"><circle r="92" fill="#2a2a2a"/><circle r="62" fill="#e9eef2"/><circle r="56" fill="url(#chr)"/><circle r="18" fill="#8d97a1"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${40 * Math.cos(i * .628)}" cy="${40 * Math.sin(i * .628)}" r="6" fill="#8d97a1"/>`).join('')}<path d="M-40,-36 Q-20,-52 6,-56" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/></g>`).join('')}`.replace('<rect width', '<radialGradient id="chr" cx="35%" cy="30%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd6dc"/><stop offset="1" stop-color="#8d97a1"/></radialGradient><rect width'));

BG.kupe = () => svgWrap('B', skyGrad('ks', '#a8d4ee', '#fbe3c0'), `
  <rect width="1920" height="1080" fill="#7a5a44"/>
  <g id="win"><rect x="560" y="140" width="800" height="440" rx="30" fill="url(#ks)"/>
    <g id="par" clip-path="url(#wc)">${Array.from({ length: 12 }, (_, i) => `<path d="M${560 + i * 200},520 Q${640 + i * 200},${430 + rnd(i) * 40} ${760 + i * 200},520Z" fill="#e3c48f"/>`).join('')}${Array.from({ length: 16 }, (_, i) => `<rect x="${560 + i * 160}" y="380" width="6" height="150" fill="#6b5a48"/>`).join('')}</g>
    <rect x="560" y="140" width="800" height="440" rx="30" fill="none" stroke="#d8d0c2" stroke-width="26"/></g>
  <clipPath id="wc"><rect x="560" y="140" width="800" height="440" rx="30"/></clipPath>
  <rect x="660" y="600" width="600" height="40" rx="8" fill="#e2d7c4"/><rect x="900" y="640" width="120" height="300" fill="#5a4030"/>
  <ellipse cx="760" cy="590" rx="30" ry="12" fill="#c98e4a"/><rect x="1100" y="560" width="40" height="40" rx="6" fill="#fff" opacity=".8"/>
  <g filter="url(#shadowB)"><rect x="0" y="560" width="560" height="380" rx="20" fill="#8e3f3a"/><rect x="1360" y="560" width="560" height="380" rx="20" fill="#8e3f3a"/>
  <rect x="0" y="180" width="520" height="40" fill="#8e3f3a"/><rect x="1400" y="180" width="520" height="40" fill="#8e3f3a"/></g>
  <rect y="940" width="1920" height="140" fill="#5d4535"/>`);

BG.sea = () => svgWrap('B', skyGrad('sk', '#7fc3ea', '#e9f6fb'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>${cloud(300, 160)}${cloud(1300, 120, 1.1)}<circle cx="1600" cy="180" r="260" fill="url(#sunB)"/>
  <rect y="520" width="1920" height="260" fill="#2f9cc4"/><rect y="520" width="1920" height="60" fill="#58b8d8"/>
  ${Array.from({ length: 30 }, (_, i) => `<path d="M${rnd(i) * 1920},${560 + rnd(i + 9) * 200} q20,-8 40,0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`).join('')}
  <path d="M0,770 Q480,730 960,770 T1920,760 L1920,1080 L0,1080Z" fill="#f1dcae"/><path d="M0,770 Q480,730 960,770 T1920,760" stroke="#fff" stroke-width="10" fill="none" opacity=".8"/>
  <g transform="translate(1600,900)"><path d="M0,0 L10,-300" stroke="#8a6a4a" stroke-width="10"/><path d="M-180,-260 Q10,-380 200,-260 Q10,-300 -180,-260Z" fill="#e85a4f"/></g>`);

BG.station = () => svgWrap('B', skyGrad('sk', '#c7d9e8', '#f3e6d0'), `
  <rect width="1920" height="1080" fill="url(#sk)"/>
  <rect y="0" width="1920" height="90" fill="#d9dde2"/><rect y="90" width="1920" height="700" fill="#eef0f2"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${60 + i * 320}" y="160" width="240" height="420" rx="10" fill="#a9cbe0"/><path d="M${60 + i * 320},160 l120,0 l-120,200Z" fill="#fff" opacity=".3"/>`).join('')}
  <path d="M800,330 l80,-40 l60,10 l140,-20 l20,10 l-140,40 l-40,60 l-20,0 l20,-50 l-60,10 l-20,30 l-20,0Z" fill="#4c6a8a" opacity=".7"/>
  <rect x="660" y="620" width="600" height="90" rx="10" fill="#2a3240"/><text x="960" y="680" font-family="Nunito" font-weight="800" font-size="46" text-anchor="middle" fill="#ffcf5a">ВЫЛЕТ · DUBAI</text>
  <rect y="900" width="1920" height="180" fill="#cfc8bc"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 170}" y="900" width="168" height="180" fill="#fff" opacity="${i % 2 ? .08 : 0}"/>`).join('')}`);

BG.emptyRoom = () => svgWrap('B', '', `
  <rect width="1920" height="1080" fill="#e9dcc3"/>
  ${windowFrame(1400, 200, 340, 330, '#f1c89a')}<path d="M1400,530 L1000,1080 L1500,1080 L1740,530Z" fill="#ffd9a0" opacity=".2"/>
  <rect y="900" width="1920" height="180" fill="#8a4a3a"/>${carpet(260, 920, 1400, 140, '#a33a2c')}
  <g id="frames"></g>`);

BG.garden = () => svgWrap('B', skyGrad('sk', '#f6b98a', '#fde3b6', '#fff0cc'), `
  <rect width="1920" height="1080" fill="url(#sk)"/><circle cx="960" cy="560" r="480" fill="url(#sunB)"/>
  ${Array.from({ length: 24 }, (_, i) => `<circle cx="${rnd(i) * 1920}" cy="${rnd(i + 30) * 500 + 100}" r="${8 + rnd(i + 2) * 20}" fill="#fff6d8" opacity="${.15 + rnd(i + 5) * .25}"/>`).join('')}
  ${tree(160, 920, 1.5, '#7aa65a')}${tree(1760, 920, 1.5, '#6c9d52')}
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${120 + i * 150},400 Q${195 + i * 150},430 ${270 + i * 150},400" stroke="#4a3a2a" stroke-width="2" fill="none"/><circle cx="${195 + i * 150}" cy="415" r="8" fill="#ffe08a"/><circle cx="${195 + i * 150}" cy="415" r="20" fill="#ffe08a" opacity=".3"/>`).join('')}
  <rect y="900" width="1920" height="180" fill="#b8a27a"/>${carpet(300, 905, 1320, 120, '#8f2a22')}`);

BG.paper = () => svgWrap('B', '', `<rect width="1920" height="1080" fill="#f1e3c6"/>
  ${Array.from({ length: 15 }, (_, i) => gul(70 + i * 135, 70, 36) + gul(70 + i * 135, 1010, 36)).join('')}`);

if (typeof module !== 'undefined') module.exports = { BG };
