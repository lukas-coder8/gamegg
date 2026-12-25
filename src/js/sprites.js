// Графика рисуется кодом, но под старые игры 2000-х:
// маленькое разрешение, тонкий тёмный контур, текстура с шумом,
// «рисованные» тени и блики. Поле потом растягивается на весь экран,
// отчего картинка становится мягкой — как в старых играх на большом мониторе.
(function () {
  const T = 48; // размер клетки в пикселях
  const OUTLINE = '#1e140c';

  // Персонажи — лохматые зверьки-шарики. У каждого свой цвет меха и причёска.
  // Друзья в клетках: номер в карте уровня ('1'..'9') — индекс в этом списке.
  const FRIENDS = [
    { name: 'Кнопа', fur: '#5fbf3a', dark: '#2f7a1a', tuft: 'mohawk' },
    { name: 'Пуша', fur: '#ec6aa8', dark: '#a8306a', tuft: 'curl' },
    { name: 'Бульба', fur: '#9466d0', dark: '#5a3290', tuft: 'twin' },
    { name: 'Чапа', fur: '#e04436', dark: '#8e1c12', tuft: 'mohawk' },
    { name: 'Снежок', fur: '#e6ecf2', dark: '#8a98a8', tuft: 'curl' },
    { name: 'Тоша', fur: '#a5703e', dark: '#5e3a18', tuft: 'twin' },
  ];
  const HERO = { name: 'Фитиль', fur: '#3b86dc', dark: '#1a4c94', tuft: 'mohawk' };

  const FURS = {
    blue: ['Синий', '#3b86dc', '#1a4c94'],
    green: ['Зелёный', '#5fbf3a', '#2f7a1a', 0],
    pink: ['Розовый', '#ec6aa8', '#a8306a', 1],
    violet: ['Фиолетовый', '#9466d0', '#5a3290', 2],
    red: ['Красный', '#e04436', '#8e1c12', 3],
    white: ['Белый', '#e6ecf2', '#8a98a8', 4],
    brown: ['Коричневый', '#a5703e', '#5e3a18', 5],
    orange: ['Оранжевый', '#f08a28', '#a4500c'],
    teal: ['Бирюзовый', '#2fc4b2', '#127468'],
    lemon: ['Лимонный', '#e6d94a', '#968a12'],
  };
  const EYES = {
    black: ['Чёрные', null],
    brown: ['Карие', '#8a4a1c'],
    blue: ['Голубые', '#3a9ae8'],
    green: ['Зелёные', '#3fae34'],
    violet: ['Фиолетовые', '#9a50d8'],
    amber: ['Янтарные', '#f0a010'],
  };
  const MOODS = { happy: 'Весёлый', calm: 'Спокойный', sad: 'Грустный', angry: 'Сердитый', wow: 'Удивлённый', sleepy: 'Сонный' };
  const COATS = { shaggy: 'Лохматый', spiky: 'Колючий', fluffy: 'Пушистый' };
  const LOOK = { fur: 'blue', eyes: 'black', mood: 'happy', coat: 'shaggy' };
  const DED = { name: 'Дед Кайло', fur: '#a9a39b', dark: '#57524e', tuft: 'curl', coat: 'shaggy', helm: true, beard: '#f4f0e6' };
  const ISKRA = { name: 'Искорка', fur: '#f2742a', dark: '#a03a0c', tuft: 'mohawk', coat: 'spiky', bulbs: true };
  const ROZA = { name: 'Тётя Розетка', fur: '#35bfae', dark: '#12685e', tuft: 'twin', coat: 'spiky', specs: '#f04a8a' };
  const MIG = { name: 'Мигалыч', fur: '#d9a45c', dark: '#7a4c1c', tuft: 'curl', coat: 'fluffy', beard: '#fbf7ee', skipper: true };
  const BOSUN = { name: 'Боцман Свистун', fur: '#f4f2ea', dark: '#7c8490', stripe: '#2f5fae', tuft: 'curl', coat: 'shaggy', extra: 'bosun' };
  const LIANA = { name: 'Бабуля Лиана', fur: '#b6cf3c', dark: '#5c7414', tuft: 'twin', coat: 'shaggy', extra: 'liana' };
  const HEROES = { 6: DED, 7: ISKRA, 8: ROZA, 9: MIG, 10: BOSUN, 11: LIANA };
  Object.defineProperty(HEROES, 12, { get: () => ({ ...FRIENDS[1], name: 'Жена Фитиля', tuft: 'curl', extra: 'bow' }) });
  Object.defineProperty(HEROES, 13, { get: () => { const w = HERO.fur === '#e6ecf2'; return { ...HERO, name: 'Сын Фитиля', fur: mix(HERO.fur, w ? '#8ab4e8' : '#ffffff', 0.38), dark: mix(HERO.dark, HERO.fur, 0.4), tuft: 'twin', iris: null }; } });
  const friendOf = (i) => HEROES[i] || FRIENDS[i % FRIENDS.length];
  const FRIENDS0 = FRIENDS.map((f) => ({ ...f }));

  function heroOf(look) {
    const l = { ...LOOK, ...look };
    const [, fur, dark] = FURS[l.fur] || FURS.blue;
    return { name: 'Фитиль', tuft: 'mohawk', fur, dark, iris: (EYES[l.eyes] || EYES.black)[1], mood: l.mood, coat: l.coat };
  }

  function setHero(look) {
    Object.assign(HERO, heroOf(look));
    const taken = (FURS[(look || LOOK).fur] || FURS.blue)[3];
    FRIENDS0.forEach((f, i) => Object.assign(FRIENDS[i], f, i === taken ? { fur: FURS.blue[1], dark: FURS.blue[2] } : null));
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // Генератор псевдослучайных чисел: картинка одинаковая при каждом запуске.
  function seeded(seed) {
    let s = (seed * 9301 + 49297) % 233280;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  // Шум поверх картинки — главная «старая» деталь: убирает пластиковую гладкость.
  function addNoise(c, amount, seed) {
    const g = c.getContext('2d');
    const img = g.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    const r = seeded(seed);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const n = (r() - 0.5) * amount;
      d[i] = clamp(d[i] + n);
      d[i + 1] = clamp(d[i + 1] + n);
      d[i + 2] = clamp(d[i + 2] + n);
    }
    g.putImageData(img, 0, 0);
  }

  function clamp(v) {
    return v < 0 ? 0 : v > 255 ? 255 : v;
  }

  function tile(draw, noise = 0, seed = 1) {
    const c = makeCanvas(T, T);
    draw(c.getContext('2d'));
    if (noise) addNoise(c, noise, seed);
    return c;
  }

  // ---------- Тайлы ----------

  function drawGrass(g, variant) {
    g.fillStyle = '#5d9e34';
    g.fillRect(0, 0, T, T);
    const r = seeded(variant * 131 + 7);

    // пятна светлой и тёмной травы
    for (let i = 0; i < 22; i++) {
      g.fillStyle = r() < 0.5 ? '#6fb240' : '#4f8a2a';
      g.beginPath();
      g.ellipse(r() * T, r() * T, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, Math.PI * 2);
      g.fill();
    }

    // травинки по одному пикселю
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(r() * T);
      const y = Math.floor(r() * T);
      g.fillStyle = r() < 0.5 ? '#86c652' : '#3e7420';
      g.fillRect(x, y, 1, 2 + Math.floor(r() * 2));
    }

    if (variant === 3) {
      // камешек
      const x = 10 + r() * 26;
      const y = 10 + r() * 26;
      g.fillStyle = '#8b8a80';
      g.beginPath();
      g.ellipse(x, y, 4, 3, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#c4c2b6';
      g.fillRect(x - 2, y - 2, 2, 1);
      g.strokeStyle = '#3d3a30';
      g.lineWidth = 1;
      g.stroke();
    }
  }

  // Стена из булыжников.
  function drawStone(g, variant) {
    g.fillStyle = '#2c2a28';
    g.fillRect(0, 0, T, T);
    const r = seeded(variant * 71 + 3);
    const stones =
      variant === 0
        ? [[1, 1, 26, 22], [28, 1, 19, 22], [1, 24, 17, 23], [19, 24, 28, 23]]
        : [[1, 1, 19, 20], [21, 1, 26, 20], [1, 22, 28, 25], [30, 22, 17, 25]];
    for (const [x, y, w, h] of stones) {
      const base = 120 + Math.floor(r() * 30);
      const grd = g.createLinearGradient(x, y, x + w * 0.6, y + h);
      grd.addColorStop(0, `rgb(${base + 50},${base + 46},${base + 38})`);
      grd.addColorStop(1, `rgb(${base - 40},${base - 42},${base - 46})`);
      roundRect(g, x + 0.5, y + 0.5, w - 1, h - 1, 5);
      g.fillStyle = grd;
      g.fill();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1;
      g.stroke();
      // блик сверху
      g.fillStyle = 'rgba(255,250,230,0.45)';
      g.fillRect(x + 4, y + 2, w - 9, 1);
      g.fillRect(x + 2, y + 4, 1, h - 10);
    }
  }

  function drawBrick(g) {
    g.fillStyle = '#4a3a2c';
    g.fillRect(0, 0, T, T);
    const r = seeded(11);
    const rowH = 12;
    for (let row = 0; row < 4; row++) {
      const offset = row % 2 ? -12 : 0;
      for (let bx = offset; bx < T; bx += 24) {
        const y = row * rowH + 1;
        const tone = Math.floor(r() * 30);
        g.fillStyle = `rgb(${170 + tone},${70 + tone / 2},${40})`;
        g.fillRect(bx + 1, y, 22, rowH - 2);
        g.fillStyle = `rgb(${205 + tone},${110 + tone / 2},${70})`;
        g.fillRect(bx + 1, y, 22, 1);
        g.fillStyle = `rgb(${110 + tone},${40},${25})`;
        g.fillRect(bx + 1, y + rowH - 3, 22, 1);
      }
    }
  }

  // За пределами уровня — заросли.
  const VOID_LOOK = [
    null,
    { base: '#6a3e1e', dark: '#4e2c14', mid: '#9a6234', light: '#c48a52' },
    { base: '#1a1e2a', dark: '#11141c', mid: '#323a4c', light: '#4a5468' },
    { base: '#221614', dark: '#140c0a', mid: '#3e2c28', light: '#6a3e2e' },
  ];
  function drawVoidRocks(g, variant, c) {
    g.fillStyle = c.base;
    g.fillRect(0, 0, T, T);
    const r = seeded(91 + variant * 37);
    for (let i = 0; i < 9; i++) {
      const x = r() * T, y = r() * T, rx = 5 + r() * 7, ry = rx * (0.6 + r() * 0.3);
      g.fillStyle = c.dark;
      g.beginPath(); g.ellipse(x + 1, y + 2, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.mid;
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.light;
      g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.45, ry * 0.35, 0, 0, Math.PI * 2); g.fill();
    }
  }
  function drawVoid(g, variant, look) {
    if (look) return drawVoidRocks(g, variant, VOID_LOOK[look]);
    g.fillStyle = '#244d16';
    g.fillRect(0, 0, T, T);
    const r = seeded(77 + variant * 53);
    for (let i = 0; i < 11; i++) {
      const x = r() * T;
      const y = r() * T;
      const rad = 6 + r() * 8;
      g.fillStyle = '#2f6420';
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#3f7d2a';
      g.beginPath();
      g.arc(x - 2, y - 2, rad * 0.6, 0, Math.PI * 2);
      g.fill();
    }
  }

  // ---------- Объекты ----------

  function drawCrate(g) {
    // доски
    g.fillStyle = '#a86e34';
    g.fillRect(3, 3, T - 6, T - 7);
    const r = seeded(5);
    for (let y = 3; y < T - 4; y += 7) {
      g.fillStyle = '#8a5524';
      g.fillRect(3, y + 6, T - 6, 1);
      // волокна дерева
      for (let i = 0; i < 6; i++) {
        g.fillStyle = r() < 0.5 ? '#bd8248' : '#93602c';
        g.fillRect(4 + r() * (T - 14), y + 1 + r() * 4, 4 + r() * 8, 1);
      }
    }
    // рамка
    g.strokeStyle = '#6b3f15';
    g.lineWidth = 4;
    g.strokeRect(5, 5, T - 10, T - 11);
    // диагональ
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(7, T - 9);
    g.lineTo(T - 7, 7);
    g.stroke();
    g.strokeStyle = '#c48a4c';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(6, T - 12);
    g.lineTo(T - 10, 6);
    g.stroke();
    // уголки из железа
    g.fillStyle = '#7d7f84';
    for (const [x, y] of [[3, 3], [T - 9, 3], [3, T - 10], [T - 9, T - 10]]) {
      g.fillRect(x, y, 6, 6);
      g.fillStyle = '#c8cacf';
      g.fillRect(x + 2, y + 2, 1, 1);
      g.fillStyle = '#7d7f84';
    }
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1;
    g.strokeRect(3.5, 3.5, T - 7, T - 8);
  }

  function drawDynamite(g) {
    for (const i of [-1, 1, 0]) {
      const x = T / 2 + i * 8 - 4;
      const top = i === 0 ? 15 : 18;
      g.fillStyle = '#c4200f';
      g.fillRect(x, top, 8, 42 - top);
      g.fillStyle = '#ef5236';
      g.fillRect(x + 1, top + 1, 2, 42 - top - 2);
      g.fillStyle = '#7d1206';
      g.fillRect(x + 6, top + 1, 1, 42 - top - 2);
      g.fillStyle = '#d8c7a0'; // торец шашки
      g.fillRect(x, top, 8, 2);
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, top + 0.5, 7, 42 - top - 1);
    }
    // верёвка
    g.fillStyle = '#c9b27a';
    g.fillRect(T / 2 - 13, 30, 26, 3);
    g.fillStyle = '#8c7646';
    for (let x = T / 2 - 13; x < T / 2 + 13; x += 3) g.fillRect(x, 30, 1, 3);
    // фитиль
    g.strokeStyle = '#3a2a18';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(T / 2, 15);
    g.bezierCurveTo(T / 2 + 2, 8, T / 2 + 9, 11, T / 2 + 8, 4);
    g.stroke();
  }

  // Подрывной ящик «ТНТ» (без ручки: ручку рисует render.js,
  // потому что она опускается при нажатии).
  function drawDetonator(g) {
    const x = 6;
    const y = 22;
    const w = T - 12;
    const h = 22;
    g.fillStyle = '#b62a14';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#e4583a';
    g.fillRect(x, y, w, 3);
    g.fillStyle = '#7a1a0a';
    g.fillRect(x, y + h - 3, w, 3);
    // заклёпки
    g.fillStyle = '#e8c070';
    for (const [rx, ry] of [[x + 3, y + 5], [x + w - 5, y + 5], [x + 3, y + h - 6], [x + w - 5, y + h - 6]]) {
      g.fillRect(rx, ry, 2, 2);
    }
    // гнездо ручки
    g.fillStyle = '#2c2c32';
    g.fillRect(T / 2 - 5, y - 2, 10, 4);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    // надпись
    g.font = '900 11px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 3;
    g.strokeStyle = OUTLINE;
    g.strokeText('ТНТ', T / 2, y + h / 2 + 1);
    g.fillStyle = '#ffd23a';
    g.fillText('ТНТ', T / 2, y + h / 2 + 1);
  }

  // Клетка рисуется в два слоя: пол позади друга и прутья перед ним,
  // чтобы друг внутри мог шевелиться.
  function drawCageBack(g) {
    g.fillStyle = '#3e3328';
    g.fillRect(3, 3, T - 6, T - 6);
    const r = seeded(9);
    for (let i = 0; i < 30; i++) {
      g.fillStyle = r() < 0.5 ? '#4a3d30' : '#322920';
      g.fillRect(3 + r() * (T - 8), 3 + r() * (T - 8), 2, 1);
    }
  }

  function drawCageBars(g) {
    for (let x = 9; x <= T - 9; x += 10) {
      g.fillStyle = '#5a5e66';
      g.fillRect(x - 1, 5, 3, T - 10);
      g.fillStyle = '#c8ccd4';
      g.fillRect(x - 1, 5, 1, T - 10);
    }
    for (const y of [2, T - 8]) {
      g.fillStyle = '#6c7079';
      g.fillRect(2, y, T - 4, 6);
      g.fillStyle = '#b9bdc6';
      g.fillRect(2, y, T - 4, 1);
      g.fillStyle = '#3c3f45';
      g.fillRect(2, y + 5, T - 4, 1);
      // заклёпки
      g.fillStyle = '#dfe2e8';
      for (let x = 5; x < T - 4; x += 9) g.fillRect(x, y + 2, 2, 2);
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1;
      g.strokeRect(2.5, y + 0.5, T - 5, 5);
    }
    g.strokeStyle = OUTLINE;
    g.strokeRect(2.5, 2.5, T - 5, T - 5);
    // висячий замок
    g.strokeStyle = '#6d5410';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(T / 2, T - 11, 3, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#e0b020';
    g.fillRect(T / 2 - 4, T - 11, 8, 7);
    g.fillStyle = '#fff07a';
    g.fillRect(T / 2 - 3, T - 10, 6, 1);
    g.fillStyle = '#3a2a08';
    g.fillRect(T / 2 - 0.5, T - 8, 1, 2);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1;
    g.strokeRect(T / 2 - 3.5, T - 10.5, 8, 7);
  }

  const INK = '#1e140c', TAU = Math.PI * 2;
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function paint(g, fill, lw) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  function lock(g, x, y, a, len, wid, bend, fill, lw) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.moveTo(-wid, 3); g.bezierCurveTo(-wid * 1.25, -len * 0.45, bend * 0.2 - wid * 0.5, -len * 0.8, bend, -len);
    g.bezierCurveTo(bend * 0.5 + wid * 0.9, -len * 0.72, wid * 1.3, -len * 0.4, wid, 3); paint(g, fill, lw);
    g.restore();
  }
  function drawCoat(g, c, cy, R, seed, o = {}) {
    const r = seeded(seed), kind = c.coat || 'shaggy', hi = mix(c.fur, '#ffffff', 0.3), mid = c.fur, lo = mix(c.fur, c.dark, 0.6), LK = o.len || 1, small = !!o.small, w1 = small ? 1.9 : 1.5;
    const tone = (a, k) => { const t = -Math.sin(a) * 0.5 - Math.cos(a) * 0.35 + (r() - 0.5) * 0.35; return t > 0.42 ? hi : t < -0.18 ? lo : mix(mid, c.dark, k * 0.12); };
    const ball = (x, y, q) => { g.beginPath(); g.arc(x, y, q, 0, TAU); };
    const pick = o.pick || (() => true), warm = (col) => (o.hot ? mix(col, '#ffffff', o.hot) : col);
    if (kind === 'fluffy') {
      const N = 16, at = (i) => { const a = i / N * TAU; return [Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.92, a]; };
      const heat = [], on = Array.from({ length: N }, (_, i) => { const [x, y] = at(i); const v = pick(x, y - cy, 0); heat.push(o.hot); return v; }), core = pick(0, 0, 2);
      for (let i = 0; i < N; i++) { const [x, y] = at(i), q = 11.5 + r() * 3; if (!on[i]) continue; ball(x, y, q * on[i]); paint(g, null, 6); }
      for (let i = 0; i < N; i++) { const [x, y, a] = at(i), t = tone(a, 0); if (!on[i]) continue; ball(x, y, 12.5 * on[i]); o.hot = heat[i]; paint(g, warm(t), 0); o.hot = 0; }
      if (core) { ball(0, cy, R * 0.98); paint(g, mid, 0); }
      for (let i = 0; i < (small ? 13 : 22); i++) { const a = r() * TAU, q = R * (0.35 + r() * 0.55), x = Math.cos(a) * q, y = cy + Math.sin(a) * q; if (!pick(x, y - cy, 1)) continue; g.beginPath(); g.arc(x, y, 7, 0.4, 3.4); g.strokeStyle = c.dark; g.lineWidth = small ? 2.6 : 1.8; g.stroke(); }
      return;
    }
    const spiky = kind === 'spiky';
    const rows = small ? (spiky ? [[20, 0.88, 26, 7.5], [13, 0.5, 21, 8]] : [[17, 0.84, 27, 11.5], [11, 0.48, 25, 12]])
      : spiky ? [[26, 0.92, 26, 6.5], [20, 0.62, 20, 6], [13, 0.34, 16, 5]] : [[24, 0.86, 27, 9], [19, 0.6, 25, 9], [12, 0.32, 22, 8]];
    if (pick(0, 0, 9)) { g.beginPath(); g.ellipse(0, cy, R * 0.95, R * 0.9, 0, 0, TAU); paint(g, lo, 3); }
    rows.forEach(([n, q, len, wid], k) => {
      for (let j = 0; j < n; j++) {
        const i = j % 2 ? (j + 1) / 2 : n - j / 2, a = Math.PI / 2 + (i / n) * TAU + (r() - 0.5) * 0.12, x = Math.cos(a) * R * q, y = cy + Math.sin(a) * R * q * 0.95;
        const side = Math.cos(a), fall = spiky ? 0 : side * 0.42 * (Math.sin(a) < 0.2 ? 1 : 0.3);
        const col = tone(a, k);
        const L = [len * LK * (0.85 + r() * 0.4), wid * (0.85 + r() * 0.3), spiky ? 0 : (side >= 0 ? 1 : -1) * (5 + r() * 6)];
        const on = pick(x, y - cy, k);
        if (on) lock(g, x, y, a + Math.PI / 2 + fall, L[0] * on, L[1] * Math.min(1, +on), L[2], warm(c.stripe && Math.floor((y - cy + 60) / 11) % 2 ? c.stripe : col), k ? w1 : 3);
      }
    });
    if (o.back && pick(0, 0, 8)) for (const [q, w, a] of [[-12, 2, 2.7], [12, 2, 3.6], [0, -4, 3.1], [-8, -14, 2.8], [8, -14, 3.5]]) lock(g, q, cy + w, a, 24, 9, q < 0 ? 6 : -6, mix(c.fur, c.dark, 0.18), w1);
  }
  function drawCrown(g, c, y, tilt = 0, kind = c.tuft, k = 1, show = 5, pop = 1, hot = 0) {
    const hi = mix(c.fur, '#ffffff', 0.25), L = c.coat === 'fluffy' ? 0.78 : 1;
    const T = kind === 'twin' ? [[-1.05, 26, -17], [-0.6, 30, -14], [1.05, 26, 17], [0.6, 30, 14]]
      : kind === 'curl' ? [[-0.35, 22, -4], [0.75, 30, 4], [0.42, 35, 2], [0.05, 31, -1]]
        : [[-0.62, 27, -9], [0.62, 26, 9], [-0.3, 34, -4], [0.34, 34, 5], [0, 40, 0]];
    const n = Math.min(T.length, show);
    T.forEach(([a, l, x], i) => T.length - i <= n && lock(g, x, y + Math.abs(x) * 0.16, a * 0.9 + tilt, l * L * k * (T.length < 5 && show < 5 ? 0.78 : 1) * (T.length - i === show || (T.length < show && show === 5) ? pop : 1), 7.5, kind === 'curl' ? 13 : a < 0 ? -7 : 8, mix(i % 2 ? c.fur : hi, '#ffffff', T.length - i === show ? hot : 0), 2.8));
  }

  const BULBS = ['#ff5a4a', '#ffe24a', '#5ad85a', '#5ab4ff', '#ff8ad0'];
  function drawBulbs(g, cy, k = 1) {
    g.beginPath(); g.moveTo(-33, cy + 9); g.quadraticCurveTo(0, cy + 50, 33, cy + 9); paint(g, null, 3.4);
    BULBS.forEach((col, i) => {
      const t = 0.1 + i * 0.2, x = -33 + 66 * t, y = cy + 9 + 82 * t * (1 - t);
      const q = g.createRadialGradient(x, y + 7, 1, x, y + 7, 15 * k); q.addColorStop(0, col); q.addColorStop(1, col + '00');
      g.globalAlpha = 0.6; g.fillStyle = q; g.beginPath(); g.arc(x, y + 7, 15 * k, 0, TAU); g.fill(); g.globalAlpha = 1;
      g.fillStyle = INK; g.fillRect(x - 3.4 * k, y - 2, 6.8 * k, 6);
      g.beginPath(); g.ellipse(x, y + 8, 5 * k, 6.4 * k, 0, 0, TAU); paint(g, col, 2.4);
      g.beginPath(); g.arc(x - 1.6 * k, y + 6, 1.7 * k, 0, TAU); paint(g, 'rgba(255,255,255,0.9)', 0);
    });
  }
  const GROW = 20;
  function drawGrow(g, c, cy, R, level, o = {}) {
    const all = [], scratch = makeCanvas(1, 1).getContext('2d'), h = (x, y) => Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1;
    drawCoat(scratch, c, cy, R, 41, { ...o, pick: (x, y, k) => { all.push([x, y, k]); return false; } });
    const at = new Array(all.length), part = [[], [], []];
    all.forEach(([x, y, k], i) => { if (k > 7 || (k === 2 && !x && !y)) { at[i] = k === 9 ? GROW : k === 8 ? 18 : 16; return; } part[y < -R * 0.36 ? 0 : k === 0 && y < R * 0.42 ? 1 : 2].push(i); });
    const rank = [(i) => Math.abs(all[i][0]) + h(all[i][0], 1) * 4, (i) => all[i][1] + h(all[i][0], 2) * 5, (i) => (all[i][2] ? 30 : 0) - Math.abs(all[i][0])];
    part.forEach((p, n) => p.sort((a, b) => rank[n](a) - rank[n](b)).forEach((i, j) => { at[i] = n < 2 ? 6 + n * 5 + Math.floor(j * 5 / p.length) : 0; }));
    [[0, 16, 3], [1, 17, 4]].forEach(([inner, from, len]) => part[2].filter((i) => !!all[i][2] === !!inner).forEach((i, j, p) => { at[i] = from + Math.floor(j * len / p.length); }));
    if (level < GROW) drawBald(g, c, cy, 0);
    let n = 0;
    const q = { ...o, pick: () => { const l = at[n++]; const fresh = l <= level && l > (o.from == null ? level - 1 : o.from); q.hot = fresh ? o.shine || 0 : 0; return l > level ? 0 : fresh && o.pop != null ? o.pop : 1; } };
    drawCoat(g, c, cy, R, 41, q);
    if (level > 0) drawCrown(g, c, cy - 33, 0, c.tuft, 0.8, Math.min(5, level), level <= 5 && o.pop != null ? o.pop : 1, level <= 5 ? o.shine || 0 : 0);
    if (level > 5 && level < GROW && !o.back) { g.save(); g.beginPath(); g.ellipse(0, cy + 2, 26, 24, 0, 0, TAU); g.clip(); drawBald(g, c, cy, 0); g.globalAlpha = Math.max(0, level - 15) / 5; g.fillStyle = mix(c.fur, '#ffffff', 0.12); g.fillRect(-40, cy - 40, 80, 80); g.restore(); }
  }
  function drawBald(g, c, cy, grow = 0, stubble = false) {
    const q = g.createRadialGradient(-12, cy - 16, 6, 0, cy, 56); q.addColorStop(0, mix(c.fur, '#ffffff', 0.7)); q.addColorStop(0.6, mix(c.fur, '#ffffff', 0.42)); q.addColorStop(1, mix(c.fur, '#ffffff', 0.1));
    g.beginPath(); g.ellipse(0, cy + 3, 37, 39, 0, 0, TAU); paint(g, q, 3.4);
    g.beginPath(); g.ellipse(-13, cy - 26, 9, 5, -0.6, 0, TAU); paint(g, 'rgba(255,255,255,0.85)', 0);
    if (stubble) { g.strokeStyle = c.dark; g.lineWidth = 2.2; g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 7 + Math.sqrt(i) * 4.4, x = Math.cos(a) * r, y = cy + 4 + Math.sin(a) * r; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.5, y - 5); g.stroke(); } }
    const r = seeded(41), L = [];
    for (const [m, k, l, w] of [[20, 0.86, 25, 10], [14, 0.56, 24, 10]]) for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) / m) * TAU; L.push([Math.cos(a) * 38 * k, cy + Math.sin(a) * 38 * k, a, l * (0.85 + r() * 0.3), w]); }
    L.sort((a, b) => a[1] - b[1]);
    const cnt = Math.round(L.length * Math.max(0, (grow - 0.2) / 0.8));
    L.slice(0, cnt).reverse().forEach(([x, y, a, l, w], i) => lock(g, x, y, a + Math.PI / 2 + Math.cos(a) * 0.35, l * 0.8, w, x < 0 ? -6 : 6, mix(c.fur, i % 3 ? c.dark : '#ffffff', i % 3 ? 0.16 : 0.18), 2.6));
    if (grow > 0 || stubble) for (const a of [-0.5, 0.6, 0]) lock(g, a * 8, cy - 33, a, 15 + grow * 14, 4.4 + grow * 3, a * 6, c.fur, 2.6);
  }
  function drawSkipper(g, cy, small) {
    const w = small ? 4 : 3.2, T = cy - 30;
    g.beginPath(); g.moveTo(-27, T); g.bezierCurveTo(-46, T - 14, -40, T - 30, -20, T - 29); g.lineTo(20, T - 29); g.bezierCurveTo(40, T - 30, 46, T - 14, 27, T); g.closePath(); paint(g, '#f6f2e8', w);
    g.beginPath(); g.roundRect(-29, T - 7, 58, 12, 4); paint(g, '#24407e', w);
    g.beginPath(); g.moveTo(-25, T + 4); g.quadraticCurveTo(0, T + 17, 25, T + 4); g.closePath(); paint(g, '#152448', w);
    g.beginPath(); g.roundRect(-9, T - 33, 18, 7, 2); paint(g, '#8a94a4', w);
    const q = g.createRadialGradient(0, T - 42, 2, 0, T - 42, 34); q.addColorStop(0, 'rgba(255,240,140,0.95)'); q.addColorStop(1, 'rgba(255,220,80,0)');
    g.beginPath(); g.arc(0, T - 42, 34, 0, TAU); paint(g, q, 0);
    g.beginPath(); g.roundRect(-7, T - 50, 14, 18, 5); paint(g, '#fff6b0', w);
    g.beginPath(); g.moveTo(-11, T - 49); g.lineTo(0, T - 59); g.lineTo(11, T - 49); g.closePath(); paint(g, '#e23a2c', w);
    g.beginPath(); g.moveTo(0, T - 5); g.lineTo(0, T + 2); g.moveTo(-4, T); g.quadraticCurveTo(0, T + 4, 4, T); g.strokeStyle = '#ffd23a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.stroke();
  }
  function drawExtra(g, kind, cy, small, part) {
    const gave = kind === 'bosunGave'; if (gave) kind = 'bosun';
    const w = small ? 4 : 3, E = (x, y, a, b = a, q = 0) => { g.beginPath(); g.ellipse(x, y, a, b, q, 0, TAU); };
    if (kind === 'bow') {
      if (part !== 'top') return;
      g.save(); g.translate(22, cy - 34); g.rotate(0.25);
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(k * 21, -12); g.lineTo(k * 19, 12); g.closePath(); paint(g, '#ffd23a', w); }
      E(0, 0, 6); paint(g, '#f0a020', w); g.restore();
    } else if (kind === 'bosun' && part === 'top') {
      const T = cy - 21;
      for (const [a, b] of [[0.5, 24], [1.05, 21]]) { g.save(); g.translate(33, T); g.rotate(a); g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(b * 0.6, -10, b, -3); g.lineTo(b - 3, 8); g.quadraticCurveTo(b * 0.5, 3, 0, 5); g.closePath(); paint(g, '#c8281c', w); g.restore(); }
      g.beginPath(); g.moveTo(-36, T + 4); g.bezierCurveTo(-38, T - 34, 38, T - 34, 36, T + 4); g.quadraticCurveTo(0, T - 8, -36, T + 4); g.closePath(); paint(g, '#e83a2c', w);
      for (const [x, y] of [[-20, T - 9], [0, T - 17], [20, T - 9], [-8, T - 6], [10, T - 6]]) { E(x, y, 2.8); paint(g, '#fff6e0', 0); }
      E(34, T + 2, 6); paint(g, '#c8281c', w);
      E(-36, cy + 4, 5.4); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.stroke();
    } else if (kind === 'bosun') {
      for (const k of [-1, 1]) { lock(g, k * 2, cy + 11, k * 1.95, 25, 7, k * -8, '#d8782a', w); lock(g, k * 6, cy - 24, k * 1.3, 18, 4.6, k * 5, '#d8782a', w); }
      if (gave) return;
      g.beginPath(); g.moveTo(-27, cy + 22); g.quadraticCurveTo(0, cy + 44, 27, cy + 22); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#f0d898'; g.lineWidth = 2; g.stroke();
      g.save(); g.translate(2, cy + 37); g.rotate(0.3); g.beginPath(); g.roundRect(-12, -4, 22, 7, 3); paint(g, '#ffd23a', w); E(10, 2, 6.5); paint(g, '#ffd23a', w); E(10, 2, 2); paint(g, INK, 0); g.restore();
    } else if (kind === 'liana' && part === 'top') {
      const T = cy - 25;
      for (let i = 0; i < 11; i++) { const k = i / 10 * 2 - 1; g.save(); g.translate(k * 35, T + k * k * 11); g.rotate(k * 1.1 + (i % 2 ? 0.45 : -0.45)); g.beginPath(); g.moveTo(0, 5); g.quadraticCurveTo(-8, -6, 0, -17); g.quadraticCurveTo(8, -6, 0, 5); g.closePath(); paint(g, i % 2 ? '#2f8a3a' : '#54b84a', w); g.restore(); }
      for (const [x, y, q, col] of [[-22, T - 2, 8, '#ff5a94'], [23, T - 1, 6, '#ffd23a']]) { for (let k = 0; k < 5; k++) { E(x + Math.cos(k * 1.257) * q, y + Math.sin(k * 1.257) * q, q * 0.78); paint(g, col, w * 0.8); } E(x, y, q * 0.6); paint(g, col === '#ffd23a' ? '#e8702a' : '#ffe24a', w * 0.7); }
    } else if (kind === 'liana') {
      for (const k of [-1, 1]) for (const [x, y] of [[23, 9], [29, 4]]) { E(k * x, cy + y, 2.8); paint(g, '#fffbe8', 1.4); }
      const B = ['#fff3e0', '#ff8a5a', '#fff3e0', '#5ac8d8', '#fff3e0', '#ff8a5a', '#fff3e0'];
      B.forEach((q, i) => { const k = i / 6 * 2 - 1; E(k * 28, cy + 36 - k * k * 14, 5, 4.4); paint(g, q, w * 0.75); });
    }
  }
  function drawSpecs(g, c, cy, small) {
    const w = small ? 6 : 4.4;
    for (const [q, col] of [[w + 4.6, INK], [w, c.specs]]) {
      g.strokeStyle = col; g.lineWidth = q; g.lineCap = 'round';
      for (const k of [-1, 1]) {
        g.beginPath(); g.ellipse(k * 16.5, cy - 7, 17, 19, 0, 0, TAU); g.stroke();
        g.beginPath(); g.moveTo(k * 33, cy - 12); g.lineTo(k * 40, cy - 18); g.stroke();
      }
    }
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2.6;
    for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 16.5, cy - 7, 13, -2.7, -1.9); g.stroke(); }
  }
  function drawBeard(g, c, cy, small) {
    const hi = c.beard, lo = mix(c.beard, '#8a8478', 0.45), w = small ? 2.6 : 2.4;
    for (const [x, l] of [[-22, 17], [22, 17], [-15, 25], [15, 25], [-8, 32], [8, 32], [0, 37]]) lock(g, x, cy + 24 - Math.abs(x) * 0.25, Math.PI - x * 0.018, l, 6.8, x < 0 ? 4 : -4, Math.abs(x) % 5 ? hi : lo, w);
    for (const k of [-1, 1]) {
      lock(g, k * 3, cy + 13, k * 1.75, 24, 5.5, k * -5, hi, w);
      lock(g, k * 6, cy - 23, k * 1.2, 21, 5, k * 5, hi, w);
    }
  }

  const coats = new Map();
  function coatImage(g, c, back, crown, level = null) {
    const m = g.getTransform(), s = Math.min(6, Math.ceil(Math.hypot(m.a, m.b) * 4) / 4 || 1);
    const key = [c.fur, c.dark, c.stripe, c.coat, back, crown && c.tuft, s, level].join();
    let e = coats.get(key);
    if (!e) {
      if (coats.size > 160) coats.clear();
      e = makeCanvas(Math.ceil(56 * s), Math.ceil(60 * s));
      const q = e.getContext('2d'), k = 14 / 38;
      q.scale(s, s); q.translate(28, 34); q.scale(k, k);
      if (level != null) drawGrow(q, c, 0, 38, level, { small: s < 2.2, back, len: 0.76 });
      else drawCoat(q, c, 0, 38, 41, { small: s < 2.2, back, len: 0.76 });
      if (crown && level == null) drawCrown(q, c, -33, 0, c.tuft, 0.8);
      if (!back && (level == null || level >= GROW)) { q.beginPath(); q.ellipse(0, 2, 26, 24, 0, 0, TAU); q.fillStyle = mix(c.fur, '#ffffff', 0.12); q.fill(); }
      coats.set(key, e);
    }
    return e;
  }

  // ---------- Персонажи ----------
  // Лохматый шарик на ножках. Рисуется «живьём» каждый кадр,
  // чтобы можно было менять взгляд, позу и шаг.
  // (cx, footY) — точка между ступнями.
  //   opts.look   — направление взгляда {x, y}
  //   opts.helmet — каска подрывника (герой)
  //   opts.armsUp — лапы вверх («спасите!»), opts.wave — фаза махания
  //   opts.cheer  — лапы вверх, но от радости (освобождённый друг)
  //   opts.walk   — фаза шага (0 — стоит)
  function drawZzz(g, x, y) {
    const t = performance.now() / 1000;
    g.save();
    g.textAlign = 'center';
    g.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.45 + i / 3) % 1, s = 8 + k * 8;
      g.globalAlpha = Math.min(1, k * 5, (1 - k) * 3);
      g.font = `900 ${s}px "Arial Black", Arial, sans-serif`;
      g.lineWidth = 3.4;
      g.strokeStyle = '#1e140c';
      const zx = x + k * 13 + Math.sin(k * 7) * 2.5, zy = y - k * 24;
      g.strokeText('Z', zx, zy);
      g.fillStyle = '#ffffff';
      g.fillText('Z', zx, zy);
    }
    g.restore();
  }

  function drawFurball(g, cx, footY, c, opts = {}) {
    const dream = Sprites.asleep != null && (c === HERO || c.name === HERO.name);
    if (dream) opts = { ...opts, bald: Sprites.asleep, asleep: true };
    const look = opts.look || { x: 0, y: 1 };
    const back = look.y < 0; // идёт от нас — видим спину
    const walk = opts.walk || 0;
    const step = walk ? Math.sin(walk) * 2 : 0;
    const R = 14; // радиус тела
    const by = -20; // центр тела
    const helmet = !dream && opts.grow == null && (c.helm || (opts.helmet && !(Sprites.noHelmet && c === HERO)));

    g.save();
    g.translate(Math.round(cx), Math.round(footY));
    g.lineWidth = 1;
    g.strokeStyle = OUTLINE;
    g.lineJoin = 'round';

    // ступни
    for (const [sx, dy] of [[-1, step], [1, -step]]) {
      g.fillStyle = '#e3a15e';
      g.beginPath();
      g.ellipse(sx * 6, -3 + dy, 5, 3, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#f6cf98';
      g.fillRect(sx * 6 - 2, -5 + dy, 3, 1);
    }

    // лапки
    const wave = opts.wave || 0;
    for (const sx of [-1, 1]) {
      let hx;
      let hy;
      if (opts.armsUp) {
        hx = sx * (18 + Math.sin(wave + sx) * 2);
        hy = by - 17 - Math.abs(Math.cos(wave + sx)) * 3;
      } else {
        hx = sx * 19;
        hy = by + 8 - (walk ? Math.sin(walk + (sx > 0 ? Math.PI : 0)) * 1.5 : 0);
      }
      g.lineCap = 'round';
      g.lineWidth = 5;
      g.strokeStyle = OUTLINE;
      g.beginPath();
      g.moveTo(sx * 10, by);
      g.lineTo(hx, hy);
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = c.fur;
      g.stroke();
      g.fillStyle = '#e3a15e';
      g.beginPath();
      g.arc(hx, hy, 2.5, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = OUTLINE;
      g.stroke();
    }

    if (opts.pop != null) { g.save(); g.translate(0, by); g.scale(14 / 38, 14 / 38); drawGrow(g, c, 0, 38, opts.grow, { back, len: 0.76, pop: opts.pop, from: opts.from, shine: opts.shine }); if (!back && opts.grow >= GROW) { g.beginPath(); g.ellipse(0, 2, 26, 24, 0, 0, TAU); g.fillStyle = mix(c.fur, '#ffffff', 0.12); g.fill(); } g.restore(); }
    else if (opts.grow != null) g.drawImage(coatImage(g, c, back, true, opts.grow), -28, by - 34, 56, 60);
    else if (dream) g.drawImage(coatImage(g, c, back, true, Math.round(Sprites.asleep * GROW)), -28, by - 34, 56, 60);
    else if (opts.bald != null) { g.save(); g.translate(0, by); g.scale(14 / 38, 14 / 38); drawBald(g, c, 0, opts.bald); g.restore(); }
    else g.drawImage(coatImage(g, c, back, !helmet), -28, by - 34, 56, 60);
    g.lineWidth = 1;
    g.strokeStyle = OUTLINE;
    if (!back) drawFace(g, by, look, opts, c);
    if (c.bulbs && !back) { g.save(); g.translate(look.x * 3, by); g.scale(14 / 38, 14 / 38); drawBulbs(g, 0, 1.25); g.restore(); }
    if (c.specs && !back) { g.save(); g.translate(look.x * 3, by); g.scale(14 / 38, 14 / 38); drawSpecs(g, c, -3, true); g.restore(); }
    if (c.beard && !back) { g.save(); g.translate(look.x * 3, by); g.scale(14 / 38, 14 / 38); drawBeard(g, c, 0, true); g.restore(); }
    if (c.extra) for (const part of back ? ['top'] : ['face', 'top']) { g.save(); g.translate(part === 'face' ? look.x * 3 : 0, by); g.scale(14 / 38, 14 / 38); drawExtra(g, c.extra, 0, true, part); g.restore(); }
    if (c.skipper) { g.save(); g.translate(0, by); g.scale(14 / 38, 14 / 38); drawSkipper(g, 0, true); g.restore(); }
    if (helmet) drawHelmet(g, by - R + 3);
    if ((dream || (opts.asleep && opts.grow != null)) && !opts.quiet) drawZzz(g, 14, by - 14);

    g.restore();
  }

  function drawFace(g, by, look, opts, c = {}) {
    const scared = opts.armsUp && !opts.cheer;
    const mood = scared || opts.cheer ? 'happy' : c.mood || 'happy';
    const wide = mood === 'wow' ? 0.8 : 0;
    const lx = look.x * 3;
    const ly = look.y > 0 ? 1 : 0;
    if (opts.asleep) {
      g.save();
      g.lineCap = 'round';
      g.lineWidth = 2;
      g.strokeStyle = OUTLINE;
      for (const sx of [-1, 1]) {
        g.beginPath();
        g.moveTo(sx * 5 + lx - 4, by - 3 + ly);
        g.quadraticCurveTo(sx * 5 + lx, by + 1.5 + ly, sx * 5 + lx + 4, by - 3 + ly);
        g.stroke();
      }
      const o = 1.6 + Math.sin(performance.now() / 700) * 0.8;
      g.lineWidth = 1;
      g.fillStyle = '#5a1410';
      g.beginPath();
      g.ellipse(lx, by + 6 + ly, o + 0.4, o + 0.8, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      return;
    }
    // большие глаза
    for (const sx of [-1, 1]) {
      const ex = sx * 5 + lx;
      const ey = by - 4 + ly;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(ex, ey, 4.5 + wide * 0.4, 5.5 + wide, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = OUTLINE;
      g.stroke();
      if (c.iris) {
        g.fillStyle = c.iris;
        g.beginPath();
        g.ellipse(ex + look.x * 1.2, ey + 0.8, 3.3, 4, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#18120c';
      g.beginPath();
      g.ellipse(ex + look.x * 1.5, ey + 1, c.iris ? 1.7 : 2.2, c.iris ? 2.3 : 3, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(ex + look.x * 1.5 - 1.5, ey - 1, 1.5, 1.5);
      if (mood === 'sleepy') {
        g.save();
        g.beginPath();
        g.ellipse(ex, ey, 4.5, 5.5, 0, 0, Math.PI * 2);
        g.clip();
        g.fillStyle = c.fur;
        g.fillRect(ex - 6, ey - 7, 12, 7.5);
        g.restore();
        g.beginPath();
        g.moveTo(ex - 4.4, ey + 0.5);
        g.lineTo(ex + 4.4, ey + 0.5);
        g.stroke();
      }
      if (mood === 'angry' || mood === 'sad') {
        const inner = mood === 'angry' ? -2.5 : -7.5;
        const outer = mood === 'angry' ? -7 : -3.5;
        g.save();
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - sx * 4, ey + inner);
        g.lineTo(ex + sx * 4, ey + outer);
        g.stroke();
        g.restore();
      }
      if (scared) {
        // испуганные бровки
        g.strokeStyle = OUTLINE;
        g.beginPath();
        g.moveTo(ex - sx * 4, ey - 7);
        g.lineTo(ex + sx * 3, ey - 9);
        g.stroke();
      }
    }
    // рот
    g.fillStyle = '#5a1410';
    g.strokeStyle = OUTLINE;
    g.beginPath();
    if (mood === 'wow') {
      g.ellipse(lx, by + 6.5 + ly, 2, 2.6, 0, 0, Math.PI * 2);
    } else if (mood === 'calm' || mood === 'sad' || mood === 'angry' || mood === 'sleepy') {
      const bend = { calm: 3, sad: -4.5, angry: -2, sleepy: 1 }[mood];
      const my = by + (bend < 0 ? 8 : 6) + ly;
      g.save();
      g.lineWidth = 1.8;
      g.lineCap = 'round';
      g.moveTo(lx - 3.6, my);
      g.quadraticCurveTo(lx, my + bend, lx + 3.6, my);
      g.stroke();
      g.restore();
      return;
    } else if (scared) {
      // кричит «спасите!»
      g.ellipse(lx, by + 6 + ly, 3, 3.5, 0, 0, Math.PI * 2);
    } else {
      g.moveTo(lx - 5, by + 4 + ly);
      g.quadraticCurveTo(lx, by + 10 + ly, lx + 5, by + 4 + ly);
      g.closePath();
    }
    g.fill();
    g.stroke();
    if (!scared && mood === 'happy') {
      // язычок
      g.fillStyle = '#e8606a';
      g.fillRect(lx - 1.5, by + 6 + ly, 3, 1.5);
    }
  }

  // Жёлтая каска подрывника с фонариком.
  function drawHelmet(g, top) {
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1;
    g.fillStyle = '#f2c018';
    g.beginPath();
    g.arc(0, top, 10, Math.PI, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#fde67a';
    g.fillRect(-6, top - 7, 4, 2);
    g.fillStyle = '#c89a08';
    g.fillRect(4, top - 6, 3, 6);
    // поля каски
    g.fillStyle = '#e0aa10';
    g.fillRect(-12, top - 1, 24, 3);
    g.strokeRect(-11.5, top - 0.5, 23, 2);
    // фонарик
    g.fillStyle = '#fffbe0';
    g.fillRect(-2, top - 9, 4, 4);
    g.strokeRect(-2.5, top - 9.5, 5, 5);
  }

  // Набор готовых тайлов. Рисуются один раз в родном разрешении.
  function build() {
    return {
      grass: [0, 1, 2, 3].map((v) => tile((g) => drawGrass(g, v), 26, v + 1)),
      stone: [0, 1].map((v) => tile((g) => drawStone(g, v), 30, v + 11)),
      brick: tile(drawBrick, 28, 21),
      void: [0, 1, 2, 3].map((v) => tile((g) => drawVoid(g, v), 22, v + 31)),
      voidBy: [0, 1, 2, 3].map((k) => [0, 1, 2, 3].map((v) => tile((g) => drawVoid(g, v, k), 22, v + 31 + k * 7))),
      crate: tile(drawCrate, 22, 41),
      dynamite: tile(drawDynamite, 14, 51),
      detonator: tile(drawDetonator, 10, 81),
      cageBack: tile(drawCageBack, 16, 61),
      cageBars: tile(drawCageBars, 10, 71),
    };
  }

  window.Sprites = { T, FRIENDS, HERO, FURS, EYES, MOODS, COATS, LOOK, heroOf, setHero, build, drawFurball, roundRect, mix, lock, drawCoat, drawCrown, drawBeard, drawBulbs, drawSpecs, drawSkipper, drawExtra, drawBald, drawHelmet, HEROES, friendOf, noHelmet: false };
})();
