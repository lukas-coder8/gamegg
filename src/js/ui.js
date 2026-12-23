// Рисованные элементы интерфейса в духе игр 2000-х: доски-кнопки,
// тёмное дерево для панелей, лохматый логотип, иконки.
// Текстуры рисуются один раз при запуске и отдаются в CSS как картинки.
(function () {
  const OUTLINE = '#1e140c';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function seeded(seed) {
    let s = (seed * 9301 + 49297) % 233280;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  function addNoise(c, amount, seed) {
    const g = c.getContext('2d');
    const img = g.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    const r = seeded(seed);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const n = (r() - 0.5) * amount;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    g.putImageData(img, 0, 0);
  }

  // Волокна дерева: волнистые линии вдоль доски.
  function woodGrain(g, w, h, r, dark, light, count) {
    g.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const y0 = r() * h;
      const amp = 0.5 + r() * 2;
      const freq = 0.01 + r() * 0.03;
      g.strokeStyle = r() < 0.6 ? dark : light;
      g.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = y0 + Math.sin(x * freq + i) * amp;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    // сучки
    for (let i = 0; i < 2; i++) {
      const x = 20 + r() * (w - 40);
      const y = h * (0.3 + r() * 0.4);
      g.strokeStyle = dark;
      for (let k = 1; k <= 3; k++) {
        g.beginPath();
        g.ellipse(x, y, 3 * k, 1.5 * k, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }

  // Доска-кнопка. shape: 'plank' — обычная, 'arrowR'/'arrowL' — стрелка указателя.
  function plank(w, h, seed, shape = 'plank') {
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    const r = seeded(seed);
    const x0 = 3;
    const y0 = 3;
    const x1 = w - 5;
    const y1 = h - 7;
    const tip = (y1 - y0) * 0.5;
    const mid = (y0 + y1) / 2;

    const path = new Path2D();
    if (shape === 'arrowR') {
      path.moveTo(x0, y0 + 2);
      path.lineTo(x1 - tip, y0);
      path.lineTo(x1, mid);
      path.lineTo(x1 - tip, y1);
      path.lineTo(x0 + 2, y1 - 1);
    } else if (shape === 'arrowL') {
      path.moveTo(x0 + tip, y0);
      path.lineTo(x1, y0 + 2);
      path.lineTo(x1 - 2, y1 - 1);
      path.lineTo(x0 + tip, y1);
      path.lineTo(x0, mid);
    } else {
      // слегка неровные, «отпиленные» края
      path.moveTo(x0 + 3, y0 + 1);
      path.lineTo(x1 - 5, y0);
      path.lineTo(x1, y0 + (y1 - y0) * 0.35);
      path.lineTo(x1 - 2, y1);
      path.lineTo(x0 + 5, y1 - 1);
      path.lineTo(x0, y0 + (y1 - y0) * 0.6);
    }
    path.closePath();

    // тень
    g.save();
    g.translate(2, 4);
    g.fillStyle = 'rgba(0,0,0,0.5)';
    g.fill(path);
    g.restore();

    g.save();
    g.clip(path);
    const grd = g.createLinearGradient(0, y0, 0, y1);
    grd.addColorStop(0, '#d29a58');
    grd.addColorStop(0.5, '#b07a3c');
    grd.addColorStop(1, '#7e4f22');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    // волокна приглушённые, чтобы не спорили с надписью
    woodGrain(g, w, h, r, 'rgba(70,35,10,0.22)', 'rgba(255,220,160,0.12)', Math.round(h / 5));
    // светлая кромка сверху и тёмная снизу
    g.fillStyle = 'rgba(255,230,180,0.45)';
    g.fillRect(0, y0, w, 2);
    g.fillStyle = 'rgba(40,20,5,0.4)';
    g.fillRect(0, y1 - 3, w, 3);
    g.restore();

    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.stroke(path);

    // гвозди
    const nails = shape === 'plank' ? [x0 + 12, x1 - 12] : shape === 'arrowR' ? [x0 + 12] : [x1 - 12];
    for (const nx of nails) {
      g.fillStyle = '#4a4a50';
      g.beginPath();
      g.arc(nx, mid, 3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#c8ccd4';
      g.fillRect(nx - 1.5, mid - 1.5, 1.5, 1.5);
    }

    addNoise(c, 8, seed);
    return c;
  }

  // Тёмное дерево для панелей и фона: вертикальные доски со щелями.
  function darkWood(w, h, seed) {
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    const r = seeded(seed);
    const bw = 64;
    for (let x = 0; x < w; x += bw) {
      const tone = Math.floor(r() * 18);
      g.fillStyle = `rgb(${62 + tone},${36 + tone / 2},${18})`;
      g.fillRect(x, 0, bw, h);
      g.save();
      g.translate(x, 0);
      g.rotate(Math.PI / 2);
      woodGrain(g, h, bw, r, 'rgba(20,10,2,0.5)', 'rgba(150,90,40,0.25)', 22);
      g.restore();
      g.fillStyle = '#1a0e05';
      g.fillRect(x, 0, 2, h);
      g.fillStyle = 'rgba(160,100,50,0.25)';
      g.fillRect(x + 2, 0, 1, h);
    }
    addNoise(c, 16, seed);
    return c;
  }

  // ---------- Шрифт и логотип ----------

  const FONT = '"Arial Black", "Arial Bold", Arial, sans-serif';

  // Лохматые буквы: по контуру каждой буквы торчат шерстинки.
  // Сначала буквы рисуются в отдельный холст-маску, по ней ищется край,
  // и от края наружу рисуются короткие волоски.
  function fuzzyText(g, text, x, y, size, fur, dark, light) {
    const pad = Math.ceil(size * 0.3);
    g.save();
    g.font = `900 ${size}px ${FONT}`;
    const tw = Math.ceil(g.measureText(text).width);
    g.restore();
    const mw = tw + pad * 2;
    const mh = Math.ceil(size * 1.3) + pad * 2;
    const mask = makeCanvas(mw, mh);
    const m = mask.getContext('2d');
    m.font = `900 ${size}px ${FONT}`;
    m.textAlign = 'center';
    m.fillStyle = '#000';
    const bx = mw / 2;
    const by = pad + size;
    m.fillText(text, bx, by);
    const a = m.getImageData(0, 0, mw, mh).data;
    const alpha = (px, py) => (px < 0 || py < 0 || px >= mw || py >= mh ? 0 : a[(py * mw + px) * 4 + 3]);

    // точки края и направление наружу
    const r = seeded(text.length * 31 + size);
    const edge = [];
    for (let py = 1; py < mh - 1; py += 2) {
      for (let px = 1; px < mw - 1; px += 2) {
        if (alpha(px, py) < 128) continue;
        const nx = alpha(px - 2, py) - alpha(px + 2, py);
        const ny = alpha(px, py - 2) - alpha(px, py + 2);
        const len = Math.hypot(nx, ny);
        if (len < 60) continue;
        edge.push([px, py, nx / len, ny / len]);
      }
    }

    const ox = x - bx;
    const oy = y - by;
    g.save();
    g.lineCap = 'round';
    // Клочки шерсти — маленькие треугольники, торчащие наружу от края.
    const tufts = edge.filter(() => r() < 0.22).map(([px, py, nx, ny]) => {
      const ang = Math.atan2(ny, nx) + (r() - 0.5) * 0.9;
      return {
        x: ox + px - nx * 3,
        y: oy + py - ny * 3,
        ang,
        len: size * (0.08 + r() * 0.1),
        base: size * (0.05 + r() * 0.03),
      };
    });
    function tuft(t, grow) {
      const L = t.len + grow;
      const b = t.base + grow * 0.6;
      const px = -Math.sin(t.ang);
      const py = Math.cos(t.ang);
      g.moveTo(t.x + px * b, t.y + py * b);
      g.lineTo(t.x + Math.cos(t.ang) * L, t.y + Math.sin(t.ang) * L);
      g.lineTo(t.x - px * b, t.y - py * b);
      g.closePath();
    }

    g.font = `900 ${size}px ${FONT}`;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    // тёмный контур букв и клочков
    g.lineWidth = size * 0.12;
    g.strokeStyle = OUTLINE;
    g.strokeText(text, x, y);
    g.fillStyle = OUTLINE;
    g.beginPath();
    for (const t of tufts) tuft(t, 3);
    g.fill();
    // клочки цвета меха
    g.fillStyle = dark;
    g.beginPath();
    for (const t of tufts) tuft(t, 0);
    g.fill();

    // сами буквы с объёмом
    g.lineWidth = size * 0.05;
    g.strokeStyle = dark;
    g.strokeText(text, x, y);
    const grd = g.createLinearGradient(0, y - size * 0.8, 0, y);
    grd.addColorStop(0, light);
    grd.addColorStop(0.55, fur);
    grd.addColorStop(1, dark);
    g.fillStyle = grd;
    g.fillText(text, x, y);
    g.restore();
  }

  // Буквы-шашки динамита: красные, с перемоткой посередине.
  function dynamiteText(g, text, x, y, size) {
    const tmp = makeCanvas(Math.ceil(size * text.length * 0.95 + 40), Math.ceil(size * 1.4));
    const t = tmp.getContext('2d');
    t.font = `900 ${size}px ${FONT}`;
    t.textAlign = 'center';
    t.textBaseline = 'alphabetic';
    const tx = tmp.width / 2;
    const ty = size * 1.1;
    const grd = t.createLinearGradient(0, ty - size, 0, ty);
    grd.addColorStop(0, '#ff6a48');
    grd.addColorStop(0.5, '#d8200e');
    grd.addColorStop(1, '#8e1006');
    t.fillStyle = grd;
    t.fillText(text, tx, ty);
    t.globalCompositeOperation = 'source-atop';
    t.fillStyle = 'rgba(255,230,200,0.45)';
    t.fillRect(0, ty - size * 0.68, tmp.width, size * 0.07);
    t.fillStyle = '#2a2a30';
    t.fillRect(0, ty - size * 0.42, tmp.width, size * 0.14);
    t.fillStyle = 'rgba(255,255,255,0.25)';
    t.fillRect(0, ty - size * 0.42, tmp.width, size * 0.03);

    g.save();
    g.font = `900 ${size}px ${FONT}`;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.lineWidth = size * 0.14;
    g.strokeStyle = OUTLINE;
    g.strokeText(text, x, y);
    g.drawImage(tmp, x - tx, y - ty);
    const width = g.measureText(text).width;
    g.restore();
    return width;
  }

  // Логотип «Лохматый подрыв». Возвращает холст и точку, где горит фитиль.
  function buildLogo() {
    const c = makeCanvas(640, 230);
    const g = c.getContext('2d');
    fuzzyText(g, 'ЛОХМАТЫЙ', 320, 92, 74, '#3b86dc', '#1a4c94', '#bfe6ff');
    const w = dynamiteText(g, 'ПОДРЫВ', 300, 190, 78);
    // фитиль от последней буквы
    const fx = 300 + w / 2 - 6;
    const fy = 130;
    g.strokeStyle = '#3a2a18';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(fx, fy + 6);
    g.bezierCurveTo(fx + 10, fy - 10, fx + 30, fy + 4, fx + 34, fy - 16);
    g.stroke();
    g.strokeStyle = '#8a6a40';
    g.lineWidth = 1.5;
    g.setLineDash([2, 3]);
    g.stroke();
    addNoise(c, 12, 5);
    return { canvas: c, spark: { x: fx + 34, y: fy - 16 } };
  }

  // Искра — рисуется каждый кадр.
  function drawSpark(g, x, y, size, time) {
    const flick = size * (0.8 + Math.sin(time * 40) * 0.2 + Math.random() * 0.3);
    const grd = g.createRadialGradient(x, y, 0, x, y, flick * 2.2);
    grd.addColorStop(0, 'rgba(255,255,230,1)');
    grd.addColorStop(0.3, 'rgba(255,210,60,0.95)');
    grd.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, flick * 2.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff6a0';
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = flick * (1 + Math.random() * 1.6);
      g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 2, 2);
    }
  }

  // ---------- Иконки для панели ----------

  function iconCage() {
    const c = makeCanvas(40, 40);
    const g = c.getContext('2d');
    g.fillStyle = '#3e3328';
    g.fillRect(4, 4, 32, 32);
    g.save();
    g.translate(20, 34);
    g.scale(0.62, 0.62);
    Sprites.drawFurball(g, 0, 0, Sprites.FRIENDS[0], { armsUp: true });
    g.restore();
    for (let x = 8; x <= 32; x += 8) {
      g.fillStyle = '#c8ccd4';
      g.fillRect(x - 1, 4, 2, 32);
    }
    g.strokeStyle = OUTLINE;
    g.lineWidth = 2;
    g.strokeRect(4, 4, 32, 32);
    return c;
  }

  function iconSteps() {
    const c = makeCanvas(40, 40);
    const g = c.getContext('2d');
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.5;
    for (const [x, y, rot] of [[13, 27, -0.3], [26, 14, 0.3]]) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.fillStyle = '#e3a15e';
      g.beginPath();
      g.ellipse(0, 0, 6, 8, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.arc(i * 4, -11, 2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
    }
    return c;
  }

  function iconLock() {
    const c = makeCanvas(32, 32);
    const g = c.getContext('2d');
    g.strokeStyle = '#8a8e96';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(16, 14, 6, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#e0b020';
    g.fillRect(7, 14, 18, 14);
    g.fillStyle = '#fff07a';
    g.fillRect(9, 16, 14, 2);
    g.fillStyle = '#3a2a08';
    g.fillRect(15, 19, 2, 5);
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.5;
    g.strokeRect(7, 14, 18, 14);
    return c;
  }

  function iconStar() {
    const c = makeCanvas(24, 24);
    const g = c.getContext('2d');
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? 4.5 : 10;
      g.lineTo(12 + Math.cos(a) * rr, 12 + Math.sin(a) * rr);
    }
    g.closePath();
    g.fillStyle = '#ffd23a';
    g.fill();
    g.strokeStyle = OUTLINE;
    g.lineWidth = 1.5;
    g.stroke();
    return c;
  }

  function drawn(w, h, fn) {
    const c = makeCanvas(w, h);
    fn(c.getContext('2d'));
    return c;
  }
  const iconGem = () => drawn(40, 48, (g) => {
    g.beginPath(); g.moveTo(20, 3); g.lineTo(36, 16); g.lineTo(20, 45); g.lineTo(4, 16); g.closePath();
    g.fillStyle = '#4ab0ff'; g.fill(); g.lineWidth = 4; g.strokeStyle = OUTLINE; g.stroke();
    g.fillStyle = '#c8ecff'; g.beginPath(); g.moveTo(20, 3); g.lineTo(4, 16); g.lineTo(20, 20); g.closePath(); g.fill();
    g.fillStyle = '#1e6ab8'; g.beginPath(); g.moveTo(20, 20); g.lineTo(36, 16); g.lineTo(20, 45); g.closePath(); g.fill();
  });
  const iconPass = () => drawn(52, 40, (g) => {
    const w = 52, h = 40, r = h * 0.16;
    g.beginPath();
    g.moveTo(3, 3); g.lineTo(w - 3, 3); g.lineTo(w - 3, h / 2 - r); g.arc(w - 3, h / 2, r, -Math.PI / 2, Math.PI / 2, true);
    g.lineTo(w - 3, h - 3); g.lineTo(3, h - 3); g.lineTo(3, h / 2 + r); g.arc(3, h / 2, r, Math.PI / 2, -Math.PI / 2, true); g.closePath();
    g.fillStyle = '#f6d878'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OUTLINE; g.stroke();
    g.setLineDash([3, 3]); g.lineWidth = 1.5; g.strokeStyle = '#a87a28';
    g.beginPath(); g.moveTo(w * 0.68, 7); g.lineTo(w * 0.68, h - 7); g.stroke(); g.setLineDash([]);
    const cx = w * 0.36, cy = h / 2, R = h * 0.26;
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * 0.45 : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = '#c83020'; g.fill(); g.lineWidth = 2; g.strokeStyle = OUTLINE; g.stroke();
  });
  const iconBook = () => drawn(48, 48, (g) => {
    g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = OUTLINE;
    g.fillStyle = '#3a8ad8'; g.beginPath(); g.moveTo(24, 12); g.quadraticCurveTo(14, 6, 4, 9); g.lineTo(4, 38); g.quadraticCurveTo(14, 35, 24, 41); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d84a3a'; g.beginPath(); g.moveTo(24, 12); g.quadraticCurveTo(34, 6, 44, 9); g.lineTo(44, 38); g.quadraticCurveTo(34, 35, 24, 41); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2;
    for (const y of [18, 25]) { g.beginPath(); g.moveTo(9, y); g.lineTo(19, y + 2); g.moveTo(29, y + 2); g.lineTo(39, y); g.stroke(); }
  });
  const iconFlag = () => drawn(48, 48, (g) => {
    g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = OUTLINE;
    g.fillStyle = '#8a5a26'; g.fillRect(9, 4, 6, 41); g.strokeRect(9, 4, 6, 41);
    g.fillStyle = '#e8402a'; g.beginPath(); g.moveTo(15, 6); g.quadraticCurveTo(28, 2, 42, 9); g.lineTo(34, 16); g.lineTo(42, 24); g.quadraticCurveTo(28, 18, 15, 24); g.closePath(); g.fill(); g.stroke();
  });
  const iconChest = () => drawn(48, 48, (g) => {
    g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = OUTLINE;
    g.fillStyle = '#9a5f26'; g.beginPath(); g.roundRect(5, 20, 38, 22, 3); g.fill(); g.stroke();
    g.fillStyle = '#b8783a'; g.beginPath(); g.moveTo(5, 22); g.quadraticCurveTo(24, 2, 43, 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd23a'; g.fillRect(20, 20, 8, 11); g.strokeRect(20, 20, 8, 11);
    g.fillStyle = '#e0b020'; g.fillRect(5, 26, 38, 4); g.strokeRect(5, 26, 38, 4);
  });
  const plankFinal = () => drawn(80, 66, (g) => {
    g.drawImage(plank(80, 66, 12), 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,190,60,0.35)'; g.fillRect(0, 0, 80, 66);
  });

  // Все текстуры — в CSS-переменные, чтобы стили могли ими пользоваться.
  function installTextures() {
    const root = document.documentElement.style;
    const url = (c) => `url(${c.toDataURL()})`;
    root.setProperty('--plank', url(plank(300, 58, 3)));
    root.setProperty('--plank2', url(plank(300, 58, 8)));
    root.setProperty('--plankSq', url(plank(80, 66, 12)));
    root.setProperty('--plankBig', url(plank(520, 300, 17)));
    root.setProperty('--arrowR', url(plank(300, 58, 21, 'arrowR')));
    root.setProperty('--arrowL', url(plank(300, 58, 25, 'arrowL')));
    root.setProperty('--darkwood', url(darkWood(256, 256, 31)));
    root.setProperty('--iconCage', url(iconCage()));
    root.setProperty('--iconSteps', url(iconSteps()));
    root.setProperty('--iconLock', url(iconLock()));
    root.setProperty('--iconStar', url(iconStar()));
    root.setProperty('--iconGem', url(iconGem()));
    root.setProperty('--iconPass', url(iconPass()));
    root.setProperty('--iconBook', url(iconBook()));
    root.setProperty('--iconFlag', url(iconFlag()));
    root.setProperty('--iconChest', url(iconChest()));
    root.setProperty('--plankFinal', url(plankFinal()));
  }

  const logo = buildLogo();

  const MEDAL = [null, ['#e09a5a', '#a8602a', '#ffd0a0'], ['#d8dce4', '#8a909c', '#ffffff'], ['#ffd040', '#c08a10', '#fff6b0']];
  function drawMedal(g, cx, cy, r, kind) {
    const [base, dark, light] = MEDAL[kind];
    g.save();
    g.lineJoin = 'round';
    for (const [dx, col] of [[-1, '#c83020'], [1, '#2a6ad0']]) {
      g.fillStyle = '#2a1404';
      g.beginPath(); g.moveTo(cx + dx * r * 0.15, cy - r * 0.6); g.lineTo(cx + dx * r * 0.75, cy - r * 1.9); g.lineTo(cx + dx * r * 0.15 + dx * r * 0.7, cy - r * 1.9); g.lineTo(cx + dx * r * 0.55, cy - r * 0.6); g.closePath(); g.fill();
      g.fillStyle = col;
      g.beginPath(); g.moveTo(cx + dx * r * 0.22, cy - r * 0.7); g.lineTo(cx + dx * r * 0.8, cy - r * 1.8); g.lineTo(cx + dx * r * 1.15, cy - r * 1.8); g.lineTo(cx + dx * r * 0.5, cy - r * 0.7); g.closePath(); g.fill();
    }
    g.fillStyle = '#2a1404';
    g.beginPath(); g.arc(cx, cy, r + 2, 0, Math.PI * 2); g.fill();
    const gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
    gr.addColorStop(0, light); gr.addColorStop(0.45, base); gr.addColorStop(1, dark);
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = dark; g.lineWidth = Math.max(1, r * 0.12);
    g.beginPath(); g.arc(cx, cy, r * 0.72, 0, Math.PI * 2); g.stroke();
    g.fillStyle = light;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.22 : r * 0.5;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
    g.strokeStyle = dark; g.lineWidth = 1; g.stroke();
    g.restore();
  }

  function buildHelp(box) {
    const T = window.Terrain, S = T.S;
    const use = Keys.label('use');
    const k = (id, text) => `<span><kbd>${Keys.label(id)}</kbd> ${text}</span>`;
    const CARDS = [
      [['..,,,,', '..fGf,', '..f1f,'], 'Освободи <b>всех друзей</b> из клеток', null],
      [['......', '.@d.G1', '......'], 'Толкай шашку <b>вплотную</b> к решётке', null],
      [['......', '.@T...', '......'], `<b>${use}</b> у ящика ТНТ — взрываются все шашки`, 'space'],
      [['......', '..d...', '......'], 'Взрыв бьёт <b>крестом</b> — не стой рядом', 'cross'],
      [['......', '.%_#_.', '......'], 'Взрыв ломает <b>кирпич и камень</b>', null],
      [['......', '.$.o..', '......'], 'Монетки и кристаллы — для <b>медалей</b>', null],
    ];
    box.innerHTML = '<div class="helpGrid"></div><div class="hRow"><div class="hBox hMedals"></div><div class="hBox keys">' +
      '<span><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> ходить</span>' + k('place', 'положить динамит') + k('use', 'взорвать, рычаг') + k('undo', 'отмена') + k('restart', 'заново') + k('mute', 'звук') + '</div></div>';
    const grid = box.querySelector('.helpGrid');
    for (const [map, text, extra] of CARDS) {
      const card = document.createElement('div');
      card.className = 'hCard';
      const cv = T.canvas(S * 6, S * 3);
      T.render(cv, map, { chapter: 0, ground: map.map((r) => r.replace(/[^,]/g, '.')) });
      const g = cv.getContext('2d');
      if (extra === 'cross') {
        for (const [x, y] of [[2, 0], [1, 1], [2, 1], [3, 1], [2, 2]]) { g.fillStyle = 'rgba(255,120,20,0.5)'; g.fillRect(x * S, y * S, S, S); }
        g.strokeStyle = 'rgba(30,20,10,0.85)'; g.lineWidth = 3;
        for (const [x, y] of [[1, 0], [3, 0], [1, 2], [3, 2]]) {
          g.beginPath(); g.moveTo(x * S + 10, y * S + 10); g.lineTo(x * S + S - 10, y * S + S - 10);
          g.moveTo(x * S + S - 10, y * S + 10); g.lineTo(x * S + 10, y * S + S - 10); g.stroke();
        }
      }
      if (extra === 'space') {
        const x = S * 3.3, y = S * 1.05, w = S * 2.3, h = S * 0.9;
        g.fillStyle = OUTLINE; g.beginPath(); g.roundRect(x, y, w, h + 4, 6); g.fill();
        g.fillStyle = '#fff8e4'; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 5); g.fill();
        g.fillStyle = OUTLINE; g.font = '900 15px "Arial Black", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(use.toUpperCase(), x + w / 2, y + h / 2);
      }
      card.appendChild(cv);
      card.insertAdjacentHTML('beforeend', `<p>${text}</p>`);
      grid.appendChild(card);
    }
    const medals = box.querySelector('.hMedals');
    ['пройден', '+ все монетки или кристаллы', 'собрано всё'].forEach((t, i) => {
      const c = makeCanvas(60, 80);
      drawMedal(c.getContext('2d'), 30, 52, 24, i + 1);
      const m = document.createElement('span');
      m.className = 'hMedal';
      m.appendChild(c);
      m.append(t);
      medals.appendChild(m);
    });
  }

  window.UI = {
    buildHelp,
    drawMedal,
    FONT,
    plank,
    darkWood,
    fuzzyText,
    dynamiteText,
    drawSpark,
    logo,
    seeded,
    addNoise,
    installTextures,
  };
})();
