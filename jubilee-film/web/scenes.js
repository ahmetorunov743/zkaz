// Сценарий фильма. Время — секунды от начала главы. Тайминг правится здесь.
'use strict';
const SCENES = {};
const G = 980; // линия земли

// помощники
const card = (t0, t1, year, title, trans) => ({ t0, t1, card: { year, title }, trans });
const endCard = (dur) => card(dur - 1.6, dur, '', '', 'flip');
const A = (id, look, x, o = {}) => ({ id, look, x, ...o });
const walkTo = (t0, t1, x0, x1) => [[t0, x0], [t1, x1]];
const camZoom = (t0, t1, z0, z1, cx = 960, cy = 540, cx1 = cx, cy1 = cy) => [[t0, [z0, cx, cy]], [t1, [z1, cx1, cy1]]];

// ================= 1. Знакомство, 1993 =================
SCENES.scene01 = {
  dur: 180,
  captions: [[54, 63.5, 'Он идёт в больницу — якобы за лекарством'], [96, 100.5, 'Лекарство, конечно, было только поводом'],
             [126, 133.5, 'Неловкие улыбки… и всё уже понятно'], [166, 177, 'Прошло 2–3 месяца']],
  shots: [
    card(0, 5, '1993', 'Глава 1. Знакомство'),
    { t0: 5, t1: 52, bg: 'street', trans: 'flip', cam: camZoom(5, 52, 1.0, 1.1, 960, 560, 940, 600),
      actors: [
        A('batya', 'batya_young', 700, { tag: [7, 11.5], smile: [[5, .35], [40, .35], [41, .9]], pose: [[0, 'idle'], [28.5, 'shy'], [34, 'idle'], [41, 'thumb'], [44, 'idle']], tilt: [[28, 0], [29, 7], [33, 7], [34, 0]] }),
        A('dyadya', 'dyadya', [[6.5, 2150], [11.5, 1200], [45.5, 1200], [51.5, 2250]], { tag: [11.8, 16.3], tagText: 'Дядя — муж сестры папы', smile: .7,
          pose: [[0, 'idle'], [16.5, 'point'], [22, 'idle'], [34.5, 'thumb'], [39.5, 'idle']], look_: -.6 }),
      ],
      lines: [[16.5, 22, 'dyadya', 'Слушай, у меня есть знакомая — она в больнице работает.'],
              [22.5, 27.5, 'dyadya', 'Хорошая девушка. Давай познакомлю?'],
              [28.5, 33.5, 'batya', 'Ну… даже не знаю…'],
              [34.5, 39.5, 'dyadya', 'Не бойся! Я всё устрою.'],
              [40.5, 45, 'batya', 'Ладно… давай!']] },
    { t0: 52, t1: 65, bg: 'hospitalExt', cam: camZoom(52, 65, 1.0, 1.12, 960, 560, 960, 600),
      actors: [A('dyadya', 'dyadya', walkTo(52.5, 63, -200, 960), { y: [[52, 1020], [60, 1020], [63, 930]], s: [[52, .8], [60, .8], [63, .6]], alpha: [[62.3, 1], [63.4, 0]], smile: .8 })] },
    { t0: 65, t1: 100, bg: 'hospitalInt', cam: camZoom(65, 100, 1.0, 1.08, 980, 560, 1000, 580),
      actors: [
        A('mama', 'mama_doctor', 1250, { tag: [67.5, 72], smile: [[65, .45], [91, .45], [92, .85]], look_: -.5, pose: [[0, 'idle'], [78, 'holdR'], [84, 'idle']] }),
        A('dyadya', 'dyadya', walkTo(66, 70, -200, 760), { smile: .75, look_: .6, pose: [[0, 'idle'], [71, 'wave'], [73.5, 'idle'], [85, 'point'], [90, 'idle']] }),
      ],
      lines: [[71, 77.5, 'dyadya', 'Здравствуйте! Мне бы… э-э… лекарство от головы.'],
              [78, 83.5, 'mama', 'Сейчас посмотрю. Какое именно?'],
              [84.5, 91, 'dyadya', 'А знаете… у меня друг есть. Хороший парень!'],
              [91.5, 96, 'mama', 'Друг?..']] },
    { t0: 100, t1: 134, bg: 'hospitalInt', cam: [[100, [1, 960, 540]], [125, [1.06, 980, 560]], [133, [1.22, 1000, 520]]],
      actors: [
        A('dyadya', 'dyadya', walkTo(101, 104, 760, 360), { smile: .9, pose: [[0, 'idle'], [108, 'wave2'], [112, 'idle']] }),
        A('batya', 'batya_young', walkTo(102, 107.5, -250, 760), { smile: [[100, .3], [120, .3], [121.5, .8]], look_: .7,
          pose: [[0, 'idle'], [114, 'shy'], [119.5, 'idle']], tilt: [[113, 0], [114, 8], [119, 8], [120, 2]] }),
        A('mama', 'mama_doctor', 1250, { smile: [[100, .45], [119, .5], [121, .85]], look_: -.7, tilt: [[124, 0], [126, -5]] }),
      ],
      hearts: [[125.5, 1000, 380, 8]],
      lines: [[108, 113, 'dyadya', 'Знакомьтесь!'], [114, 119, 'batya', 'Здравствуйте…'], [119.5, 124.5, 'mama', 'Здравствуйте.']] },
    { t0: 134, t1: 145, bg: 'park', cam: camZoom(134, 145, 1.05, 1.1, 800, 560, 1100, 560),
      actors: [A('batya', 'batya_young', walkTo(134, 145, 300, 1500), { smile: .8, look_: .8 }),
               A('mama', 'mama_young', walkTo(134, 145, 560, 1760), { smile: .8, look_: -.8 })] },
    { t0: 145, t1: 156, bg: 'chaikhana', cam: camZoom(145, 156, 1.0, 1.06),
      actors: [A('batya', 'batya_young', 640, { smile: .8, look_: .8, pose: [[0, 'idle'], [150.5, 'point'], [153, 'idle']] }),
               A('mama', 'mama_young', 1280, { smile: .85, look_: -.8, pose: [[0, 'holdR'], [150, 'idle']] })],
      lines: [[146.5, 150, 'mama', 'Ещё чаю?'], [150.5, 155, 'batya', 'Конечно! А завтра снова встретимся?']] },
    { t0: 156, t1: 166, bg: 'park', cam: camZoom(156, 166, 1.15, 1.25, 720, 560, 760, 520),
      actors: [A('batya', 'batya_young', 620, { smile: .9, look_: .9, pose: 'handR' }), A('mama', 'mama_young', 830, { smile: .95, look_: -.9, pose: 'handL' })],
      hearts: [[158, 720, 420, 6]] },
    { t0: 166, t1: 178.4, bg: 'sunset', cam: camZoom(166, 178.4, 1.0, 1.08, 960, 600),
      actors: [A('batya', 'batya_young', 870, { s: .85, smile: .9, look_: .9, pose: 'handR' }), A('mama', 'mama_young', 1050, { s: .85, smile: .95, look_: -.9, pose: 'handL' })],
      hearts: [[167, 960, 520, 7]] },
    endCard(180),
  ],
};

