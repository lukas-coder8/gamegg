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
  ];
  // Прямоугольник надписи «ТНТ» относительно корпуса рубильника.
  const TNT_LABEL = { x: 6, y: 12, w: 34, h: 16 };

  const HERO_SPOTS = [[190, 577, 2.6], [185, 655, 2.6], [190, 622, 2.6], [180, 588, 2.6], [170, 610, 2.6], [270, 642, 2.4], [190, 690, 2.6], [110, 690, 2.4], [210, 592, 2.6]];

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
      if (!this.signShown) {
        this.signShown = true;
        this.hero.classList.add('tell');
        setTimeout(() => this.hero.classList.remove('tell'), 5000);
      }
      if (this.tnt) {
        const [x, y] = TNT_SPOTS[this.chapter];
        Object.assign(this.tnt.style, {
          left: `${x + TNT_LABEL.x}px`,
          top: `${y + TNT_LABEL.y}px`,
          width: `${TNT_LABEL.w}px`,
          height: `${TNT_LABEL.h}px`,
        });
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
      g.drawImage(this.background(this.chapter), 0, 0);
      scene.live(g, this.time);
      this.heroGlow = Math.max(0, Math.min(1, this.heroGlow + (this.hero.matches(':hover, .tell') ? dt : -dt) * 5));
      if (this.heroGlow) {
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
