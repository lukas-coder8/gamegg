// Рисование поля уровней нового вида ("Луг"): пол, изгородь, вода, клумбы, тюрьмы, предметы.
// Перенесено из design/maket.js (там же — макеты и листы вариантов).
// Terrain.render(canvas, карта, { draw: { символ: функция(g, px, py, x, y, at) } }) — свои рисунки для клеток.
// Клетка — 36 px (Terrain.S); игра растягивает готовую картинку под свой размер клетки.
(function () {
  const S = 36;
  const OUT = '#1e140c';
  const sp = Sprites.build(); // шашка и ящик ТНТ из игры (48 px)

  // ---------- Помощники ----------
  function seeded(seed) {
    let s = (seed * 9301 + 49297) % 233280;
    return () => (s = (s * 9301 + 49297) % 233280) / 233280;
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return Math.abs(h ^ (h >>> 16));
  }
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function addNoise(c, amount, seed) {
    const g = c.getContext('2d');
    const img = g.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    const r = seeded(seed);
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const n = (r() - 0.5) * amount;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
  }
  // Залить всё непрозрачное на холсте одним цветом (тень, контур).
  function tint(src, color) {
    const c = canvas(src.width, src.height);
    const g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function blob(g, x, y, rx, ry, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }

  const PATH = '.@dL$oTEYA*';
  const GRASS = ',123fGX';

  // ---------- Рисование карты ----------
  function render(cv, map, opts = {}) {
    const g = cv.getContext('2d');
    const h = map.length;
    const w = map[0].length;
    const at = (x, y) => (y < 0 || y >= h || x < 0 || x >= w ? 'H' : map[y][x]);
    const isW = (c) => c === 'W' || c === 'B';
    const r = seeded(w * 31 + h);

    // 1. Пол: тропинка и трава
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S;
      if (PATH.includes(c) || c === 'H') {
        g.fillStyle = '#c29a5e';
        g.fillRect(px, py, S, S);
        const rr = seeded(hash(x, y) % 1000);
        for (let i = 0; i < 9; i++) blob(g, px + rr() * S, py + rr() * S, 2 + rr() * 4, 1 + rr() * 2, rr() < 0.5 ? '#d2ad72' : '#a8814a');
        for (let i = 0; i < 4; i++) {
          const sx = px + rr() * S, sy = py + rr() * S;
          blob(g, sx, sy, 1.6, 1.2, '#7e6040');
          g.fillStyle = '#e9d2a4';
          g.fillRect(sx - 1, sy - 1, 1, 1);
        }
      } else if (GRASS.includes(c)) {
        g.fillStyle = c === ',' || c >= '1' && c <= '9' ? '#6aa93c' : '#5d9e34';
        g.fillRect(px, py, S, S);
        const rr = seeded(hash(x, y) % 1000 + 7);
        for (let i = 0; i < 12; i++) blob(g, px + rr() * S, py + rr() * S, 2 + rr() * 4, 1.5 + rr() * 2, rr() < 0.5 ? '#77b848' : '#4f8a2a');
        for (let i = 0; i < 22; i++) {
          g.fillStyle = rr() < 0.5 ? '#8fcc5a' : '#3e7420';
          g.fillRect(px + Math.floor(rr() * S), py + Math.floor(rr() * S), 1, 2);
        }
      }
    }

    // 2. Вода с илистыми берегами
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!isW(at(x, y))) continue;
      const px = x * S, py = y * S;
      const grd = g.createLinearGradient(px, py, px, py + S);
      grd.addColorStop(0, '#2c74c4');
      grd.addColorStop(1, '#2464ae');
      g.fillStyle = grd;
      g.fillRect(px, py, S, S);
      const rr = seeded(hash(x, y) % 1000 + 3);
      g.strokeStyle = 'rgba(150,205,255,0.7)';
      g.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const wx = px + 4 + rr() * (S - 14), wy = py + 5 + rr() * (S - 10);
        g.beginPath();
        g.moveTo(wx, wy);
        g.quadraticCurveTo(wx + 3, wy - 2, wx + 6, wy);
        g.quadraticCurveTo(wx + 9, wy + 2, wx + 12, wy);
        g.stroke();
      }
      // берег там, где сосед — не вода
      const bank = (bx, by, bw, bh) => {
        g.fillStyle = '#6b4e26';
        g.fillRect(bx, by, bw, bh);
        g.fillStyle = '#9a7840';
        for (let i = 0; i < (bw + bh) / 3; i++) g.fillRect(bx + rr() * bw, by + rr() * bh, 2, 1);
      };
      if (!isW(at(x, y - 1))) { bank(px, py, S, 4); g.fillStyle = 'rgba(10,30,70,0.45)'; g.fillRect(px, py + 4, S, 3); }
      if (!isW(at(x, y + 1))) bank(px, py + S - 3, S, 3);
      if (!isW(at(x - 1, y))) bank(px, py, 3, S);
      if (!isW(at(x + 1, y))) bank(px + S - 3, py, 3, S);
    }

    // 3. Изгородь: общая «маска» с бугристыми краями, затем тень, контур и листва
    const mask = canvas(cv.width, cv.height);
    const mg = mask.getContext('2d');
    mg.fillStyle = '#000';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (at(x, y) !== 'H') continue;
      const px = x * S, py = y * S;
      mg.fillRect(px, py, S, S);
      // бугры наружу там, где кончается изгородь
      const bumps = (cx, cy, dx, dy) => {
        for (let i = 0; i < 3; i++) {
          mg.beginPath();
          mg.arc(cx + dx * (6 + i * 12), cy + dy * (6 + i * 12), 6.5, 0, Math.PI * 2);
          mg.fill();
        }
      };
      if (at(x, y - 1) !== 'H') bumps(px, py, 1, 0);
      if (at(x, y + 1) !== 'H') bumps(px, py + S, 1, 0);
      if (at(x - 1, y) !== 'H') bumps(px, py, 0, 1);
      if (at(x + 1, y) !== 'H') bumps(px + S, py, 0, 1);
    }
    g.globalAlpha = 0.35;
    g.drawImage(tint(mask, '#000'), 3, 5);
    g.globalAlpha = 1;
    const dark = tint(mask, '#112a0a');
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(dark, ox, oy);
    const leaves = canvas(cv.width, cv.height);
    const lg = leaves.getContext('2d');
    lg.drawImage(mask, 0, 0);
    lg.globalCompositeOperation = 'source-in';
    lg.fillStyle = '#2f7420';
    lg.fillRect(0, 0, cv.width, cv.height);
    lg.globalCompositeOperation = 'source-atop';
    const lr = seeded(17);
    for (let i = 0; i < (cv.width * cv.height) / 22; i++) {
      const x = lr() * cv.width, y = lr() * cv.height;
      const t = lr();
      blob(lg, x, y, 2 + lr() * 3, 1.5 + lr() * 2, t < 0.35 ? '#24601a' : t < 0.75 ? '#3f8e2c' : '#5cae3c');
    }
    // светлые верхушки — свет сверху
    lg.globalCompositeOperation = 'source-atop';
    lg.drawImage(tint(mask, 'rgba(160,230,110,0.35)'), 0, 2, cv.width, cv.height);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(mask, 0, 0);
    g.drawImage(leaves, 0, 0);

    drawFlowerBeds(g, at, w, h);

    // 4. Предметы на клетках
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S;
      if (c === 'Y') drawBush(g, px, py, hash(x, y));
      // клумбы рисуются отдельно, общим пятном (см. drawFlowerBeds)
      else if (c === 'f') drawFence(g, px, py, at, x, y);
      else if (c === 'G' || c === 'X') drawGate(g, px, py, at, x, y, c === 'X');
      else if (c === 'B') drawLog(g, px, py, true);
      else if (c === 'L') drawLog(g, px, py, false);
      else if (c === '$') drawCoin(g, px, py);
      else if (c === 'o') drawGem(g, px, py, hash(x, y));
      else if (c === 'E') drawEntrance(g, px, py);
    }
    // персонажи и шашки — сверху, чтобы перекрывали соседей
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S;
      if (opts.draw && opts.draw[c]) opts.draw[c](g, px, py, x, y, at);
      else if (c === 'd') { shadow(g, px + S / 2, py + S - 4, 12); g.drawImage(sp.dynamite, px, py - 2, S, S); }
      else if (c === 'T') drawDetonator(g, px, py);
      else if (c >= '1' && c <= '9') drawCritter(g, px, py, Sprites.FRIENDS[Number(c) - 1], { armsUp: true, wave: x + y });
      else if (c === 'A') drawIronCage(g, px, py, Sprites.FRIENDS[0], x + y);
      else if (c === '@') drawCritter(g, px, py, null, { helmet: true });
    }

    addNoise(cv, 10, 5);
  }

  function shadow(g, x, y, rx) {
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.ellipse(x, y, rx, rx * 0.32, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Куст: мультяшная «тучка» из нескольких шаров листвы с общим контуром,
  // светом сверху-слева и тенью снизу; на некоторых — ягоды.
  function drawBush(g, px, py, seed) {
    const rr = seeded(seed % 1000);
    const cx = px + S / 2, base = py + S - 5;
    shadow(g, cx + 2, base + 1, 16);
    const balls = [
      [-9, -8, 9], [9, -8, 9], [0, -15, 10], [-11, -2, 8], [11, -2, 8], [0, -4, 11],
    ].map(([dx, dy, r]) => [cx + dx + (rr() - 0.5) * 2, base + dy - 2 + (rr() - 0.5) * 2, r]);
    for (const [x, y, r] of balls) blob(g, x, y, r + 2, r + 2, '#0e2608');
    for (const [x, y, r] of balls) {
      const grd = g.createRadialGradient(x - r * 0.4, y - r * 0.5, 1, x, y, r);
      grd.addColorStop(0, '#7cc84e');
      grd.addColorStop(0.55, '#3f9330');
      grd.addColorStop(1, '#22641a');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    // прожилки-листочки, чтобы не было «пластика»
    g.strokeStyle = 'rgba(20,60,12,0.55)';
    g.lineWidth = 1;
    for (const [x, y, r] of balls) {
      g.beginPath();
      g.arc(x + 1, y + 1, r * 0.55, 0.3, 1.6);
      g.stroke();
    }
    // блики
    for (const [x, y, r] of balls.slice(0, 3)) blob(g, x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.2, 'rgba(230,255,190,0.55)');
    if (seed % 3 === 0) {
      for (const [dx, dy] of [[-8, -6], [6, -10], [9, -1], [-2, -1]]) {
        blob(g, cx + dx, base + dy - 2, 2.2, 2.2, '#c81e28');
        g.fillStyle = '#ffb0b0';
        g.fillRect(cx + dx - 1, base + dy - 3, 1, 1);
      }
    }
  }

  // Клумба: невысокая лиственная кочка (как изгородь, только светлее и ниже),
  // соседние клетки '*' сливаются в одну. Сверху — крупные цветы пучками.
  function drawFlowerBeds(g, at, w, h) {
    const mask = canvas(w * S, h * S);
    const m = mask.getContext('2d');
    m.fillStyle = '#000';
    const bed = (x, y) => at(x, y) === '*';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const px = x * S, py = y * S;
      // кочка из четырёх «шаров»; к соседней клумбе — перемычка
      for (const [ox, oy] of [[11, 12], [25, 12], [11, 25], [25, 25]]) {
        m.beginPath();
        m.arc(px + ox, py + oy, 11, 0, Math.PI * 2);
        m.fill();
      }
      if (bed(x + 1, y)) m.fillRect(px + 12, py + 4, S, S - 8);
      if (bed(x, y + 1)) m.fillRect(px + 4, py + 12, S - 8, S);
    }
    g.globalAlpha = 0.3;
    g.drawImage(tint(mask, '#000'), 2, 4);
    g.globalAlpha = 1;
    const dark = tint(mask, '#123008');
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(dark, ox, oy);
    const leaves = canvas(w * S, h * S);
    const lg = leaves.getContext('2d');
    lg.drawImage(mask, 0, 0);
    lg.globalCompositeOperation = 'source-in';
    lg.fillStyle = '#4c9e34';
    lg.fillRect(0, 0, w * S, h * S);
    lg.globalCompositeOperation = 'source-atop';
    const rr = seeded(41);
    for (let i = 0; i < (w * h * S * S) / 14; i++) {
      const t = rr();
      blob(lg, rr() * w * S, rr() * h * S, 2 + rr() * 2.5, 1.5 + rr() * 1.5, t < 0.3 ? '#347a22' : t < 0.75 ? '#5cb23e' : '#7ccc52');
    }
    lg.drawImage(tint(mask, 'rgba(20,50,10,0.35)'), 0, -3); // тень снизу кочки
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(mask, 0, 0);
    g.drawImage(leaves, 0, 0);

    // цветы пучками по 3–4, на каждой клетке клумбы — один пучок
    const colors = [['#ff3e66', '#ffc0d0'], ['#ffcc1e', '#fff3a8'], ['#ffffff', '#ffffff'], ['#9a5cff', '#dcc4ff'], ['#ff7e1e', '#ffcc98']];
    const flowers = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const fr = seeded(hash(x, y) % 1000 + 5);
      const [col, hi] = colors[hash(x, y) % colors.length];
      for (const [ox, oy] of [[11, 12], [24, 11], [17, 22], [27, 25]].slice(0, 3 + (hash(x, y) % 2))) {
        flowers.push([x * S + ox + (fr() - 0.5) * 4, y * S + oy + (fr() - 0.5) * 4, col, hi, 3 + fr() * 0.8]);
      }
    }
    flowers.sort((a, b) => a[1] - b[1]);
    for (const [fx, fy, col, hi, r] of flowers) {
      // лепестки с общим контуром
      g.fillStyle = OUT;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        g.beginPath();
        g.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r + 1, 0, Math.PI * 2);
        g.fill();
      }
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        blob(g, fx + Math.cos(a) * r, fy + Math.sin(a) * r, r, r, col);
        blob(g, fx + Math.cos(a) * r - r * 0.3, fy + Math.sin(a) * r - r * 0.3, r * 0.4, r * 0.35, hi);
      }
      blob(g, fx, fy, r * 0.75, r * 0.75, '#7a4a08');
      blob(g, fx - 0.4, fy - 0.4, r * 0.55, r * 0.55, '#ffc21e');
    }
  }

  // Клетка на одну клетку поля: железный каркас с куполом и кольцом сверху,
  // каменная плита снизу, друг внутри за прутьями, замок спереди.
  // Чуть выше клетки поля — как персонажи, чтобы друг был хорошо виден.
  function drawIronCage(g, px, py, friend, wave) {
    const x0 = px + 3, x1 = px + S - 3, top = py - 6, floor = py + S - 7;
    shadow(g, px + S / 2 + 1, py + S - 3, 17);
    // каменная плита
    g.fillStyle = OUT;
    g.beginPath(); g.roundRect(px + 1, floor - 1, S - 2, 8, 3); g.fill();
    g.fillStyle = '#9a968a';
    g.beginPath(); g.roundRect(px + 2, floor, S - 4, 6, 2); g.fill();
    g.fillStyle = '#c8c4b6';
    g.fillRect(px + 4, floor + 1, S - 8, 1);
    // тёмное нутро
    g.fillStyle = '#4a4034';
    g.beginPath();
    g.moveTo(x0, floor);
    g.lineTo(x0, top + 10);
    g.quadraticCurveTo(px + S / 2, top - 4, x1, top + 10);
    g.lineTo(x1, floor);
    g.closePath();
    g.fill();
    // друг внутри
    g.save();
    g.clip();
    g.translate(px + S / 2, floor + 1);
    g.scale(0.8, 0.8);
    Sprites.drawFurball(g, 0, 0, friend, { armsUp: true, wave });
    g.restore();
    // прутья
    for (let bx = x0 + 1; bx <= x1 - 1; bx += 7) {
      const by = top + 10 - Math.sin(((bx - x0) / (x1 - x0)) * Math.PI) * 9;
      g.fillStyle = OUT;
      g.fillRect(bx - 0.5, by, 3, floor - by);
      g.fillStyle = '#7a7e88';
      g.fillRect(bx, by, 2, floor - by);
      g.fillStyle = '#d4d8e0';
      g.fillRect(bx, by, 1, floor - by);
    }
    // купол и обод
    g.strokeStyle = OUT;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x0, top + 10);
    g.quadraticCurveTo(px + S / 2, top - 4, x1, top + 10);
    g.stroke();
    g.strokeStyle = '#8a8e98';
    g.lineWidth = 2;
    g.stroke();
    for (const yy of [top + 10, floor - 2]) {
      g.fillStyle = OUT;
      g.fillRect(x0 - 2, yy - 2, x1 - x0 + 4, 5);
      g.fillStyle = '#6a6e78';
      g.fillRect(x0 - 1, yy - 1, x1 - x0 + 2, 3);
      g.fillStyle = '#b8bcc6';
      g.fillRect(x0 - 1, yy - 1, x1 - x0 + 2, 1);
    }
    // кольцо сверху
    g.strokeStyle = OUT;
    g.lineWidth = 3;
    g.beginPath(); g.arc(px + S / 2, top - 4, 3.5, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#a0a4ae';
    g.lineWidth = 1.5;
    g.stroke();
    // замок
    const lx = px + S / 2, ly = floor - 3; // замок висит на нижнем ободе, друга не закрывает
    g.strokeStyle = OUT;
    g.lineWidth = 3;
    g.beginPath(); g.arc(lx, ly - 1, 3.5, Math.PI, 0); g.stroke();
    g.strokeStyle = '#c09018';
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = OUT;
    g.beginPath(); g.roundRect(lx - 5.5, ly - 1.5, 11, 9, 2); g.fill();
    g.fillStyle = '#f0c030';
    g.beginPath(); g.roundRect(lx - 4.5, ly - 0.5, 9, 7, 1.5); g.fill();
    g.fillStyle = '#fff0a0';
    g.fillRect(lx - 3.5, ly, 3, 1);
    g.fillStyle = OUT;
    g.fillRect(lx - 0.5, ly + 2, 1.5, 3);
  }

  // Ограда загона: столбик и жерди к соседним кускам ограды.
  function drawFence(g, px, py, at, x, y) {
    const fenceLike = (c) => c === 'f' || c === 'G' || c === 'X';
    const cx = px + S / 2, cy = py + S / 2;
    const rail = (x0, y0, w, h) => {
      g.fillStyle = '#9a5f26';
      g.fillRect(x0, y0, w, h);
      g.fillStyle = '#c4874a';
      g.fillRect(x0, y0, w, 1);
      g.strokeStyle = OUT;
      g.lineWidth = 1;
      g.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);
    };
    shadow(g, cx + 2, py + S - 3, 10);
    if (fenceLike(at(x - 1, y))) { rail(px, cy - 9, S / 2, 5); rail(px, cy + 1, S / 2, 5); }
    if (fenceLike(at(x + 1, y))) { rail(cx, cy - 9, S / 2, 5); rail(cx, cy + 1, S / 2, 5); }
    if (fenceLike(at(x, y - 1))) { rail(cx - 8, py - 2, 5, S / 2 + 2); rail(cx + 3, py - 2, 5, S / 2 + 2); }
    if (fenceLike(at(x, y + 1))) { rail(cx - 8, cy, 5, S / 2 + 2); rail(cx + 3, cy, 5, S / 2 + 2); }
    // столбик
    g.fillStyle = '#7a4a1c';
    g.fillRect(cx - 5, cy - 15, 10, 26);
    g.fillStyle = '#a86e34';
    g.fillRect(cx - 5, cy - 15, 3, 26);
    g.fillStyle = '#c99358';
    g.beginPath();
    g.ellipse(cx, cy - 15, 5, 2.5, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.5;
    g.strokeRect(cx - 5, cy - 15, 10, 26);
  }

  // Решётка: железные прутья в раме, замок. После взрыва — погнутые прутья.
  function drawGate(g, px, py, at, x, y, broken) {
    // решётка поперёк прохода к другу: друг сверху или снизу — прутья лежат горизонтально
    const isFriend = (ch) => ch >= '1' && ch <= '9';
    const horiz = isFriend(at(x, y - 1)) || isFriend(at(x, y + 1));
    g.save();
    if (!horiz) {
      g.translate(px + S / 2, py + S / 2);
      g.rotate(Math.PI / 2);
      g.translate(-px - S / 2, -py - S / 2);
    }
    if (broken) {
      // обломки и погнутые прутья
      g.strokeStyle = '#3a3c42';
      g.lineWidth = 3;
      for (const [x0, y0, x1, y1] of [[4, 30, 12, 20], [14, 32, 10, 18], [24, 31, 30, 22], [30, 33, 34, 26]]) {
        g.beginPath(); g.moveTo(px + x0, py + y0); g.quadraticCurveTo(px + (x0 + x1) / 2 + 4, py + y1 - 6, px + x1, py + y1); g.stroke();
      }
      g.fillStyle = 'rgba(30,20,10,0.55)';
      g.beginPath(); g.ellipse(px + S / 2, py + S - 8, 15, 5, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      return;
    }
    const top = py + 6, bot = py + S - 6;
    // рама
    g.fillStyle = '#4a4c54';
    g.fillRect(px, top, S, 4);
    g.fillRect(px, bot - 4, S, 4);
    // прутья
    for (let bx = px + 3; bx < px + S - 2; bx += 6) {
      g.fillStyle = '#5c5f68';
      g.fillRect(bx, top, 4, bot - top);
      g.fillStyle = '#b8bcc6';
      g.fillRect(bx, top, 1, bot - top);
      g.strokeStyle = OUT;
      g.lineWidth = 1;
      g.strokeRect(bx + 0.5, top + 0.5, 3, bot - top - 1);
    }
    g.strokeStyle = OUT;
    g.lineWidth = 1.5;
    g.strokeRect(px + 0.5, top + 0.5, S - 1, 4);
    g.strokeRect(px + 0.5, bot - 3.5, S - 1, 4);
    // замок
    g.strokeStyle = '#8a6a10';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(px + S / 2, py + S / 2 - 2, 4, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#e0b020';
    g.fillRect(px + S / 2 - 5, py + S / 2 - 2, 10, 8);
    g.strokeStyle = OUT;
    g.lineWidth = 1;
    g.strokeRect(px + S / 2 - 4.5, py + S / 2 - 1.5, 9, 7);
    g.fillStyle = OUT;
    g.fillRect(px + S / 2 - 1, py + S / 2 + 1, 2, 3);
    g.restore();
  }

  // Бревно. В воде — мостик поперёк потока.
  function drawLog(g, px, py, inWater) {
    const y0 = py + (inWater ? 10 : 9);
    const hgt = inWater ? 17 : 18;
    const x0 = px + (inWater ? -1 : 2);
    const len = inWater ? S + 2 : S - 4;
    if (inWater) {
      g.fillStyle = 'rgba(200,230,255,0.6)';
      g.fillRect(px, y0 + hgt - 1, S, 2);
    } else shadow(g, px + S / 2 + 2, py + S - 5, 16);
    const grd = g.createLinearGradient(0, y0, 0, y0 + hgt);
    grd.addColorStop(0, '#b07a3e');
    grd.addColorStop(0.5, '#8a5826');
    grd.addColorStop(1, '#5e3a16');
    g.fillStyle = grd;
    g.fillRect(x0, y0, len, hgt);
    // кора
    g.strokeStyle = 'rgba(50,25,8,0.7)';
    g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(x0 + 4 + i * 6, y0 + 3 + (i % 2) * 4);
      g.lineTo(x0 + 11 + i * 6, y0 + 3 + (i % 2) * 4);
      g.stroke();
    }
    g.strokeStyle = OUT;
    g.lineWidth = 1.5;
    g.strokeRect(x0 + 0.5, y0 + 0.5, len - 1, hgt - 1);
    // торец с кольцами
    if (!inWater) {
      blob(g, x0 + len, y0 + hgt / 2, 5, hgt / 2, '#e0b878');
      g.strokeStyle = '#9a6a30';
      g.beginPath(); g.ellipse(x0 + len, y0 + hgt / 2, 3, hgt / 4, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = OUT;
      g.beginPath(); g.ellipse(x0 + len, y0 + hgt / 2, 5, hgt / 2, 0, 0, Math.PI * 2); g.stroke();
    }
  }

  function drawCoin(g, px, py) {
    const cx = px + S / 2, cy = py + S / 2;
    shadow(g, cx, py + S - 7, 7);
    blob(g, cx, cy, 8.5, 8.5, OUT);
    blob(g, cx, cy, 7.5, 7.5, '#d69a10');
    blob(g, cx - 0.5, cy - 0.5, 6, 6, '#ffd23a');
    g.fillStyle = '#b07a08';
    g.font = '900 9px "Arial Black", Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('★', cx, cy + 0.5);
    g.fillStyle = '#fff6c0';
    g.fillRect(cx - 4, cy - 5, 2, 2);
  }

  function drawGem(g, px, py) {
    const cx = px + S / 2, cy = py + S / 2;
    shadow(g, cx, py + S - 7, 8);
    const pts = [[0, -9], [8, -3], [0, 10], [-8, -3]];
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(cx + x, cy + y) : g.moveTo(cx + x, cy + y)));
    g.closePath();
    g.fillStyle = '#4ab0ff';
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = '#b8e4ff';
    g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx - 8, cy - 3); g.lineTo(cx, cy - 1); g.closePath(); g.fill();
    g.fillStyle = '#1e6ab8';
    g.beginPath(); g.moveTo(cx, cy - 1); g.lineTo(cx + 8, cy - 3); g.lineTo(cx, cy + 10); g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(cx - 4, cy - 5, 2, 1);
  }

  function drawEntrance(g, px, py) {
    const arrow = UI.plank(34, 24, 9, 'arrowR');
    g.drawImage(arrow, px + 1, py + 6);
  }

  function drawDetonator(g, px, py) {
    shadow(g, px + S / 2, py + S - 4, 13);
    g.drawImage(sp.detonator, px, py, S, S);
    g.save();
    g.translate(px, py);
    g.scale(S / 48, S / 48);
    const cx = 24, top = 6;
    g.fillStyle = '#3a3a40';
    g.fillRect(cx - 2, top, 4, 16);
    g.fillStyle = '#5a5a62';
    g.fillRect(cx - 12, top - 3, 24, 6);
    g.fillStyle = '#9a9aa4';
    g.fillRect(cx - 12, top - 3, 24, 2);
    g.strokeStyle = OUT;
    g.lineWidth = 1.5;
    g.strokeRect(cx - 12, top - 3, 24, 6);
    g.restore();
  }

  function drawCritter(g, px, py, friend, opts) {
    shadow(g, px + S / 2, py + S - 3, 11);
    g.save();
    g.translate(px + S / 2, py + S - 3);
    g.scale(0.75, 0.75);
    Sprites.drawFurball(g, 0, 0, friend || Sprites.HERO, opts);
    g.restore();
  }

  window.Terrain = { S, OUT, sp, render, seeded, hash, canvas, addNoise, tint, blob, shadow,
    drawIronCage, drawGate, drawFence, drawCritter, drawLog, drawCoin, drawGem, drawBush,
    drawDetonator, drawEntrance };
})();