// гости
const guests = (n, y, xs, pose = 'clap', s = .78, seed = 0) => Array.from({ length: n }, (_, i) =>
  A('g' + seed + i, guestLook(i + seed * 17), xs[i % xs.length] + (i >= xs.length ? 40 : 0), { y, s, pose, smile: .8, z: -1, look_: 0 }));

// ================= 2. Свадьба, 1993 =================
SCENES.scene02 = {
  dur: 180,
  captions: [[8, 30, 'Большой туркменский той — от пятисот до тысячи гостей'], [72, 98, 'Плов, музыканты, национальные наряды'],
             [150, 177, '1993. Начало нашей семьи', 'big']],
  shots: [
    card(0, 5, '1993', 'Глава 2. Свадьба'),
    { t0: 5, t1: 40, bg: 'toy', trans: 'flip', cam: [[5, [1.45, 960, 600]], [38, [1.0, 960, 540]]],
      actors: [A('batya', 'batya_groom', 860, { smile: .85, tag: [9, 14], look_: .6, pose: 'handR' }), A('mama', 'mama_bride', 1060, { smile: .85, tag: [9, 14], look_: -.6, pose: 'handL' })],
      sparkle: [700, 300, 520, 400, 16] },
    { t0: 40, t1: 72, bg: 'toy', cam: camZoom(40, 72, 1.15, 1.05, 960, 600),
      actors: [A('batya', 'batya_groom', 830, { pose: 'dance', smile: 1 }), A('mama', 'mama_bride', 1090, { pose: 'dance', smile: 1 }),
               ...guests(6, G + 10, [160, 400, 620, 1330, 1550, 1780], 'clap', .82, 1)],
      confetti: [[42, 60]] },
    { t0: 72, t1: 110, bg: 'toy', cam: [[72, [1.45, 500, 640]], [108, [1.45, 1420, 640]]],
      actors: [...guests(10, G, [120, 330, 540, 760, 980, 1200, 1420, 1640, 1860, 2000], 'clap', .85, 2)] },
    { t0: 110, t1: 145, bg: 'toy', cam: camZoom(110, 145, 1.05, 1.12, 960, 600),
      actors: [A('dyadya', 'dyadya', 520, { pose: [[0, 'idle'], [113, 'up'], [118, 'point'], [124, 'up'], [130, 'idle']], smile: .9, look_: .8 }),
               A('batya', 'batya_groom', 960, { smile: .9, pose: 'handR', look_: -.6 }), A('mama', 'mama_bride', 1170, { smile: .9, pose: 'handL', look_: -.6 }),
               ...guests(3, G + 10, [130, 1500, 1760], 'clap', .82, 3)],
      lines: [[113, 118, 'dyadya', 'Дорогие гости! Это я их познакомил!'], [118.5, 125, 'dyadya', 'За молодых! Пусть ваш дом будет полной чашей!']] },
    { t0: 145, t1: 178.4, bg: 'toy', cam: [[145, [1.5, 960, 640]], [176, [1.0, 960, 540]]],
      actors: [A('batya', 'batya_groom', 860, { smile: .95, look_: .6, pose: 'handR' }), A('mama', 'mama_bride', 1060, { smile: .95, look_: -.6, pose: 'handL' })],
      hearts: [[150, 960, 460, 8]], sparkle: [600, 250, 720, 500, 24], confetti: [[146, 160]] },
    endCard(180),
  ],
};

