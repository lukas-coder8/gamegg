// Главное меню. Три варианта — по главе, до которой дошёл игрок:
//   0 — «Луг»: день, указатель-столб, деревянная тюрьма с друзьями в окне;
//   1 — «Карьер»: закат, таблички на верёвках, друзья в клетке на вагонетке;
//   2 — «Ночная тюрьма»: луна, прожектор, доска объявлений, Фитиль в кустах.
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
    ['help', 'Помощь'],
    ['sound', 'Звук'],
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
  ];

  // Где стоит рубильник с надписью «ТНТ» в каждой главе (левый верхний угол корпуса).
  // Нажатие на саму надпись открывает редактор уровней.
  const TNT_SPOTS = [
    [318, 630],
    [40, 652],
    [214, 584],
  ];
  // Прямоугольник надписи «ТНТ» относительно корпуса рубильника.
  const TNT_LABEL = { x: 6, y: 12, w: 34, h: 16 };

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
    g.font = `900 12px ${UI.FONT}`;
    g.fillText('ФИТИЛЬ', 0, 38);
    g.font = `900 9px ${UI.FONT}`;
    g.fillText('НАГРАДА: 100 МОНЕТ', 0, 54);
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

  const SCENES = [
    { bg: bgMeadow, live: liveMeadow, chars: charsMeadow, logoY: 18 },
    { bg: bgQuarry, live: liveQuarry, chars: charsQuarry, logoY: 18 },
    { bg: bgNight, live: liveNight, chars: charsNight, logoY: 14 },
  ];

  // ---------- Экран меню ----------

  class Menu {
    constructor(canvas, buttonsBox, onAction, tntButton) {
      this.canvas = canvas;
      this.tnt = tntButton;
      // Пасхалка: никакой подсветки и подсказок — надпись выглядит как обычно.
      if (tntButton) {
        tntButton.addEventListener('mousedown', (e) => e.preventDefault());
        tntButton.addEventListener('click', () => this.onAction('editor'));
      }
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
        b.style.animationDelay = `${-i * 0.7}s`;
        b.dataset.id = id;
        b.textContent = id === 'sound' ? soundLabel() : text;
        b.addEventListener('mousedown', (e) => e.preventDefault());
        b.addEventListener('click', () => this.onAction(id, b));
        this.box.appendChild(b);
      });
    }

    refreshSound() {
      const b = this.box.querySelector('[data-id="sound"]');
      if (b) b.textContent = soundLabel();
    }

    frame(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      const scene = SCENES[this.chapter];
      const g = this.g;
      g.drawImage(this.background(this.chapter), 0, 0);
      scene.live(g, this.time);
      scene.chars(g, this.time);
      // логотип и горящий фитиль
      const lx = (W - UI.logo.canvas.width) / 2;
      const ly = scene.logoY;
      if (this.chapter === 2) {
        const glow = g.createRadialGradient(W / 2, ly + 110, 50, W / 2, ly + 110, 340);
        glow.addColorStop(0, 'rgba(120,160,255,0.25)');
        glow.addColorStop(1, 'rgba(120,160,255,0)');
        g.fillStyle = glow;
        g.fillRect(0, 0, W, 360);
      }
      g.drawImage(UI.logo.canvas, lx, ly);
      UI.drawSpark(g, lx + UI.logo.spark.x, ly + UI.logo.spark.y, 7, this.time);
      requestAnimationFrame((t) => this.frame(t));
    }
  }

  function soundLabel() {
    return Sfx.isMuted() || !Sfx.getVolume() ? 'Звук: выкл' : `Звук: ${Sfx.getVolume()}%`;
  }

  window.Menu = Menu;
})();
