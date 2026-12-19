// Графика рисуется кодом — в духе казуальных игр 2000-х:
// сочные цвета, толстый тёмный контур, блики и мягкие тени.
// Тайлы заранее рисуются в отдельные холсты под текущий масштаб экрана,
// поэтому картинка остаётся чёткой при любом размере окна.
(function () {
  const T = 48; // размер клетки в логических пикселях
  const OUTLINE = '#2b1a0e';

  // Цвета друзей. Номер в карте уровня ('1'..'9') — индекс в этом списке.
  const FRIENDS = [
    { name: 'Кнопка', body: '#f472b0', belly: '#ffd2e8' },
    { name: 'Огурчик', body: '#69c23f', belly: '#d8f5b8' },
    { name: 'Сливка', body: '#9a6ad8', belly: '#e4d4fa' },
    { name: 'Бублик', body: '#f5a623', belly: '#ffe7b3' },
    { name: 'Ягодка', body: '#e8473f', belly: '#ffd0c8' },
    { name: 'Пломбир', body: '#f1f1f1', belly: '#ffffff' },
  ];
  const HERO = { name: 'Фитиль', body: '#3aa7d8', belly: '#cdeeff' };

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

  // Простой генератор псевдослучайных чисел, чтобы трава выглядела
  // одинаково при каждом запуске.
  function seeded(seed) {
    let s = (seed * 9301 + 49297) % 233280;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  // Создаёт холст под масштаб scale и рисует в нём в логических пикселях.
  function tile(scale, draw) {
    const c = makeCanvas(Math.ceil(T * scale), Math.ceil(T * scale));
    const g = c.getContext('2d');
    g.scale(scale, scale);
    draw(g);
    return c;
  }

  // ---------- Тайлы ----------

  function drawGrass(g, variant) {
    const grd = g.createLinearGradient(0, 0, 0, T);
    grd.addColorStop(0, '#86d04a');
    grd.addColorStop(1, '#63b232');
    g.fillStyle = grd;
    g.fillRect(0, 0, T, T);

    const r = seeded(variant * 131 + 7);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,200,0.16)' : 'rgba(20,70,10,0.16)';
      g.beginPath();
      g.ellipse(r() * T, r() * T, 2 + r() * 3, 1 + r() * 2, 0, 0, Math.PI * 2);
      g.fill();
    }

    // травинки
    g.strokeStyle = '#3f8f1d';
    g.lineWidth = 1.5;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = 6 + r() * (T - 12);
      const y = 10 + r() * (T - 14);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 3, y - 5);
      g.moveTo(x, y);
      g.lineTo(x, y - 7);
      g.moveTo(x, y);
      g.lineTo(x + 3, y - 5);
      g.stroke();
    }

    // иногда цветочек
    if (variant === 3) {
      const fx = 12 + r() * 24;
      const fy = 12 + r() * 24;
      g.fillStyle = '#fff';
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        g.beginPath();
        g.arc(fx + Math.cos(ang) * 3, fy + Math.sin(ang) * 3, 2.2, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#ffd23a';
      g.beginPath();
      g.arc(fx, fy, 2, 0, Math.PI * 2);
      g.fill();
    }
  }

  function drawStone(g) {
    g.fillStyle = '#3a3f47';
    g.fillRect(0, 0, T, T);

    const grd = g.createLinearGradient(0, 0, T, T);
    grd.addColorStop(0, '#c7cdd5');
    grd.addColorStop(1, '#6a727d');
    roundRect(g, 2, 2, T - 4, T - 4, 9);
    g.fillStyle = grd;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = OUTLINE;
    g.stroke();

    // блик сверху-слева
    g.strokeStyle = 'rgba(255,255,255,0.6)';
    g.lineWidth = 2.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(8, T - 14);
    g.quadraticCurveTo(8, 8, T - 14, 8);
    g.stroke();

    // трещинка
    g.strokeStyle = 'rgba(40,45,55,0.55)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(T - 14, T - 9);
    g.lineTo(T - 19, T - 17);
    g.lineTo(T - 15, T - 23);
    g.stroke();
  }

  function drawBrick(g) {
    g.fillStyle = '#5e2f18';
    g.fillRect(0, 0, T, T);
    const rowH = 12;
    for (let row = 0; row < 4; row++) {
      const offset = row % 2 ? -12 : 0;
      for (let bx = offset; bx < T; bx += 24) {
        const y = row * rowH + 1;
        const grd = g.createLinearGradient(0, y, 0, y + rowH - 2);
        grd.addColorStop(0, '#ec8650');
        grd.addColorStop(1, '#b4461f');
        g.fillStyle = grd;
        roundRect(g, bx + 1, y, 22, rowH - 2, 2);
        g.fill();
        g.fillStyle = 'rgba(255,220,180,0.45)';
        g.fillRect(bx + 3, y + 1, 18, 1.5);
      }
    }
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(1, 1, T - 2, T - 2);
  }

  function drawVoid(g, variant) {
    // Фон за пределами уровня — густые кусты.
    g.fillStyle = '#2f6b1f';
    g.fillRect(0, 0, T, T);
    const r = seeded(77 + variant * 53);
    for (let i = 0; i < 9; i++) {
      const x = r() * T;
      const y = r() * T;
      const rad = 7 + r() * 8;
      const grd = g.createRadialGradient(x - 3, y - 3, 1, x, y, rad);
      grd.addColorStop(0, '#5aa83a');
      grd.addColorStop(1, '#2d6a1c');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }
  }

  // ---------- Объекты ----------

  function drawCrate(g) {
    const grd = g.createLinearGradient(0, 4, 0, T - 4);
    grd.addColorStop(0, '#dca057');
    grd.addColorStop(1, '#9c6126');
    roundRect(g, 4, 3, T - 8, T - 8, 4);
    g.fillStyle = grd;
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = OUTLINE;
    g.stroke();

    // рамка из досок
    g.strokeStyle = '#7a4515';
    g.lineWidth = 3;
    g.strokeRect(9, 8, T - 18, T - 18);

    // диагональная доска
    g.lineCap = 'round';
    g.strokeStyle = '#6a3a10';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(11, T - 13);
    g.lineTo(T - 11, 10);
    g.stroke();
    g.strokeStyle = '#c98a40';
    g.lineWidth = 4;
    g.stroke();

    // гвоздики
    g.fillStyle = '#e8e0c8';
    for (const [x, y] of [[9, 8], [T - 9, 8], [9, T - 10], [T - 9, T - 10]]) {
      g.beginPath();
      g.arc(x, y, 1.6, 0, Math.PI * 2);
      g.fill();
    }

    // блик
    g.fillStyle = 'rgba(255,240,200,0.35)';
    g.fillRect(6, 5, T - 12, 2);
  }

  function drawDynamite(g) {
    // три шашки, перемотанные изолентой
    for (const i of [-1, 1, 0]) {
      const x = T / 2 + i * 9 - 5;
      const top = i === 0 ? 14 : 17;
      const grd = g.createLinearGradient(x, 0, x + 10, 0);
      grd.addColorStop(0, '#ff6a4a');
      grd.addColorStop(0.5, '#e52a1a');
      grd.addColorStop(1, '#9e1208');
      roundRect(g, x, top, 10, 44 - top, 4);
      g.fillStyle = grd;
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = OUTLINE;
      g.stroke();
      g.fillStyle = 'rgba(255,220,200,0.7)';
      g.fillRect(x + 2.5, top + 4, 1.8, 44 - top - 10);
    }

    // изолента
    g.fillStyle = '#2e2e36';
    roundRect(g, T / 2 - 16, 29, 32, 6, 2);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.5;
    g.stroke();

    // фитиль
    g.strokeStyle = '#4a3420';
    g.lineWidth = 2.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(T / 2, 14);
    g.bezierCurveTo(T / 2 + 2, 6, T / 2 + 10, 10, T / 2 + 9, 3);
    g.stroke();
  }

  function drawCage(g, friendIdx) {
    // пол клетки
    roundRect(g, 3, 3, T - 6, T - 6, 5);
    g.fillStyle = '#5b4632';
    g.fill();

    // друг внутри — грустный, смотрит на нас
    drawCritter(g, T / 2, T / 2 + 3, 13, FRIENDS[friendIdx % FRIENDS.length], {
      mood: 'sad',
    });

    // прутья
    for (let x = 9; x <= T - 9; x += 7.5) {
      const grd = g.createLinearGradient(x - 1.5, 0, x + 1.5, 0);
      grd.addColorStop(0, '#f2f4f7');
      grd.addColorStop(1, '#6b7380');
      g.fillStyle = grd;
      g.fillRect(x - 1.5, 6, 3, T - 12);
    }

    // верхняя и нижняя балки
    for (const y of [3, T - 10]) {
      const grd = g.createLinearGradient(0, y, 0, y + 7);
      grd.addColorStop(0, '#b9c1cc');
      grd.addColorStop(1, '#58606c');
      roundRect(g, 3, y, T - 6, 7, 2);
      g.fillStyle = grd;
      g.fill();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1.5;
      g.stroke();
    }

    roundRect(g, 3, 3, T - 6, T - 6, 5);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2.5;
    g.stroke();

    // замок
    g.strokeStyle = '#8a6a10';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(T / 2, T - 11, 3.5, Math.PI, 0);
    g.stroke();
    roundRect(g, T / 2 - 5, T - 11, 10, 8, 2);
    g.fillStyle = '#ffcf33';
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.5;
    g.stroke();
  }

  // ---------- Персонажи ----------
  // Круглый пушистый зверёк. Рисуется «живьём» каждый кадр,
  // чтобы можно было менять взгляд, настроение и покачивание.
  function drawCritter(g, cx, cy, r, colors, opts = {}) {
    const look = opts.look || { x: 0, y: 0 };
    const mood = opts.mood || 'happy';
    const squash = opts.squash || 1;

    g.save();
    g.translate(cx, cy);
    g.scale(1 / squash, squash);

    // лапки
    g.fillStyle = '#f0a33a';
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.8;
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.ellipse(sx * r * 0.45, r * 0.92, r * 0.32, r * 0.18, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }

    // ушки
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.arc(sx * r * 0.68, -r * 0.72, r * 0.3, 0, Math.PI * 2);
      g.fillStyle = colors.body;
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(sx * r * 0.68, -r * 0.72, r * 0.15, 0, Math.PI * 2);
      g.fillStyle = '#ffb3c9';
      g.fill();
    }

    // хохолок
    g.fillStyle = colors.body;
    g.beginPath();
    g.moveTo(-r * 0.25, -r * 0.9);
    g.lineTo(-r * 0.1, -r * 1.35);
    g.lineTo(r * 0.05, -r * 0.95);
    g.lineTo(r * 0.25, -r * 1.25);
    g.lineTo(r * 0.3, -r * 0.85);
    g.closePath();
    g.fill();
    g.stroke();

    // тело с объёмом
    const grd = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
    grd.addColorStop(0, '#ffffff');
    grd.addColorStop(0.18, colors.body);
    grd.addColorStop(1, shade(colors.body, -0.35));
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fillStyle = grd;
    g.fill();
    g.lineWidth = 2.2;
    g.stroke();

    // животик
    g.beginPath();
    g.ellipse(0, r * 0.45, r * 0.55, r * 0.4, 0, 0, Math.PI * 2);
    g.fillStyle = colors.belly;
    g.globalAlpha = 0.85;
    g.fill();
    g.globalAlpha = 1;

    // глаза
    for (const sx of [-1, 1]) {
      const ex = sx * r * 0.33;
      const ey = -r * 0.18;
      g.beginPath();
      g.ellipse(ex, ey, r * 0.26, r * 0.32, 0, 0, Math.PI * 2);
      g.fillStyle = '#fff';
      g.fill();
      g.lineWidth = 1.5;
      g.stroke();
      g.beginPath();
      g.arc(ex + look.x * r * 0.1, ey + look.y * r * 0.1 + r * 0.04, r * 0.13, 0, Math.PI * 2);
      g.fillStyle = '#1a1a1a';
      g.fill();
      g.beginPath();
      g.arc(ex + look.x * r * 0.1 - r * 0.05, ey + look.y * r * 0.1 - r * 0.02, r * 0.05, 0, Math.PI * 2);
      g.fillStyle = '#fff';
      g.fill();

      if (mood === 'sad') {
        // грустные бровки
        g.strokeStyle = OUTLINE;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(ex - sx * r * 0.22, ey - r * 0.36);
        g.lineTo(ex + sx * r * 0.18, ey - r * 0.46);
        g.stroke();
      }
    }

    // щёчки
    g.fillStyle = 'rgba(255,90,120,0.35)';
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.ellipse(sx * r * 0.62, r * 0.2, r * 0.14, r * 0.09, 0, 0, Math.PI * 2);
      g.fill();
    }

    // рот
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.8;
    g.lineCap = 'round';
    g.beginPath();
    if (mood === 'sad') {
      g.arc(0, r * 0.42, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      g.arc(0, r * 0.14, r * 0.2, Math.PI * 0.15, Math.PI * 0.85);
    }
    g.stroke();

    if (opts.helmet) drawHelmet(g, r);

    g.restore();
  }

  // Жёлтая каска подрывника с фонариком.
  function drawHelmet(g, r) {
    const grd = g.createLinearGradient(0, -r * 1.2, 0, -r * 0.4);
    grd.addColorStop(0, '#fff17a');
    grd.addColorStop(1, '#e8a500');
    g.beginPath();
    g.ellipse(0, -r * 0.48, r * 0.82, r * 0.7, 0, Math.PI, 0);
    g.closePath();
    g.fillStyle = grd;
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();

    // козырёк
    roundRect(g, -r * 0.98, -r * 0.55, r * 1.96, r * 0.2, r * 0.08);
    g.fillStyle = '#f2b400';
    g.fill();
    g.stroke();

    // фонарик
    g.beginPath();
    g.arc(0, -r * 0.88, r * 0.2, 0, Math.PI * 2);
    g.fillStyle = '#fffbe0';
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(-r * 0.05, -r * 0.93, r * 0.07, 0, Math.PI * 2);
    g.fillStyle = '#fff';
    g.fill();
  }

  // Осветлить (amount > 0) или затемнить (amount < 0) цвет вида #rrggbb.
  function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
      Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)
    );
    return `rgb(${ch[0]},${ch[1]},${ch[2]})`;
  }

  // Набор готовых тайлов под нужный масштаб.
  function build(scale) {
    return {
      grass: [0, 1, 2, 3].map((v) => tile(scale, (g) => drawGrass(g, v))),
      stone: tile(scale, drawStone),
      brick: tile(scale, drawBrick),
      void: [0, 1, 2, 3].map((v) => tile(scale, (g) => drawVoid(g, v))),
      crate: tile(scale, drawCrate),
      dynamite: tile(scale, drawDynamite),
      cage: FRIENDS.map((_, i) => tile(scale, (g) => drawCage(g, i))),
    };
  }

  window.Sprites = { T, FRIENDS, HERO, build, drawCritter, roundRect };
})();