// ================= 3. Рождение детей =================
const fam = { batya: 'batya', mama: 'mama' };
SCENES.scene03 = {
  dur: 240,
  captions: [[6, 20, '1994 — родилась Саяра'], [20, 50, 'Бешик той: малышку впервые кладут в колыбель'],
             [62, 72, 'Папа — на работе'], [74, 84, 'Мама — в больнице'],
             [90, 104, '1998 — родился Муххаммет'], [150, 164, '2007 — родился Ахмет'], [206, 236, 'Теперь нас пятеро', 'big']],
  shots: [
    card(0, 5, '1994', 'Глава 3. Дети'),
    { t0: 5, t1: 60, bg: 'beshik', trans: 'flip', cam: camZoom(5, 60, 1.0, 1.1, 960, 580),
      actors: [A('mama', 'mama', [[5, 700], [36, 700], [42, 840]], { prop: [[0, 'baby'], [42, null]], pose: [[0, 'hold'], [42, 'idle']], smile: .9, look_: .4 }),
               A('batya', 'batya', 1350, { smile: .9, look_: -.6, pose: [[0, 'idle'], [44, 'clap']] }),
               ...guests(4, G - 10, [230, 470, 1580, 1780], 'clap', .82, 4)],
      extra: t => t > 41.5 ? `<g transform="translate(960,700)"><ellipse rx="70" ry="32" fill="#fbf4e6"/><circle cx="-30" cy="-6" r="30" fill="#f3cfb2"/><path d="M-42,-8 q6,-4 10,0 M-24,-8 q6,-4 10,0" stroke="#5a3a2a" stroke-width="3" fill="none"/></g>` : '',
      hearts: [[44, 960, 620, 5]] },
    { t0: 60, t1: 73, bg: 'workshop', cam: camZoom(60, 73, 1.0, 1.08), actors: [A('batya', 'batya', 900, { pose: 'work', smile: .6, look_: .5 })] },
    { t0: 73, t1: 86, bg: 'hospitalInt', cam: camZoom(73, 86, 1.0, 1.08), actors: [A('mama', 'mama_doctor', 1150, { pose: 'holdR', smile: .7 })] },
    { t0: 86, t1: 145, bg: 'home', cam: camZoom(86, 145, 1.0, 1.1, 960, 600),
      actors: [A('mama', 'mama', 760, { prop: 'baby', pose: 'hold', smile: .9 }), A('batya', 'batya', 1100, { smile: .9, look_: -.6 }),
               A('sayara', 'sayara_toddler', [[86, 400], [100, 400], [108, 560]], { tag: [110, 115], tagText: 'Саяра, 4 года', look_: [[86, .2], [108, .9]], smile: .7, jump: [120, 128] })],
      lines: [[112, 118, 'sayara', 'Это мой братик?']] },
    { t0: 145, t1: 200, bg: 'home', cam: camZoom(145, 200, 1.0, 1.08, 960, 600),
      actors: [A('mama', 'mama', 820, { prop: 'baby', pose: 'hold', smile: .95 }), A('batya', 'batya', 1120, { smile: .9, look_: -.6 }),
               A('sayara', 'sayara_kid', 470, { smile: .8, look_: .8, tag: [166, 171] }), A('muhammet', 'muhammet_kid', 1400, { smile: .8, look_: -.8, tag: [166, 171] })] },
    { t0: 200, t1: 238.4, bg: 'garden', cam: camZoom(200, 238, 1.15, 1.0, 960, 600),
      actors: [A('sayara', 'sayara_kid', 540, { smile: .9, pose: 'wave' }), A('batya', 'batya', 760, { smile: .9 }), A('ahmet', 'ahmet_toddler', 960, { smile: .9, jump: [214, 222, 230] }),
               A('mama', 'mama', 1160, { smile: .9 }), A('muhammet', 'muhammet_kid', 1380, { smile: .9, pose: 'wave' })],
      hearts: [[206, 960, 420, 8]] },
    endCard(240),
  ],
};
LOOKS.muhammet_toddler = { ...LOOKS.muhammet, kind: 'toddler', hairStyle: 'kidspiky', top: '#3e78c2', pants: '#283350', shoes: '#3a3030', cheeks: .5 };

