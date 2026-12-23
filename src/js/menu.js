// Главное меню. Заставки (номер = поле menu у главы в CHAPTERS):
//   0 — «Луг»: день, указатель-столб, деревянная тюрьма с друзьями в окне;
//   1 — «Карьер»: закат, таблички на верёвках, друзья в клетке на вагонетке;
//   2 — «Ночная тюрьма»: луна, прожектор, доска объявлений, Фитиль в кустах;
//   3 — «Болото»: утро, туман, плот с клеткой, Фитиль на мостках;
//   4 — «Вулкан»: извержение, лава, клетка над лавой на цепи;
//   5 — «Зима»: снег, сияние, ледяная тюрьма-иглу, Фитиль на санках;
//   6 — «Мастерская»: стена из досок, полки с динамитом, лампа, клетка в углу (подходит к любой главе);
//   7 — «Карта»: карта приключений на столе, свеча, путь к кресту, золотая клетка (к любой главе);
//   8 — «Небо»: облака, Фитиль на скале, друзья в клетке под воздушным шаром (к любой главе).
// Неподвижный фон рисуется один раз, живое (облака, друзья, искры) — каждый кадр.
(function () {
  const W = 960;
  const H = 720;
  const OUTLINE = '#1e140c';
  const { seeded } = UI;

  // Кнопки меню: [id, текст]. Позиции зависят от главы.
  const ITEMS = [
    ['play', 'Играть'],
    ['levels', 'Уровни'],
    ['hall', 'Зал славы'],
    ['settings', 'Настройки'],
    ['exit', 'Выход'],
  ];

  const LAYOUTS = [
    // Указатель: стрелки по очереди вправо и влево от столба.
    ITEMS.map((_, i) => ({
      x: i % 2 ? 222 : 458,
      y: 268 + i * 66,
      w: 280,
      h: 58,
      shape: i % 2 ? 'arrowL' : 'arrowR',
    })),
    // Таблички, подвешенные друг под другом на верёвках.
    ITEMS.map((_, i) => ({ x: 360, y: 276 + i * 70, w: 240, h: 58, shape: 'plank' })),
    // Доски, прибитые к доске объявлений.
    ITEMS.map((_, i) => ({ x: 365, y: 290 + i * 62, w: 230, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360 + (i % 2 ? 12 : -12), y: 272 + i * 66, w: 240, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 392, y: 280 + i * 68, w: 220, h: 54, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 350, y: 270 + i * 66, w: 260, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360, y: 276 + i * 66, w: 240, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360 + [0, 14, -10, 8, -4][i], y: 272 + i * 66, w: 240, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360, y: 262 + i * 70, w: 240, h: 54, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360, y: 290 + i * 66, w: 240, h: 54, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 340, y: 284 + i * 70, w: 240, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360 + (i % 2 ? 8 : -8), y: 284 + i * 68, w: 240, h: 56, shape: 'plank' })),
    ITEMS.map((_, i) => ({ x: 360, y: 286 + i * 66, w: 240, h: 54, shape: 'plank' })),
  ];

  // Где стоит рубильник с надписью «ТНТ» в каждой главе (левый верхний угол корпуса).
  // Нажатие на саму надпись открывает редактор уровней.
  const TNT_SPOTS = [
    [318, 630],
    [40, 652],
    [214, 584],
    [250, 552],
    [220, 572],
    [20, 634],
    [240, 526],
    [170, 640],
    [262, 546],
    [262, 596],
    [262, 610],
    [262, 624],
    [274, 410, 54, 74],
  ];
  // Прямоугольник надписи «ТНТ» относительно корпуса рубильника.
  const TNT_LABEL = { x: 6, y: 12, w: 34, h: 16 };

  const HERO_SPOTS = [[190, 577, 2.6], [185, 655, 2.6], [190, 622, 2.6], [180, 588, 2.6], [170, 610, 2.6], [270, 642, 2.4], [190, 690, 2.6], [110, 690, 2.4], [210, 592, 2.6], [170, 650, 2.6], [170, 664, 2.6], [170, 678, 2.6], [190, 650, 2.6]];

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // ---------- Общие кусочки пейзажа ----------

  function skyGradient(g, stops, h) {
    const grd = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([p, c]) => grd.addColorStop(p, c));
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
  }

  // Холм: волнистая линия с заливкой до низа экрана.
  function hill(g, baseY, amp, freq, phase, top, bottom) {
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) {
      g.lineTo(x, baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase) * amp * 0.3);
    }
    g.lineTo(W, H);
    g.closePath();
    const grd = g.createLinearGradient(0, baseY - amp, 0, H);
    grd.addColorStop(0, top);
    grd.addColorStop(1, bottom);
    g.fillStyle = grd;
    g.fill();
    g.strokeStyle = 'rgba(20,40,10,0.6)';
    g.lineWidth = 2;
    g.stroke();
  }

  function grassTufts(g, y0, y1, count, seed, colors) {
    const r = seeded(seed);
    g.lineWidth = 2;
    g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = r() * W;
      const y = y0 + r() * (y1 - y0);
      g.strokeStyle = colors[i % colors.length];
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        g.moveTo(x + k * 2, y);
        g.lineTo(x + k * 4 + (r() - 0.5) * 3, y - 8 - r() * 8);
        g.stroke();
      }
    }
  }

  function cloud(g, x, y, s, light = '#ffffff', shade = '#b9d6f2') {
    const puffs = [[0, 0, 1], [-0.9, 0.25, 0.7], [0.95, 0.2, 0.75], [-0.4, -0.35, 0.75], [0.45, -0.4, 0.8]];
    for (const [dx, dy, r] of puffs) {
      const cx = x + dx * 50 * s;
      const cy = y + dy * 40 * s;
      const rr = r * 42 * s;
      const grd = g.createRadialGradient(cx - rr * 0.3, cy - rr * 0.4, rr * 0.2, cx, cy, rr);
      grd.addColorStop(0, light);
      grd.addColorStop(0.7, light);
      grd.addColorStop(1, shade);
      g.fillStyle = grd;
      g.beginPath();
      g.arc(cx, cy, rr, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Деревянный брус с волокнами (столбы, балки).
  function beam(g, x, y, w, h, vertical, seed) {
    const grd = vertical ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, '#a26c34');
    grd.addColorStop(0.5, '#8a5526');
    grd.addColorStop(1, '#5e3814');
    g.fillStyle = grd;
    g.fillRect(x, y, w, h);
    const r = seeded(seed);
    g.strokeStyle = 'rgba(50,25,8,0.5)';
    g.lineWidth = 1;
    for (let i = 0; i < (vertical ? w : h) / 3; i++) {
      g.beginPath();
      if (vertical) {
        const lx = x + r() * w;
        g.moveTo(lx, y);
        g.lineTo(lx + (r() - 0.5) * 3, y + h);
      } else {
        const ly = y + r() * h;
        g.moveTo(x, ly);
        g.lineTo(x + w, ly + (r() - 0.5) * 3);
      }
      g.stroke();
    }
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(x, y, w, h);
  }

  // Бревно в стене сруба.
  function log(g, x, y, w, h) {
    const grd = g.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, '#b47a40');
    grd.addColorStop(0.4, '#8e5a2a');
    grd.addColorStop(1, '#5a3412');
    g.fillStyle = grd;
    g.beginPath();
    g.roundRect(x, y, w, h, h / 2);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();
    // торцы с годовыми кольцами
    for (const ex of [x + h / 2, x + w - h / 2]) {
      g.fillStyle = '#d8a868';
      g.beginPath();
      g.ellipse(ex, y + h / 2, h * 0.35, h * 0.45, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.strokeStyle = '#9a6a34';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(ex, y + h / 2, h * 0.18, h * 0.24, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2;
    }
  }

  // Большой ящик с динамитом.
  function dynamiteCrate(g, x, y, w, h) {
    beam(g, x, y, w, h, false, 4);
    g.strokeStyle = '#4a2a0c';
    g.lineWidth = 6;
    g.strokeRect(x + 8, y + 8, w - 16, h - 16);
    g.save();
    g.font = `900 22px ${UI.FONT}`;
    g.textAlign = 'center';
    g.fillStyle = '#c8200e';
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1;
    g.translate(x + w / 2, y + h / 2 + 8);
    g.rotate(-0.06);
    g.fillText('ОПАСНО!', 0, 0);
    g.restore();
  }

  // Рубильник подрывника с проводом.
  function plunger(g, x, y) {
    g.fillStyle = '#c03018';
    g.fillRect(x, y, 46, 34);
    g.fillStyle = '#e8583a';
    g.fillRect(x, y, 46, 4);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(x, y, 46, 34);
    g.fillStyle = '#3a3a40';
    g.fillRect(x + 20, y - 26, 6, 26);
    g.fillStyle = '#5a5a62';
    g.fillRect(x + 6, y - 32, 34, 8);
    g.strokeRect(x + 20, y - 26, 6, 26);
    g.strokeRect(x + 6, y - 32, 34, 8);
    g.fillStyle = '#ffd23a';
    g.font = `900 12px ${UI.FONT}`;
    g.textAlign = 'center';
    g.fillText('ТНТ', x + 23, y + 23);
  }

  function bars(g, x, y, w, h, step) {
    for (let bx = x + step / 2; bx < x + w; bx += step) {
      g.fillStyle = '#4e525a';
      g.fillRect(bx - 3, y, 6, h);
      g.fillStyle = '#c8ccd4';
      g.fillRect(bx - 3, y, 2, h);
      g.strokeStyle = OUTLINE;
      g.lineWidth = 1.5;
      g.strokeRect(bx - 3, y, 6, h);
    }
  }

  // Табличка с выжженной надписью.
  function sign(g, x, y, w, h, text, seed) {
    g.drawImage(UI.plank(w, h, seed), x, y);
    g.save();
    g.font = `900 ${Math.round(h * 0.42)}px ${UI.FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // светлые буквы с тёмной обводкой, как на кнопках
    g.lineJoin = 'round';
    g.lineWidth = 5;
    g.strokeStyle = '#2a1404';
    g.strokeText(text, x + w / 2, y + h / 2 - 3);
    g.fillStyle = '#fff3d0';
    g.fillText(text, x + w / 2, y + h / 2 - 3);
    g.restore();
  }

  // ---------- Глава 1: Луг ----------

  function bgMeadow(g) {
    skyGradient(g, [[0, '#1f68c8'], [0.55, '#6ab8f2'], [0.75, '#a8dcff']], 560);
    // солнце
    const sun = g.createRadialGradient(850, 90, 10, 850, 90, 130);
    sun.addColorStop(0, 'rgba(255,255,220,1)');
    sun.addColorStop(0.25, 'rgba(255,240,150,0.9)');
    sun.addColorStop(1, 'rgba(255,240,150,0)');
    g.fillStyle = sun;
    g.fillRect(700, 0, 260, 240);

    hill(g, 470, 18, 0.006, 1, '#8ccc5a', '#5ea83a');
    hill(g, 560, 22, 0.008, 3, '#5fb03a', '#2f7a1e');
    grassTufts(g, 600, 715, 90, 7, ['#3f8a22', '#2a6a16', '#6cc040']);
    // цветы
    const r = seeded(3);
    for (let i = 0; i < 30; i++) {
      const x = r() * W;
      const y = 610 + r() * 100;
      g.fillStyle = ['#ffffff', '#ffe040', '#ff7ab0'][i % 3];
      for (let a = 0; a < 5; a++) {
        g.beginPath();
        g.arc(x + Math.cos(a * 1.26) * 3, y + Math.sin(a * 1.26) * 3, 2.2, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#e07a10';
      g.fillRect(x - 1, y - 1, 2, 2);
    }

    // деревянная тюрьма-сруб
    for (let i = 0; i < 9; i++) log(g, 630, 395 + i * 27, 300, 28);
    // крыша
    g.beginPath();
    g.moveTo(600, 400);
    g.lineTo(780, 285);
    g.lineTo(960, 400);
    g.closePath();
    g.fillStyle = '#6a3e1a';
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();
    g.save();
    g.clip();
    g.strokeStyle = 'rgba(30,15,5,0.6)';
    g.lineWidth = 2;
    for (let x = 600; x < 960; x += 22) {
      g.beginPath();
      g.moveTo(x, 410);
      g.lineTo(780 + (x - 780) * 0.05, 285);
      g.stroke();
    }
    g.restore();
    // окно-проём
    g.fillStyle = '#24160a';
    g.fillRect(690, 450, 180, 105);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.strokeRect(690, 450, 180, 105);
    beam(g, 680, 552, 200, 14, false, 9);
    sign(g, 700, 395, 160, 46, 'ТЮРЬМА', 41);

    // столб указателя
    beam(g, 466, 240, 28, 430, true, 12);
    g.fillStyle = '#5e3814';
    g.beginPath();
    g.moveTo(460, 242);
    g.lineTo(480, 222);
    g.lineTo(500, 242);
    g.closePath();
    g.fill();
    g.stroke();

    // ящик, рубильник и провод
    dynamiteCrate(g, 100, 575, 180, 100);
    plunger(g, 318, 630);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(318, 655);
    g.bezierCurveTo(300, 700, 290, 640, 280, 660);
    g.stroke();

  }

  function liveMeadow(g, t) {
    // облака плывут
    for (const [x0, y, s, sp] of [[100, 120, 1, 8], [520, 70, 0.7, 5], [300, 200, 0.6, 11], [820, 230, 0.8, 7]]) {
      const x = ((x0 + t * sp) % (W + 300)) - 150;
      cloud(g, x, y, s);
    }
  }

  function charsMeadow(g, t) {
    // друзья в окне тюрьмы
    g.save();
    g.beginPath();
    g.rect(690, 450, 180, 103);
    g.clip();
    [[725, 1], [780, 2], [835, 0]].forEach(([x, f], i) => {
      drawChar(g, x, 562, 1.7, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    g.restore();
    bars(g, 690, 450, 180, 103, 26);
    // Фитиль на ящике
    const bob = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 190, 577 - bob, 2.6, Sprites.HERO, { helmet: true, look: { x: 0.4, y: 1 } });
  }

  // ---------- Глава 2: Карьер ----------

  function bgQuarry(g) {
    skyGradient(g, [[0, '#2a1d4a'], [0.4, '#9c3f62'], [0.65, '#ec7a3a'], [0.82, '#ffd07a']], 600);
    // солнце садится
    g.fillStyle = '#ffe9a0';
    g.beginPath();
    g.arc(700, 500, 90, 0, Math.PI * 2);
    g.fill();
    const glow = g.createRadialGradient(700, 500, 80, 700, 500, 260);
    glow.addColorStop(0, 'rgba(255,220,140,0.6)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = glow;
    g.fillRect(400, 240, 600, 480);

    // дальние столовые горы
    g.fillStyle = '#7a3448';
    g.beginPath();
    g.moveTo(0, 520);
    const r = seeded(9);
    let x = 0;
    while (x < W) {
      const w = 80 + r() * 140;
      const top = 400 + r() * 90;
      g.lineTo(x + 20, top);
      g.lineTo(x + w - 20, top);
      g.lineTo(x + w, 520);
      x += w;
    }
    g.lineTo(W, 720);
    g.lineTo(0, 720);
    g.closePath();
    g.fill();

    // ближние скалы с пластами породы
    function cliff(points, col, dark) {
      g.beginPath();
      points.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.save();
      g.clip();
      for (let y = 300; y < 720; y += 14) {
        g.fillStyle = dark;
        g.fillRect(0, y + Math.sin(y) * 3, W, 3);
      }
      g.restore();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2.5;
      g.stroke();
    }
    cliff([[0, 300], [90, 290], [130, 360], [230, 380], [300, 470], [330, 720], [0, 720]], '#a8603a', 'rgba(90,40,20,0.35)');
    cliff([[960, 330], [900, 340], [870, 420], [800, 430], [780, 520], [960, 540]], '#9a5434', 'rgba(80,35,18,0.35)');

    // земля карьера
    g.fillStyle = '#b8743c';
    g.fillRect(0, 610, W, 110);
    g.fillStyle = 'rgba(80,40,15,0.5)';
    g.fillRect(0, 610, W, 4);
    const rr = seeded(13);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = rr() < 0.5 ? '#8e5428' : '#d89458';
      g.beginPath();
      g.ellipse(rr() * W, 620 + rr() * 95, 2 + rr() * 5, 1.5 + rr() * 3, 0, 0, Math.PI * 2);
      g.fill();
    }

    // рельсы
    g.strokeStyle = '#4a2a10';
    g.lineWidth = 8;
    for (let sx = 560; sx < W; sx += 34) {
      g.beginPath();
      g.moveTo(sx, 668);
      g.lineTo(sx + 10, 690);
      g.stroke();
    }
    for (const ry of [668, 688]) {
      g.strokeStyle = OUTLINE;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(540, ry);
      g.lineTo(W, ry - 6);
      g.stroke();
      g.strokeStyle = '#b8bcc4';
      g.lineWidth = 2;
      g.stroke();
    }

    // рама для табличек
    beam(g, 338, 238, 24, 432, true, 21);
    beam(g, 598, 238, 24, 432, true, 22);
    beam(g, 320, 236, 320, 24, false, 23);
    // фонарь на камне
    g.fillStyle = '#6a6a72';
    g.beginPath();
    g.ellipse(300, 640, 46, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.stroke();

    // рубильник с проводом, уходящим к вагонетке
    plunger(g, ...TNT_SPOTS[1]);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(86, 676);
    g.bezierCurveTo(140, 712, 200, 690, 250, 708);
    g.stroke();
  }

  function liveQuarry(g, t) {
    // свет фонаря мерцает
    const k = 0.8 + Math.sin(t * 9) * 0.1 + Math.random() * 0.05;
    const glow = g.createRadialGradient(300, 600, 5, 300, 600, 90 * k);
    glow.addColorStop(0, 'rgba(255,220,120,0.55)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = glow;
    g.fillRect(200, 500, 200, 200);
    g.fillStyle = '#3a3a40';
    g.fillRect(288, 596, 24, 30);
    g.fillStyle = `rgba(255,230,140,${k})`;
    g.fillRect(292, 600, 16, 22);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(288, 596, 24, 30);
  }

  function charsQuarry(g, t) {
    // вагонетка с клеткой, чуть покачивается
    const sway = Math.sin(t * 2) * 1.5;
    g.save();
    g.translate(0, sway);
    // клетка с друзьями
    g.fillStyle = '#3e3328';
    g.fillRect(722, 486, 176, 92);
    g.save();
    g.beginPath();
    g.rect(722, 486, 176, 92);
    g.clip();
    [[760, 3], [815, 4], [865, 5]].forEach(([x, f], i) => {
      drawChar(g, x, 572, 1.55, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    g.restore();
    bars(g, 722, 486, 176, 92, 22);
    beam(g, 716, 478, 188, 10, false, 30);
    // кузов вагонетки
    g.beginPath();
    g.moveTo(700, 576);
    g.lineTo(920, 576);
    g.lineTo(900, 648);
    g.lineTo(720, 648);
    g.closePath();
    const grd = g.createLinearGradient(0, 576, 0, 648);
    grd.addColorStop(0, '#8a8e96');
    grd.addColorStop(1, '#4a4e56');
    g.fillStyle = grd;
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#c8ccd4';
    for (let x = 716; x < 910; x += 24) g.fillRect(x, 584, 4, 4);
    g.restore();
    for (const wx of [745, 875]) {
      g.fillStyle = '#2e2e34';
      g.beginPath();
      g.arc(wx, 656, 16, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = OUTLINE;
      g.stroke();
      g.fillStyle = '#9a9ea6';
      g.beginPath();
      g.arc(wx, 656, 5, 0, Math.PI * 2);
      g.fill();
    }
    // Фитиль у фонаря
    const bob = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 185, 655 - bob, 2.6, Sprites.HERO, { helmet: true, look: { x: 0.6, y: 1 } });
  }

  // ---------- Глава 3: Ночная тюрьма ----------

  const STARS = (() => {
    const r = seeded(77);
    return Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * 470, s: 1 + r() * 2, p: r() * 6 }));
  })();

  function bgNight(g) {
    skyGradient(g, [[0, '#050818'], [0.5, '#141c44'], [0.85, '#2a3466']], 620);
    // луна
    const glow = g.createRadialGradient(150, 120, 40, 150, 120, 170);
    glow.addColorStop(0, 'rgba(255,250,210,0.45)');
    glow.addColorStop(1, 'rgba(255,250,210,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 330, 300);
    g.fillStyle = '#fff6c8';
    g.beginPath();
    g.arc(150, 120, 56, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(200,190,140,0.5)';
    for (const [x, y, rr] of [[130, 105, 12], [170, 140, 9], [160, 95, 6], [128, 145, 5]]) {
      g.beginPath();
      g.arc(x, y, rr, 0, Math.PI * 2);
      g.fill();
    }

    hill(g, 600, 14, 0.007, 2, '#1e3a2a', '#0c1c12');
    grassTufts(g, 620, 715, 60, 17, ['#1c3a22', '#12281a', '#2a4a2c']);

    // каменная стена тюрьмы
    function stoneBlocks(x, y, w, h) {
      g.fillStyle = '#2a3040';
      g.fillRect(x, y, w, h);
      const r = seeded(x + y);
      for (let by = y; by < y + h; by += 30) {
        const off = ((by - y) / 30) % 2 ? 24 : 0;
        for (let bx = x - off; bx < x + w; bx += 48) {
          const tone = Math.floor(r() * 25);
          g.fillStyle = `rgb(${88 + tone},${96 + tone},${118 + tone})`;
          g.fillRect(Math.max(bx + 2, x), by + 2, Math.min(44, x + w - bx - 2), 26);
          g.fillStyle = 'rgba(200,210,240,0.25)';
          g.fillRect(Math.max(bx + 2, x), by + 2, Math.min(44, x + w - bx - 2), 2);
        }
      }
      g.strokeStyle = OUTLINE;
      g.lineWidth = 3;
      g.strokeRect(x, y, w, h);
    }
    stoneBlocks(620, 470, 340, 250);
    stoneBlocks(740, 250, 150, 222);
    // зубцы башни
    for (let x = 740; x < 890; x += 38) stoneBlocks(x, 222, 24, 30);
    // окно башни, внутри горит свет
    g.fillStyle = '#ffcf66';
    g.fillRect(772, 300, 86, 80);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.strokeRect(772, 300, 86, 80);

    // доска объявлений
    beam(g, 342, 300, 24, 390, true, 51);
    beam(g, 594, 300, 24, 390, true, 52);
    g.drawImage(UI.darkWood(300, 360, 53), 330, 260);
    g.strokeStyle = '#3a2210';
    g.lineWidth = 10;
    g.strokeRect(330, 260, 300, 360);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(325, 255, 310, 370);
    // козырёк
    g.beginPath();
    g.moveTo(310, 262);
    g.lineTo(480, 222);
    g.lineTo(650, 262);
    g.closePath();
    g.fillStyle = '#4a2a10';
    g.fill();
    g.stroke();
    g.save();
    g.translate(790, 590);
    g.rotate(-0.05);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(-58, -72, 124, 156);
    g.fillStyle = '#e8dcb0';
    g.fillRect(-62, -78, 124, 156);
    const pr = seeded(77);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = pr() < 0.5 ? 'rgba(150,110,60,0.25)' : 'rgba(255,250,220,0.3)';
      g.fillRect(-62 + pr() * 124, -78 + pr() * 156, 2, 2);
    }
    g.strokeStyle = '#8a6a3a';
    g.lineWidth = 2;
    g.strokeRect(-56, -72, 112, 144);
    g.strokeStyle = OUTLINE;
    g.strokeRect(-62, -78, 124, 156);
    g.fillStyle = '#5a2010';
    g.textAlign = 'center';
    g.font = `900 11px ${UI.FONT}`;
    g.fillText('РАЗЫСКИВАЕТСЯ', 0, -56);
    g.fillStyle = '#c8b890';
    g.fillRect(-38, -48, 76, 70);
    g.strokeStyle = '#5a4020';
    g.strokeRect(-38, -48, 76, 70);
    g.save();
    g.beginPath();
    g.rect(-38, -48, 76, 70);
    g.clip();
    drawChar(g, 0, 40, 1.9, Sprites.HERO, { helmet: true });
    g.fillStyle = 'rgba(120,80,30,0.25)';
    g.fillRect(-38, -48, 76, 70);
    g.restore();
    g.fillStyle = '#5a2010';
    g.font = `900 9px ${UI.FONT}`;
    g.fillText('НАГРАДА: 100 МОНЕТ', 0, 54);
    const room = g.measureText('НАГРАДА: 100 МОНЕ').width;
    const who = ((Progress.slot() && Progress.slot().name) || 'Фитиль').toUpperCase();
    let size = 13;
    do g.font = `900 ${size}px ${UI.FONT}`; while (g.measureText(who).width > room && (size -= 0.5) > 7);
    g.fillText(who, 0, 38);
    g.strokeStyle = OUTLINE;
    for (const [nx, ny] of [[-54, -70], [54, -70], [-54, 70], [54, 70]]) {
      g.fillStyle = '#8a8a90';
      g.beginPath();
      g.arc(nx, ny, 3, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  function liveNight(g, t) {
    for (const s of STARS) {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + s.p));
      g.fillStyle = `rgba(255,255,230,${a})`;
      g.fillRect(s.x, s.y, s.s, s.s);
    }
    // прожектор с башни
    const ang = Math.PI * 1.25 + Math.sin(t * 0.6) * 0.45;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const len = 700;
    const grd = g.createRadialGradient(815, 230, 10, 815, 230, len);
    grd.addColorStop(0, 'rgba(255,245,180,0.35)');
    grd.addColorStop(1, 'rgba(255,245,180,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(815, 230);
    g.lineTo(815 + Math.cos(ang - 0.12) * len, 230 + Math.sin(ang - 0.12) * len);
    g.lineTo(815 + Math.cos(ang + 0.12) * len, 230 + Math.sin(ang + 0.12) * len);
    g.closePath();
    g.fill();
    g.restore();
    g.fillStyle = '#d8dce4';
    g.fillRect(803, 218, 24, 14);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(803, 218, 24, 14);
  }

  function charsNight(g, t) {
    // друзья в окне башни
    g.save();
    g.beginPath();
    g.rect(772, 300, 86, 80);
    g.clip();
    [[795, 1], [838, 2]].forEach(([x, f], i) => {
      drawChar(g, x, 396, 1.5, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    g.restore();
    bars(g, 772, 300, 86, 80, 21);

    // Фитиль крадётся за кустом, фонарик на каске светит
    const peek = Math.sin(t * 1.2) * 6;
    drawChar(g, 190 + peek, 622, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.2 } });
    g.save();
    g.translate(TNT_SPOTS[2][0] + peek, TNT_SPOTS[2][1]);
    g.scale(0.8, 0.8);
    plunger(g, 0, 0);
    g.restore();
    const lamp = g.createRadialGradient(205 + peek, 497, 4, 205 + peek, 497, 60);
    lamp.addColorStop(0, 'rgba(255,250,200,0.7)');
    lamp.addColorStop(1, 'rgba(255,250,200,0)');
    g.fillStyle = lamp;
    g.fillRect(140 + peek, 437, 130, 120);
    // куст перед ним
    const r = seeded(5);
    for (let i = 0; i < 14; i++) {
      const x = 60 + r() * 260;
      const y = 640 + r() * 50;
      const rr = 26 + r() * 18;
      const grd = g.createRadialGradient(x - 8, y - 10, 4, x, y, rr);
      grd.addColorStop(0, '#2e5e34');
      grd.addColorStop(1, '#0e2414');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, rr, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Персонаж в увеличенном виде.
  function drawChar(g, x, footY, scale, who, opts) {
    g.save();
    g.translate(x, footY);
    g.scale(scale, scale);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.ellipse(0, -2, 16, 4, 0, 0, Math.PI * 2);
    g.fill();
    Sprites.drawFurball(g, 0, 0, who, opts);
    g.restore();
  }

  function reeds(g, x0, x1, baseY, count, seed) {
    const r = seeded(seed);
    for (let i = 0; i < count; i++) {
      const x = x0 + r() * (x1 - x0);
      const h = 60 + r() * 90;
      const lean = (r() - 0.5) * 18;
      g.strokeStyle = OUTLINE;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x, baseY);
      g.quadraticCurveTo(x + lean * 0.3, baseY - h * 0.6, x + lean, baseY - h);
      g.stroke();
      g.strokeStyle = r() < 0.5 ? '#5a8a3a' : '#7aa848';
      g.lineWidth = 3;
      g.stroke();
      if (r() < 0.55) {
        g.save();
        g.translate(x + lean, baseY - h);
        g.rotate(lean / 90);
        g.fillStyle = '#6a3a18';
        g.beginPath();
        g.roundRect(-5, 0, 10, 30, 5);
        g.fill();
        g.strokeStyle = OUTLINE;
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = 'rgba(255,200,140,0.35)';
        g.fillRect(-3, 4, 2, 20);
        g.restore();
      }
    }
  }

  function lilyPad(g, x, y, s, flower) {
    g.fillStyle = '#3e8a34';
    g.beginPath();
    g.ellipse(x, y, 30 * s, 10 * s, 0, 0.35, Math.PI * 2 - 0.05);
    g.lineTo(x, y);
    g.closePath();
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = 'rgba(200,255,160,0.35)';
    g.beginPath();
    g.ellipse(x - 8 * s, y - 3 * s, 12 * s, 3 * s, 0, 0, Math.PI * 2);
    g.fill();
    if (flower) {
      for (let a = 0; a < 6; a++) {
        g.save();
        g.translate(x + 4 * s, y - 4 * s);
        g.rotate(a * 1.05);
        g.fillStyle = a % 2 ? '#ffd0e4' : '#ff9ac4';
        g.beginPath();
        g.ellipse(0, -7 * s, 4 * s, 8 * s, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = '#ffd23a';
      g.beginPath();
      g.arc(x + 4 * s, y - 4 * s, 3.5 * s, 0, Math.PI * 2);
      g.fill();
    }
  }

  function bgSwamp(g) {
    skyGradient(g, [[0, '#4e6e9a'], [0.45, '#d8a8a0'], [0.7, '#f4d8b0']], 480);
    const sun = g.createRadialGradient(200, 400, 10, 200, 400, 200);
    sun.addColorStop(0, 'rgba(255,250,220,1)');
    sun.addColorStop(0.2, 'rgba(255,230,170,0.8)');
    sun.addColorStop(1, 'rgba(255,230,170,0)');
    g.fillStyle = sun;
    g.fillRect(0, 200, 420, 300);

    const r = seeded(61);
    g.fillStyle = '#5a7a6a';
    g.beginPath();
    g.moveTo(0, 480);
    for (let x = 0; x <= W; x += 30) g.lineTo(x, 430 - r() * 40 - (x % 90 === 0 ? 30 : 0));
    g.lineTo(W, 480);
    g.closePath();
    g.fill();
    g.fillStyle = '#3e5e4a';
    g.beginPath();
    g.moveTo(0, 485);
    for (let x = 0; x <= W; x += 24) g.lineTo(x, 455 - r() * 30);
    g.lineTo(W, 485);
    g.closePath();
    g.fill();

    const water = g.createLinearGradient(0, 470, 0, H);
    water.addColorStop(0, '#9ab8a8');
    water.addColorStop(0.25, '#4e8a86');
    water.addColorStop(1, '#173c40');
    g.fillStyle = water;
    g.fillRect(0, 470, W, H - 470);
    g.fillStyle = 'rgba(255,240,200,0.35)';
    for (let i = 0; i < 40; i++) {
      const y = 480 + r() * 230;
      const w = 20 + r() * 80 * (1 - (y - 470) / 300);
      g.fillRect(140 + (r() - 0.5) * 220, y, w, 2);
    }
    g.strokeStyle = 'rgba(20,50,40,0.6)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 470);
    g.lineTo(W, 470);
    g.stroke();

    for (const [x, y, s, f] of [[640, 560, 1, false], [600, 690, 1.3, true], [940, 520, 0.8, false], [330, 690, 1.1, false], [70, 500, 0.7, true]]) lilyPad(g, x, y, s, f);

    for (const x of [404, 556]) {
      beam(g, x - 11, 250, 22, 440, true, x);
      g.strokeStyle = 'rgba(220,240,230,0.6)';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, 690, 26, 6, 0, 0, Math.PI * 2);
      g.stroke();
    }

    reeds(g, 860, 960, 500, 14, 63);
    reeds(g, 0, 70, 640, 12, 64);

    beam(g, 0, 586, 300, 16, false, 65);
    beam(g, 0, 602, 300, 12, false, 66);
    for (const x of [40, 150, 270]) beam(g, x, 612, 16, 108, true, 67 + x);
    dynamiteCrate(g, 22, 516, 110, 70);
    plunger(g, ...TNT_SPOTS[3]);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(TNT_SPOTS[3][0] + 46, TNT_SPOTS[3][1] + 20);
    g.bezierCurveTo(330, 600, 300, 640, 340, 660);
    g.stroke();
  }

  const FOG = (() => {
    const r = seeded(71);
    return Array.from({ length: 9 }, () => ({ x: r() * W, y: 440 + r() * 120, w: 160 + r() * 200, sp: 6 + r() * 10 }));
  })();

  function liveSwamp(g, t) {
    for (const f of FOG) {
      const x = ((f.x + t * f.sp) % (W + f.w * 2)) - f.w;
      const grd = g.createRadialGradient(x, f.y, 5, x, f.y, f.w);
      grd.addColorStop(0, 'rgba(255,250,240,0.32)');
      grd.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = grd;
      g.save();
      g.translate(x, f.y);
      g.scale(1, 0.25);
      g.translate(-x, -f.y);
      g.fillRect(x - f.w, f.y - f.w, f.w * 2, f.w * 2);
      g.restore();
    }
    for (const [x, y, ph] of [[640, 560, 0], [600, 690, 1.3], [180, 660, 2.1], [900, 640, 0.6]]) {
      const k = ((t * 0.5 + ph) % 1.6) / 1.6;
      g.strokeStyle = `rgba(230,250,240,${0.5 * (1 - k)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, y + 6, 20 + k * 50, (20 + k * 50) * 0.25, 0, 0, Math.PI * 2);
      g.stroke();
    }
    const dx = 760 + Math.sin(t * 0.9) * 120;
    const dy = 380 + Math.sin(t * 2.3) * 30;
    g.fillStyle = 'rgba(200,240,255,0.55)';
    const flap = Math.sin(t * 60) * 0.5 + 0.5;
    g.beginPath();
    g.ellipse(dx - 6, dy - 3, 9, 3 * flap + 1, -0.3, 0, Math.PI * 2);
    g.ellipse(dx + 6, dy - 3, 9, 3 * flap + 1, 0.3, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#1a6ab0';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(dx - 12, dy);
    g.lineTo(dx + 8, dy);
    g.stroke();
  }

  function charsSwamp(g, t) {
    const bob = Math.sin(t * 1.6) * 3;
    const tilt = Math.sin(t * 1.1) * 0.025;
    g.save();
    g.translate(810, 600 + bob);
    g.rotate(tilt);
    g.fillStyle = '#3e3328';
    g.fillRect(-82, -96, 164, 88);
    g.save();
    g.beginPath();
    g.rect(-82, -96, 164, 88);
    g.clip();
    [[-46, 0], [2, 5], [48, 3]].forEach(([x, f], i) => {
      drawChar(g, x, -6, 1.5, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    g.restore();
    bars(g, -82, -96, 164, 88, 22);
    beam(g, -88, -104, 176, 10, false, 81);
    for (let i = 0; i < 5; i++) log(g, -110, -10 + (i % 2) * 3, 220, 22);
    g.restore();
    g.strokeStyle = 'rgba(230,250,240,0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(810, 618 + bob, 130, 14, 0, 0, Math.PI);
    g.stroke();

    const k = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 180, 588 - k, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.4 } });
  }

  function bgVolcano(g) {
    skyGradient(g, [[0, '#14060a'], [0.45, '#4a1210'], [0.8, '#b8401a']], 560);
    const r = seeded(91);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = `rgba(30,10,10,${0.25 + r() * 0.2})`;
      cloud(g, r() * W, 60 + r() * 160, 1 + r() * 0.8, 'rgba(60,24,22,0.55)', 'rgba(20,6,6,0.3)');
    }

    g.beginPath();
    g.moveTo(420, 560);
    g.lineTo(640, 250);
    g.lineTo(730, 244);
    g.lineTo(760, 256);
    g.lineTo(960, 520);
    g.lineTo(960, 560);
    g.closePath();
    const mount = g.createLinearGradient(0, 240, 0, 560);
    mount.addColorStop(0, '#3a2420');
    mount.addColorStop(1, '#1a0e0c');
    g.fillStyle = mount;
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();
    const crater = g.createRadialGradient(698, 250, 4, 698, 250, 120);
    crater.addColorStop(0, 'rgba(255,200,80,0.9)');
    crater.addColorStop(0.3, 'rgba(255,90,20,0.5)');
    crater.addColorStop(1, 'rgba(255,60,10,0)');
    g.fillStyle = crater;
    g.fillRect(560, 120, 280, 260);
    for (const [x0, path] of [[680, [[670, 320], [690, 380], [660, 450], [640, 530]]], [722, [[740, 300], [770, 360], [800, 420], [830, 500]]]]) {
      g.beginPath();
      g.moveTo(x0, 252);
      for (const [x, y] of path) g.lineTo(x, y);
      g.strokeStyle = '#2a0a04';
      g.lineWidth = 9;
      g.stroke();
      g.strokeStyle = '#ff7a1a';
      g.lineWidth = 5;
      g.stroke();
      g.strokeStyle = '#ffe080';
      g.lineWidth = 1.5;
      g.stroke();
    }

    g.fillStyle = '#22161a';
    g.beginPath();
    g.moveTo(0, 560);
    for (let x = 0; x <= W; x += 40) g.lineTo(x, 560 + Math.sin(x * 0.02) * 12 + r() * 10);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();
    g.stroke();
    for (let i = 0; i < 70; i++) {
      g.fillStyle = r() < 0.5 ? '#3a2a2e' : '#120a0c';
      g.beginPath();
      g.ellipse(r() * W, 590 + r() * 125, 3 + r() * 8, 2 + r() * 4, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.lineCap = 'round';
    for (const pts of [[[60, 700], [110, 670], [150, 690], [200, 660]], [[440, 715], [470, 680], [520, 690]], [[260, 600], [300, 620], [330, 605]]]) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = '#ff6a10';
      g.lineWidth = 4;
      g.stroke();
      g.strokeStyle = '#ffd060';
      g.lineWidth = 1.5;
      g.stroke();
    }

    g.beginPath();
    g.ellipse(810, 668, 150, 40, 0, 0, Math.PI * 2);
    g.fillStyle = '#1a0a08';
    g.fill();
    const lava = g.createRadialGradient(810, 664, 10, 810, 668, 150);
    lava.addColorStop(0, '#ffe680');
    lava.addColorStop(0.4, '#ff8a20');
    lava.addColorStop(1, '#b02808');
    g.fillStyle = lava;
    g.beginPath();
    g.ellipse(810, 670, 136, 32, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();

    function girder(x, y, w, h, vertical) {
      g.fillStyle = '#4a4e56';
      g.fillRect(x, y, w, h);
      g.fillStyle = '#7a7e88';
      if (vertical) g.fillRect(x, y, 4, h);
      else g.fillRect(x, y, w, 4);
      g.strokeStyle = '#2a2c32';
      g.lineWidth = 2;
      const n = Math.floor((vertical ? h : w) / 30);
      for (let i = 0; i < n; i++) {
        g.beginPath();
        if (vertical) {
          g.moveTo(x + 3, y + i * 30);
          g.lineTo(x + w - 3, y + i * 30 + 30);
        } else {
          g.moveTo(x + i * 30, y + 3);
          g.lineTo(x + i * 30 + 30, y + h - 3);
        }
        g.stroke();
      }
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2;
      g.strokeRect(x, y, w, h);
      g.fillStyle = '#9a9ea8';
      for (let i = 6; i < (vertical ? h : w); i += 30) {
        g.beginPath();
        if (vertical) g.arc(x + w / 2, y + i, 2, 0, Math.PI * 2);
        else g.arc(x + i, y + h / 2, 2, 0, Math.PI * 2);
        g.fill();
      }
    }
    girder(326, 232, 26, 450, true);
    girder(326, 224, 334, 22, false);
    girder(640, 224, 22, 22, true);
    g.beginPath();
    g.moveTo(352, 300);
    g.lineTo(420, 246);
    g.strokeStyle = '#4a4e56';
    g.lineWidth = 8;
    g.stroke();

    g.fillStyle = '#3a2c2e';
    g.beginPath();
    g.moveTo(80, 650);
    g.lineTo(110, 606);
    g.lineTo(260, 600);
    g.lineTo(300, 650);
    g.closePath();
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2.5;
    g.stroke();
    plunger(g, ...TNT_SPOTS[4]);
  }

  const EMBERS = (() => {
    const r = seeded(97);
    return Array.from({ length: 50 }, () => ({ x: 560 + r() * 400, sp: 30 + r() * 50, p: r(), d: (r() - 0.5) * 60, s: 1.5 + r() * 2 }));
  })();

  function liveVolcano(g, t) {
    for (let i = 0; i < 5; i++) {
      const k = ((t * 0.12 + i / 5) % 1);
      const x = 698 + Math.sin(i * 2 + t * 0.3) * 20 + k * 120;
      const y = 236 - k * 230;
      const rr = 30 + k * 80;
      const grd = g.createRadialGradient(x, y, 4, x, y, rr);
      grd.addColorStop(0, `rgba(70,44,44,${0.55 * (1 - k)})`);
      grd.addColorStop(1, 'rgba(40,20,20,0)');
      g.fillStyle = grd;
      g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    for (const e of EMBERS) {
      const k = (t * e.sp / 500 + e.p) % 1;
      const x = e.x + Math.sin(k * 6 + e.p * 9) * 12 + e.d * k;
      const y = 700 - k * 600;
      g.fillStyle = `rgba(255,${160 + Math.floor(e.p * 80)},60,${1 - k})`;
      g.fillRect(x, y, e.s, e.s);
    }
    const pulse = 0.5 + Math.sin(t * 2.2) * 0.15;
    const glow = g.createRadialGradient(810, 668, 20, 810, 668, 220);
    glow.addColorStop(0, `rgba(255,140,40,${pulse * 0.5})`);
    glow.addColorStop(1, 'rgba(255,100,20,0)');
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = glow;
    g.fillRect(590, 450, 440, 270);
    g.restore();
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.7 + i * 0.37) % 1;
      const bx = 720 + i * 50 + Math.sin(i * 3) * 10;
      const by = 672 + Math.cos(i * 5) * 12;
      g.fillStyle = '#ffd060';
      g.strokeStyle = '#b02808';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(bx, by - k * 4, 2 + k * 7, Math.PI, 0);
      g.fill();
      g.stroke();
    }
  }

  function charsVolcano(g, t) {
    const sw = Math.sin(t * 1.1) * 0.025;
    g.save();
    g.translate(810, 236);
    g.rotate(sw);
    g.strokeStyle = '#2a2c32';
    g.lineWidth = 4;
    g.setLineDash([8, 4]);
    g.beginPath();
    g.moveTo(0, -260);
    g.lineTo(0, 300);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#4a3a34';
    g.fillRect(-70, 300, 140, 96);
    g.save();
    g.beginPath();
    g.rect(-70, 300, 140, 96);
    g.clip();
    [[-34, 1], [2, 4], [38, 0]].forEach(([x, f], i) => {
      drawChar(g, x, 394, 1.35, Sprites.FRIENDS[f], { armsUp: true, wave: t * 7 + i * 2 });
    });
    g.restore();
    bars(g, -70, 300, 140, 96, 20);
    g.beginPath();
    g.moveTo(-80, 302);
    g.lineTo(0, 270);
    g.lineTo(80, 302);
    g.closePath();
    g.fillStyle = '#5a5e68';
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();
    beam(g, -76, 392, 152, 10, false, 93);
    g.restore();
    const glow = g.createRadialGradient(810, 640, 10, 810, 600, 120);
    glow.addColorStop(0, 'rgba(255,140,40,0.25)');
    glow.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = glow;
    g.fillRect(690, 480, 240, 200);

    const k = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 170, 610 - k, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.4 } });
  }

  function pine(g, x, y, s) {
    g.fillStyle = '#4a2a14';
    g.fillRect(x - 5 * s, y - 14 * s, 10 * s, 16 * s);
    for (let i = 0; i < 4; i++) {
      const w = (46 - i * 9) * s;
      const by = y - 10 * s - i * 26 * s;
      g.beginPath();
      g.moveTo(x - w, by);
      g.lineTo(x, by - 40 * s);
      g.lineTo(x + w, by);
      g.closePath();
      g.fillStyle = i % 2 ? '#1e4a3a' : '#245a44';
      g.fill();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2;
      g.stroke();
      g.beginPath();
      g.moveTo(x - w * 0.7, by - 10 * s);
      g.quadraticCurveTo(x - w * 0.3, by - 2 * s, x, by - 40 * s);
      g.quadraticCurveTo(x + w * 0.4, by - 4 * s, x + w * 0.75, by - 9 * s);
      g.quadraticCurveTo(x + w * 0.2, by - 18 * s, x, by - 40 * s);
      g.quadraticCurveTo(x - w * 0.2, by - 18 * s, x - w * 0.7, by - 10 * s);
      g.fillStyle = '#eef6ff';
      g.fill();
    }
  }

  function bgWinter(g) {
    skyGradient(g, [[0, '#101a44'], [0.45, '#3a4a8a'], [0.75, '#a08ac0'], [0.9, '#e8b8c8']], 520);
    const r = seeded(111);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`;
      g.fillRect(r() * W, r() * 260, 1.5, 1.5);
    }
    const moon = g.createRadialGradient(820, 110, 10, 820, 110, 120);
    moon.addColorStop(0, 'rgba(240,248,255,0.9)');
    moon.addColorStop(0.3, 'rgba(220,230,255,0.4)');
    moon.addColorStop(1, 'rgba(220,230,255,0)');
    g.fillStyle = moon;
    g.fillRect(700, 0, 240, 240);
    g.fillStyle = '#f4f8ff';
    g.beginPath();
    g.arc(820, 110, 34, 0, Math.PI * 2);
    g.fill();

    hill(g, 470, 30, 0.005, 0.5, '#b8c8ea', '#8a9ac8');
    for (let i = 0; i < 14; i++) pine(g, 20 + i * 70 + r() * 30, 500 + r() * 20, 0.55 + r() * 0.2);
    hill(g, 570, 18, 0.007, 2.2, '#f2f8ff', '#c4d4ee');

    g.fillStyle = '#9ed0ea';
    g.beginPath();
    g.ellipse(560, 650, 200, 34, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#5a8ab0';
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = 2;
    for (const [x, y, l] of [[440, 640, 60], [560, 660, 90], [650, 642, 40]]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + l, y - 6);
      g.stroke();
    }

    pine(g, 70, 600, 1.4);
    pine(g, 920, 560, 1.1);

    g.save();
    g.beginPath();
    g.moveTo(640, 600);
    g.arc(790, 600, 150, Math.PI, 0);
    g.closePath();
    const dome = g.createLinearGradient(640, 450, 940, 600);
    dome.addColorStop(0, '#ffffff');
    dome.addColorStop(1, '#a8c8e8');
    g.fillStyle = dome;
    g.fill();
    g.clip();
    g.strokeStyle = 'rgba(90,130,180,0.55)';
    g.lineWidth = 2;
    for (let row = 0; row < 6; row++) {
      const y = 600 - row * 26;
      g.beginPath();
      g.moveTo(630, y);
      g.lineTo(950, y);
      g.stroke();
      for (let x = 640 + (row % 2) * 22; x < 940; x += 44) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y - 26);
        g.stroke();
      }
    }
    g.restore();
    g.beginPath();
    g.moveTo(640, 600);
    g.arc(790, 600, 150, Math.PI, 0);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#1a2a44';
    g.beginPath();
    g.moveTo(726, 604);
    g.lineTo(726, 540);
    g.arc(790, 540, 64, Math.PI, 0);
    g.lineTo(854, 604);
    g.closePath();
    g.fill();
    g.stroke();
    sign(g, 724, 430, 132, 38, 'ТЮРЬМА', 113);

    g.fillStyle = '#f4f8ff';
    g.fillRect(0, 668, W, 52);
    g.strokeStyle = 'rgba(120,150,200,0.5)';
    g.beginPath();
    g.moveTo(0, 668);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, 668 + Math.sin(x * 0.05) * 3);
    g.stroke();

    beam(g, 467, 236, 26, 440, true, 115);
    g.fillStyle = '#f4f8ff';
    g.beginPath();
    g.ellipse(480, 236, 20, 9, 0, Math.PI, 0);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();

    g.fillStyle = '#c03018';
    g.beginPath();
    g.roundRect(110, 640, 200, 18, 6);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.stroke();
    g.strokeStyle = '#3a3a40';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(100, 676);
    g.lineTo(300, 676);
    g.quadraticCurveTo(332, 676, 330, 646);
    g.stroke();
    for (const x of [140, 270]) {
      g.beginPath();
      g.moveTo(x, 658);
      g.lineTo(x, 676);
      g.stroke();
    }
    dynamiteCrate(g, 118, 580, 110, 62);
    plunger(g, ...TNT_SPOTS[5]);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(66, 660);
    g.bezierCurveTo(90, 700, 110, 600, 120, 620);
    g.stroke();
  }

  const SNOW = (() => {
    const r = seeded(121);
    return Array.from({ length: 120 }, () => ({ x: r() * W, p: r(), sp: 25 + r() * 35, s: 1.5 + r() * 2.5, w: r() * 6 }));
  })();

  function liveWinter(g, t) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const [col, y0, ph] of [['80,255,170', 120, 0], ['120,180,255', 170, 2], ['200,120,255', 90, 4]]) {
      const grd = g.createLinearGradient(0, y0 - 60, 0, y0 + 60);
      grd.addColorStop(0, `rgba(${col},0)`);
      grd.addColorStop(0.5, `rgba(${col},0.16)`);
      grd.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(0, y0 + 60);
      for (let x = 0; x <= W; x += 30) g.lineTo(x, y0 - 40 + Math.sin(x * 0.008 + t * 0.4 + ph) * 30);
      for (let x = W; x >= 0; x -= 30) g.lineTo(x, y0 + 40 + Math.sin(x * 0.01 + t * 0.3 + ph) * 25);
      g.closePath();
      g.fill();
    }
    g.restore();
    for (const s of SNOW) {
      const y = ((s.p * H + t * s.sp) % (H + 20)) - 10;
      const x = (s.x + Math.sin(t * 0.8 + s.w) * 14 + W) % W;
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.beginPath();
      g.arc(x, y, s.s, 0, Math.PI * 2);
      g.fill();
    }
  }

  function charsWinter(g, t) {
    g.save();
    g.beginPath();
    g.moveTo(726, 604);
    g.lineTo(726, 540);
    g.arc(790, 540, 64, Math.PI, 0);
    g.lineTo(854, 604);
    g.closePath();
    g.clip();
    [[756, 4], [822, 2]].forEach(([x, f], i) => {
      drawChar(g, x, 606, 1.55, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    g.restore();
    g.save();
    g.beginPath();
    g.moveTo(726, 604);
    g.lineTo(726, 540);
    g.arc(790, 540, 64, Math.PI, 0);
    g.lineTo(854, 604);
    g.closePath();
    g.clip();
    for (let x = 738; x < 854; x += 22) {
      g.fillStyle = '#bfe4f8';
      g.fillRect(x - 4, 470, 8, 140);
      g.fillStyle = 'rgba(255,255,255,0.8)';
      g.fillRect(x - 4, 470, 2, 140);
      g.strokeStyle = '#4a7aa8';
      g.lineWidth = 1.5;
      g.strokeRect(x - 4, 470, 8, 140);
    }
    g.restore();

    const shiver = Math.sin(t * 30) * (Math.sin(t * 0.7) > 0.6 ? 1.2 : 0);
    drawChar(g, 270 + shiver, 642, 2.4, Sprites.HERO, { helmet: true, look: { x: 0.8, y: 0.3 } });
  }

  function stick(g, x, y, ang, len = 46) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    const grd = g.createLinearGradient(0, -7, 0, 7);
    grd.addColorStop(0, '#ff6a50');
    grd.addColorStop(0.5, '#d42a14');
    grd.addColorStop(1, '#8a1208');
    g.fillStyle = grd;
    g.beginPath();
    g.roundRect(-len / 2, -7, len, 14, 4);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#f0e0b0';
    g.fillRect(-len / 2 + 10, -7, 8, 14);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(len / 2, 0);
    g.quadraticCurveTo(len / 2 + 8, -6, len / 2 + 12, 2);
    g.stroke();
    g.restore();
  }

  function cageBox(g, x, y, w, h, friends, t, scale = 1.5) {
    g.fillStyle = '#3e3328';
    g.fillRect(x, y, w, h);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    const n = friends.length;
    friends.forEach((f, i) => {
      drawChar(g, x + (w / (n + 1)) * (i + 1), y + h + 2, scale, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    g.restore();
    bars(g, x, y, w, h, 22);
    beam(g, x - 6, y - 8, w + 12, 10, false, x);
    beam(g, x - 6, y + h - 2, w + 12, 10, false, x + 1);
  }

  function bgWorkshop(g) {
    g.drawImage(UI.darkWood(W, H, 131), 0, 0);
    const shade = g.createRadialGradient(480, 360, 200, 480, 360, 700);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = shade;
    g.fillRect(0, 0, W, H);
    beam(g, 0, 0, W, 30, false, 132);
    beam(g, 0, 210, W, 18, false, 133);

    const sky = g.createLinearGradient(0, 260, 0, 400);
    sky.addColorStop(0, '#5aa8f0');
    sky.addColorStop(1, '#bfe6ff');
    g.fillStyle = sky;
    g.fillRect(60, 260, 170, 140);
    g.save();
    g.beginPath();
    g.rect(60, 260, 170, 140);
    g.clip();
    g.fillStyle = '#6abf4a';
    g.beginPath();
    g.ellipse(150, 420, 160, 50, 0, 0, Math.PI * 2);
    g.fill();
    cloud(g, 110, 300, 0.35);
    g.restore();
    beam(g, 52, 252, 186, 10, false, 134);
    beam(g, 52, 398, 186, 12, false, 135);
    beam(g, 52, 252, 10, 156, true, 136);
    beam(g, 228, 252, 10, 156, true, 137);
    beam(g, 140, 260, 8, 140, true, 138);
    beam(g, 60, 326, 170, 7, false, 139);

    g.save();
    g.translate(150, 470);
    g.rotate(0.04);
    g.fillStyle = '#e6d2a0';
    g.fillRect(-80, -50, 160, 100);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(-80, -50, 160, 100);
    g.strokeStyle = '#a0784a';
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(-60, 30);
    g.bezierCurveTo(-30, -40, 20, 40, 50, -25);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = '#c8200e';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(42, -33);
    g.lineTo(58, -17);
    g.moveTo(58, -33);
    g.lineTo(42, -17);
    g.stroke();
    g.fillStyle = '#c8200e';
    g.beginPath();
    g.arc(0, -44, 4, 0, Math.PI * 2);
    g.fill();
    g.restore();

    for (const sy of [300, 430]) {
      beam(g, 650, sy, 290, 14, false, sy);
      for (const bx of [668, 908]) {
        g.fillStyle = '#5e3814';
        g.beginPath();
        g.moveTo(bx, sy + 14);
        g.lineTo(bx + 14, sy + 14);
        g.lineTo(bx, sy + 40);
        g.closePath();
        g.fill();
        g.strokeStyle = OUTLINE;
        g.lineWidth = 2;
        g.stroke();
      }
    }
    for (let i = 0; i < 4; i++) stick(g, 690 + i * 8, 286 - i * 3, -Math.PI / 2 + 0.08 * i, 40);
    for (let i = 0; i < 3; i++) {
      const jx = 760 + i * 44;
      g.fillStyle = ['rgba(120,200,255,0.6)', 'rgba(255,220,100,0.6)', 'rgba(140,255,150,0.6)'][i];
      g.beginPath();
      g.roundRect(jx, 262, 32, 38, 6);
      g.fill();
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = '#8a5a2a';
      g.fillRect(jx + 4, 256, 24, 8);
      g.strokeRect(jx + 4, 256, 24, 8);
    }
    beam(g, 880, 250, 40, 50, false, 141);
    dynamiteCrate(g, 680, 360, 120, 70);
    g.save();
    g.translate(870, 395);
    g.rotate(-0.4);
    beam(g, -6, -30, 12, 60, true, 142);
    g.fillStyle = '#7a7e88';
    g.fillRect(-18, -40, 36, 16);
    g.strokeStyle = OUTLINE;
    g.strokeRect(-18, -40, 36, 16);
    g.restore();

    const floor = g.createLinearGradient(0, 630, 0, H);
    floor.addColorStop(0, '#8a5a2a');
    floor.addColorStop(1, '#4a2a10');
    g.fillStyle = floor;
    g.fillRect(0, 630, W, 90);
    g.strokeStyle = 'rgba(30,15,5,0.6)';
    g.lineWidth = 2;
    for (let y = 646; y < H; y += 20) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 630);
    g.lineTo(W, 630);
    g.stroke();

    beam(g, 30, 560, 300, 22, false, 143);
    beam(g, 50, 582, 20, 70, true, 144);
    beam(g, 290, 582, 20, 70, true, 145);
    stick(g, 90, 552, 0.1);
    stick(g, 140, 548, -0.05);
    plunger(g, ...TNT_SPOTS[6]);
  }

  const DUST = (() => {
    const r = seeded(151);
    return Array.from({ length: 30 }, () => ({ x: r(), y: r(), p: r() * 6, s: 1 + r() * 1.5 }));
  })();

  function liveWorkshop(g, t) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const beamG = g.createLinearGradient(140, 330, 420, 680);
    beamG.addColorStop(0, 'rgba(255,240,190,0.18)');
    beamG.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = beamG;
    g.beginPath();
    g.moveTo(60, 400);
    g.lineTo(230, 400);
    g.lineTo(520, 700);
    g.lineTo(260, 700);
    g.closePath();
    g.fill();
    for (const d of DUST) {
      const k = (d.y + t * 0.02) % 1;
      const x = 120 + k * 260 + Math.sin(t + d.p) * 10 + d.x * 120;
      const y = 400 + k * 280;
      g.fillStyle = `rgba(255,240,200,${0.5 * Math.abs(Math.sin(t * 0.8 + d.p))})`;
      g.fillRect(x, y, d.s, d.s);
    }
    g.restore();
    const sw = Math.sin(t * 1.4) * 0.08;
    g.save();
    g.translate(300, 30);
    g.rotate(sw);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 120);
    g.stroke();
    const k = 0.85 + Math.sin(t * 8) * 0.08;
    const glow = g.createRadialGradient(0, 150, 5, 0, 150, 140 * k);
    glow.addColorStop(0, 'rgba(255,210,120,0.5)');
    glow.addColorStop(1, 'rgba(255,210,120,0)');
    g.fillStyle = glow;
    g.fillRect(-140, 10, 280, 280);
    g.fillStyle = '#3a3a40';
    g.fillRect(-16, 118, 32, 8);
    g.fillStyle = `rgba(255,220,130,${k})`;
    g.beginPath();
    g.roundRect(-12, 126, 24, 34, 6);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#3a3a40';
    g.fillRect(-16, 160, 32, 6);
    g.restore();
  }

  function charsWorkshop(g, t) {
    cageBox(g, 690, 500, 210, 120, [2, 0, 1], t, 1.6);
    const k = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 190, 690 - k, 2.6, Sprites.HERO, { helmet: true, look: { x: 0.5, y: 1 } });
  }

  function mapMarks(g) {
    const r = seeded(161);
    g.fillStyle = 'rgba(120,180,90,0.55)';
    for (const [x, y, rx, ry] of [[200, 300, 70, 40], [780, 260, 60, 34], [700, 600, 90, 40], [210, 600, 60, 30]]) {
      g.beginPath();
      g.ellipse(x, y, rx, ry, r() - 0.5, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(90,60,30,0.7)';
    g.lineWidth = 2;
    for (const [x, y] of [[170, 290], [200, 278], [230, 292], [760, 250], [790, 244], [680, 590], [720, 584]]) {
      g.beginPath();
      g.moveTo(x - 14, y + 10);
      g.lineTo(x, y - 12);
      g.lineTo(x + 14, y + 10);
      g.stroke();
    }
    g.fillStyle = 'rgba(60,110,60,0.7)';
    for (let i = 0; i < 14; i++) {
      const x = 120 + r() * 220;
      const y = 400 + r() * 120;
      g.beginPath();
      g.arc(x, y, 5, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(70,110,160,0.6)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(640, 220);
    g.bezierCurveTo(700, 340, 620, 420, 690, 520);
    g.stroke();
  }

  const MAP_PATH = [[150, 640], [180, 560], [140, 470], [210, 380], [190, 300], [280, 250], [660, 250], [720, 330], [680, 430], [760, 520]];

  function bgMap(g) {
    for (let y = 0; y < H; y += 72) beam(g, 0, y, W, 72, false, 170 + y);
    g.fillStyle = 'rgba(0,0,0,0.15)';
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(480, 450);
    g.rotate(-0.02);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(-382, -242, 776, 500);
    const par = g.createRadialGradient(0, 0, 150, 0, 0, 480);
    par.addColorStop(0, '#f0deb0');
    par.addColorStop(0.75, '#e0c690');
    par.addColorStop(1, '#a87a40');
    g.fillStyle = par;
    g.beginPath();
    g.moveTo(-390, -250);
    const r = seeded(171);
    for (let x = -390; x <= 390; x += 26) g.lineTo(x, -250 + r() * 6);
    for (let y = -250; y <= 250; y += 26) g.lineTo(390 - r() * 6, y);
    for (let x = 390; x >= -390; x -= 26) g.lineTo(x, 250 - r() * 6);
    for (let y = 250; y >= -250; y -= 26) g.lineTo(-390 + r() * 6, y);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(90,50,20,0.8)';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    mapMarks(g);

    g.save();
    g.translate(830, 620);
    g.strokeStyle = 'rgba(90,50,20,0.8)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 30, 0, Math.PI * 2);
    g.stroke();
    for (let a = 0; a < 4; a++) {
      g.rotate(Math.PI / 2);
      g.fillStyle = a % 2 ? 'rgba(90,50,20,0.8)' : 'rgba(180,40,20,0.8)';
      g.beginPath();
      g.moveTo(0, -42);
      g.lineTo(7, 0);
      g.lineTo(-7, 0);
      g.closePath();
      g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(90,50,20,0.9)';
    g.font = `900 14px ${UI.FONT}`;
    g.textAlign = 'center';
    g.fillText('С', 830, 572);

    g.save();
    g.translate(60, 140);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    g.beginPath();
    g.ellipse(6, 110, 40, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8a8e96';
    g.beginPath();
    g.ellipse(0, 104, 36, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.stroke();
    const wax = g.createLinearGradient(-14, 0, 14, 0);
    wax.addColorStop(0, '#fff6e0');
    wax.addColorStop(1, '#d8c8a0');
    g.fillStyle = wax;
    g.fillRect(-14, 20, 28, 84);
    g.strokeRect(-14, 20, 28, 84);
    g.restore();

    stick(g, 920, 300, 1.2);
    stick(g, 905, 330, 1.35);
    plunger(g, ...TNT_SPOTS[7]);
  }

  function liveMap(g, t) {
    g.save();
    g.strokeStyle = '#c8200e';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.setLineDash([2, 12]);
    g.lineDashOffset = -t * 20;
    g.beginPath();
    MAP_PATH.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.restore();
    const k = 0.85 + Math.sin(t * 10) * 0.08 + Math.sin(t * 23) * 0.04;
    const glow = g.createRadialGradient(60, 150, 4, 60, 150, 180 * k);
    glow.addColorStop(0, 'rgba(255,200,100,0.45)');
    glow.addColorStop(1, 'rgba(255,200,100,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 260, 340);
    g.save();
    g.translate(60, 160);
    g.scale(1, k);
    g.fillStyle = '#ffb030';
    g.beginPath();
    g.moveTo(0, -30);
    g.quadraticCurveTo(12, -6, 0, 0);
    g.quadraticCurveTo(-12, -6, 0, -30);
    g.fill();
    g.fillStyle = '#fff6c0';
    g.beginPath();
    g.ellipse(0, -7, 4, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function charsMap(g, t) {
    const pulse = 1 + Math.sin(t * 4) * 0.08;
    g.save();
    g.translate(780, 510);
    g.scale(pulse, pulse);
    g.strokeStyle = '#c8200e';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-14, -14);
    g.lineTo(14, 14);
    g.moveTo(14, -14);
    g.lineTo(-14, 14);
    g.stroke();
    g.restore();
    g.save();
    g.translate(820, 410);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    g.beginPath();
    g.ellipse(4, 66, 74, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.save();
    g.beginPath();
    g.moveTo(750, 476);
    g.lineTo(750, 400);
    g.arc(820, 400, 70, Math.PI, 0);
    g.lineTo(890, 476);
    g.closePath();
    g.fillStyle = 'rgba(40,30,20,0.55)';
    g.fill();
    g.clip();
    [[790, 4], [850, 1]].forEach(([x, f], i) => {
      drawChar(g, x, 474, 1.4, Sprites.FRIENDS[f], { armsUp: true, wave: t * 6 + i * 2 });
    });
    for (let x = 756; x < 890; x += 16) {
      g.fillStyle = '#d8b040';
      g.fillRect(x - 2, 320, 4, 160);
      g.fillStyle = '#fff0a0';
      g.fillRect(x - 2, 320, 1.5, 160);
    }
    g.restore();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(750, 476);
    g.lineTo(750, 400);
    g.arc(820, 400, 70, Math.PI, 0);
    g.lineTo(890, 476);
    g.stroke();
    g.fillStyle = '#c89a30';
    g.fillRect(742, 470, 156, 14);
    g.strokeRect(742, 470, 156, 14);
    g.fillRect(812, 320, 16, 12);
    g.strokeRect(812, 320, 16, 12);

    const k = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 110, 690 - k, 2.4, Sprites.HERO, { helmet: true, look: { x: 0.6, y: 0.6 } });
  }

  function balloon(g, x, y, s, a, b) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.strokeStyle = '#4a3020';
    g.lineWidth = 2;
    for (const dx of [-30, -10, 10, 30]) {
      g.beginPath();
      g.moveTo(dx * 1.6, 60);
      g.lineTo(dx, 130);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(0, -110);
    g.bezierCurveTo(110, -110, 110, 20, 30, 70);
    g.lineTo(-30, 70);
    g.bezierCurveTo(-110, 20, -110, -110, 0, -110);
    g.closePath();
    g.save();
    g.clip();
    for (let k = 4; k >= 0; k--) {
      g.fillStyle = k % 2 ? b : a;
      g.beginPath();
      g.ellipse(0, -20, k * 24 + 12, 130, 0, 0, Math.PI * 2);
      g.fill();
    }
    const hl = g.createRadialGradient(-35, -70, 5, -20, -40, 110);
    hl.addColorStop(0, 'rgba(255,255,255,0.55)');
    hl.addColorStop(0.4, 'rgba(255,255,255,0)');
    hl.addColorStop(1, 'rgba(0,0,0,0.3)');
    g.fillStyle = hl;
    g.fillRect(-110, -120, 220, 200);
    g.restore();
    g.beginPath();
    g.moveTo(0, -110);
    g.bezierCurveTo(110, -110, 110, 20, 30, 70);
    g.lineTo(-30, 70);
    g.bezierCurveTo(-110, 20, -110, -110, 0, -110);
    g.closePath();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();
    g.restore();
  }

  function bgSky(g) {
    skyGradient(g, [[0, '#2a7ae0'], [0.5, '#7cc4ff'], [0.85, '#d8f0ff']], 720);
    const sun = g.createRadialGradient(110, 100, 10, 110, 100, 160);
    sun.addColorStop(0, 'rgba(255,255,220,1)');
    sun.addColorStop(0.25, 'rgba(255,240,150,0.85)');
    sun.addColorStop(1, 'rgba(255,240,150,0)');
    g.fillStyle = sun;
    g.fillRect(0, 0, 300, 280);
    const r = seeded(181);
    for (let i = 0; i < 16; i++) cloud(g, r() * W, 650 + r() * 80, 0.9 + r() * 0.6, '#ffffff', '#c4dcf4');

    g.beginPath();
    g.moveTo(0, 590);
    g.lineTo(40, 570);
    g.lineTo(300, 578);
    g.lineTo(340, 640);
    g.lineTo(280, 720);
    g.lineTo(0, 720);
    g.closePath();
    const rock = g.createLinearGradient(0, 570, 0, 720);
    rock.addColorStop(0, '#9a8a7a');
    rock.addColorStop(1, '#5a4a3e');
    g.fillStyle = rock;
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#5fb03a';
    g.beginPath();
    g.moveTo(0, 594);
    g.lineTo(40, 572);
    g.lineTo(300, 580);
    g.lineTo(306, 592);
    g.quadraticCurveTo(160, 600, 0, 606);
    g.closePath();
    g.fill();
    g.stroke();
    for (let i = 0; i < 10; i++) cloud(g, 200 + r() * 760, 700 + r() * 40, 0.7 + r() * 0.5, '#ffffff', '#d4e6f8');

    for (const x of [384, 576]) {
      g.strokeStyle = OUTLINE;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (x < 480 ? -4 : 4), 640);
      g.stroke();
      g.strokeStyle = '#d8b878';
      g.lineWidth = 4;
      g.stroke();
    }
    plunger(g, ...TNT_SPOTS[8]);
    dynamiteCrate(g, 40, 500, 120, 74);
  }

  const BIRDS = [[0, 140, 30, 0], [0.3, 200, 24, 1.2], [0.6, 170, 36, 2.1]];

  function liveSky(g, t) {
    for (const [x0, y, s, sp] of [[100, 300, 0.8, 9], [600, 420, 0.6, 6], [300, 520, 1, 12], [850, 330, 0.7, 7]]) {
      const x = ((x0 + t * sp) % (W + 300)) - 150;
      cloud(g, x, y, s);
    }
    g.strokeStyle = '#2a3a4a';
    g.lineWidth = 2.5;
    g.lineCap = 'round';
    for (const [p, y, sp, ph] of BIRDS) {
      const x = W + 40 - ((p * W + t * sp) % (W + 80));
      const yy = y + Math.sin(t + ph) * 10;
      const f = Math.sin(t * 8 + ph) * 5;
      g.beginPath();
      g.moveTo(x - 10, yy - f);
      g.quadraticCurveTo(x - 4, yy - 6, x, yy);
      g.quadraticCurveTo(x + 4, yy - 6, x + 10, yy - f);
      g.stroke();
    }
  }

  function charsSky(g, t) {
    const by = Math.sin(t * 0.9) * 10;
    const bx = Math.sin(t * 0.4) * 8;
    g.save();
    g.translate(bx, by);
    balloon(g, 800, 245, 1, '#e8402a', '#ffd23a');
    cageBox(g, 740, 377, 120, 86, [5, 3], t, 1.3);
    g.restore();
    const k = Math.abs(Math.sin(t * 2.5)) * 3;
    drawChar(g, 210, 592 - k, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.3 } });
  }

  const cached = {};
  function layer(name, w, h, draw) {
    if (!cached[name]) { const c = makeCanvas(w * 2, h * 2), q = c.getContext('2d'); q.scale(2, 2); draw(q); cached[name] = c; }
    return cached[name];
  }
  function steel(g, x, y, w, h) {
    const { sh, lin, E } = Komiks.art;
    g.beginPath(); g.roundRect(x, y, w, h, 8); sh(g, lin(g, x, y, x + w, y + h, '#a8b2c0', '#6a7484', '#3e4656'), 4);
    g.beginPath(); g.roundRect(x + 14, y + 14, w - 28, h - 28, 5); sh(g, lin(g, 0, y, 0, y + h, '#2a3040', '#3a4254'), 3);
    for (const a of [x + 8, x + w - 8]) for (let b = y + 9; b < y + h; b += (h - 18) / 5) { E(g, a, b, 3); sh(g, '#d0d8e2', 1.6); }
  }
  function bgPower(g) {
    const { sh, lin, rad, P, puff, plant, pylon, wires } = Komiks.art;
    skyGradient(g, [[0, '#10142e'], [0.45, '#3a3a72'], [0.75, '#8a5a86'], [1, '#d88a78']], 520);
    for (const [x, y, r, c] of [[60, 40, 70, '#2c3058'], [230, 20, 80, '#24284c'], [430, 30, 84, '#2c3058'], [640, 16, 82, '#22264a'], [830, 36, 90, '#2c3058'], [940, 90, 60, '#1c2042']]) puff(g, x, y, r, c);
    hill(g, 470, 20, 0.008, 1, '#4a4672', '#2a2a4a');
    g.fillStyle = rad(g, 760, 420, 30, 330, 'rgba(255,214,120,0.55)', 'rgba(255,190,90,0)'); g.fillRect(420, 90, 540, 600);
    pylon(g, 92, 520, 2); pylon(g, 262, 484, 1.35);
    wires(g, [-120, 470], [92, 520], 2, 2, 40); wires(g, [92, 520], [262, 484], 2, 1.35, 34); wires(g, [262, 484], [620, 470], 1.35, 1, 40);
    hill(g, 520, 8, 0.01, 2.4, '#46566a', '#26303e');
    plant(g, 786, 520, 1.06);
    P(g, [[-10, 640], [330, 640], [360, 730], [-10, 730]]); sh(g, lin(g, 0, 640, 0, 720, '#8a94a4', '#4a5262'), 4);
    P(g, [[-10, 640], [330, 640], [336, 656], [-10, 656]]); sh(g, '#ffd23a', 3); g.save(); P(g, [[-10, 640], [330, 640], [336, 656], [-10, 656]]); g.clip(); g.fillStyle = '#1e140c'; for (let x = -20; x < 340; x += 32) { P(g, [[x, 660], [x + 16, 636], [x + 30, 636], [x + 14, 660]]); g.fill(); } g.restore();
    steel(g, 330, 262, 300, 378); g.beginPath(); g.rect(382, 640, 18, 90); sh(g, '#5a6476', 3.4); g.beginPath(); g.rect(560, 640, 18, 90); sh(g, '#5a6476', 3.4);
    P(g, [[640, 652], [960, 652], [960, 730], [620, 730]]); sh(g, lin(g, 0, 652, 0, 720, '#6a7484', '#3a4252'), 4);
    plunger(g, 262, 596);
  }
  function livePower(g, t) {
    const { bolt, puff, E, sh, rad } = Komiks.art;
    for (let i = 0; i < 5; i++) { const k = (t * 0.09 + i / 5) % 1; for (const [x, y] of [[676, 314], [716, 346]]) puff(g, x + k * 60 + Math.sin(i * 3 + t * 0.4) * 6, y - k * 150, 12 + k * 26, `rgba(96,92,130,${0.55 * (1 - k)})`); }
    const f = (t * 0.23) % 1, z = Math.floor(t * 0.23) % 3;
    if (f < 0.09) { g.globalAlpha = 1 - f * 9; const x = [170, 520, 890][z]; bolt(g, [[x, 70], [x - 26, 124], [x + 4, 130], [x - 30, 200], [x - 4, 206], [x - 20, 262]], 4); g.globalAlpha = 1; }
    const j = (a) => Math.sin(t * 19 + a * 2.3) * 7; bolt(g, [[900, 416], [907, 408 + j(1)], [914, 420 + j(2)], [921, 410 + j(3)], [928, 416]], 3);
    for (let i = 0; i < 5; i++) { const on = (Math.floor(t * 1.4) + i) % 5 !== 0; E(g, 350, 317 + i * 66, 5.5); sh(g, on ? '#6aff6a' : '#ff5a3c', 2.4); if (on) { g.fillStyle = rad(g, 350, 317 + i * 66, 1, 16, 'rgba(120,255,120,0.55)', 'rgba(120,255,120,0)'); g.fillRect(334, 301 + i * 66, 32, 32); } E(g, 610, 317 + i * 66, 5.5); sh(g, '#ffd23a', 2.4); }
  }
  function charsPower(g, t) {
    cageBox(g, 726, 548, 190, 104, [3, 0, 5], t, 1.55);
    drawChar(g, 170, 650 - Math.abs(Math.sin(t * 2.5)) * 3, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.3 } });
  }

  function pier(g, x0, x1, y) {
    const { sh, lin } = Komiks.art;
    for (let x = x0 + 26; x < x1; x += 92) { g.beginPath(); g.rect(x, y + 20, 22, 120); sh(g, lin(g, x, 0, x + 22, 0, '#9a6a3a', '#6a4220', '#3e2410'), 3.4); }
    g.beginPath(); g.rect(x0, y, x1 - x0, 26); sh(g, lin(g, 0, y, 0, y + 26, '#c89054', '#8a5428'), 4); g.strokeStyle = 'rgba(40,18,6,0.6)'; g.lineWidth = 2.4; for (let x = x0 + 34; x < x1; x += 38) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke(); }
  }
  function bgPort(g) {
    const { sh, lin, rad, P, E, keg } = Komiks.art;
    skyGradient(g, [[0, '#3aa0dc'], [0.55, '#9adcf0'], [0.85, '#ffe8b8'], [1, '#ffd08a']], 470);
    g.fillStyle = rad(g, 640, 440, 20, 320, '#fff6c8', 'rgba(255,226,140,0.7)', 'rgba(255,214,120,0)'); g.fillRect(300, 100, 660, 380);
    cloud(g, 90, 80, 0.9); cloud(g, 850, 70, 1.1); cloud(g, 760, 190, 0.6);
    g.fillStyle = lin(g, 0, 450, 0, 720, '#4ac0d0', '#1e88b0', '#0e4a78'); g.fillRect(0, 450, W, 270); g.strokeStyle = 'rgba(20,60,90,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 450); g.lineTo(W, 450); g.stroke();
    g.save(); g.translate(132, 462); g.beginPath(); g.moveTo(-160, 20); g.quadraticCurveTo(-120, -46, 0, -36); g.quadraticCurveTo(110, -44, 160, 14); g.quadraticCurveTo(0, 40, -160, 20); g.closePath(); sh(g, lin(g, 0, -40, 0, 26, '#a89a86', '#5e5448'), 4);
    for (let k = 0; k < 6; k++) { const a = 34 - k * 2.6, b = a - 2.6, y = -26 - k * 34; P(g, [[-a, y], [a, y], [b, y - 34], [-b, y - 34]]); sh(g, k % 2 ? '#f6f0e4' : '#e23a2c', 3.4); }
    g.beginPath(); g.rect(-20, -270, 40, 42); sh(g, '#fff6b0', 3.6); g.beginPath(); g.rect(-28, -234, 56, 9); sh(g, '#5a6478', 3.4); P(g, [[-28, -268], [28, -268], [0, -300]]); sh(g, '#e23a2c', 3.6);
    g.beginPath(); g.rect(46, -74, 66, 42); sh(g, '#f2e2c0', 3.4); P(g, [[38, -72], [120, -72], [98, -104], [60, -104]]); sh(g, '#c8482c', 3.4); g.beginPath(); g.rect(58, -62, 16, 16); sh(g, '#7ac0e0', 2.4); g.beginPath(); g.rect(86, -62, 16, 30); sh(g, '#7a4a20', 2.4); g.restore();
  }
  function livePort(g, t) {
    const { sh, lin, keg } = Komiks.art;
    g.lineCap = 'round'; const r = seeded(6);
    for (let i = 0; i < 46; i++) { const y = 462 + r() * 250, k = (y - 450) / 260, x = ((r() * W + t * (4 + k * 16)) % (W + 80)) - 40; g.strokeStyle = `rgba(235,252,255,${0.25 + 0.3 * Math.abs(Math.sin(t + i))})`; g.lineWidth = 1.6 + k * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9 + k * 14, y - 4 - k * 3, x + 18 + k * 28, y); g.stroke(); }
    const s = layer('ship', 520, 380, (q) => Komiks.art.ship(q, 232, 340, 1));
    g.save(); g.translate(772, 622 + Math.sin(t * 0.9) * 5); g.rotate(Math.sin(t * 0.7) * 0.016); g.scale(1.1, 1.1); g.drawImage(s, -232, -340, 520, 380); g.restore();
    g.strokeStyle = '#2a3a4a'; g.lineWidth = 2.6; for (const [p, y, sp, ph] of BIRDS) { const x = ((p * W + t * sp) % (W + 80)) - 40, v = y * 0.6 + 60 + Math.sin(t + ph) * 10, f = Math.sin(t * 7 + ph) * 5; g.beginPath(); g.moveTo(x - 11, v - f); g.quadraticCurveTo(x - 4, v - 6, x, v); g.quadraticCurveTo(x + 4, v - 6, x + 11, v - f); g.stroke(); }
    pier(g, -10, 620, 652);
    beam(g, 318, 250, 18, 404, true, 5); beam(g, 584, 250, 18, 404, true, 7); beam(g, 300, 244, 320, 20, false, 9);
    g.strokeStyle = '#e0c080'; g.lineWidth = 3.4; for (const x of [366, 552]) { g.beginPath(); g.moveTo(x, 264); g.lineTo(x, 580); g.stroke(); }
    keg(g, 60, 654, 1.5); g.save(); g.translate(30, 600); g.restore(); plunger(g, 262, 617);
  }
  function charsPort(g, t) { drawChar(g, 170, 664 - Math.abs(Math.sin(t * 2.5)) * 3, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.3 } }); }

  function palm(g, x, y, h, lean, s, seed) {
    const { sh, lin, P, E } = Komiks.art, tx = x + lean, ty = y - h, r = seeded(seed);
    const at = (k) => [x + lean * k * k, y - h * k];
    g.beginPath(); for (let k = 0; k <= 1.001; k += 0.1) { const [a, b] = at(k); g.lineTo(a - (15 - k * 7) * s, b); } for (let k = 1; k >= -0.001; k -= 0.1) { const [a, b] = at(k); g.lineTo(a + (15 - k * 7) * s, b); } g.closePath(); sh(g, lin(g, x - 14 * s, 0, x + 14 * s + lean, 0, '#c08a50', '#8a5a2c', '#5a3616'), 3.6);
    g.strokeStyle = 'rgba(50,24,8,0.6)'; g.lineWidth = 2.4; for (let k = 0.06; k < 0.95; k += 0.075) { const [a, b] = at(k), w = (14 - k * 7) * s; g.beginPath(); g.moveTo(a - w, b); g.quadraticCurveTo(a, b + 6, a + w, b - 1); g.stroke(); }
    const leaf = (a, l) => { g.save(); g.translate(tx, ty); g.scale(Math.cos(a) < 0 ? -1 : 1, 1); const up = -Math.sin(a) * l * 0.7, dx = Math.abs(Math.cos(a)) * l + 18; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dx * 0.5, -up - 34 * s, dx, -up + 30 * s); const n = 7; for (let i = n; i > 0; i--) { const k = i / n, ex = dx * k, ey = (1 - k) * (1 - k) * 0 + 2 * (1 - k) * k * (-up - 34 * s) + k * k * (-up + 30 * s); g.lineTo(ex - 3, ey + (24 + 10 * (1 - k)) * s); g.lineTo(ex - dx / n * 0.6, ey + 6 * s); } g.closePath(); sh(g, lin(g, 0, -40 * s, dx, 50 * s, '#7ad04a', '#3a9a2e', '#1e6a24'), 3.2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dx * 0.5, -up - 32 * s, dx, -up + 30 * s); g.strokeStyle = 'rgba(16,60,16,0.7)'; g.lineWidth = 2; g.stroke(); g.restore(); };
    for (const a of [0.25, 2.9, -0.05, 3.2, -0.5, 3.7, -1.05, 4.25]) leaf(a, (96 + r() * 22) * s);
    for (const [a, b] of [[-9, 10], [8, 12], [0, 18]]) { E(g, tx + a * s, ty + b * s, 9 * s); sh(g, '#6a3e1c', 2.8); }
  }
  function bgIsland(g) {
    const { sh, lin, rad, P, E, puff } = Komiks.art;
    skyGradient(g, [[0, '#2a9ad8'], [0.5, '#7ad8e8'], [1, '#fff0b8']], 480);
    g.fillStyle = rad(g, 110, 120, 24, 240, '#fffbd8', 'rgba(255,240,170,0.75)', 'rgba(255,240,170,0)'); g.fillRect(0, 0, 400, 400);
    cloud(g, 900, 120, 0.8); cloud(g, 250, 330, 0.5);
    P(g, [[560, 470], [650, 330], [716, 232], [742, 246], [772, 238], [800, 230], [872, 340], [990, 470]]); sh(g, lin(g, 0, 230, 0, 470, '#8a6a7a', '#5a6a72', '#3a6a5a'), 4); P(g, [[716, 232], [742, 246], [772, 238], [800, 230], [812, 250], [790, 268], [770, 254], [748, 276], [730, 258], [702, 254]]); sh(g, '#ff8a3a', 3);
    g.fillStyle = lin(g, 0, 440, 0, 560, '#3ac0c8', '#1a8aa8'); g.fillRect(0, 440, W, 130);
    const bush = (x, y, r0, c) => { for (const [a, b, q] of [[-1, 0.3, 0.7], [1, 0.3, 0.75], [-0.45, -0.25, 0.85], [0.5, -0.3, 0.8], [0, 0.1, 1]]) { E(g, x + a * r0, y + b * r0, q * r0); g.fillStyle = lin(g, 0, y - r0, 0, y + r0, ...c); g.fill(); g.strokeStyle = 'rgba(8,40,16,0.75)'; g.lineWidth = 3; g.stroke(); } };
    for (const [x, y, r0] of [[590, 500, 44], [690, 480, 54], [800, 490, 60], [920, 480, 62]]) bush(x, y, r0, ['#4ab04a', '#1e6a38']);
    palm(g, 640, 540, 210, -34, 0.8, 4); palm(g, 930, 560, 250, -26, 1, 8);
    for (const [x, y, r0] of [[660, 560, 46], [780, 556, 54], [900, 566, 60]]) bush(x, y, r0, ['#6ac84a', '#2a8a34']);
    hill(g, 576, 10, 0.009, 2.2, '#ffe6a0', '#d8a458'); const r = seeded(12); for (let i = 0; i < 80; i++) { E(g, r() * W, 610 + r() * 110, 1.6 + r() * 2); g.fillStyle = i % 2 ? 'rgba(150,100,40,0.4)' : 'rgba(255,250,220,0.7)'; g.fill(); }
    palm(g, 70, 640, 330, 34, 1.25, 3); g.beginPath(); g.ellipse(68, 646, 46, 15, 0, 0, Math.PI * 2); g.fillStyle = '#ecc67c'; g.fill(); g.strokeStyle = 'rgba(110,70,20,0.45)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(68, 646, 46, 15, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); grassTufts(g, 640, 700, 16, 9, ['#7ab03a', '#4a8a2a', '#a8c85a']);
    for (const x of [326, 616]) { const c = lin(g, x - 11, 0, x + 11, 0, '#d8e07a', '#9ab03a', '#5a7a1e'); g.beginPath(); g.roundRect(x - 11, 246, 22, 416, 5); sh(g, c, 3.6); g.strokeStyle = '#3a5414'; g.lineWidth = 3; for (let y = 300; y < 660; y += 62) { g.beginPath(); g.moveTo(x - 11, y); g.quadraticCurveTo(x, y + 5, x + 11, y); g.stroke(); } }
    g.save(); g.translate(300, 262); g.beginPath(); g.roundRect(0, -11, 342, 22, 5); sh(g, lin(g, 0, -11, 0, 11, '#d8e07a', '#9ab03a', '#5a7a1e'), 3.6); g.strokeStyle = '#3a5414'; g.lineWidth = 3; for (let x = 60; x < 340; x += 66) { g.beginPath(); g.moveTo(x, -11); g.lineTo(x, 11); g.stroke(); } g.restore();
    for (const x of [326, 616]) { g.strokeStyle = '#e8d8a8'; g.lineWidth = 4; for (const k of [-6, 0, 6]) { g.beginPath(); g.moveTo(x - 14, 256 + k); g.lineTo(x + 14, 268 + k); g.stroke(); } }
    g.strokeStyle = '#c8b070'; g.lineWidth = 3.4; for (const x of [384, 576]) { g.beginPath(); g.moveTo(x, 272); g.lineTo(x, 600); g.stroke(); }
    for (const [x, y, c] of [[690, 664, '#ff6a8a'], [720, 690, '#ffd23a'], [40, 690, '#ff8a3a'], [940, 690, '#ff6a8a']]) { for (let k = 0; k < 5; k++) { E(g, x + Math.cos(k * 1.256) * 9, y + Math.sin(k * 1.256) * 9, 7); sh(g, c, 2); } E(g, x, y, 5); sh(g, '#fff6c0', 2); }
    plunger(g, 262, 624);
  }
  function liveIsland(g, t) {
    const { puff, P, E, sh, lock } = Komiks.art;
    for (let i = 0; i < 5; i++) { const k = (t * 0.07 + i / 5) % 1; puff(g, 758 + k * 70 + Math.sin(i * 2 + t * 0.3) * 6, 226 - k * 130, 13 + k * 26, `rgba(110,96,110,${0.6 * (1 - k)})`); }
    g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 452 + i * 13, x = 12 + ((i * 47 + t * 7) % 110); g.strokeStyle = `rgba(240,255,255,${0.3 + 0.3 * Math.abs(Math.sin(t + i))})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20, y); g.stroke(); }
    const bx = 690 + Math.sin(t * 0.5) * 16, by = 410 + Math.sin(t * 0.8) * 12, f = Math.sin(t * 9) * 12;
    g.save(); g.translate(bx, by); P(g, [[-14, 6], [-44, 22], [-38, 6]]); sh(g, '#3a9ae8', 2.6); E(g, 0, 0, 19, 13, -0.3); sh(g, '#e83a2c', 3); P(g, [[-6, -4], [-22, -24 - f], [10, -8]]); sh(g, '#ffd23a', 2.8); E(g, 16, -12, 10.5); sh(g, '#e83a2c', 3); E(g, 19, -14, 4.4); sh(g, '#fff', 1.8); E(g, 20, -14, 1.8); g.fillStyle = '#1e140c'; g.fill(); P(g, [[25, -17], [36, -10], [25, -6]]); sh(g, '#ffb03a', 2.4); g.restore();
  }
  function charsIsland(g, t) {
    g.save(); g.translate(800, 250); g.rotate(Math.sin(t * 1.1) * 0.03); g.strokeStyle = '#2a5a1e'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(10, 170, 0, 268); g.stroke(); g.strokeStyle = '#6ab03a'; g.lineWidth = 4; g.stroke();
    cageBox(g, -84, 280, 168, 108, [1, 5, 2], t, 1.5); g.restore();
    drawChar(g, 170, 678 - Math.abs(Math.sin(t * 2.5)) * 3, 2.6, Sprites.HERO, { helmet: true, look: { x: 1, y: 0.3 } });
  }

  function bed(g, x, y, w, col) {
    const { sh, lin } = Komiks.art;
    for (const [a, h] of [[x, 96], [x + w, 70]]) { g.beginPath(); g.roundRect(a - 5, y - h, 10, h + 34, 4); sh(g, lin(g, a - 5, 0, a + 5, 0, '#ffffff', '#a8b4c0'), 3.2); }
    g.beginPath(); g.roundRect(x + 4, y - 26, w - 8, 30, 7); sh(g, '#f8fbff', 3.4); g.beginPath(); g.roundRect(x + 12, y - 44, 62, 26, 10); sh(g, '#ffffff', 3.2);
    g.beginPath(); g.rect(x + 5, y + 2, w - 10, 12); sh(g, '#c8d4e0', 3);
  }
  function bgClinic(g) {
    const { sh, lin, rad, P, E, lock } = Komiks.art;
    g.fillStyle = lin(g, 0, 0, 0, 420, '#8ad8cc', '#bcece0'); g.fillRect(0, 0, W, 430);
    g.fillStyle = '#f4fbfa'; g.fillRect(0, 430, W, 170); g.strokeStyle = 'rgba(110,170,170,0.6)'; g.lineWidth = 2; for (let y = 430; y <= 600; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (let x = 0; x <= W; x += 40) { g.beginPath(); g.moveTo(x, 430); g.lineTo(x, 600); g.stroke(); }
    g.beginPath(); g.rect(-6, 420, W + 12, 14); sh(g, '#3aa89a', 3.4);
    g.fillStyle = lin(g, 0, 600, 0, H, '#d8c8a8', '#a88a5e'); g.fillRect(0, 600, W, 120); g.strokeStyle = 'rgba(90,60,30,0.5)'; for (let i = -6; i < 20; i++) { g.beginPath(); g.moveTo(W / 2 + (i - 7) * 74, 600); g.lineTo(W / 2 + (i - 7) * 120, H); g.stroke(); } g.beginPath(); g.moveTo(0, 658); g.lineTo(W, 658); g.stroke(); g.strokeStyle = OUTLINE; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 600); g.lineTo(W, 600); g.stroke();
    g.beginPath(); g.roundRect(44, 250, 180, 140, 6); sh(g, '#ffffff', 4.4); g.beginPath(); g.rect(58, 264, 152, 112); sh(g, lin(g, 0, 264, 0, 376, '#6ac0f0', '#d8f4ff'), 3.4); g.save(); g.clip(); cloud(g, 110, 296, 0.34); g.beginPath(); g.ellipse(150, 392, 110, 40, 0, 0, Math.PI * 2); sh(g, '#7acc4a', 3); g.restore(); g.beginPath(); g.moveTo(134, 264); g.lineTo(134, 376); g.moveTo(58, 318); g.lineTo(210, 318); g.strokeStyle = OUTLINE; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 5.6; g.stroke();
    P(g, [[36, 244], [96, 244], [72, 320], [40, 396]]); sh(g, '#ff9ab0', 3.4); P(g, [[232, 244], [172, 244], [196, 320], [228, 396]]); sh(g, '#ff9ab0', 3.4); g.beginPath(); g.roundRect(24, 238, 220, 12, 5); sh(g, '#c89054', 3.4);
    g.beginPath(); g.roundRect(336, 258, 288, 372, 12); sh(g, lin(g, 336, 0, 624, 0, '#ffffff', '#e4f0f0'), 4.4); g.beginPath(); g.roundRect(348, 270, 264, 348, 8); g.strokeStyle = '#3aa89a'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.roundRect(440, 246, 80, 24, 6); sh(g, lin(g, 0, 246, 0, 270, '#e8eef4', '#8a96a6'), 3.6);
    g.beginPath(); g.rect(686, 250, 236, 124); sh(g, '#fffdf0', 4); const c = Sprites.HERO;
    for (let i = 0; i < 4; i++) { g.save(); g.translate(717 + i * 58, 356); g.scale(1.22, 1.22); if (i < 3) Sprites.drawFurball(g, 0, 0, c, { bald: [0, 0.2, 0.58][i], look: { x: 0, y: 0.5 } }); else Sprites.drawFurball(g, 0, 0, c, { look: { x: 0, y: 0.5 } }); g.restore(); if (i) { P(g, [[683 + i * 59, 290], [692 + i * 59, 296], [683 + i * 59, 302]]); sh(g, '#e8583a', 2); } }
    g.fillStyle = OUTLINE; g.font = `900 17px ${UI.FONT}`; g.textAlign = 'center'; g.fillText('РОСТ ШЕРСТИ', 804, 274);
    beam(g, 676, 470, 256, 14, false, 3);
    [['#7ad04a', 700], ['#ff8a3a', 742], ['#5ab4f0', 784], ['#ec6aa8', 826]].forEach(([q, x], i) => { g.beginPath(); g.roundRect(x - 14, 430, 28, 40, 6); sh(g, lin(g, x - 14, 0, x + 14, 0, '#ffffff', q, q), 3.2); g.beginPath(); g.rect(x - 8, 418, 16, 12); sh(g, '#8a5428', 3); g.beginPath(); g.rect(x - 10, 444, 20, 14); sh(g, '#fffdf0', 1.8); });
    g.beginPath(); g.roundRect(858, 428, 60, 42, 5); sh(g, '#ffffff', 3.4); g.beginPath(); g.moveTo(888, 462); g.bezierCurveTo(860, 446, 872, 430, 888, 441); g.bezierCurveTo(904, 430, 916, 446, 888, 462); g.closePath(); sh(g, '#e8303a', 2.6);
    bed(g, 722, 636, 212, '#7ac8e8');
    g.beginPath(); g.roundRect(20, 594, 78, 74, 5); sh(g, lin(g, 0, 594, 0, 668, '#ffffff', '#c8d8dc'), 3.6); g.beginPath(); g.moveTo(20, 630); g.lineTo(98, 630); g.stroke(); g.beginPath(); g.moveTo(44, 556); g.lineTo(74, 556); g.lineTo(69, 594); g.lineTo(49, 594); g.closePath(); sh(g, lin(g, 44, 0, 74, 0, '#d8f4ff', '#6ab8e0'), 3.2); for (const [x, y, q] of [[46, 532, '#ff6a8a'], [72, 536, '#ffd23a'], [59, 518, '#ff8a3a']]) { g.beginPath(); g.moveTo(59, 556); g.quadraticCurveTo(59, y + 14, x, y); g.strokeStyle = '#3a8a2e'; g.lineWidth = 4; g.stroke(); for (let k = 0; k < 5; k++) { E(g, x + Math.cos(k * 1.256) * 7, y + Math.sin(k * 1.256) * 7, 5.6); sh(g, q, 1.8); } E(g, x, y, 4); sh(g, '#fff6c0', 1.6); }
    g.beginPath(); g.moveTo(276, 654); g.lineTo(276, 412); g.lineTo(300, 412); sh(g, null, 9); g.strokeStyle = '#c8d4e0'; g.lineWidth = 4.4; g.stroke(); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(276, 650); g.lineTo(276 + k * 24, 668); g.strokeStyle = OUTLINE; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#c8d4e0'; g.lineWidth = 3.6; g.stroke(); }
  }
  function liveClinic(g, t) {
    const { sh, lin, E, rad } = Komiks.art;
    g.beginPath(); g.moveTo(300, 480); g.bezierCurveTo(300, 560, 250, 560, 228, 606); g.strokeStyle = OUTLINE; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#8af07a'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.roundRect(282, 418, 36, 58, 9); sh(g, 'rgba(240,252,255,0.95)', 3.2); g.beginPath(); g.roundRect(286, 436 + Math.sin(t * 0.6) * 2, 28, 36, 6); g.fillStyle = '#6ae05a'; g.fill(); for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1; E(g, 292 + (i * 7) % 20, 470 - k * 30, 2.2); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); }
    g.fillStyle = 'rgba(255,255,230,0.14)'; g.beginPath(); g.moveTo(60, 376); g.lineTo(210, 376); g.lineTo(400, 700); g.lineTo(130, 700); g.closePath(); g.fill();
  }
  function charsClinic(g, t) {
    const { sh, E, hat, P } = Komiks.art, D = Sprites.HEROES[6], N = Sprites.HEROES[8];
    const sl = Math.sin(t * 1.3) * 1.6;
    g.save(); g.translate(846, 580); g.rotate(-Math.PI / 2 + 0.22); g.scale(2.15, 2.15); Sprites.drawFurball(g, 0, 0, { ...D, helm: false, mood: 'sleepy' }, { look: { x: 0, y: 1 } }); g.restore();
    g.beginPath(); g.moveTo(824, 656); g.quadraticCurveTo(818, 606, 830, 566 - sl); g.quadraticCurveTo(856, 542 - sl, 886, 564); g.quadraticCurveTo(912, 588, 932, 604); g.lineTo(932, 656); g.closePath(); sh(g, '#7ac8e8', 3.4); g.beginPath(); g.moveTo(824, 656); g.quadraticCurveTo(818, 606, 830, 566 - sl); g.lineTo(848, 554 - sl); g.quadraticCurveTo(836, 604, 842, 656); g.closePath(); sh(g, '#ffffff', 3); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; for (const [a, b] of [[868, 556], [900, 582]]) { g.beginPath(); g.moveTo(a, b + 6); g.quadraticCurveTo(a - 4, 610, a, 650); g.stroke(); }
    [[740, 536, 20], [724, 512, 16], [712, 492, 12]].forEach(([x, y, q], i) => { const u = Math.sin(t * 1.3 + i) * 2; g.font = `900 ${q}px ${UI.FONT}`; g.lineWidth = 5; g.strokeStyle = OUTLINE; g.lineJoin = 'round'; g.textAlign = 'center'; g.strokeText('z', x, y + u); g.fillStyle = '#ffffff'; g.fillText('z', x, y + u); });
    const j = Math.abs(Math.sin(t * 2.1)) * 3;
    drawChar(g, 672, 700 - j, 2.3, N, { look: { x: 1, y: 0.2 } });
    g.save(); g.translate(672, 700 - j - 85); g.beginPath(); g.moveTo(-27, 12); g.quadraticCurveTo(-34, -14, -20, -16); g.lineTo(20, -16); g.quadraticCurveTo(34, -14, 27, 12); g.quadraticCurveTo(0, 4, -27, 12); g.closePath(); sh(g, '#ffffff', 3.2); g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-15, -6, -8, -15, 0, -9); g.bezierCurveTo(8, -15, 15, -6, 0, 2); g.closePath(); sh(g, '#e8303a', 2); g.restore();
    const y = 650 - Math.abs(Math.sin(t * 2.5)) * 2;
    drawChar(g, 190, y, 2.6, Sprites.HERO, { bald: 0, look: { x: 0.6, y: 0.4 } });
    g.save(); g.translate(168, y - 78); g.rotate(-0.5); g.beginPath(); g.roundRect(-15, -5.5, 30, 11, 5); sh(g, '#f6c89a', 2.4); g.beginPath(); g.rect(-5, -5.5, 10, 11); g.fillStyle = '#e0a070'; g.fill(); g.restore();
    g.save(); g.translate(157, y - 34); g.rotate(-0.62); g.beginPath(); g.roundRect(-6.5, -34, 13, 40, 6.5); sh(g, '#ffffff', 2.8); g.beginPath(); g.roundRect(-2, -20, 4, 24, 2); g.fillStyle = '#e8303a'; g.fill(); g.strokeStyle = OUTLINE; g.lineWidth = 1.5; for (const q of [-27, -22, -17, -12]) { g.beginPath(); g.moveTo(2.5, q); g.lineTo(6, q); g.stroke(); } g.restore();
    g.save(); g.translate(190, y); g.scale(2.6, 2.6); g.beginPath(); g.moveTo(-11, -15); g.quadraticCurveTo(-19, -15, -19.5, -8); g.lineCap = 'round'; g.strokeStyle = OUTLINE; g.lineWidth = 5; g.stroke(); g.strokeStyle = Sprites.HERO.fur; g.lineWidth = 3; g.stroke(); E(g, -19.5, -7, 3); sh(g, '#e3a15e', 1.1); g.restore();
  }

  const SCENES = [
    { name: 'Луг', bg: bgMeadow, live: liveMeadow, chars: charsMeadow, logoY: 18 },
    { name: 'Карьер', bg: bgQuarry, live: liveQuarry, chars: charsQuarry, logoY: 18 },
    { name: 'Ночная тюрьма', bg: bgNight, live: liveNight, chars: charsNight, logoY: 14, glow: '120,160,255' },
    { name: 'Болото', bg: bgSwamp, live: liveSwamp, chars: charsSwamp, logoY: 18 },
    { name: 'Вулкан', bg: bgVolcano, live: liveVolcano, chars: charsVolcano, logoY: 14, glow: '255,120,60' },
    { name: 'Зима', bg: bgWinter, live: liveWinter, chars: charsWinter, logoY: 16, glow: '160,200,255' },
    { name: 'Мастерская', bg: bgWorkshop, live: liveWorkshop, chars: charsWorkshop, logoY: 36, glow: '255,200,120' },
    { name: 'Карта', bg: bgMap, live: liveMap, chars: charsMap, logoY: 18 },
    { name: 'Небо', bg: bgSky, live: liveSky, chars: charsSky, logoY: 18 },
    { name: 'Электростанция', bg: bgPower, live: livePower, chars: charsPower, logoY: 14, glow: '150,170,255' },
    { name: 'Порт', bg: bgPort, live: livePort, chars: charsPort, logoY: 14 },
    { name: 'Остров', bg: bgIsland, live: liveIsland, chars: charsIsland, logoY: 14 },
    { name: 'Больница', bg: bgClinic, live: liveClinic, chars: charsClinic, logoY: 14 },
  ];

  // ---------- Экран меню ----------

  const WIND = { 1: 2.6, 4: 4.2 };
  const SWING = [[0, -3, -3], [35, 2.5, 3], [55, 1.5, 2], [75, -1, -1], [100.001, -3, -3]];

  class Menu {
    constructor(canvas, buttonsBox, onAction, tntButton) {
      this.canvas = canvas;
      this.tnt = tntButton;
      // Пасхалка: никакой подсветки и подсказок — надпись выглядит как обычно.
      if (tntButton) {
        tntButton.addEventListener('mousedown', (e) => e.preventDefault());
        tntButton.addEventListener('click', () => this.onAction('editor'));
      }
      this.hero = document.getElementById('menuHero');
      this.heroGlow = 0;
      this.hero.addEventListener('mousedown', (e) => e.preventDefault());
      this.hero.onclick = () => this.onAction('players');
      this.g = canvas.getContext('2d');
      this.box = buttonsBox;
      this.onAction = onAction;
      this.cache = [];
      this.chapter = 0;
      this.time = 0;
      this.running = false;
    }

    background(ch) {
      if (!this.cache[ch]) {
        const c = makeCanvas(W, H);
        SCENES[ch].bg(c.getContext('2d'));
        UI.addNoise(c, 10, ch + 1);
        this.cache[ch] = c;
      }
      return this.cache[ch];
    }

    show(chapter) {
      this.chapter = Math.max(0, Math.min(SCENES.length - 1, chapter));
      this.buildButtons();
      const [hx, hy, hs] = HERO_SPOTS[this.chapter];
      Object.assign(this.hero.style, { left: `${hx - 25 * hs}px`, top: `${hy - 46 * hs}px`, width: `${50 * hs}px`, height: `${48 * hs}px` });
      this.hero.firstElementChild.style.marginLeft = `${this.chapter === 0 ? -136 : -86}px`;
      if (this.tnt) {
        const [x, y, w, h] = TNT_SPOTS[this.chapter];
        const [tx, ty, tw, th] = w ? [x, y, w, h] : [x + TNT_LABEL.x, y + TNT_LABEL.y, TNT_LABEL.w, TNT_LABEL.h];
        Object.assign(this.tnt.style, { left: `${tx}px`, top: `${ty}px`, width: `${tw}px`, height: `${th}px` });
      }
      if (!this.running) {
        this.running = true;
        this.last = performance.now();
        requestAnimationFrame((t) => this.frame(t));
      }
    }

    hide() {
      this.running = false;
    }

    buildButtons() {
      this.box.innerHTML = '';
      this.box.className = `menuButtons ch${this.chapter}`;
      LAYOUTS[this.chapter].forEach((l, i) => {
        const [id, text] = ITEMS[i];
        const b = document.createElement('button');
        b.className = `plankBtn menuBtn ${l.shape}`;
        b.style.left = `${l.x}px`;
        b.style.top = `${l.y}px`;
        b.style.width = `${l.w}px`;
        b.style.height = `${l.h}px`;
        b.dataset.id = id;
        b.textContent = text;
        b.addEventListener('mousedown', (e) => e.preventDefault());
        b.addEventListener('click', () => this.onAction(id, b));
        this.box.appendChild(b);
      });
    }

    swing(dt) {
      const period = WIND[this.chapter];
      if (!period) return;
      [...this.box.children].forEach((b, i) => {
        if (b.swingT == null) b.swingT = i * 0.7;
        else if (!b.matches(':hover')) b.swingT += dt;
        const p = ((b.swingT / period) % 1) * 100;
        const k = SWING.findIndex((s) => s[0] > p);
        const a = SWING[k - 1], z = SWING[k];
        const t = (p - a[0]) / (z[0] - a[0]);
        const e = t * t * (3 - 2 * t);
        b.style.transform = `rotate(${(a[1] + (z[1] - a[1]) * e).toFixed(3)}deg) translateX(${(a[2] + (z[2] - a[2]) * e).toFixed(3)}px)`;
      });
    }

    frame(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      this.swing(dt);
      const scene = SCENES[this.chapter];
      const g = this.g;
      Sprites.noHelmet = this.chapter === 0;
      g.drawImage(this.background(this.chapter), 0, 0);
      scene.live(g, this.time);
      this.heroGlow = Math.max(0.45, Math.min(1, this.heroGlow + (this.hero.matches(':hover') ? dt : -dt) * 4));
      {
        const [hx, hy, hs] = HERO_SPOTS[this.chapter];
        const cy = hy - 20 * hs;
        const halo = g.createRadialGradient(hx, cy, 10, hx, cy, 38 * hs);
        halo.addColorStop(0, `rgba(255,236,150,${0.95 * this.heroGlow})`);
        halo.addColorStop(0.55, `rgba(255,214,80,${0.6 * this.heroGlow})`);
        halo.addColorStop(1, 'rgba(255,200,60,0)');
        g.fillStyle = halo;
        g.fillRect(hx - 40 * hs, cy - 40 * hs, 80 * hs, 80 * hs);
      }
      scene.chars(g, this.time);
      // логотип и горящий фитиль
      const lx = (W - UI.logo.canvas.width) / 2;
      const ly = scene.logoY;
      if (scene.glow) {
        const glow = g.createRadialGradient(W / 2, ly + 110, 50, W / 2, ly + 110, 340);
        glow.addColorStop(0, `rgba(${scene.glow},0.25)`);
        glow.addColorStop(1, `rgba(${scene.glow},0)`);
        g.fillStyle = glow;
        g.fillRect(0, 0, W, 360);
      }
      g.drawImage(UI.logo.canvas, lx, ly);
      UI.drawSpark(g, lx + UI.logo.spark.x, ly + UI.logo.spark.y, 7, this.time);
      requestAnimationFrame((t) => this.frame(t));
    }
  }


  Menu.SCENES = SCENES.map((s) => s.name);
  Menu.preview = function (canvas, idx, t = 1.5) {
    const s = SCENES[Math.max(0, Math.min(SCENES.length - 1, idx))];
    const c = makeCanvas(W, H);
    const g = c.getContext('2d');
    s.bg(g);
    s.live(g, t);
    s.chars(g, t);
    g.drawImage(UI.logo.canvas, (W - UI.logo.canvas.width) / 2, s.logoY);
    const out = canvas.getContext('2d');
    out.clearRect(0, 0, canvas.width, canvas.height);
    out.drawImage(c, 0, 0, canvas.width, canvas.height);
  };

  window.Menu = Menu;
})();
