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

  // ---------- Персонажи ----------
  // Лохматый шарик на ножках. Рисуется «живьём» каждый кадр,
  // чтобы можно было менять взгляд, позу и шаг.
  // (cx, footY) — точка между ступнями.
  //   opts.look   — направление взгляда {x, y}
  //   opts.helmet — каска подрывника (герой)
  //   opts.armsUp — лапы вверх («спасите!»), opts.wave — фаза махания
  //   opts.cheer  — лапы вверх, но от радости (освобождённый друг)
  //   opts.walk   — фаза шага (0 — стоит)
  function drawFurball(g, cx, footY, c, opts = {}) {
    const look = opts.look || { x: 0, y: 1 };
    const back = look.y < 0; // идёт от нас — видим спину
    const walk = opts.walk || 0;
    const step = walk ? Math.sin(walk) * 2 : 0;
    const R = 14; // радиус тела
    const by = -19; // центр тела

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
        hx = sx * (15 + Math.sin(wave + sx) * 2);
        hy = by - 15 - Math.abs(Math.cos(wave + sx)) * 3;
      } else {
        hx = sx * 16;
        hy = by + 6 - (walk ? Math.sin(walk + (sx > 0 ? Math.PI : 0)) * 1.5 : 0);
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

    // мех: рваный контур из клочков
    const rnd = seeded(c.fur.charCodeAt(1) * 7 + c.fur.charCodeAt(3));
    const spiky = c.coat === 'spiky';
    const N = c.coat === 'fluffy' ? 0 : spiky ? 24 : 30;
    g.beginPath();
    if (!N) {
      for (let i = 0; i <= 13; i++) {
        const a = (i / 13) * Math.PI * 2, m = a - Math.PI / 13;
        const x = Math.cos(a) * R, y = by + Math.sin(a) * R * 0.95;
        if (i === 0) g.moveTo(x, y);
        else g.quadraticCurveTo(Math.cos(m) * (R + 7), by + Math.sin(m) * (R + 7) * 0.95, x, y);
      }
    }
    for (let i = 0; i <= N && N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = i % 2 ? R - (spiky ? 2 : 1) : R + (spiky ? 5 : 2) + rnd() * (spiky ? 2 : 3);
      const x = Math.cos(a) * r;
      const y = by + Math.sin(a) * r * 0.95;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillStyle = c.fur;
    g.fill();
    g.stroke();

    // объём: тень снизу-справа и светлое пятно сверху-слева
    g.save();
    g.clip();
    g.fillStyle = c.dark;
    g.globalAlpha = 0.55;
    g.beginPath();
    g.arc(5, by + 6, R, 0, Math.PI * 2);
    g.arc(-3, by - 2, R, 0, Math.PI * 2, true);
    g.fill('evenodd');
    g.globalAlpha = 0.35;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(-5, by - 7, 5, 3, -0.5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // шерстинки
    g.strokeStyle = c.dark;
    g.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 5 + rnd() * 7;
      const x = Math.cos(a) * r;
      const y = by + Math.sin(a) * r;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3);
      g.stroke();
    }

    if (!opts.helmet) drawTuft(g, by - R, c);
    if (!back) drawFace(g, by, look, opts, c);
    if (opts.helmet) drawHelmet(g, by - R + 3);

    g.restore();
  }

  // Хохолок на макушке.
  function drawTuft(g, top, c) {
    g.fillStyle = c.fur;
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1;
    g.beginPath();
    if (c.tuft === 'mohawk') {
      g.moveTo(-5, top + 3);
      g.lineTo(-4, top - 5);
      g.lineTo(-1, top + 1);
      g.lineTo(1, top - 7);
      g.lineTo(3, top + 1);
      g.lineTo(6, top - 4);
      g.lineTo(6, top + 3);
    } else if (c.tuft === 'twin') {
      g.moveTo(-8, top + 4);
      g.quadraticCurveTo(-12, top - 6, -4, top - 4);
      g.lineTo(-3, top + 2);
      g.moveTo(8, top + 4);
      g.quadraticCurveTo(12, top - 6, 4, top - 4);
      g.lineTo(3, top + 2);
    } else {
      g.moveTo(-3, top + 3);
      g.bezierCurveTo(-6, top - 8, 8, top - 8, 3, top - 2);
      g.bezierCurveTo(1, top - 4, 0, top, 3, top + 3);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }

  function drawFace(g, by, look, opts, c = {}) {
    const scared = opts.armsUp && !opts.cheer;
    const mood = scared || opts.cheer ? 'happy' : c.mood || 'happy';
    const wide = mood === 'wow' ? 0.8 : 0;
    const lx = look.x * 3;
    const ly = look.y > 0 ? 1 : 0;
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

  window.Sprites = { T, FRIENDS, HERO, FURS, EYES, MOODS, COATS, LOOK, heroOf, setHero, build, drawFurball, roundRect };
})();