// ================= 4. Школа =================
const sch11 = 430, sch17 = 1490;
SCENES.scene04 = {
  dur: 180,
  captions: [[6, 22, 'Саяра — школа №11'], [36, 52, '…и выпускной там же!'],
             [58, 72, 'Муххаммет — тоже в №11'], [82, 100, 'А с 8 класса — в №17'],
             [112, 126, 'Ахмет — сначала №11'], [136, 152, 'А с 5 класса — в №17'], [160, 177, 'У каждого — своя дорога']],
  shots: [
    card(0, 5, '2001', 'Глава 4. Школа'),
    { t0: 5, t1: 55, bg: 'school', trans: 'flip', cam: camZoom(5, 55, 1.25, 1.25, 600, 600, 520, 600),
      actors: [A('sayara', t => t < 30 ? 'sayara_kid' : 'sayara_teen', [[5, -150], [14, sch11]], { prop: [[0, 'bag'], [30, 'flowers']], smile: .85, jump: [40, 44], pose: [[0, 'idle'], [40, 'up'], [46, 'idle']] })],
      sparkle: [300, 300, 300, 400, 10], confetti: [[38, 48]] },
    { t0: 55, t1: 110, bg: 'school', cam: [[55, [1.2, 600, 600]], [80, [1.2, 600, 600]], [104, [1.15, 1300, 600]]],
      actors: [A('muhammet', t => t < 78 ? 'muhammet_kid' : 'muhammet_teen', [[55, -150], [63, sch11], [80, sch11], [100, sch17]], { prop: 'bag', smile: .8 })] },
    { t0: 110, t1: 160, bg: 'school', cam: [[110, [1.2, 600, 600]], [134, [1.2, 600, 600]], [156, [1.15, 1300, 600]]],
      actors: [A('ahmet', 'ahmet_kid', [[110, -150], [118, sch11], [134, sch11], [152, sch17]], { prop: 'bag', smile: .8, look_: [[110, .5], [134, .8]] })] },
    { t0: 160, t1: 178.4, bg: 'school', cam: camZoom(160, 178, 1.0, 1.06, 960, 560),
      actors: [A('sayara', 'sayara_teen', 720, { smile: .9, prop: 'flowers' }), A('muhammet', 'muhammet_teen', 960, { smile: .9, prop: 'bag' }), A('ahmet', 'ahmet_kid', 1180, { smile: .9, pose: 'wave', prop: 'bag' })] },
    endCard(180),
  ],
};

// ================= 5. Мастерская папы =================
SCENES.scene05 = {
  dur: 240,
  captions: [[50, 66, 'Муххаммет — со школы и до 2023 года'], [68, 88, 'Диски фур — до зеркального блеска'], [92, 116, 'Хромированные детали — как новые'],
             [122, 138, 'Ахмет, 12–13 лет — электрика'], [140, 152, 'Свой фонарик'], [156, 168, 'Самодельная колонка'], [172, 184, 'Машинка на пульте управления'],
             [200, 236, 'Всему этому нас научил папа', 'big']],
  shots: [
    card(0, 5, '2010', 'Глава 5. Мастерская папы'),
    { t0: 5, t1: 48, bg: 'workshop', trans: 'flip', cam: camZoom(5, 48, 1.0, 1.12, 960, 600),
      actors: [A('batya', 'batya', 1050, { pose: [[0, 'work'], [14, 'point'], [24, 'work']], smile: .7, look_: -.7 }),
               A('muhammet', 'muhammet_kid', 560, { smile: .8, look_: .8, pose: [[0, 'idle'], [30, 'work']] }), A('ahmet', 'ahmet_toddler', 760, { smile: .8, look_: .8 })],
      lines: [[14, 20, 'batya', 'Смотрите, сыновья: всё делаем своими руками.'], [24, 30, 'batya', 'Не торопись — делай аккуратно, и выйдет как надо.'], [32, 37, 'muhammet', 'Пап, можно я попробую?']] },
    { t0: 48, t1: 118, bg: 'truck', cam: [[48, [1.25, 500, 650]], [80, [1.25, 900, 650]], [116, [1.1, 1250, 620]]],
      actors: [A('muhammet', t => t < 70 ? 'muhammet_teen' : 'muhammet', [[48, 380], [72, 380], [80, 780], [100, 780], [108, 1180]], { pose: 'work', smile: .75, look_: .3, prop: [[0, 'disc'], [90, null]] })],
      sparkle: [180, 700, 1260, 220, 26] },
    { t0: 118, t1: 190, bg: 'workshop', cam: camZoom(118, 190, 1.2, 1.3, 760, 640, 820, 640),
      actors: [A('ahmet', 'ahmet_kid', 760, { pose: 'hold', smile: .85, look_: .2, prop: [[0, null], [138, 'flashlight'], [154, 'speaker'], [170, 'rc']] }),
               A('batya', 'batya', [[118, 1500], [174, 1500], [178, 1080]], { smile: [[118, .5], [179, .95]], look_: -.8, alpha: [[118, 0], [174, 0], [175.5, 1]] })],
      lines: [[178, 184, 'batya', 'Молодец, сынок!']] },
    { t0: 190, t1: 238.4, bg: 'workshop', cam: camZoom(190, 238, 1.0, 1.08, 960, 600),
      actors: [A('muhammet', 'muhammet', 600, { smile: .9, pose: 'thumb' }), A('batya', 'batya', 960, { smile: .95, pose: 'hug' }), A('ahmet', 'ahmet_teen', 1320, { smile: .9, prop: 'rc' })],
      hearts: [[196, 960, 380, 6]] },
    endCard(240),
  ],
};

// ================= 6. Поезд в Авазу =================
const kupe = (t0, t1, cast, extra = {}) => ({ t0, t1, bg: 'kupe', par: 160, cam: camZoom(t0, t1, 1.0, 1.06, 960, 580), actors: cast, ...extra });
SCENES.scene06 = {
  dur: 300,
  captions: [[6, 18, 'Почти каждый год — поездом на море, в Авазу'], [18, 28, '2013. Ахмет — первоклассник'],
             [62, 76, 'Каспий. Песок. Лето.'], [80, 96, '2014–2015: в купе места почти нет'],
             [150, 166, '2018, 2019, 2020 — места всё больше'], [176, 190, '2019 — Саяра едет с нами, один-единственный раз'],
             [204, 220, '2022 — Муххаммет едет ещё раз, перед отъездом'], [228, 246, '2023. В купе — только мы с мамой'],
             [252, 272, 'Пустеющее купе — значит, дети выросли']],
  shots: [
    card(0, 5, '2013', 'Глава 6. Поезд в Авазу'),
    kupe(5, 62, [
      A('sayara', 'sayara_teen', 220, { smile: .8, look_: .5 }), A('muhammet', 'muhammet_teen', 1700, { smile: .8, look_: -.5 }),
      A('mama', 'mama', [[5, 1450], [33.5, 1450], [35, 1080]], { smile: [[5, .7], [33, .1], [40, .9]], pose: [[0, 'idle'], [34, 'reach'], [38, 'hold'], [41, 'idle']], look_: -.6 }),
      A('ahmet', 'ahmet_kid', [[5, 620], [28, 620], [32.5, 900], [40, 900], [42, 820]], { y: G, pose: [[0, 'idle'], [10, 'dance'], [28, 'up'], [33, 'idle']], smile: [[5, .9], [33, .2], [38, .9]],
        rot: [[32.6, 0], [33.0, 82], [37.5, 82], [38.5, 0]], jump: [12, 18, 24] }),
    ], { lines: [[34, 37, 'mama', 'Ой! Сынок, ты как?!'], [38.5, 42, 'ahmet', 'Нормально!'], [43, 48, 'sayara', 'Ха-ха! Ну ты и полетел!']], hearts: [[42, 900, 520, 4]] }),
    { t0: 62, t1: 80, bg: 'sea', cam: camZoom(62, 80, 1.1, 1.0, 960, 600),
      actors: [A('sayara', 'sayara_teen', 600, { pose: 'wave2', smile: 1, jump: [64, 70] }), A('ahmet', 'ahmet_kid', [[62, 800], [79, 1300]], { smile: 1, jump: [66, 72, 76] }),
               A('muhammet', 'muhammet_teen', 1100, { pose: 'up', smile: 1 }), A('mama', 'mama', 1550, { smile: .9, pose: 'wave' })] },
    kupe(80, 130, [A('sayara', 'sayara_teen', 360, { smile: .8 }), A('muhammet', 'muhammet_teen', 640, { smile: .8 }), A('ahmet', 'ahmet_kid', 1280, { smile: .8, look_: .8 }), A('mama', 'mama', 1560, { smile: .8, look_: -.6 })],
      { lines: [[100, 106, 'muhammet', 'Мам, а мне куда сесть?'], [106.5, 112, 'mama', 'В тесноте, да не в обиде!']] }),
    { t0: 130, t1: 150, bg: 'sea', cam: camZoom(130, 150, 1.0, 1.1, 960, 600),
      actors: [A('ahmet', 'ahmet_kid', [[130, 400], [149, 1500]], { smile: 1, jump: [134, 140, 146] }), A('mama', 'mama', 1600, { smile: .9, pose: 'wave' })] },
    kupe(150, 175, [A('muhammet', 'muhammet', 520, { smile: .8 }), A('ahmet', 'ahmet_teen', 1250, { smile: .8 }), A('mama', 'mama', 1560, { smile: .8, look_: -.6 })]),
    kupe(175, 200, [A('sayara', 'sayara', 420, { smile: .9, tag: [178, 183] }), A('muhammet', 'muhammet', 680, { smile: .8 }), A('ahmet', 'ahmet_teen', 1250, { smile: .8 }), A('mama', 'mama', 1560, { smile: .9, look_: -.6 })]),
    kupe(200, 226, [A('muhammet', 'muhammet', 560, { smile: .7 }), A('ahmet', 'ahmet_teen', 1250, { smile: .7 }), A('mama', 'mama', 1560, { smile: .7, look_: -.8 })]),
    kupe(226, 278, [A('ahmet', 'ahmet_teen', 1260, { smile: .6, look_: -.4 }), A('mama', 'mama', 1560, { smile: .6, look_: -.9 })], { cam: [[226, [1.0, 960, 580]], [276, [1.3, 1300, 560]]] }),
    { t0: 278, t1: 298.4, bg: 'sunset', cam: camZoom(278, 298, 1.0, 1.08, 960, 600),
      actors: [A('ahmet', 'ahmet_teen', 860, { s: .9, smile: .8, pose: 'handR' }), A('mama', 'mama', 1060, { s: .9, smile: .85, pose: 'handL' })] },
    endCard(300),
  ],
};

// ================= 7. Свадьбы и внуки =================
SCENES.scene07 = {
  dur: 240,
  captions: [[8, 24, '2017 — свадьба Саяры'], [54, 70, '26.11.2019 — родилась Лили, первая внучка'], [104, 120, '05.03.2021 — родился Арслан'],
             [140, 156, '22.07.2022 — свадьба Муххаммета'], [184, 200, '15.05.2025 — родился Абубакр'], [226, 237, 'Наши внуки', 'big']],
  shots: [
    card(0, 5, '2017', 'Глава 7. Свадьбы и внуки'),
    { t0: 5, t1: 50, bg: 'toy', trans: 'flip', cam: camZoom(5, 50, 1.3, 1.0, 960, 600, 960, 540),
      actors: [A('zyat', 'zyat', 860, { smile: .9, pose: [[0, 'handR'], [28, 'dance']], tag: [12, 17] }), A('sayara', 'sayara_bride', 1060, { smile: .95, pose: [[0, 'handL'], [28, 'dance']] }),
               A('batya', 'batya', 360, { smile: .9, pose: 'clap', s: .9 }), A('mama', 'mama', 560, { smile: .95, pose: 'clap', s: .9 }),
               A('muhammet', 'muhammet', 1380, { smile: .9, pose: 'clap', s: .9 }), A('ahmet', 'ahmet_kid', 1580, { smile: .9, pose: 'dance', s: .9 })],
      confetti: [[28, 46]] },
    { t0: 50, t1: 100, bg: 'home', cam: camZoom(50, 100, 1.0, 1.18, 960, 600, 900, 560),
      actors: [A('batya', 'batya', 820, { prop: 'baby', pose: 'hold', smile: .95, look_: .1, tag: [72, 77], tagText: 'Лили' }), A('mama', 'mama', 1080, { smile: 1, look_: -.6, pose: 'hug' }),
               A('sayara', 'sayara', 1320, { smile: .9, look_: -.7 })],
      lines: [[78, 84, 'batya', 'Добро пожаловать, внученька…'], [84.5, 90, 'mama', 'Я плачу… от счастья!']], hearts: [[86, 920, 380, 8]] },
    { t0: 100, t1: 135, bg: 'home', cam: camZoom(100, 135, 1.0, 1.1, 960, 600),
      actors: [A('sayara', 'sayara', 820, { prop: 'baby', pose: 'hold', smile: .95, tag: [108, 113], tagText: 'Арслан' }), A('lili', 'lili', 560, { smile: 1, jump: [116, 124], tag: [118, 123] }),
               A('mama', 'mama', 1100, { smile: .9, look_: -.6 }), A('batya', 'batya', 1340, { smile: .9, look_: -.6 })] },
    { t0: 135, t1: 180, bg: 'toy:', cam: camZoom(135, 180, 1.3, 1.0, 960, 600, 960, 540),
      actors: [A('muhammet', 'muhammet_groom', 860, { smile: .95, pose: [[0, 'handR'], [160, 'dance']] }), A('gelin', 'gelin', 1060, { smile: .95, pose: [[0, 'handL'], [160, 'dance']], tag: [157, 162] }),
               A('batya', 'batya', 360, { smile: .9, pose: 'clap', s: .9 }), A('mama', 'mama', 560, { smile: .95, pose: 'clap', s: .9 }),
               A('ahmet', 'ahmet_teen', 1380, { smile: .9, pose: 'dance', s: .9 }), A('sayara', 'sayara', 1580, { smile: .9, pose: 'clap', s: .9 })],
      confetti: [[158, 176]] },
    { t0: 180, t1: 222, bg: 'home', cam: camZoom(180, 222, 1.0, 1.12, 960, 600),
      actors: [A('muhammet', 'muhammet', 840, { prop: 'baby', pose: 'hold', smile: .95, tag: [190, 195], tagText: 'Абубакр' }), A('gelin', 'gelin', 1080, { smile: .95, look_: -.6 }),
               A('mama', 'mama', 560, { smile: .95, look_: .6 }), A('batya', 'batya', 1340, { smile: .95, look_: -.6 })], hearts: [[198, 950, 380, 6]] },
    { t0: 222, t1: 238.4, bg: 'garden', cam: camZoom(222, 238, 1.3, 1.2, 960, 720),
      actors: [A('lili', 'lili', 760, { smile: 1, tag: [223, 236], jump: [228] }), A('arslan', 'arslan', 960, { smile: .8, tag: [223, 236] }), A('abubakr', 'abubakr', 1160, { smile: .6, tag: [223, 236] })],
      hearts: [[224, 960, 560, 8]] },
    endCard(240),
  ],
};

// ================= 8. Дубай =================
function wallPhotos() {
  const items = [['sayara', 560], ['muhammet', 960], ['ahmet', 1360]];
  return items.map(([k, x]) => `<g transform="translate(${x},215) scale(.75)"><rect x="-150" y="-170" width="300" height="300" rx="10" fill="#7a4a2a"/><rect x="-130" y="-150" width="260" height="260" fill="#f6e7c8"/>
    <clipPath id="ph${k}"><rect x="-130" y="-150" width="260" height="260"/></clipPath><g clip-path="url(#ph${k})"><g transform="translate(0,420) scale(.62)">${character(k, { t: 0, smile: .7 })}</g></g></g>`).join('');
}
SCENES.scene08 = {
  dur: 120,
  captions: [[6, 20, '12.04.2023 — Муххаммет уезжает в Дубай'], [48, 62, '25.06.2026 — уезжаю я'], [88, 104, 'Дома стало тихо']],
  shots: [
    card(0, 5, '2023', 'Глава 8. Дубай'),
    { t0: 5, t1: 45, bg: 'station', trans: 'flip', cam: camZoom(5, 45, 1.0, 1.1, 960, 600),
      actors: [A('mama', 'mama', 640, { smile: [[5, .5], [30, .3]], pose: [[0, 'idle'], [20, 'hug'], [26, 'idle'], [33, 'wave']], look_: .7 }), A('batya', 'batya', 400, { smile: .5, pose: [[0, 'idle'], [33, 'wave']], look_: .7 }),
               A('muhammet', 'muhammet', [[5, 1000], [28, 1000], [42, 2200]], { prop: 'suitcase', smile: .6, pose: [[0, 'idle'], [20, 'hug'], [26, 'wave'], [28, 'idle']] })],
      lines: [[14, 19, 'mama', 'Береги себя, сынок. Звони каждый день!'], [21, 26, 'muhammet', 'Обязательно, мама. Я вас люблю!']] },
    { t0: 45, t1: 85, bg: 'station', cam: camZoom(45, 85, 1.0, 1.1, 960, 600),
      actors: [A('mama', 'mama', 640, { smile: .4, pose: [[0, 'idle'], [60, 'hug'], [66, 'idle'], [72, 'wave']], look_: .7 }), A('batya', 'batya', 400, { smile: .5, pose: [[0, 'idle'], [72, 'wave']], look_: .7 }),
               A('ahmet', 'ahmet', [[45, 1000], [68, 1000], [82, 2200]], { prop: 'suitcase', smile: .6, pose: [[0, 'idle'], [60, 'hug'], [66, 'wave'], [68, 'idle']] })],
      lines: [[54, 59, 'batya', 'Ну что, сынок… удачи тебе.'], [61, 66, 'ahmet', 'Спасибо, пап. Я скоро приеду!']] },
    { t0: 85, t1: 118.4, bg: 'emptyRoom', cam: camZoom(85, 118, 1.0, 1.1, 960, 520), extra: () => wallPhotos(),
      actors: [A('batya', 'batya', 860, { smile: .5, look_: .1, s: .8, y: 1010 }), A('mama', 'mama', 1060, { smile: .45, look_: -.1, s: .8, y: 1010, pose: 'handL' })] },
    endCard(120),
  ],
};

// ================= 9. Финал =================
SCENES.scene09 = {
  dur: 120, fadeOut: 4,
  captions: [[42, 100, 'С юбилеем, мама и батя!', 'big'], [52, 100, 'Спасибо вам за всё', 'low']],
  shots: [
    card(0, 5, '2026', 'Финал'),
    { t0: 5, t1: 104, bg: 'garden', trans: 'flip', cam: [[5, [1.0, 960, 560]], [38, [1.0, 960, 560]], [100, [1.08, 960, 580]]],
      actors: [
        A('batya', 'batya', 860, { smile: [[5, .6], [36, 1]], look_: .3, pose: 'handR', z: 2 }), A('mama', 'mama', 1060, { smile: [[5, .6], [36, 1]], look_: -.3, pose: 'handL', z: 2 }),
        A('sayara', 'sayara', walkTo(6, 16, -200, 300), { smile: .95, look_: .9, pose: [[0, 'idle'], [36, 'wave2'], [42, 'clap']] }),
        A('muhammet', 'muhammet', walkTo(8, 18, -200, 530), { smile: .95, look_: .9, pose: [[0, 'idle'], [36, 'up'], [42, 'clap']] }),
        A('ahmet', 'ahmet', walkTo(10, 20, 2150, 1400), { smile: .95, look_: -.9, pose: [[0, 'idle'], [36, 'wave2'], [42, 'clap']] }),
        A('lili', 'lili', walkTo(12, 22, 2150, 1620), { smile: 1, look_: -.9, jump: [36, 46, 56], z: 3 }),
        A('arslan', 'arslan', walkTo(14, 24, 2150, 1780), { smile: .9, look_: -.9, z: 3 }),
        A('abubakr', 'abubakr', walkTo(16, 26, -200, 150), { smile: .8, look_: .9, z: 3 }),
      ],
      hearts: [[36, 960, 420, 10], [60, 960, 420, 10], [84, 960, 420, 10]], confetti: [[38, 60]], sparkle: [300, 150, 1320, 400, 30] },
    card(104, 120, '', 'Конец'),
  ],
};
