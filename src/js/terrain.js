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

  const PATH = '←→↑↓БИЛШЭПДЖЧГФЮщъыжзиЩЪЫйёшэюЯЦцпфґҐЇЬS.@dL|$oTEYA*cP^>v<#%_`RmbO0iFZQUVwenxgaystjlCp([)]&+';
  const LEVER_DIR = { '←': 'left', '→': 'right', '↑': 'up', '↓': 'down' };
  const ARROW_DIR = { '^': 'up', '>': 'right', v: 'down', '<': 'left' };
  const GRASS = ',123456789ΔΣΛΩΨfGX';
  const CUR_DIR = { I: 'up', J: 'right', M: 'down', N: 'left' };

  const PALETTES = [
    { path: ['#c29a5e', '#d2ad72', '#a8814a', '#7e6040', '#e9d2a4'],
      grass: ['#6aa93c', '#5d9e34', '#77b848', '#4f8a2a', '#8fcc5a', '#3e7420'],
      water: ['#2c74c4', '#2464ae', 'rgba(150,205,255,0.7)'], bank: ['#6b4e26', '#9a7840'],
      hedge: ['#112a0a', '#2f7420', '#24601a', '#3f8e2c', '#5cae3c', 'rgba(160,230,110,0.35)'],
      brick: ['#c0603a', '#d97a4c', '#8e3e22', '#e6c08a'], stone: ['#8d8a80', '#b3afa3', '#5d5a52'],
      item: null, light: 'rgba(255,240,170,0.10)' },
    { path: ['#d9a866', '#e8bf80', '#b4834a', '#8a5a30', '#f6dcae'],
      grass: ['#c89058', '#b88048', '#d8a46a', '#9a6a3a', '#ecc08a', '#7a4a26'],
      water: ['#3f8f9a', '#2d6f7c', 'rgba(170,230,220,0.7)'], bank: ['#7a4826', '#b07a46'],
      hedge: ['#3a1e0c', '#a86a3a', '#7a4826', '#c4844c', '#dca066', 'rgba(255,200,140,0.35)'],
      brick: ['#b0502c', '#cc6a3c', '#7a3216', '#f0c890'], stone: ['#a88a6a', '#ccae88', '#6e543c'],
      item: 'rgba(255,150,60,0.12)', light: 'rgba(255,150,60,0.14)' },
    { path: ['#5e6478', '#727a90', '#474c5e', '#30343f', '#9aa2b8'],
      grass: ['#3e5444', '#36493b', '#4b5e4e', '#28342b', '#5f7662', '#1e2820'],
      water: ['#1c3b6c', '#142c56', 'rgba(120,160,230,0.55)'], bank: ['#2a2e3a', '#4a5064'],
      hedge: ['#0c140e', '#2a3a2e', '#1e2a22', '#3a4a3e', '#4b5e4e', 'rgba(140,170,220,0.25)'],
      brick: ['#7a4a46', '#925a54', '#4e2c2a', '#b8a2a0'], stone: ['#5a5e6c', '#7a7f90', '#363944'],
      item: 'rgba(40,60,140,0.18)', light: 'rgba(40,60,140,0.22)' },
    { path: ['#4a3a36', '#5a4740', '#3a2c28', '#241a18', '#8a6a5a'],
      grass: ['#5a3a2c', '#4e3226', '#6a4634', '#3a241a', '#c0602a', '#2a1810'],
      water: ['#2a5a6a', '#1e4656', 'rgba(150,210,220,0.6)'], bank: ['#2a1c18', '#4a3a32'],
      hedge: ['#140c0a', '#3a2a26', '#2c201c', '#4e3a34', '#6a4e44', 'rgba(255,120,60,0.30)'],
      brick: ['#6a3a2e', '#844a3a', '#40201a', '#d09070'], stone: ['#4e4646', '#6e6464', '#2e2828'],
      item: 'rgba(255,90,30,0.05)', light: 'rgba(255,110,40,0.05)' },
    { path: ['#b4b0a2', '#c4c0b2', '#9c988a', '#6e6a5e', '#dedacb'],
      grass: ['#86a052', '#7a9448', '#94ae60', '#647c3a', '#b0c67c', '#4c6028'],
      water: ['#2c74a4', '#24608a', 'rgba(150,215,255,0.65)'], bank: ['#4a4e54', '#7c8288'],
      hedge: ['#26300f', '#6f8a3e', '#5f7834', '#809c4a', '#9ab45e', 'rgba(220,235,150,0.22)'],
      brick: ['#b4663a', '#cc8050', '#7c3e1e', '#e8c69a'], stone: ['#82868c', '#a8adb4', '#50545a'],
      item: null, light: 'rgba(200,230,255,0.10)' },
  ];
  PALETTES.push({ ...PALETTES[0], path: ['#a8a79e', '#b2b0a5', '#9e9e98', '#6c6a64', '#dedacb'], water: ['#2a84b8', '#2476a8', 'rgba(200,238,255,0.7)'], light: 'rgba(200,230,255,0.06)' });
  PALETTES.push({ ...PALETTES[0], path: ['#efd394', '#f8e2ac', '#e2c07c', '#b8935a', '#fff4d0'], water: ['#2a84b8', '#2476a8', 'rgba(200,238,255,0.7)'], light: 'rgba(255,240,190,0.06)' });
  let PAL = PALETTES[0];
  let yard = false;
  function chapterIndex(name) {
    if (window.Game && window.Game.biomeIndex) return window.Game.biomeIndex(name);
    if (typeof name === 'number') return Math.max(0, Math.min(4, name));
    const list = (window.CHAPTERS || []).filter((c) => !c.dev);
    const i = list.findIndex((c) => c.name === name);
    return i < 0 ? 0 : Math.min(3, i);
  }
  function palette(ch) { return PALETTES[chapterIndex(ch)]; }

  // ---------- Рисование карты ----------
  function render(cv, map, opts = {}) {
    const g = cv.getContext('2d');
    const h = map.length;
    const w = map[0].length;
    const raw = (x, y) => (y < 0 || y >= h || x < 0 || x >= w ? 'H' : map[y][x]);
    const at = (x, y) => {
      const c = raw(x, y);
      if (c !== 'Й') return c;
      return [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([a, b]) => 'WIJMNur'.includes(raw(x + a, y + b))).length > 1 ? 'W' : '.';
    };
    const isH = (c) => c === 'H' || c === '/';
    const isW = (c) => 'WBKkuhIJMNDrq{}Ё'.includes(c);
    const r = seeded(w * 31 + h);
    PAL = palette(opts.chapter || 0);
    yard = PAL === PALETTES[4];
    const P = PAL;
    const bio = [null, null, null, ['ash', 'ash'], null, ['quay', 'deck', 'bridge'], ['sand', 'jungle']][chapterIndex(opts.chapter || 0)];
    const soil = (x, y) => (opts.ground ? (opts.ground[y] || '')[x] || '.' : '.');
    const kindOf = (x, y) => (soil(x, y) === ':' && bio[2]) || bio[soil(x, y) === ',' ? 1 : 0];

    // 1. Пол: тропинка и трава
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S;
      const gch = opts.ground ? (opts.ground[y] || '')[x] || '.' : GRASS.includes(c) ? ',' : '.';
      const floorish = PATH.includes(c) || GRASS.includes(c) || isH(c);
      const gr = floorish && gch === ',';
      if (bio && floorish && (isH(c) || '.,'.includes(gch) || (gch === ':' && bio[2]) || (gch === '-' && bio[0] === 'ash'))) {
        Biomy.FLOOR[kindOf(x, y)](g, x, y);
        continue;
      }
      if (!gr && floorish) {
        const pp = gch === ':' ? PALETTES[2].path : gch === '=' ? PALETTES[1].path : gch === '-' ? PALETTES[3].path : P.path;
        g.fillStyle = pp[0];
        g.fillRect(px, py, S, S);
        const rr = seeded(hash(x, y) % 1000);
        for (let i = 0; i < 9; i++) blob(g, px + rr() * S, py + rr() * S, 2 + rr() * 4, 1 + rr() * 2, rr() < 0.5 ? pp[1] : pp[2]);
        for (let i = 0; i < 4; i++) {
          const sx = px + rr() * S, sy = py + rr() * S;
          blob(g, sx, sy, 1.6, 1.2, pp[3]);
          g.fillStyle = pp[4];
          g.fillRect(sx - 1, sy - 1, 1, 1);
        }
      } else if (gr) {
        g.fillStyle = opts.ground || c === ',' || Game.isFriend(c) ? P.grass[0] : P.grass[1];
        g.fillRect(px, py, S, S);
        const rr = seeded(hash(x, y) % 1000 + 7);
        for (let i = 0; i < 12; i++) blob(g, px + rr() * S, py + rr() * S, 2 + rr() * 4, 1.5 + rr() * 2, rr() < 0.5 ? P.grass[2] : P.grass[3]);
        for (let i = 0; i < 22; i++) {
          g.fillStyle = rr() < 0.5 ? P.grass[4] : P.grass[5];
          g.fillRect(px + Math.floor(rr() * S), py + Math.floor(rr() * S), 1, 2);
        }
      }
    }

    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gz = opts.ground ? (opts.ground[y] || '')[x] : '';
      const fl = PATH.includes(at(x, y)) || GRASS.includes(at(x, y)) || isH(at(x, y));
      if (at(x, y) === 'z' || (gz === 'z' && fl)) drawDry(g, x * S, y * S, hash(x, y) % 9973 + 1);
      else if (gz === '+' && fl) drawBasalt(g, x * S, y * S, hash(x, y) % 7 + 1);
      else if (at(x, y) === 'S') drawSand(g, x * S, y * S, hash(x, y) % 9973 + 1, 0);
    }

    if (bio && bio[2]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (kindOf(x, y) === bio[2] && !isH(at(x, y)) && !isW(at(x, y))) Biomy.lip(g, x, y, (a, b) => a >= 0 && b >= 0 && a < w && b < h && kindOf(a, b) !== bio[2] && !isH(at(a, b)) && !isW(at(a, b)));

    // 2. Вода с илистыми берегами
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!isW(at(x, y))) continue;
      if (bio && bio[0] !== 'ash') {
        Biomy.water(g, x, y, (a, b) => a >= 0 && b >= 0 && a < w && b < h && !isW(at(a, b)), kindOf);
        continue;
      }
      const px = x * S, py = y * S;
      const grd = g.createLinearGradient(px, py, px, py + S);
      grd.addColorStop(0, P.water[0]);
      grd.addColorStop(1, P.water[1]);
      g.fillStyle = grd;
      g.fillRect(px, py, S, S);
      const rr = seeded(hash(x, y) % 1000 + 3);
      g.strokeStyle = P.water[2];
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
        g.fillStyle = P.bank[0];
        g.fillRect(bx, by, bw, bh);
        g.fillStyle = P.bank[1];
        for (let i = 0; i < (bw + bh) / 3; i++) g.fillRect(bx + rr() * bw, by + rr() * bh, 2, 1);
      };
      if (!isW(at(x, y - 1))) { bank(px, py, S, 4); g.fillStyle = 'rgba(10,30,70,0.45)'; g.fillRect(px, py + 4, S, 3); }
      if (!isW(at(x, y + 1))) bank(px, py + S - 3, S, 3);
      if (!isW(at(x - 1, y))) bank(px, py, 3, S);
      if (!isW(at(x + 1, y))) bank(px + S - 3, py, 3, S);
    }

    // 3. Изгородь: общая «маска» с бугристыми краями, затем тень, контур и листва
    if (bio) {
      for (const k of new Set(bio)) Biomy.walls(g, w, h, (x, y) => x >= 0 && y >= 0 && x < w && y < h && isH(at(x, y)) && kindOf(x, y) === k, k);
    } else {
    const mask = canvas(cv.width, cv.height);
    const mg = mask.getContext('2d');
    mg.fillStyle = '#000';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!isH(at(x, y))) continue;
      const px = x * S, py = y * S;
      if (at(x, y) === '/') {
        const er = seeded(hash(x, y) % 997 + 5);
        mg.fillRect(px, py, S, S);
        const nick = (nx, ny, draw) => { if (!isH(at(nx, ny))) for (let i = 0; i < S; i += 6) if (er() < 0.4) draw(i); };
        nick(x, y - 1, (i) => mg.clearRect(px + i, py, 6, 1));
        nick(x, y + 1, (i) => mg.clearRect(px + i, py + S - 1, 6, 1));
        nick(x - 1, y, (i) => mg.clearRect(px, py + i, 1, 6));
        nick(x + 1, y, (i) => mg.clearRect(px + S - 1, py + i, 1, 6));
        continue;
      }
      mg.fillRect(px, py, S, S);
      // бугры наружу там, где кончается изгородь
      const bumps = (cx, cy, dx, dy) => {
        for (let i = 0; i < 3; i++) {
          mg.beginPath();
          mg.arc(cx + dx * (6 + i * 12), cy + dy * (6 + i * 12), 6.5, 0, Math.PI * 2);
          mg.fill();
        }
      };
      if (!isH(at(x, y - 1))) bumps(px, py, 1, 0);
      if (!isH(at(x, y + 1))) bumps(px, py + S, 1, 0);
      if (!isH(at(x - 1, y))) bumps(px, py, 0, 1);
      if (!isH(at(x + 1, y))) bumps(px + S, py, 0, 1);
    }
    g.globalAlpha = 0.35;
    g.drawImage(tint(mask, '#000'), 3, 5);
    g.globalAlpha = 1;
    const dark = tint(mask, P.hedge[0]);
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(dark, ox, oy);
    const leaves = canvas(cv.width, cv.height);
    const lg = leaves.getContext('2d');
    lg.drawImage(mask, 0, 0);
    lg.globalCompositeOperation = 'source-in';
    lg.fillStyle = P.hedge[1];
    lg.fillRect(0, 0, cv.width, cv.height);
    lg.globalCompositeOperation = 'source-atop';
    const lr = seeded(17);
    for (let i = 0; i < (cv.width * cv.height) / 22; i++) {
      const x = lr() * cv.width, y = lr() * cv.height;
      const t = lr();
      blob(lg, x, y, 2 + lr() * 3, 1.5 + lr() * 2, t < 0.35 ? P.hedge[2] : t < 0.75 ? P.hedge[3] : P.hedge[4]);
    }
    // светлые верхушки — свет сверху
    lg.globalCompositeOperation = 'source-atop';
    lg.drawImage(tint(mask, P.hedge[5]), 0, 2, cv.width, cv.height);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(mask, 0, 0);
    g.drawImage(leaves, 0, 0);
    }

    if (bio) ;
    else if (chapterIndex(opts.chapter || 0) === 1) drawAgaveBeds(g, at, w, h);
    else if (chapterIndex(opts.chapter || 0) === 2) drawStrawBeds(g, at, w, h);
    else if (chapterIndex(opts.chapter || 0) === 4) { drawCableBeds(g, at, w, h); drawPylons(g, at, w, h); }
    else drawFlowerBeds(g, at, w, h);
    drawScreeHeaps(g, at, w, h);

    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S, sd = hash(x, y) % 9973 + 1;
      const bk = (ch) => ch === '%' || ch === 's';
      if (c === '%') drawBrick(g, px, py, sd, null, { x, y, l: bk(at(x - 1, y)), r: bk(at(x + 1, y)), u: at(x, y - 1) === '%', d: bk(at(x, y + 1)) });
      else if (c === 's') drawBrokenBrick(g, px, py, { x, y, l: bk(at(x - 1, y)), r: bk(at(x + 1, y)), d: bk(at(x, y + 1)) });
      else if (c === 'l') drawLavaAny(g, px, py, 0, at, x, y);
      else if (c === '#') {
        const rd = railsThrough(at, x, y);
        if (rd) drawRails(g, px, py, (a, b) => ((rd === 'h' ? b === y : a === x) ? 'R' : '.'), x, y);
        drawStone(g, px, py, sd);
      }
      else if (c === '_') drawRubble(g, px, py, sd);
      else if (c === '`') drawPebbles(g, px, py, sd);
      else if (c === 'R' || c === 'm') drawRails(g, px, py, at, x, y);
      else if (c === 'w' || c === 'e' || c === 'n' || c === 'Э' || c === 'П') {
        const pw = (ch) => ch === 'w' || ch === 'e' || ch === 'Э' || ch === 'П';
        drawPrisonWall(g, px, py, Math.max(0, 'wen'.indexOf(c)), sd, c === 'n' ? null : { x, y, l: pw(at(x - 1, y)), r: pw(at(x + 1, y)), u: pw(at(x, y - 1)), d: pw(at(x, y + 1)) });
      }
      else if (c === '0') drawBoulder(g, px, py, sd);
      else if (c === '+') drawBasalt(g, px, py, sd);
      else if (c === 'Z') drawSpot(g, px, py, 'down');
    }

    // 4. Предметы на клетках
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S;
      if (raw(x, y) === 'Й') drawCraneBase(g, px, py, c === 'W');
      if (c === 'й') drawMark(g, px, py);
      else if (c === 'Ё') drawGangway(g, px, py);
      else if (bio && (c === 'Y' || c === '*')) Biomy.prop(g, px, py, kindOf(x, y), c, hash(x, y));
      else if (c === 'Y') ([drawBush, drawCactus, drawPrisonJunk, drawBush, hash(x, y) % 7 < 3 ? drawBush : drawPowerJunk][chapterIndex(opts.chapter || 0)] || drawBush)(g, px, py, hash(x, y));
      // клумбы рисуются отдельно, общим пятном (см. drawFlowerBeds)
      else if (c === 'f') drawFence(g, px, py, at, x, y, fenceToDoor(at, x, y) ? 'metal' : bio ? kindOf(x, y) : fenceKind(opts.chapter || 0));
      else if (c === 'j' || c === 't') drawWoodGate(g, px, py, at, x, y, c === 't');
      else if (c === 'y') drawBrokenBranch(g, px, py, hash(x, y));
      else if (c === '&') drawChunk(g, px, py, hash(x, y));
      else if (c === 'G' || c === 'X') drawGate(g, px, py, at, x, y, c === 'X');
      else if (c === 'B') drawLogBridge(g, px, py, at, x, y);
      else if (c === 'L') drawLog(g, px + hedgeNudge(at, x, y), py, false);
      else if (c === '|') drawRaft(g, px, py, false);
      else if (c === '$') drawCoin(g, px, py);
      else if (c === 'Г') drawNugget(g, px, py);
      else if (c === 'Ф') drawFossil(g, px, py);
      else if (c === 'Ю') drawRelic(g, px, py);
      else if (c === 'Ж') drawMetal(g, px, py);
      else if (c === 'Ч') drawLever(g, px, py);
      else if (LEVER_DIR[c]) drawLever(g, px, py, 0, LEVER_DIR[c], true);
      else if (c === 'Э') drawEye(g, px, py, false);
      else if (c === 'П') drawSpot(g, px, py, spotFace(at, x, y));
      else if (c === 'o') drawGem(g, px, py, hash(x, y));
      else if (c === 'E') drawEntrance(g, px, py);
      else if (c === 'K') drawBranch(g, px, py, true);
      else if (c === 'u' || c === '{' || c === '}') {
        drawLily(g, px, py, hash(x, y));
        if (c !== 'u') drawItem(g, c === '{' ? 'coin' : 'gem', px, py, { lily: hash(x, y) });
      }
      else if (c === 'r') drawReeds(g, px, py, hash(x, y));
      else if (c === 'h') drawPool(g, px, py, 0);
      else if (c === 'D') drawDam(g, px, py, at, x, y);
      else if (CUR_DIR[c]) drawCurrent(g, px, py, CUR_DIR[c], 0, currentFrom((a, b) => CUR_DIR[at(a, b)], x, y, CUR_DIR[c]));
      else if (c === 'k') drawFloating(g, px, py, 0);
      else if (c === 'P') drawPlate(g, px, py, 0, 0, 'red');
      else if (c === 'Q') drawPlate(g, px, py, 0, 0, 'blue');
      else if (c === 'p') drawPlate(g, px, py, 0, 0, 'bolt');
      else if (c === ')') drawPlate(g, px, py, 0, 0, 'diamond');
      else if (c === ']') drawPlate(g, px, py, 0, 0, 'tri');
      else if (c === 'C' || c === '(' || c === '[') drawWireAny(g, px, py, at, x, y, true, 0);
      else if ('UVДЩЪЫ'.includes(c) && !opts.doorsApart) drawDoor(g, px, py, 0, { U: 'red', V: 'blue', Д: 'light', Щ: 'bolt', Ъ: 'diamond', Ы: 'tri' }[c], at, x, y);
      else if ('щъыжзи'.includes(c)) drawSwitch(g, px, py, 'жзи'.includes(c) ? 1 : 0, ['bolt', 'diamond', 'tri']['щъыжзи'.indexOf(c) % 3]);
      else if (ARROW_DIR[c]) drawArrow(g, px, py, ARROW_DIR[c], 0);
    }
    // персонажи и шашки — сверху, чтобы перекрывали соседей
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), px = x * S, py = y * S;
      if (opts.draw && opts.draw[c]) opts.draw[c](g, px, py, x, y, at);
      else if (c === 'd') { shadow(g, px + S / 2, py + S - 4, 12); g.drawImage(sp.dynamite, px, py - 2, S, S); }
      else if (c === 'T') drawDetonator(g, px, py);
      else if (c === 'c') drawCrate(g, px, py);
      else if (c === 'm') drawCart(g, px, py);
      else if (c === 'b') drawBarrel(g, px, py, 0);
      else if (c === 'i') drawLantern(g, px, py, 1, 0);
      else if (c === 'И' || c === 'Л') drawMirror(g, px, py, c === 'И' ? '/' : '\\');
      else if (c === 'ю') drawFishCrate(g, px, py);
      else if (raw(x, y) === 'Й' && !opts.doorsApart) drawCrane(g, px, py, { x: 26, y: 4, lift: 14 });
      else if (c === 'э') drawCritter(g, px, py, Sprites.friendOf(9), {});
      else if (c === 'п' && !opts.doorsApart) drawPalm(g, px, py, 0, 1);
      else if (c === 'ґ' || c === 'Ґ') {
        if (!opts.doorsApart) drawCordCell(g, px, py, [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => 'ґҐЇ'.includes(at(x + a, y + b))), c === 'Ґ');
      } else if (c === 'Ї') drawBomb(g, px, py, 0, 0);
      else if (c === 'Ь') drawVent(g, px, py, 0, false);
      else if (c === 'ф') drawParrot(g, px, py, { d: -1, t: 0 });
      else if (c === 'ш') drawWheel(g, px, py, 0);
      else if (c === 'ё') drawPlank(g, px, py);
      else if (c === 'Я') drawCat(g, px, py, { t: 0 });
      else if (c === 'Ц' || c === 'ц') drawFlower(g, px, py, { pot: c === 'ц' });
      else if (c === 'Ш') drawGuard(g, px, py, false, 0);
      else if (c === 'Б') drawPotion(g, px, py, 0);
      else if (c === 'x') drawStick(g, px, py, false, 0);
      else if (c === 'g') drawHatch(g, px, py, 1);
      else if (c === 'a') drawRope(g, px, py, 1);
      else if (c === 'q') drawLog(g, px, py, true, true);
      else if (c === 'F') drawLamppost(g, px, py, true, null);
      else if (Game.isFriend(c)) drawCritter(g, px, py, Sprites.friendOf(Game.friendIndex(c)), { armsUp: true, wave: x + y });
      else if (c === 'A') drawIronCage(g, px, py, Sprites.FRIENDS[0], x + y);
      else if (c === '@') drawCritter(g, px, py, null, { helmet: true });
    }

    g.fillStyle = P.light;
    g.fillRect(0, 0, cv.width, cv.height);
    addNoise(cv, 10, 5);
  }

  function rnd(seed) {
    let v = seed % 2147483647 || 1;
    return () => ((v = (v * 16807) % 2147483647) - 1) / 2147483646;
  }
  function drawBrick(g, x, y, seed, pal, nb) {
    const c = (pal || PAL).brick;
    g.fillStyle = OUT; g.fillRect(x, y, S, S);
    const rows = 4, bh = S / rows;
    const gx = nb ? nb.x : 0, gy = nb ? nb.y : 0;
    for (let j = 0; j < rows; j++) {
      const off = j % 2 ? -9 : 0;
      for (let k = 0; k < 3; k++) {
        const bx = x + off + k * 18, by = y + j * bh;
        const r = nb ? rnd(hash(gx * 2 + k + (off ? 0 : 1) + 1000, gy * 4 + j) % 99991 + 1) : rnd(seed + j * 7 + k);
        const x0 = Math.max(x, bx + 1), x1 = Math.min(x + S, bx + 17);
        if (x1 <= x0) continue;
        g.fillStyle = r() * 0.25 > 0.18 ? c[2] : c[0]; g.fillRect(x0, by + 1, x1 - x0, bh - 2);
        g.fillStyle = c[1]; g.fillRect(x0, by + 1, x1 - x0, 2);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0, by + bh - 3, x1 - x0, 2);
        const sx = bx + 3 + r() * 8, chip = r() < 0.35;
        if (chip && sx >= x && sx < x + S - 2) { g.fillStyle = c[3]; g.fillRect(sx, by + 3 + r() * 3, 2, 1); }
        if (r() < 0.25 && bx + 17 <= x + S) { g.fillStyle = OUT; g.beginPath(); g.moveTo(x1 - 1, by + 1); g.lineTo(x1 - 4, by + 1); g.lineTo(x1 - 1, by + 4); g.fill(); }
      }
    }
    g.fillStyle = OUT;
    if (!nb || !nb.u) g.fillRect(x, y, S, 2);
    if (!nb || !nb.d) g.fillRect(x, y + S - 2, S, 2);
    if (!nb || !nb.l) g.fillRect(x, y, 2, S);
    if (!nb || !nb.r) g.fillRect(x + S - 2, y, 2, S);
    if (nb && !nb.u) { g.fillStyle = 'rgba(255,230,190,0.35)'; g.fillRect(x + (nb.l ? 0 : 2), y + 2, S - (nb.l ? 0 : 2) - (nb.r ? 0 : 2), 2); }
  }
  function drawRubble(g, x, y, seed, pal) {
    const c = (pal || PAL).brick;
    const r = rnd(seed + 5);
    for (let i = 0; i < 7; i++) {
      const bx = x + 5 + r() * 22, by = y + 8 + r() * 20, w = 5 + r() * 6, h = 3 + r() * 3;
      g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, w + 2, h + 2);
      g.fillStyle = c[0]; g.fillRect(bx, by, w, h); g.fillStyle = c[1]; g.fillRect(bx, by, w, 1);
    }
    g.fillStyle = 'rgba(60,40,20,0.35)';
    for (let i = 0; i < 12; i++) g.fillRect(x + r() * S, y + r() * S, 1, 1);
  }
  function drawPebbles(g, x, y, seed) {
    const c = PAL.stone;
    const r = rnd(seed + 9);
    for (let i = 0; i < 6; i++) {
      const bx = x + 7 + r() * 22, by = y + 10 + r() * 18, rx = 3 + r() * 3, ry = 2 + r() * 2;
      blob(g, bx + 1, by + 2, rx, ry * 0.6, 'rgba(0,0,0,0.25)');
      blob(g, bx, by, rx + 1, ry + 1, OUT);
      blob(g, bx, by, rx, ry, c[0]);
      blob(g, bx - rx * 0.3, by - ry * 0.4, rx * 0.45, ry * 0.4, c[1]);
    }
  }
  function drawStone(g, x, y, seed, pal) {
    const c = (pal || PAL).stone;
    const r = rnd(seed);
    blob(g, x + 18, y + 31, 15, 4, 'rgba(0,0,0,0.3)');
    const pts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, rr = 14 + r() * 3; pts.push([x + 18 + Math.cos(a) * rr, y + 18 + Math.sin(a) * rr * 0.9]); }
    const path = () => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); };
    g.fillStyle = OUT; path(); g.fill();
    g.save(); g.clip();
    g.fillStyle = c[0]; g.fillRect(x, y, S, S);
    blob(g, x + 14, y + 12, 10, 7, c[1]); blob(g, x + 22, y + 28, 12, 6, c[2]);
    blob(g, x + 11, y + 9, 4, 2, 'rgba(255,255,255,0.6)');
    g.strokeStyle = c[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 20, y + 10); g.lineTo(x + 24, y + 18); g.lineTo(x + 21, y + 24); g.stroke();
    g.restore();
    g.strokeStyle = OUT; g.lineWidth = 2; path(); g.stroke();
  }

  function drawDry(g, x, y, seed) {
    const c = PAL.bank;
    g.fillStyle = c[0]; g.fillRect(x, y, S, S);
    const r = rnd(seed);
    for (let i = 0; i < 8; i++) blob(g, x + r() * S, y + r() * S, 2 + r() * 4, 1 + r() * 2, c[1]);
    g.strokeStyle = 'rgba(30,20,12,0.7)'; g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      let px = x + r() * S, py = y + r() * S;
      g.beginPath(); g.moveTo(px, py);
      for (let k = 0; k < 3; k++) { px += (r() - 0.5) * 12; py += (r() - 0.5) * 12; g.lineTo(px, py); }
      g.stroke();
    }
    for (let i = 0; i < 3; i++) { blob(g, x + 4 + r() * 28, y + 4 + r() * 28, 2, 1.5, '#d8d0b8'); }
  }
  function lilyCenter(seed) {
    const r = rnd(seed + 3);
    return { x: 18 + (r() - 0.5) * 4, y: 19 + (r() - 0.5) * 4 };
  }
  function drawItem(g, type, px, py, at, flat) {
    const k = at && at.lily != null ? 0.72 : 1;
    const c = k < 1 ? lilyCenter(at.lily) : null;
    g.save();
    if (c) { g.translate(px + c.x, py + c.y); g.scale(k, k); g.translate(-S / 2, -S / 2); } else g.translate(px, py);
    flatItem = !!c || !!flat;
    if (ITEM_DRAW[type]) ITEM_DRAW[type](g, 0, 0); else if (type === 'coin') drawCoin(g, 0, 0); else drawGem(g, 0, 0);
    flatItem = false;
    g.restore();
  }
  let flatItem = false;
  function drawLily(g, x, y, seed) {
    const r = rnd(seed + 3);
    const cx = x + 18 + (r() - 0.5) * 4, cy = y + 19 + (r() - 0.5) * 4, a = r() * 6;
    blob(g, cx + 1, cy + 3, 14, 10, 'rgba(0,20,50,0.35)');
    g.fillStyle = OUT;
    g.beginPath(); g.ellipse(cx, cy, 14, 11, 0, a + 0.35, a + Math.PI * 2 - 0.05); g.lineTo(cx, cy); g.closePath(); g.fill();
    g.fillStyle = '#3f9a2c';
    g.beginPath(); g.ellipse(cx, cy, 12.5, 9.5, 0, a + 0.45, a + Math.PI * 2 - 0.12); g.lineTo(cx, cy); g.closePath(); g.fill();
    blob(g, cx - 3, cy - 3, 7, 4, '#62c044');
    g.strokeStyle = '#2a6a1c'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const b = a + 1 + i; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(b) * 10, cy + Math.sin(b) * 7); g.stroke(); }
    if (r() < 0.5) {
      blob(g, cx + 5, cy - 2, 4, 3, OUT); blob(g, cx + 5, cy - 2, 3, 2.2, '#f6a6c8'); blob(g, cx + 5, cy - 3, 1.2, 1, '#ffe86a');
    }
  }
  function drawReeds(g, x, y, seed) {
    const r = rnd(seed + 11);
    blob(g, x + 18, y + 31, 14, 4, 'rgba(0,0,0,0.3)');
    for (let i = 0; i < 9; i++) {
      const bx = x + 6 + r() * 24, top = y + 3 + r() * 10, lean = (r() - 0.5) * 8;
      g.strokeStyle = OUT; g.lineWidth = 4;
      g.beginPath(); g.moveTo(bx, y + 32); g.quadraticCurveTo(bx + lean * 0.3, y + 18, bx + lean, top); g.stroke();
      g.strokeStyle = r() < 0.5 ? '#6a9a34' : '#88b848'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(bx, y + 32); g.quadraticCurveTo(bx + lean * 0.3, y + 18, bx + lean, top); g.stroke();
      if (i % 3 === 0) {
        g.fillStyle = OUT; g.fillRect(bx + lean - 3, top - 1, 6, 11);
        g.fillStyle = '#7a4a22'; g.fillRect(bx + lean - 2, top, 4, 9);
        g.fillStyle = '#a06a36'; g.fillRect(bx + lean - 2, top, 1, 9);
      }
    }
  }
  function drawPool(g, x, y, t) {
    const cx = x + 18, cy = y + 18;
    const grd = g.createRadialGradient(cx, cy, 1, cx, cy, 17);
    grd.addColorStop(0, 'rgba(4,10,30,0.85)'); grd.addColorStop(1, 'rgba(4,10,30,0)');
    g.fillStyle = grd; g.fillRect(x, y, S, S);
    g.strokeStyle = 'rgba(170,210,255,0.55)'; g.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const a = t * 2 + i * 2.1, rr = 5 + i * 4;
      g.beginPath(); g.ellipse(cx, cy, rr, rr * 0.7, 0, a, a + 2.2); g.stroke();
    }
  }
  const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function currentFrom(dirAt, x, y, dir) {
    const d = VEC[dir];
    for (const k of Object.keys(VEC)) {
      const v = VEC[k];
      if (v[0] === d[0] && v[1] === d[1]) continue;
      if (v[0] === -d[0] && v[1] === -d[1]) continue;
      if (dirAt(x - v[0], y - v[1]) === k) return k;
    }
    return null;
  }
  function drawCurrent(g, x, y, dir, t, from) {
    const d = VEC[dir];
    if (from && from !== dir) return drawCurrentTurn(g, x, y, VEC[from], d, t);
    g.save();
    g.beginPath(); g.rect(x + 2, y + 2, S - 4, S - 4); g.clip();
    g.strokeStyle = 'rgba(220,240,255,0.75)'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.9 + i / 3) % 1) * (S + 12) - 6;
      const side = 8 + i * 10;
      const px = x + (d[0] ? (d[0] > 0 ? k : S - k) : side), py = y + (d[1] ? (d[1] > 0 ? k : S - k) : side);
      g.beginPath(); g.moveTo(px - d[0] * 7, py - d[1] * 7); g.lineTo(px, py); g.stroke();
      g.beginPath(); g.moveTo(px - d[0] * 3 - d[1] * 3, py - d[1] * 3 - d[0] * 3); g.lineTo(px, py); g.lineTo(px - d[0] * 3 + d[1] * 3, py - d[1] * 3 + d[0] * 3); g.stroke();
    }
    g.restore();
  }
  function drawCurrentTurn(g, x, y, f, d, t) {
    const cx = x + S / 2, cy = y + S / 2, h = S / 2;
    g.save();
    g.beginPath(); g.rect(x + 1, y + 1, S - 2, S - 2); g.clip();
    g.strokeStyle = 'rgba(220,240,255,0.75)'; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const o = (i - 1) * 10;
      const E = [cx - f[0] * h + d[0] * o, cy - f[1] * h + d[1] * o];
      const X = [cx + d[0] * h - f[0] * o, cy + d[1] * h - f[1] * o];
      const C = [cx + d[0] * o - f[0] * o, cy + d[1] * o - f[1] * o];
      const pt = (k) => [(1 - k) * (1 - k) * E[0] + 2 * k * (1 - k) * C[0] + k * k * X[0], (1 - k) * (1 - k) * E[1] + 2 * k * (1 - k) * C[1] + k * k * X[1]];
      const k = ((t * 0.9 + i / 3) % 1) * 1.3 - 0.1;
      const a = pt(Math.max(0, k - 0.25)), b = pt(Math.min(1, Math.max(0, k)));
      if (k <= 0) continue;
      g.beginPath(); g.moveTo(a[0], a[1]);
      for (let q = 1; q <= 4; q++) { const p = pt(Math.max(0, k - 0.25) + (Math.min(1, k) - Math.max(0, k - 0.25)) * q / 4); g.lineTo(p[0], p[1]); }
      g.stroke();
      if (k > 1) continue;
      const pb = pt(Math.max(0, k - 0.05)), tx = b[0] - pb[0], ty = b[1] - pb[1], L = Math.hypot(tx, ty) || 1;
      const ux = tx / L, uy = ty / L;
      g.beginPath(); g.moveTo(b[0] - ux * 3 - uy * 3, b[1] - uy * 3 + ux * 3); g.lineTo(b[0], b[1]); g.lineTo(b[0] - ux * 3 + uy * 3, b[1] - uy * 3 - ux * 3); g.stroke();
    }
    g.restore();
  }
  function drawDam(g, x, y, at, gx, gy) {
    const vert = 'WBuhIJMN'.includes(at(gx - 1, gy)) || 'WBuhIJMN'.includes(at(gx + 1, gy));
    blob(g, x + 18, y + 32, 16, 4, 'rgba(0,0,0,0.35)');
    for (let i = 0; i < 4; i++) {
      const o = 2 + i * 8;
      g.fillStyle = OUT;
      if (vert) g.fillRect(x + o - 1, y, 9, S); else g.fillRect(x, y + o - 1, S, 9);
      g.fillStyle = i % 2 ? '#8a5a2c' : '#9e6a36';
      if (vert) g.fillRect(x + o, y, 7, S); else g.fillRect(x, y + o, S, 7);
      g.fillStyle = '#c08a50';
      if (vert) g.fillRect(x + o, y, 2, S); else g.fillRect(x, y + o, S, 2);
    }
    g.fillStyle = '#5a5e66';
    for (const [a, b] of [[6, 6], [30, 6], [6, 30], [30, 30]]) { blob(g, x + a, y + b, 2.5, 2.5, OUT); blob(g, x + a, y + b, 1.5, 1.5, '#b8bcc4'); }
  }

  function drawSand(g, x, y, seed, sink) {
    const r = rnd(seed), turn = r() * 6.28, cx = x + 18, cy = y + 19;
    if (!sink) {
      const grd = g.createRadialGradient(0, 0, 2, 0, 0, 15);
      grd.addColorStop(0, 'rgba(60,30,8,0.6)');
      grd.addColorStop(0.55, 'rgba(90,50,16,0.38)');
      grd.addColorStop(1, 'rgba(90,50,16,0)');
      g.save(); g.translate(cx, cy); g.scale(1, 0.72); g.fillStyle = grd;
      g.beginPath(); g.arc(0, 0, 15, 0, 6.29); g.fill(); g.restore();
      for (let arm = 0; arm < 3; arm++) for (const [w, c, o] of [[2.4, 'rgba(66,34,10,0.7)', 0], [1.2, 'rgba(255,232,180,0.6)', 1.4]]) {
        g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round';
        g.beginPath();
        for (let i = 0; i <= 14; i++) {
          const k = i / 14, a = turn + arm * 2.094 + k * 2.6, q = 14 - k * 10;
          g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.68 - o);
        }
        g.stroke();
      }
      g.lineCap = 'butt';
      for (let i = 0; i < 7; i++) { const a = r() * 6.28, q = 9 + r() * 6; g.fillStyle = i % 2 ? '#f0cd8c' : '#7a4c1c'; g.fillRect(Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q * 0.7), 1, 1); }
    }
    blob(g, cx, cy, 4.5 + sink * 5, 3 + sink * 3, '#43220a');
    blob(g, cx, cy + 0.8, 3 + sink * 4, 1.8 + sink * 2, '#241005');
  }
  function railsThrough(at, x, y) {
    const end = (dx, dy) => {
      let a = x + dx, b = y + dy;
      for (let i = 0; i < 60 && at(a, b) && 'cюdLb&Ж%#'.includes(at(a, b)); i++) { a += dx; b += dy; }
      return !!at(a, b) && 'Rm'.includes(at(a, b));
    };
    if (end(-1, 0) && end(1, 0)) return 'h';
    return end(0, -1) && end(0, 1) ? 'v' : null;
  }
  function drawRails(g, x, y, at, gx, gy) {
    const isR = (a, b, d) => { const c = at(a, b); return c === 'R' || c === 'm' || (!!c && 'cюdLb&Ж%#'.includes(c) && railsThrough(at, a, b) === d); };
    const hz = isR(gx - 1, gy, 'h') || isR(gx + 1, gy, 'h');
    const vt = isR(gx, gy - 1, 'v') || isR(gx, gy + 1, 'v');
    const dirs = [];
    if (hz || !vt) dirs.push('h');
    if (vt) dirs.push('v');
    for (const d of dirs) {
      for (let i = 0; i < 4; i++) {
        const o = 2 + i * 9;
        g.fillStyle = OUT;
        if (d === 'h') g.fillRect(x + o - 1, y + 5, 7, 26); else g.fillRect(x + 5, y + o - 1, 26, 7);
        g.fillStyle = '#7a5230';
        if (d === 'h') g.fillRect(x + o, y + 6, 5, 24); else g.fillRect(x + 6, y + o, 24, 5);
      }
    }
    for (const d of dirs) {
      for (const k of [10, 24]) {
        g.fillStyle = OUT;
        if (d === 'h') g.fillRect(x, y + k - 2, S, 5); else g.fillRect(x + k - 2, y, 5, S);
        g.fillStyle = '#9aa0a8';
        if (d === 'h') g.fillRect(x, y + k - 1, S, 3); else g.fillRect(x + k - 1, y, 3, S);
        g.fillStyle = '#e0e4e8';
        if (d === 'h') g.fillRect(x, y + k - 1, S, 1); else g.fillRect(x + k - 1, y, 1, S);
      }
    }
  }
  function drawScree(g, x, y, seed, nb) {
    const c = PAL.stone;
    const r = rnd(seed + 7);
    const L = nb && nb.l, R = nb && nb.r, U = nb && nb.u, D = nb && nb.d;
    const poly = (k) => {
      g.beginPath();
      g.moveTo(L ? x : x - 1 + k * 2, D ? y + S : y + 34 - k * 2);
      g.lineTo(L ? x : x + 6 + k, U ? y : y + 2 + k * 2);
      g.lineTo(R ? x + S : x + 30 - k, U ? y : y + 1 + k * 2);
      g.lineTo(R ? x + S : x + 37 - k * 2, D ? y + S : y + 34 - k * 2);
      g.closePath();
    };
    g.fillStyle = OUT; poly(0); g.fill();
    g.fillStyle = c[2]; poly(1); g.fill();
    for (let i = 0; i < 9; i++) {
      const bx = x + (L ? 2 : 6) + r() * (R ? 32 : 24), by = y + (U ? 2 : 6) + r() * (D ? 30 : 22), rr = 3 + r() * 4;
      blob(g, bx, by, rr + 1.2, rr * 0.8 + 1.2, OUT);
      blob(g, bx, by, rr, rr * 0.8, r() < 0.5 ? c[0] : c[1]);
      blob(g, bx - rr * 0.3, by - rr * 0.3, rr * 0.35, rr * 0.25, 'rgba(255,255,255,0.45)');
    }
    if (D) return;
    g.fillStyle = 'rgba(255,230,150,0.8)';
    g.beginPath(); g.moveTo(x + 18, y + 33); g.lineTo(x + 14, y + 27); g.lineTo(x + 22, y + 27); g.closePath(); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 1; g.stroke();
  }
  function drawScreeHeaps(g, at, w, h) {
    const cells = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) === 'O') cells.push([x, y]);
    if (!cells.length) return;
    const c = PAL.stone;
    const W = w * S, H = h * S;
    const mask = canvas(W, H);
    const m = mask.getContext('2d');
    m.fillStyle = '#000';
    for (const [x, y] of cells) {
      const px = x * S, py = y * S, r = rnd(hash(x, y) % 997 + 3);
      const L = at(x - 1, y) === 'O', R = at(x + 1, y) === 'O', U = at(x, y - 1) === 'O', D = at(x, y + 1) === 'O';
      m.fillRect(px + (L ? 0 : 5), py + (U ? 0 : 7), S - (L ? 0 : 5) - (R ? 0 : 5), S - (U ? 0 : 7) - (D ? 0 : 3));
      const lumps = [];
      if (!U) for (let i = 0; i < 3; i++) lumps.push([px + 7 + i * 11 + r() * 3, py + 9 + r() * 2, 7 + r() * 2]);
      if (!D) for (let i = 0; i < 3; i++) lumps.push([px + 7 + i * 11 + r() * 3, py + S - 6, 6 + r() * 2]);
      if (!L) for (let i = 0; i < 3; i++) lumps.push([px + 7, py + 9 + i * 10 + r() * 2, 6 + r() * 2]);
      if (!R) for (let i = 0; i < 3; i++) lumps.push([px + S - 7, py + 9 + i * 10 + r() * 2, 6 + r() * 2]);
      for (const [lx, ly, lr] of lumps) { m.beginPath(); m.arc(lx, ly, lr, 0, Math.PI * 2); m.fill(); }
    }
    g.globalAlpha = 0.35;
    g.drawImage(tint(mask, '#000'), 2, 4);
    g.globalAlpha = 1;
    const dark = tint(mask, OUT);
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(dark, ox, oy);
    const body = canvas(W, H);
    const b = body.getContext('2d');
    b.drawImage(tint(mask, c[2]), 0, 0);
    b.globalCompositeOperation = 'source-atop';
    for (const [x, y] of cells) {
      const r = rnd(hash(x, y) % 997 + 41);
      for (let i = 0; i < 11; i++) {
        const bx = x * S + 2 + r() * (S - 4), by = y * S + 2 + r() * (S - 4), rr = 3 + r() * 4;
        blob(b, bx + 0.8, by + 1.2, rr + 1, rr * 0.8 + 1, OUT);
        blob(b, bx, by, rr, rr * 0.8, r() < 0.5 ? c[0] : c[1]);
        blob(b, bx - rr * 0.3, by - rr * 0.3, rr * 0.35, rr * 0.25, 'rgba(255,255,255,0.45)');
      }
    }
    g.drawImage(body, 0, 0);
    for (const [x, y] of cells) {
      if (at(x, y + 1) === 'O') continue;
      const px = x * S, py = y * S;
      g.fillStyle = 'rgba(255,230,150,0.85)';
      g.beginPath(); g.moveTo(px + 18, py + 34); g.lineTo(px + 14, py + 29); g.lineTo(px + 22, py + 29); g.closePath(); g.fill();
      g.strokeStyle = OUT; g.lineWidth = 1; g.stroke();
    }
  }
  function drawBasalt(g, x, y, seed) {
    const r = rnd(seed + 7);
    g.fillStyle = '#2e2422';
    g.fillRect(x, y, S, S);
    for (let i = 0; i < 10; i++) blob(g, x + 3 + r() * (S - 6), y + 3 + r() * (S - 6), 3 + r() * 4, 2 + r() * 3, r() < 0.5 ? '#3c302c' : '#241c1a');
    g.strokeStyle = '#120c0a';
    g.lineWidth = 2;
    g.beginPath();
    const cx = x + S / 2 + (r() - 0.5) * 8, cy = y + S / 2 + (r() - 0.5) * 8;
    for (const [ex, ey] of [[x, y + r() * S], [x + S, y + r() * S], [x + r() * S, y], [x + r() * S, y + S]]) {
      g.moveTo(cx, cy);
      g.lineTo((cx + ex) / 2 + (r() - 0.5) * 6, (cy + ey) / 2 + (r() - 0.5) * 6);
      g.lineTo(ex, ey);
    }
    g.stroke();
    g.strokeStyle = 'rgba(255,110,40,0.55)';
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fillRect(x, y, S, 2);
  }
  function drawChunk(g, x, y, seed) {
    const r = rnd(seed + 13);
    shadow(g, x + S / 2, y + S - 4, 15);
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, d = 12 + r() * 4;
      pts.push([x + 18 + Math.cos(a) * d, y + 19 + Math.sin(a) * d * 0.85]);
    }
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = '#3a302e';
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = OUT;
    g.stroke();
    g.save();
    g.clip();
    blob(g, x + 13, y + 13, 7, 4, '#5a4c48');
    blob(g, x + 22, y + 25, 8, 4, '#2a2220');
    g.strokeStyle = '#ff8a3a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + 10, y + 22); g.lineTo(x + 17, y + 19); g.lineTo(x + 21, y + 24); g.lineTo(x + 28, y + 21);
    g.moveTo(x + 17, y + 19); g.lineTo(x + 16, y + 12);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.fillRect(x + 10, y + 9, 6, 2);
    g.restore();
  }
  function drawBoulder(g, x, y, seed) {
    drawStone(g, x, y, seed + 101);
    g.fillStyle = 'rgba(120,90,60,0.35)';
    const r = rnd(seed);
    for (let i = 0; i < 10; i++) g.fillRect(x + 2 + r() * 32, y + 26 + r() * 9, 2, 1);
  }
  function drawCart(g, px, py, tilt = 0, hits = 0, load = null) {
    shadow(g, px + S / 2, py + S - 4, 15);
    g.save();
    g.translate(px + 18, py + 20);
    g.rotate(tilt + (hits > 2 ? 0.07 : 0));
    if (load && load.fish) drawFishes(g);
    else if (load) drawStick(g, -18, -31, load.lit, load.t);
    g.fillStyle = OUT;
    g.beginPath(); g.moveTo(-16, -11); g.lineTo(16, -11); g.lineTo(13, 8); g.lineTo(-13, 8); g.closePath(); g.fill();
    g.fillStyle = '#6a6e78';
    g.beginPath(); g.moveTo(-14, -9); g.lineTo(14, -9); g.lineTo(11.5, 6); g.lineTo(-11.5, 6); g.closePath(); g.fill();
    g.fillStyle = '#9aa0ac'; g.fillRect(-14, -9, 28, 3);
    g.fillStyle = '#4a4e58'; g.fillRect(-12, 1, 24, 2);
    for (const bx of [-9, 0, 9]) { blob(g, bx, -3, 1.4, 1.4, OUT); blob(g, bx, -3, 0.8, 0.8, '#d0d4dc'); }
    if (!load) { g.fillStyle = '#8a5a2c'; g.fillRect(-11, -14, 7, 5); g.fillRect(-2, -15, 8, 6); g.fillRect(6, -13, 5, 4); }
    const dents = [[-10, -6, 4, 5], [6, -7, 5, 6], [-3, -5, 4, 8]];
    for (let i = 0; i < Math.min(hits, 3); i++) {
      const [x, y, w, h] = dents[i];
      g.strokeStyle = OUT; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h * 0.35); g.lineTo(x + 1, y + h * 0.65); g.lineTo(x + w, y + h); g.stroke();
      blob(g, x + w / 2, y + h / 2, 3, 2.4, 'rgba(120,60,20,0.55)');
    }
    for (const wx of [-9, 9]) {
      const drop = hits > 2 && wx > 0 ? 1.5 : 0;
      blob(g, wx, 9 + drop, 4.5, 4.5, OUT); blob(g, wx, 9 + drop, 3.2, 3.2, '#3a3c44'); blob(g, wx, 9 + drop, 1.2, 1.2, '#b8bcc4');
    }
    g.restore();
  }
  function drawCracks(g, px, py, n) {
    const lines = [
      [[18, 4], [14, 11], [20, 16], [15, 24], [19, 32]],
      [[20, 16], [28, 13], [33, 18]],
      [[15, 24], [8, 21], [4, 26]],
      [[14, 11], [7, 9], [3, 13]],
    ].slice(0, n === 1 ? 2 : 4);
    for (const [c, w, o] of [['rgba(255,240,210,0.35)', 1.4, 1.2], ['#1c1008', n > 1 ? 2.6 : 2, 0]]) {
      g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter';
      for (const l of lines) { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](px + x + o, py + y + o)); g.stroke(); }
    }
  }
  function drawMetal(g, px, py) {
    shadow(g, px + S / 2, py + S - 3, 16);
    const x = px + 2, y = py + 1, w = 32, h = 32;
    g.fillStyle = OUT; g.fillRect(x, y, w, h);
    const grd = g.createLinearGradient(x, y, x + w, y + h);
    grd.addColorStop(0, '#aab2be'); grd.addColorStop(0.45, '#7c8492'); grd.addColorStop(1, '#525966');
    g.fillStyle = grd; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
    g.fillStyle = '#3e444f'; g.fillRect(x + 7, y + 7, w - 14, h - 14);
    g.fillStyle = '#6b7280'; g.fillRect(x + 8, y + 8, w - 16, h - 16);
    g.save(); g.beginPath(); g.rect(x + 8, y + 8, w - 16, h - 16); g.clip();
    g.strokeStyle = '#d8b030'; g.lineWidth = 3;
    for (let i = -16; i < 34; i += 9) { g.beginPath(); g.moveTo(x + i, y + h - 6); g.lineTo(x + i + 20, y + 4); g.stroke(); }
    g.fillStyle = 'rgba(20,16,10,0.35)'; g.fillRect(x + 8, y + 19, w - 16, 5);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x + 2, y + 2, w - 4, 1.5); g.fillRect(x + 2, y + 2, 1.5, h - 4);
    for (const [a, b] of [[4.5, 4.5], [27.5, 4.5], [4.5, 27.5], [27.5, 27.5]]) { blob(g, x + a, y + b, 2, 2, OUT); blob(g, x + a - 0.3, y + b - 0.3, 1.2, 1.2, '#dfe4ec'); }
  }
  function drawLever(g, px, py, k = 0, dir = 'left', both = false) {
    const lean = dir === 'right' || dir === 'down' ? -1 : 1;
    shadow(g, px + S / 2, py + S - 5, 13);
    const x = px + 18, y = py + 25;
    g.save();
    g.translate(x, y - 4);
    g.rotate(lean * (-0.6 + k * 1.2));
    g.fillStyle = OUT; g.fillRect(-3, -21, 6, 22);
    g.fillStyle = '#9aa0ac'; g.fillRect(-1.8, -20, 3.6, 20);
    g.fillStyle = '#d8dce4'; g.fillRect(-1.8, -20, 1.2, 20);
    blob(g, 0, -21, 5.4, 5.4, OUT); blob(g, 0, -21, 4.3, 4.3, both ? '#d84a2a' : '#e0a020'); blob(g, -1.3, -22.4, 1.5, 1.3, both ? '#ffd0c0' : '#fff0b0');
    g.restore();
    g.fillStyle = OUT; g.fillRect(x - 12, y - 6, 24, 13);
    g.fillStyle = both ? '#4c5563' : '#6b4322'; g.fillRect(x - 11, y - 5, 22, 11);
    g.fillStyle = both ? '#8b95a6' : '#93602f'; g.fillRect(x - 11, y - 5, 22, 3);
    g.fillStyle = '#1c1008'; g.fillRect(x - 7, y - 4, 14, 3);
    g.fillStyle = '#ffd040';
    g.save();
    g.translate(x, y + 2.5);
    g.rotate({ left: 0, up: Math.PI / 2, right: Math.PI, down: -Math.PI / 2 }[dir]);
    const len = dir === 'up' || dir === 'down' ? 4 : 6;
    g.beginPath(); g.moveTo(-len, 0); g.lineTo(-len + 5, -3); g.lineTo(-len + 5, 3); g.fill();
    g.fillRect(-len + 5, -1.3, len * 2 - 5, 2.6);
    g.restore();
  }
  function drawNugget(g, px, py) {
    const x = px + 18, y = py + 19;
    if (!flatItem) shadow(g, x, py + S - 8, 8);
    const p = [[-9, 2], [-6, -5], [-1, -8], [5, -6], [9, -1], [7, 5], [1, 7], [-6, 6]];
    const path = (k) => { g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); g.closePath(); };
    g.fillStyle = OUT; path(1.18); g.fill();
    g.fillStyle = '#e0a01c'; path(1); g.fill();
    g.fillStyle = '#ffd34a'; g.beginPath(); g.moveTo(x - 6, y - 4); g.lineTo(x - 1, y - 7); g.lineTo(x + 4, y - 5); g.lineTo(x, y - 1); g.lineTo(x - 5, y); g.fill();
    g.fillStyle = '#a86c10'; g.beginPath(); g.moveTo(x + 1, y + 6); g.lineTo(x + 7, y + 4); g.lineTo(x + 8, y - 1); g.lineTo(x + 3, y + 2); g.fill();
    g.fillStyle = '#fff6c8'; g.fillRect(x - 4, y - 5, 3, 1.5);
  }
  function drawFossil(g, px, py) {
    const x = px + 18, y = py + 18;
    if (!flatItem) shadow(g, x, py + S - 7, 10);
    blob(g, x, y + 0.5, 12, 11, OUT); blob(g, x, y, 10.8, 9.8, '#b9a68a'); blob(g, x - 1.5, y - 2, 8, 6.5, '#d2c2a6');
    for (const [c, w] of [['#4c3820', 3.4], ['#f2e6cc', 1.5]]) {
      g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i * 0.36, r = 0.8 + i * 0.185; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92); }
      g.stroke();
    }
    g.lineCap = 'butt'; g.strokeStyle = '#4c3820'; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) { const a = i * 0.7; g.beginPath(); g.moveTo(x + Math.cos(a) * 6.6, y + Math.sin(a) * 6); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 8.2); g.stroke(); }
  }
  function drawRelic(g, px, py) {
    const x = px + 18, y = py + 18;
    if (!flatItem) shadow(g, x, py + S - 6, 11);
    const gl = g.createRadialGradient(x, y, 3, x, y, 18);
    gl.addColorStop(0, 'rgba(110,255,220,0.55)'); gl.addColorStop(1, 'rgba(110,255,220,0)');
    g.fillStyle = gl; g.fillRect(x - 18, y - 18, 36, 36);
    const mask = (k) => { g.beginPath(); g.moveTo(x - 9 * k, y - 8 * k); g.lineTo(x - 5 * k, y - 12 * k); g.lineTo(x, y - 9.5 * k); g.lineTo(x + 5 * k, y - 12 * k); g.lineTo(x + 9 * k, y - 8 * k); g.lineTo(x + 8 * k, y + 5 * k); g.lineTo(x, y + 12 * k); g.lineTo(x - 8 * k, y + 5 * k); g.closePath(); };
    g.fillStyle = OUT; mask(1.16); g.fill();
    const grd = g.createLinearGradient(x - 9, 0, x + 9, 0);
    grd.addColorStop(0, '#ffe27a'); grd.addColorStop(0.5, '#e8a81e'); grd.addColorStop(1, '#a86a0c');
    g.fillStyle = grd; mask(1); g.fill();
    g.fillStyle = OUT; g.fillRect(x - 6.5, y - 4, 5, 4); g.fillRect(x + 1.5, y - 4, 5, 4); g.fillRect(x - 4, y + 4, 8, 2.4);
    g.fillStyle = '#48ffd0'; g.fillRect(x - 5.5, y - 3, 3, 2); g.fillRect(x + 2.5, y - 3, 3, 2);
    blob(g, x, y - 7, 2.2, 2.2, OUT); blob(g, x, y - 7, 1.5, 1.5, '#e0403a');
    g.fillStyle = 'rgba(90,50,0,0.6)'; g.fillRect(x - 0.7, y - 2, 1.4, 5);
  }
  const ITEM_DRAW = { nugget: drawNugget, fossil: drawFossil, relic: drawRelic };
  function drawBarrel(g, px, py, glow) {
    shadow(g, px + S / 2, py + S - 4, 12);
    const x = px + 18, y = py + 18;
    g.fillStyle = OUT;
    g.beginPath(); g.ellipse(x, y + 1, 12, 15, 0, 0, 6.29); g.fill();
    const gr = g.createLinearGradient(x - 11, 0, x + 11, 0);
    gr.addColorStop(0, '#6a3014'); gr.addColorStop(0.35, '#b85a28'); gr.addColorStop(1, '#5a240c');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y + 1, 10.5, 13.5, 0, 0, 6.29); g.fill();
    g.fillStyle = '#3a3c44';
    for (const by of [-7, 8]) { g.fillRect(x - 10, y + by, 20, 3); }
    g.fillStyle = '#9aa0a8';
    for (const by of [-7, 8]) { g.fillRect(x - 9, y + by, 18, 1); }
    g.fillStyle = OUT; g.fillRect(x - 6, y - 3, 12, 9);
    g.fillStyle = '#f0e0b0'; g.fillRect(x - 5, y - 2, 10, 7);
    g.fillStyle = '#c02010'; g.font = 'bold 7px Arial'; g.textAlign = 'center'; g.fillText('ПОР', x, y + 4);
    blob(g, x - 4, y - 9, 2, 3, 'rgba(255,220,170,0.45)');
    if (glow) blob(g, x, y, 14, 16, `rgba(255,120,30,${0.35 * glow})`);
  }

  function drawHatch(g, px, py, open) {
    const x = px + 18, y = py + 19;
    blob(g, x, y, 15, 11, OUT);
    blob(g, x, y, 13.5, 9.5, '#5a5e66');
    blob(g, x, y + 1, 11, 7.5, '#0e0a08');
    if (open < 1) {
      g.save();
      g.translate(x, y - 9.5);
      g.scale(1, 1 - open);
      g.translate(-x, -(y - 9.5));
      blob(g, x, y, 13, 9, OUT);
      blob(g, x, y, 12, 8, '#7a7f8a');
      g.strokeStyle = '#4a4e58'; g.lineWidth = 1.5;
      for (const k of [-6, 0, 6]) { g.beginPath(); g.moveTo(x + k, y - 7); g.lineTo(x + k, y + 7); g.stroke(); }
      blob(g, x - 3, y - 3, 4, 2, 'rgba(255,255,255,0.4)');
      g.restore();
    }
    if (open > 0) {
      g.fillStyle = OUT; g.fillRect(x - 13, y - 22 * open - 6, 26, 8);
      g.fillStyle = '#7a7f8a'; g.fillRect(x - 12, y - 22 * open - 5, 24, 6);
    }
  }
  function drawRope(g, px, py, len) {
    const x = px + 18;
    g.strokeStyle = OUT; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x, py - 40 * len); g.lineTo(x, py + 20); g.stroke();
    g.strokeStyle = '#d8b070'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, py - 40 * len); g.lineTo(x, py + 20); g.stroke();
    g.strokeStyle = '#8a6030'; g.lineWidth = 1;
    for (let yy = py - 40 * len; yy < py + 20; yy += 5) { g.beginPath(); g.moveTo(x - 1.5, yy); g.lineTo(x + 1.5, yy + 3); g.stroke(); }
    blob(g, x, py + 22, 5, 4, OUT); blob(g, x, py + 22, 3.5, 3, '#d8b070');
  }

  function drawPrisonWall(g, x, y, stage, seed, nb) {
    const WP = PAL.stone;
    const r = rnd(seed);
    if (stage === 2) {
      for (let i = 0; i < 8; i++) {
        const bx = x + 4 + r() * 24, by = y + 10 + r() * 20, w = 6 + r() * 6, h = 4 + r() * 4;
        g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, w + 2, h + 2);
        g.fillStyle = WP[r() < 0.5 ? 0 : 2]; g.fillRect(bx, by, w, h);
        g.fillStyle = WP[1]; g.fillRect(bx, by, w, 1);
      }
      g.fillStyle = OUT; g.fillRect(x, y, S, 5); g.fillStyle = WP[2]; g.fillRect(x, y, S, 3);
      return;
    }
    g.fillStyle = OUT; g.fillRect(x, y, S, S);
    for (let j = 0; j < 3; j++) for (let k = -1; k < 2; k++) {
      const bx = x + k * 18 + (j % 2 ? 9 : 0), by = y + j * 12, x0 = Math.max(x, bx + 1), x1 = Math.min(x + S, bx + 17);
      if (x1 <= x0) continue;
      const r = nb ? rnd(hash(nb.x * 2 + k + 500, nb.y * 3 + j) % 99991 + 1) : rnd(seed + j * 7 + k);
      g.fillStyle = WP[0]; g.fillRect(x0, by + 1, x1 - x0, 10);
      g.fillStyle = WP[1]; g.fillRect(x0, by + 1, x1 - x0, 2);
      g.fillStyle = WP[2]; g.fillRect(x0, by + 8, x1 - x0, 3);
      if (r() < 0.3) { g.fillStyle = 'rgba(80,120,60,0.6)'; g.fillRect(x0 + r() * 8, by + 8, 5, 2); }
    }
    if (stage === 1) {
      g.fillStyle = OUT; g.fillRect(x + 12, y + 13, 12, 10);
      g.fillStyle = '#2a2e3a'; g.fillRect(x + 13, y + 14, 10, 8);
      g.strokeStyle = OUT; g.lineWidth = 2; g.beginPath();
      g.moveTo(x + 18, y + 13); g.lineTo(x + 15, y + 6); g.lineTo(x + 19, y + 1);
      g.moveTo(x + 24, y + 18); g.lineTo(x + 30, y + 16); g.lineTo(x + 35, y + 22);
      g.moveTo(x + 14, y + 23); g.lineTo(x + 10, y + 30); g.lineTo(x + 12, y + 35);
      g.moveTo(x + 12, y + 17); g.lineTo(x + 4, y + 14); g.stroke();
      blob(g, x + 8, y + 33, 3, 2, WP[0]); blob(g, x + 27, y + 34, 2, 1.5, WP[0]);
    }
    g.fillStyle = OUT;
    if (!nb || !nb.u) g.fillRect(x, y, S, 2);
    if (!nb || !nb.d) g.fillRect(x, y + S - 2, S, 2);
    if (!nb || !nb.l) g.fillRect(x, y, 2, S);
    if (!nb || !nb.r) g.fillRect(x + S - 2, y, 2, S);
    if (nb && !nb.u) { g.fillStyle = 'rgba(220,230,255,0.25)'; g.fillRect(x + (nb.l ? 0 : 2), y + 2, S - (nb.l ? 0 : 2) - (nb.r ? 0 : 2), 2); }
  }
  function drawStick(g, x, y, lit, t) {
    blob(g, x + 18, y + 30, 9, 3, 'rgba(0,0,0,0.35)');
    g.fillStyle = OUT; g.fillRect(x + 12, y + 10, 12, 21);
    g.fillStyle = '#d8382a'; g.fillRect(x + 13, y + 11, 10, 19);
    g.fillStyle = '#f07050'; g.fillRect(x + 14, y + 11, 3, 19);
    g.fillStyle = '#3a2a1a'; g.fillRect(x + 13, y + 15, 10, 2); g.fillRect(x + 13, y + 25, 10, 2);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 18, y + 11); g.quadraticCurveTo(x + 22, y + 5, x + 25, y + 6); g.stroke();
    blob(g, x + 25, y + 6, 2.5, 2.5, OUT); blob(g, x + 25, y + 6, 1.6, 1.6, lit ? '#ff3020' : '#3a7a2a');
    if (lit) { const k = 3 + Math.sin(t * 20) * 1.5; blob(g, x + 25, y + 6, k + 2, k + 2, 'rgba(255,200,60,0.5)'); blob(g, x + 25, y + 6, k, k, '#fff2a0'); }
  }
  function drawRemote(g, x, y, press) {
    g.save();
    g.translate(x, y);
    g.rotate(-0.2);
    g.strokeStyle = OUT; g.lineWidth = 3; g.beginPath(); g.moveTo(4, -6); g.lineTo(6, -18); g.stroke();
    g.strokeStyle = '#9aa0a8'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4, -6); g.lineTo(6, -18); g.stroke();
    blob(g, 6, -19, 2.5, 2.5, OUT); blob(g, 6, -19, 1.6, 1.6, press ? '#ff4030' : '#802018');
    g.fillStyle = OUT; g.fillRect(-6, -8, 13, 19);
    g.fillStyle = '#2e6a3a'; g.fillRect(-5, -7, 11, 17);
    g.fillStyle = '#4a9a5a'; g.fillRect(-5, -7, 3, 17);
    g.fillStyle = '#b8dca0'; g.fillRect(-3, -5, 7, 5);
    blob(g, 0.5, 5 + (press ? 1 : 0), 3, 3, OUT); blob(g, 0.5, 5 + (press ? 1 : 0), 2.2, 2.2, '#e8402a');
    g.restore();
  }

  function drawLantern(g, px, py, on, t) {
    shadow(g, px + 18, py + 31, 9);
    const x = px + 18, y = py + 20;
    if (on > 0) {
      const gl = g.createRadialGradient(x, y, 1, x, y, 16);
      gl.addColorStop(0, `rgba(255,220,120,${0.6 * on})`); gl.addColorStop(1, 'rgba(255,220,120,0)');
      g.fillStyle = gl; g.fillRect(px, py, S, S);
    }
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y - 11, 4, Math.PI, 0); g.stroke();
    g.fillStyle = OUT; g.fillRect(x - 8, y - 9, 16, 21);
    g.fillStyle = '#3a3c44'; g.fillRect(x - 7, y - 8, 14, 3); g.fillRect(x - 7, y + 8, 14, 3);
    g.fillStyle = on > 0 ? '#ffd86a' : '#4a4a40'; g.fillRect(x - 6, y - 5, 12, 13);
    if (on > 0) { g.fillStyle = '#fff6c8'; g.fillRect(x - 3, y - 3, 4, 6); }
    g.fillStyle = OUT; g.fillRect(x - 1, y - 5, 2, 13);
  }
  function palmLeaves(g, q) {
    const { sh, E, lin } = Komiks.art;
    for (const [a, c1, c2] of [[-1.57, '#6cc040', '#2e8a34'], [-0.8, '#74c844', '#349438'], [3.94, '#74c844', '#349438'], [0.55, '#5cb03a', '#2a7e32'], [2.59, '#5cb03a', '#2a7e32'], [-0.1, '#92dc58', '#44a83e'], [3.24, '#92dc58', '#44a83e']]) {
      g.save(); g.rotate(a); if (Math.cos(a) < -0.01) g.scale(1, -1);
      g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(q * 0.5, -q * 0.52, q * 1.08, q * 0.2);
      for (const k of [0.8, 0.55, 0.3]) { g.lineTo(q * (k + 0.06), q * 0.02 - q * 0.08 * (1 - k)); g.lineTo(q * (k - 0.02), q * 0.26); }
      g.lineTo(0, 2); g.closePath(); sh(g, lin(g, 0, 0, q, 0, c1, c2), 1.3);
      g.beginPath(); g.moveTo(1, -1); g.quadraticCurveTo(q * 0.5, -q * 0.3, q * 0.92, q * 0.08); g.lineWidth = 1; g.strokeStyle = 'rgba(226,255,170,0.75)'; g.stroke();
      g.restore();
    }
    for (const [x, y] of [[-3.4, 3], [3, 3.6]]) { E(g, x, y, 3.2); sh(g, '#7a4a22', 1.5); }
  }
  function palmTrunk(g, x1, y1, w) {
    const len = Math.hypot(x1, y1) || 1, nx = -y1 / len, ny = x1 / len, OUT2 = '#1e140c';
    const side = (k, m, e) => [x1 * k + nx * m * (w - k * 1.6 + e), y1 * k + ny * m * (w - k * 1.6 + e)];
    for (const [e, c] of [[1.8, OUT2], [0, '#b0783e']]) { g.beginPath(); [side(0, 1, e), side(1, 1, e), side(1, -1, e), side(0, -1, e)].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.lineJoin = 'round'; g.fillStyle = c; g.fill(); }
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(70,36,12,0.75)';
    for (let d = 5; d < len - 2; d += 6) { const k = d / len, a = side(k, 1, -0.6), b = side(k, -1, -0.6); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    g.beginPath(); g.moveTo(...side(0.04, 0.5, 0)); g.lineTo(...side(0.96, 0.5, 0)); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,224,160,0.45)'; g.stroke();
  }
  function drawPalm(g, px, py, sway, alpha) {
    shadow(g, px + 18, py + 32, 13);
    g.save(); g.translate(px + 18, py + 31);
    const tx = Math.sin(sway) * 40 + 2, ty = -40;
    palmTrunk(g, tx, ty, 5);
    g.globalAlpha *= alpha; g.translate(tx, ty); g.rotate(sway); palmLeaves(g, 25); g.restore();
  }
  function drawPalmDown(g, px, py, tx, ty, moving) {
    const { sh, E } = Komiks.art;
    g.save(); g.translate(px + 18, py + 20);
    if (!moving) { g.save(); g.translate(0, 5); g.globalAlpha = 0.28; palmTrunk(g, tx, ty, 11); g.restore(); }
    palmTrunk(g, tx, ty, moving ? 7 : 10.5);
    E(g, 0, 0, 11, 10); sh(g, '#dcb478', 2); for (const r of [7, 3.4]) { E(g, 0, 0, r, r * 0.9); g.lineWidth = 1; g.strokeStyle = '#a07640'; g.stroke(); }
    const l = Math.hypot(tx, ty) || 1;
    g.translate(tx + tx / l * 8, ty + ty / l * 8); g.rotate(Math.atan2(ty, tx) + Math.PI / 2); palmLeaves(g, 22); g.restore();
  }
  function drawParrot(g, px, py, o = {}) {
    const { E, sh, parrot } = Komiks.art, s = 0.42, d = o.d || -1;
    const nod = o.awake ? 0 : Math.sin(o.t * 2) * 0.6;
    parrot(g, px + 18, py + 34 + nod, s, d, { step: o.step });
    if (o.awake) return;
    g.save(); g.translate(px + 18, py + 34 + nod); g.scale(s * d, s);
    E(g, 11, -69, 9.4, 10.4); sh(g, '#e0402c', 2.4);
    g.beginPath(); g.arc(11, -70, 6.4, 0.3, 2.85); g.lineWidth = 3.4; g.strokeStyle = OUT; g.stroke();
    g.restore();
    g.save(); g.font = '900 9px "Arial Black", Arial, sans-serif'; g.lineJoin = 'round';
    for (let i = 0; i < 2; i++) { const k = (o.t * 0.5 + i * 0.5) % 1; g.globalAlpha = Math.min(1, (1 - k) * 2); g.lineWidth = 2.6; g.strokeStyle = OUT; g.strokeText('z', px + 27 + k * 6, py + 3 - k * 11); g.fillStyle = '#fff'; g.fillText('z', px + 27 + k * 6, py + 3 - k * 11); }
    g.restore();
  }
  const WOOL = ['#6cc04a', '#f07ab0', '#ffa030', '#a06ae0', '#ffd84a', '#4ac0d0'];
  function woolLine(g, pts, seed) {
    const line = (w, c) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    line(10.5, OUT); line(7.5, WOOL[2]);
    let n = seed || 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      for (let d = 0; d < l - 1; d += 6) {
        g.save(); g.translate(ax + Math.cos(a) * (d + 3), ay + Math.sin(a) * (d + 3)); g.rotate(a);
        g.beginPath(); g.ellipse(0, 0, 4.6, 2.5, n % 2 ? 0.6 : 0.75, 0, Math.PI * 2); g.fillStyle = WOOL[n % 6]; g.fill(); g.lineWidth = 0.8; g.strokeStyle = 'rgba(40,20,10,0.6)'; g.stroke();
        if (n % 3 === 0) { g.beginPath(); g.moveTo(0, -3.6); g.lineTo(2, -6.6); g.moveTo(1, 3.6); g.lineTo(3, 6.4); g.lineWidth = 1.3; g.strokeStyle = WOOL[(n + 1) % 6]; g.stroke(); }
        g.restore(); n++;
      }
    }
  }
  function cordPoint(c, v) {
    const all = [...c.path, c.bomb], i = Math.min(Math.floor(v), all.length - 2), k = v - i, a = all[i], b = all[i + 1];
    return [(a.x + (b.x - a.x) * k) * S + 18, (a.y + (b.y - a.y) * k) * S + 21];
  }
  function drawCord(g, c, v, cut) {
    const mid = (p) => [p.x * S + 18, p.y * S + 21], i0 = Math.floor(v);
    if (v > 0) {
      const burnt = [...c.path.slice(0, i0 + 1).map(mid), cordPoint(c, v)];
      g.save(); g.setLineDash([5, 5]); g.beginPath(); burnt.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineWidth = 5; g.strokeStyle = 'rgba(28,18,16,0.75)'; g.lineCap = 'butt'; g.stroke(); g.restore();
    }
    let run = [cordPoint(c, v)], seed = i0 * 6;
    const flush = () => { if (run.length > 1) woolLine(g, run, seed); run = []; };
    for (let i = i0 + 1; i < c.path.length; i++) {
      const p = c.path[i], prev = c.path[i - 1], [mx, my] = mid(p);
      if (cut[p.x + ',' + p.y]) {
        run.push([mx - (p.x - prev.x) * 13, my - (p.y - prev.y) * 13]); flush();
        const n = c.path[i + 1] || c.bomb; run = [[mx + (n.x - p.x) * 13, my + (n.y - p.y) * 13]]; seed = i * 6;
      } else run.push([mx, my]);
    }
    run.push(mid(c.bomb)); flush();
  }
  function drawCordCell(g, px, py, ways, fire) {
    for (const [a, b] of ways.length ? ways : [[0.4, 0]]) woolLine(g, [[px + 18, py + 21], [px + 18 + a * 18, py + 21 + b * 18]], 0);
    if (fire) sparkAt(g, px + 18, py + 21, 0);
  }
  function sparkAt(g, x, y, t) {
    const { P, E, sh } = Komiks.art;
    g.save(); g.translate(x, y);
    const gl = g.createRadialGradient(0, 0, 2, 0, 0, 26); gl.addColorStop(0, 'rgba(255,220,90,0.75)'); gl.addColorStop(1, 'rgba(255,150,30,0)'); g.fillStyle = gl; g.fillRect(-26, -26, 52, 52);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4 + t * 3); const l = 10 + Math.abs(Math.sin(t * 17 + i * 2.3)) * 7; P(g, [[0, -2.6], [l, 0], [0, 2.6]]); sh(g, i % 2 ? '#ff8a1c' : '#ffd23a', 1.1); g.restore(); }
    E(g, 0, 0, 5); g.fillStyle = '#fffbe0'; g.fill(); g.restore();
  }
  function drawSpark(g, c, v, t) { const [x, y] = cordPoint(c, v); sparkAt(g, x, y, t); }
  function drawBomb(g, px, py, left, t) {
    const { E, sh } = Komiks.art;
    shadow(g, px + 18, py + 33, 15);
    g.save();
    if (left && left <= 5) g.translate(Math.sin(t * 40) * (6 - left) * 0.25, 0);
    Komiks.art.keg(g, px + 18, py + 34, 0.74);
    g.restore();
    E(g, px + 18, py + 17, 7.6, 7); sh(g, '#fff6e0', 1.6);
    g.fillStyle = OUT; for (const k of [-1, 1]) { E(g, px + 18 + k * 2.9, py + 16.4, 1.9, 2.2); g.fill(); } g.fillRect(px + 15.4, py + 21, 1.3, 3.4); g.fillRect(px + 17.5, py + 21.4, 1.3, 3.4); g.fillRect(px + 19.6, py + 21, 1.3, 3.4);
    if (!left) return;
    const size = left <= 5 ? 17 + Math.sin(t * 9) * 1.5 : 15;
    g.save(); g.textAlign = 'center'; g.font = `900 ${size}px "Arial Black", Arial, sans-serif`; g.lineJoin = 'round'; g.lineWidth = 4.4; g.strokeStyle = '#120a06'; g.strokeText(left, px + 18, py - 2); g.fillStyle = left <= 5 ? '#ff5a3a' : '#ffd23a'; g.fillText(left, px + 18, py - 2); g.restore();
  }
  function drawVent(g, px, py, t, shut) {
    const { E, sh } = Komiks.art;
    E(g, px + 18, py + 21, 16, 11); sh(g, '#8e7a74', 2.2); E(g, px + 17, py + 18.6, 12.5, 7.6); g.fillStyle = '#a8948c'; g.fill();
    E(g, px + 18, py + 20, 10, 6.4); sh(g, '#1c1210', 1.6); E(g, px + 18, py + 22, 6.4, 3); g.fillStyle = '#8a3418'; g.fill();
    if (shut) return;
    for (let i = 0; i < 3; i++) { const k = (t * 0.55 + i / 3) % 1; E(g, px + 18 + Math.sin(k * 6 + i * 2) * 3, py + 17 - k * 17, 2.4 + k * 4); g.fillStyle = `rgba(255,255,255,${0.55 * (1 - k)})`; g.fill(); }
  }
  function drawJet(g, px, py, k) {
    const { E } = Komiks.art, h = 58 * Math.min(1, k * 4), a = Math.min(1, (1 - k) * 2);
    for (const [e, c] of [[1.8, `rgba(80,90,110,${0.5 * a})`], [0, `rgba(255,255,255,${0.92 * a})`]]) for (let i = 0; i < 8; i++) { const q = i / 7; E(g, px + 18 + Math.sin(i * 2.1 + k * 14) * (2 + q * 6), py + 18 - q * h, 5 + q * 8 + e); g.fillStyle = c; g.fill(); }
  }
  function drawWheel(g, px, py, a) {
    const { sh, lin, E, P } = Komiks.art;
    shadow(g, px + 18, py + 33, 13);
    g.save(); g.translate(px, py);
    P(g, [[13, 33], [15, 14], [21, 14], [23, 33]]); sh(g, lin(g, 13, 0, 23, 0, '#b8783c', '#6a3c18'), 2);
    g.beginPath(); g.roundRect(9, 29, 18, 5, 1.6); sh(g, '#8a5426', 2);
    g.translate(18, 13); g.rotate(a);
    for (const [w, c] of [[6.4, OUT], [3.6, '#e0a050']]) for (let i = 0; i < 4; i++) { g.beginPath(); const q = i * Math.PI / 4; g.moveTo(-Math.cos(q) * 16.5, -Math.sin(q) * 16.5); g.lineTo(Math.cos(q) * 16.5, Math.sin(q) * 16.5); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); }
    E(g, 0, 0, 10.6); g.lineWidth = 7; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 3.8; g.strokeStyle = '#c07a30'; g.stroke();
    g.beginPath(); g.arc(0, 0, 11.4, 3.4, 5.2); g.lineWidth = 1.2; g.strokeStyle = '#ffdca0'; g.stroke();
    E(g, 0, -16.5, 2.4); sh(g, '#e8402e', 1.4);
    E(g, 0, 0, 3.8); sh(g, '#ffd23a', 1.8);
    g.restore();
  }
  function drawMark(g, px, py) {
    g.save(); g.translate(px + 18, py + 18);
    g.lineCap = 'butt';
    for (const [c, w] of [['rgba(30,20,12,0.75)', 5.6], ['#ffcf2e', 3.2]]) {
      g.strokeStyle = c; g.lineWidth = w;
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-14, -6); g.lineTo(-14, -14); g.lineTo(-6, -14); g.stroke(); }
      g.beginPath(); g.moveTo(-5, -5); g.lineTo(5, 5); g.moveTo(5, -5); g.lineTo(-5, 5); g.stroke();
    }
    g.restore();
  }
  function plankBody(g, wet) {
    const { sh, E, lin } = Komiks.art;
    for (const y of [11, 19.5]) {
      g.beginPath(); g.roundRect(1, y, 34, 8.5, 2); sh(g, lin(g, 0, y, 0, y + 8.5, '#f0c07a', wet ? '#a8743a' : '#c08a48'), 2);
      g.fillStyle = 'rgba(110,64,24,0.5)'; g.fillRect(9, y + 3, 9, 1); g.fillRect(20, y + 5, 8, 1);
    }
    for (const x of [5, 27]) { g.beginPath(); g.roundRect(x, 9, 4.6, 21, 1.4); sh(g, '#9a6630', 1.8); for (const y of [14.6, 24]) { E(g, x + 2.3, y, 1.2); g.fillStyle = '#e8e4d8'; g.fill(); } }
  }
  function drawPlank(g, px, py) {
    shadow(g, px + 18, py + 31, 16);
    g.save(); g.translate(px, py); plankBody(g, false); g.restore();
  }
  function drawGangway(g, px, py) {
    g.save(); g.translate(px, py);
    g.fillStyle = 'rgba(8,30,60,0.35)'; g.beginPath(); g.ellipse(18, 28, 19, 6, 0, 0, Math.PI * 2); g.fill();
    plankBody(g, true);
    g.strokeStyle = 'rgba(60,30,10,0.9)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(17, 11); g.lineTo(19, 14); g.lineTo(16.6, 16.4); g.lineTo(18.6, 19); g.moveTo(22, 20); g.lineTo(20.6, 23); g.lineTo(23, 25); g.lineTo(21.4, 28); g.stroke();
    g.strokeStyle = 'rgba(235,250,255,0.75)'; g.lineWidth = 1.4;
    for (const x of [5, 16, 27]) { g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x + 3, 30, x + 6, 32); g.stroke(); }
    g.restore();
  }
  function drawCraneBase(g, px, py, wet) {
    const { sh, lin } = Komiks.art;
    g.save(); g.translate(px, py);
    if (wet) { for (const x of [7, 25]) { g.beginPath(); g.rect(x, 16, 5, 19); sh(g, lin(g, x, 0, x + 5, 0, '#a87440', '#5e3a1a'), 1.8); } } else shadow(g, 18, 33, 16);
    g.beginPath(); g.roundRect(3, 11, 30, 18, 3); sh(g, lin(g, 0, 11, 0, 29, '#8a92a0', '#4a505c'), 2.4);
    g.save(); g.beginPath(); g.rect(5, 22, 26, 5); g.clip(); g.fillStyle = '#ffcf2e'; g.fillRect(5, 22, 26, 5); g.fillStyle = '#26221e'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(4 + i * 7, 27); g.lineTo(8 + i * 7, 22); g.lineTo(11 + i * 7, 22); g.lineTo(7 + i * 7, 27); g.fill(); } g.restore();
    g.restore();
  }
  function drawCrane(g, px, py, o = {}) {
    const { sh, lin, E } = Komiks.art;
    const hx = 18 + (o.x || 0), hy = 18 + (o.y || 0), top = -34, tipY = Math.min(top, hy - 58);
    const line = (pts, w, c) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    g.save(); g.translate(px, py);
    const end = hy - 18 - (o.lift || 0) - (o.load || o.busy ? 0 : 12);
    line([[hx, tipY], [hx, end - 5]], 3.4, OUT); line([[hx, tipY], [hx, end - 5]], 1.4, '#c8ccd4');
    for (const [w, c] of [[5.4, OUT], [2.6, '#b8bec8']]) { g.beginPath(); g.moveTo(hx, end - 6); g.lineTo(hx, end); g.arc(hx - 3.6, end, 3.6, 0, Math.PI * 1.15); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); }
    line([[18, 16], [18, top]], 9.6, OUT); line([[18, 16], [18, top]], 6, '#ffbe22'); line([[16.4, 14], [16.4, top + 2]], 1.4, '#ffe48a');
    const back = hx < 18 ? 28 : 8;
    line([[back, top], [18, top], [hx, tipY]], 9.6, OUT); line([[back, top], [18, top], [hx, tipY]], 6, '#ffbe22'); line([[18, top - 1.6], [hx, tipY - 1.6]], 1.2, '#ffe48a');
    line([[18 + (hx - 18) * 0.4, top + (tipY - top) * 0.4], [18, -16]], 5, OUT); line([[18 + (hx - 18) * 0.4, top + (tipY - top) * 0.4], [18, -16]], 2.4, '#e89a14');
    g.beginPath(); g.roundRect(back - 5, top - 5, 10, 11, 2); sh(g, '#6a707c', 2);
    E(g, hx, tipY, 3.6); sh(g, '#d8dce4', 1.8);
    g.restore();
  }
  function drawCat(g, px, py, o = {}) {
    const a = o.run ? 0.1 * Math.sin(o.t * 18) : o.scared ? Math.sin(o.t * 40) * 0.03 : 0;
    const blink = !o.run && !o.scared && o.t % 4 > 3.8;
    if (!o.run) shadow(g, px + 18, py + 33, 14);
    Komiks.art.cat(g, px + 18, py + 34, 0.6, o.d || -1, { shadow: false, happy: o.happy || blink, wow: o.scared, a });
  }
  function drawFishes(g) {
    const { sh, P, E } = Komiks.art;
    g.save();
    g.scale(S / 56, S / 56);
    for (const [x, r] of [[-13, -0.3], [0, 0.05], [13, 0.35]]) {
      g.save(); g.translate(x, -21); g.rotate(r);
      P(g, [[-9, -16], [0, -11], [9, -16], [2, -4], [-2, -4]]); sh(g, '#4aa0d8', 2.6);
      E(g, 0, 4, 7.5, 12); sh(g, '#9ae0ff', 2.8);
      g.restore();
    }
    g.restore();
  }
  function drawFishCrate(g, px, py) {
    const { sh, P, E, lin } = Komiks.art;
    g.save();
    g.translate(px, py);
    g.scale(S / 56, S / 56);
    E(g, 28, 50, 24, 5); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill();
    for (const [x, r] of [[15, -0.3], [28, 0.05], [41, 0.35]]) {
      g.save(); g.translate(x, 15); g.rotate(r);
      P(g, [[-9, -16], [0, -11], [9, -16], [2, -4], [-2, -4]]); sh(g, '#4aa0d8', 2.6);
      E(g, 0, 4, 7.5, 12); sh(g, '#9ae0ff', 2.8);
      g.restore();
    }
    g.beginPath(); g.rect(4, 19, 48, 31); sh(g, lin(g, 0, 19, 0, 50, '#d8a058', '#9a642c'), 3.6);
    g.beginPath(); g.moveTo(4, 34); g.lineTo(52, 34); g.lineWidth = 2.6; g.stroke();
    E(g, 26, 34, 10, 6); g.fillStyle = '#f4fbff'; g.fill(); P(g, [[33, 34], [42, 28], [42, 40]]); g.fill(); E(g, 21, 33, 1.7); g.fillStyle = OUT; g.fill();
    g.restore();
  }
  function drawFlower(g, px, py, o = {}) {
    const q = o.squash || 0, s = o.pot ? 0.34 : 0.43, food = o.food;
    shadow(g, px + 18, py + 33, 14);
    g.save();
    g.translate(px + 18, py + 34);
    g.scale(1 + q, 1 - q);
    Komiks.art.chomp(g, 0, 0, s, { pot: o.pot, open: !food, happy: !!food, a: o.a || 0, shadow: false });
    g.restore();
    if (!food) return;
    g.save();
    g.translate(px + 18, py + (o.pot ? 27 : 28));
    blob(g, 0, 0, 8.5, 8.5, OUT);
    blob(g, 0, 0, 7.2, 7.2, '#fff0c0');
    g.scale(0.36, 0.36);
    g.translate(-18, -18);
    const mini = { crate: food.fish ? drawFishCrate : drawCrate, log: (c, x, y) => drawLog(c, x, y, false), barrel: (c, x, y) => drawBarrel(c, x, y, 0), chunk: (c, x, y) => drawChunk(c, x, y, 1), mirror: (c, x, y) => drawMirror(c, x, y, food.face), dynamite: (c, x, y) => c.drawImage(sp.dynamite, x, y, S, S) }[food.type];
    if (mini) mini(g, 0, 0);
    g.restore();
  }
  function drawPotion(g, px, py, t) {
    const x = px + 18, y = py + 22;
    shadow(g, x, py + 32, 9);
    const a = 0.5 + Math.sin(t * 3) * 0.12;
    const gl = g.createRadialGradient(x, y, 2, x, y, 17);
    gl.addColorStop(0, `rgba(120,255,190,${a})`); gl.addColorStop(1, 'rgba(120,255,190,0)');
    g.fillStyle = gl; g.fillRect(px, py, S, S);
    g.fillStyle = OUT; g.fillRect(x - 4.5, y - 15, 9, 9);
    blob(g, x, y, 10, 10, OUT);
    g.fillStyle = '#c8f4ea'; g.fillRect(x - 3, y - 12, 6, 6);
    blob(g, x, y, 8.5, 8.5, '#bff0e4');
    g.save(); g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#1fbf7a'; g.fillRect(x - 9, y - 3, 18, 13);
    g.fillStyle = '#6cf7b0'; g.fillRect(x - 9, y - 3, 18, 2.2);
    g.restore();
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i / 3) % 1;
      blob(g, x - 3.5 + i * 3.5, y + 6 - k * 8, 1.1, 1.1, 'rgba(225,255,240,0.9)');
    }
    blob(g, x - 4, y - 4, 1.8, 2.6, 'rgba(255,255,255,0.9)');
    g.fillStyle = OUT; g.fillRect(x - 5, y - 18, 10, 6);
    g.fillStyle = '#b07838'; g.fillRect(x - 3.8, y - 16.8, 7.6, 3.8);
    g.fillStyle = '#dca866'; g.fillRect(x - 3.8, y - 16.8, 7.6, 1.2);
  }
  function spotFace(at, x, y) {
    const open = (c) => c && !'wenЭПZFH/YfyshO0#%* '.includes(c);
    return open(at(x + 1, y)) ? 'right' : open(at(x - 1, y)) ? 'left' : open(at(x, y + 1)) ? 'down' : open(at(x, y - 1)) ? 'up' : 'down';
  }
  function drawMirror(g, px, py, face) {
    shadow(g, px + 18, py + 32, 14);
    g.fillStyle = OUT; g.fillRect(px + 5, py + 27, 26, 6);
    g.fillStyle = '#8a5626'; g.fillRect(px + 6, py + 28, 24, 4);
    g.fillStyle = '#b07838'; g.fillRect(px + 6, py + 28, 24, 1.3);
    g.save(); g.translate(px + 18, py + 16); g.rotate(face === '/' ? -Math.PI / 4 : Math.PI / 4);
    g.fillStyle = OUT; g.fillRect(-18, -6, 36, 12);
    g.fillStyle = '#d8a52a'; g.fillRect(-16.7, -4.7, 33.4, 9.4);
    g.fillStyle = '#ffe08a'; g.fillRect(-16.7, -4.7, 33.4, 1.4);
    const m = g.createLinearGradient(-14, 0, 14, 0); m.addColorStop(0, '#9fd6f2'); m.addColorStop(0.45, '#ffffff'); m.addColorStop(1, '#7fb8dc');
    g.fillStyle = m; g.fillRect(-14, -2.8, 28, 5.6);
    g.restore();
  }
  function drawEye(g, px, py, on) {
    const x = px + 18, y = py + 18;
    blob(g, x, y, 13, 13, OUT); blob(g, x, y, 11.5, 11.5, '#6a6e78'); blob(g, x - 1, y - 2, 9, 8, '#9298a4'); blob(g, x, y, 8.5, 8.5, OUT);
    if (on) { g.save(); g.shadowColor = '#7cff4a'; g.shadowBlur = 24; }
    blob(g, x, y, 7, 7, on ? '#8dff5a' : '#8a2a1a');
    if (on) g.restore();
    blob(g, x - 2.5, y - 2.5, 2, 2, 'rgba(255,255,255,0.7)');
  }
  const GUARD = { fur: '#8a8f9c', dark: '#5c606c', tuft: 'twin' };
  function drawGuard(g, px, py, awake, t) {
    const br = awake ? 0 : Math.sin(t * 2) * 0.7;
    shadow(g, px + 18, py + 32, 13);
    g.save();
    g.translate(px + 18, py + 33); g.scale(0.82, 0.82 + br * 0.02); g.translate(-(px + 18), -(py + 33));
    Sprites.drawFurball(g, px + 18, py + 34, GUARD, { look: { x: 0, y: 1 }, armsUp: awake, wave: t * 12 });
    const hx = px + 18, hy = py + 5 + br;
    if (!awake) {
      g.fillStyle = '#8a8f9c'; g.fillRect(hx - 10.5, hy + 4, 21, 9);
      g.strokeStyle = OUT; g.lineWidth = 1.8;
      for (const x of [-5, 5]) { g.beginPath(); g.arc(hx + x, hy + 7, 3.5, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); }
    }
    g.fillStyle = OUT; g.fillRect(hx - 12, hy - 7, 24, 9);
    g.fillStyle = '#28407e'; g.fillRect(hx - 10.8, hy - 5.8, 21.6, 6);
    g.fillStyle = '#4a68b0'; g.fillRect(hx - 10.8, hy - 5.8, 21.6, 1.6);
    g.fillStyle = OUT; g.fillRect(hx - 14, hy + 0.5, 28, 3.5);
    g.fillStyle = '#f2c81e'; g.fillRect(hx - 2, hy - 4.5, 4, 4);
    g.restore();
  }
  function drawLamppost(g, px, py, on, color) {
    blob(g, px + 18, py + 33, 9, 3, 'rgba(0,0,0,0.35)');
    g.fillStyle = OUT; g.fillRect(px + 15, py + 10, 6, 25); g.fillRect(px + 11, py + 31, 14, 4);
    g.fillStyle = '#3a3c44'; g.fillRect(px + 16, py + 10, 4, 24);
    g.fillStyle = '#6a6e78'; g.fillRect(px + 16, py + 10, 1, 24);
    if (on) {
      const gl = g.createRadialGradient(px + 18, py + 8, 1, px + 18, py + 8, 18);
      gl.addColorStop(0, 'rgba(255,210,110,0.75)'); gl.addColorStop(1, 'rgba(255,210,110,0)');
      g.fillStyle = gl; g.fillRect(px - 2, py - 10, 40, 36);
    }
    g.fillStyle = OUT; g.fillRect(px + 10, py + 1, 16, 12);
    g.fillStyle = on ? '#ffd86a' : '#3e3e38'; g.fillRect(px + 12, py + 3, 12, 8);
    if (on) { g.fillStyle = '#fff6c8'; g.fillRect(px + 13, py + 4, 3, 3); }
    g.fillStyle = OUT; g.beginPath(); g.moveTo(px + 8, py + 2); g.lineTo(px + 18, py - 4); g.lineTo(px + 28, py + 2); g.closePath(); g.fill();
    if (color) { blob(g, px + 18, py + 24, 4, 4, OUT); blob(g, px + 18, py + 24, 3, 3, color); }
  }
  function drawSpot(g, px, py, dir) {
    const a = { down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2, right: 0 }[dir];
    g.fillStyle = OUT; g.fillRect(px + 4, py + 4, 28, 28);
    g.fillStyle = '#5a5e6c'; g.fillRect(px + 6, py + 6, 24, 24);
    g.fillStyle = '#7a7f90'; g.fillRect(px + 6, py + 6, 24, 3);
    for (const [bx, by] of [[8, 8], [26, 8], [8, 26], [26, 26]]) blob(g, px + bx, py + by, 1.5, 1.5, OUT);
    g.save();
    g.translate(px + 18, py + 18);
    g.rotate(a);
    g.fillStyle = OUT; g.fillRect(-7, -8, 18, 16);
    g.fillStyle = '#8a8e9a'; g.fillRect(-6, -7, 16, 14);
    g.fillStyle = '#b8bcc8'; g.fillRect(-6, -7, 16, 3);
    g.fillStyle = OUT; g.fillRect(9, -9, 5, 18);
    g.fillStyle = '#fff6c8'; g.fillRect(10, -7, 3, 14);
    g.restore();
  }

  // ---------- Новые механики (перенесено из design/mehaniki.html) ----------
  const ease = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  // ---------- Сук ----------
  // толстая кривая палка с тёмным контуром и светлой спинкой
  function stick(g, pts, w, col) {
    const sc = col || ['#7e4e22', '#5a3412', '#b07c40'];
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const path = (dy) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)));
    };
    path(0); g.strokeStyle = OUT; g.lineWidth = w + 3; g.stroke();
    path(0); g.strokeStyle = sc[0]; g.lineWidth = w; g.stroke();
    path(w * 0.22); g.strokeStyle = sc[1]; g.lineWidth = w * 0.4; g.stroke();
    path(-w * 0.2); g.strokeStyle = sc[2]; g.lineWidth = w * 0.3; g.stroke();
    g.restore();
  }
  function leaf(g, x, y, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.ellipse(3.5, 0, 4, 2.3, 0, 0, Math.PI * 2);
    g.fillStyle = '#5fae2e';
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = '#9ad860';
    g.fillRect(1.5, -1.2, 3, 1);
    g.restore();
  }
  function rot(pts, [cx, cy], a, dx) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c]);
  }
  function splinter(g, x, y, dir) {
    g.save();
    g.fillStyle = '#f2d69c';
    g.strokeStyle = OUT;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y - 3);
    g.lineTo(x + dir * 5, y - 1);
    g.lineTo(x + dir * 2, y + 0.5);
    g.lineTo(x + dir * 5, y + 2.5);
    g.lineTo(x, y + 3);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  function ripple(g, x, y, r, a) {
    g.strokeStyle = `rgba(225,245,255,${a})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2);
    g.stroke();
  }
  // state: 0 — целый; дальше время ломания 0..1 (прогиб → щелчок → куски оседают)
  // обломки плавают в воде: короткие, качаются, мостом больше не выглядят
  function floatPiece(g, x, y, len, a, w, t, ph) {
    const bob = Math.sin(t * 2.2 + ph) * 1.2;
    const aa = a + Math.sin(t * 1.7 + ph) * 0.06;
    ripple(g, x, y + 3 + bob * 0.3, len * 0.7, 0.55);
    g.save();
    g.translate(x, y + bob);
    g.rotate(aa);
    stick(g, [[-len / 2, 1], [-len / 6, -0.5], [len / 6, 0.5], [len / 2, -0.5]], w);
    splinter(g, len / 2, -0.5, 1);
    // нижняя часть в воде
    g.fillStyle = 'rgba(40,110,200,.5)';
    g.fillRect(-len / 2 - 3, 1.5, len + 9, 5);
    g.restore();
  }
  function drawFloating(g, px, py, t, alpha = 1) {
    g.save();
    g.globalAlpha = alpha;
    floatPiece(g, px + 14, py + 14, 15, -0.35, 5.5, t, 0);
    floatPiece(g, px + 24, py + 25, 10, 0.5, 5, t, 2);
    g.restore();
  }
  function drawBranch(g, px, py, onWater, br = 0, t = 0) {
    if (br >= 1) return drawFloating(g, px, py, t);
    if (br > 0.6) {
      const f = ease((br - 0.6) / 0.4);
      g.save(); g.globalAlpha = 1 - f; g.translate(0, f * 5);
      drawBranchBreak(g, px, py, onWater, 0.6);
      g.restore();
      ripple(g, px + 10, py + 22, 6 + f * 8, 0.8 * (1 - f));
      ripple(g, px + 28, py + 22, 5 + f * 7, 0.8 * (1 - f));
      return drawFloating(g, px, py, t, f);
    }
    drawBranchBreak(g, px, py, onWater, br);
  }
  function drawBranchBreak(g, px, py, onWater, br = 0) {
    g.save();
    g.translate(px, py);
    const L = onWater ? -3 : 2, R = onWater ? 39 : 34;
    const sag = br > 0 && br < 0.35 ? Math.sin((br / 0.35) * Math.PI * 0.5) * 3 : 0;
    const shake = br > 0 && br < 0.35 ? Math.sin(br * 120) * 0.8 : 0;
    const k = ease((br - 0.35) / 0.25);
    const left = [[L, 21], [9, 18 + sag * 0.6], [17, 20 + sag], [21.5, 18.5 + sag]];
    const right = [[21.5, 18.5 + sag], [27, 17 + sag * 0.6], [R, 19]];
    if (!onWater) shadow(g, 18, 27, 16);
    if (onWater && br === 0) { ripple(g, 6, 23, 6, 0.5); ripple(g, 30, 22, 6, 0.5); }
    g.translate(shake, 0);
    const lp = rot(left, [L, 21], 0.16 * k, -1.5 * k);
    const rp = rot(right, [R, 19], 0.38 * k, 2.5 * k);
    // кольца на воде, где обломки уткнулись в воду
    if (k > 0) {
      ripple(g, lp[3][0], lp[3][1] + 4, 4 + 5 * k, 0.75 * (1 - k * 0.4));
      ripple(g, rp[2][0] - 4, rp[2][1] + 4, 3 + 4 * k, 0.6);
    }
    stick(g, lp, 6);
    stick(g, rp, 5.5);
    // веточка с листьями — на длинном куске
    const tw = rot([[17, 20 + sag], [20, 12 + sag], [23, 8 + sag]], [L, 21], 0.16 * k, -1.5 * k);
    stick(g, tw, 2.5);
    leaf(g, tw[2][0], tw[2][1], -0.6);
    leaf(g, tw[1][0] + 1, tw[1][1] + 1, 0.4);
    // сучок
    blob(g, 9 - 1.5 * k, 18, 1.6, 1.4, '#3e2208');
    if (br > 0 && br < 0.35) {
      // трещина посередине
      g.strokeStyle = '#2a1404';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(20, 15 + sag); g.lineTo(22.5, 18 + sag); g.lineTo(20.5, 20 + sag); g.lineTo(23, 22 + sag);
      g.stroke();
    }
    if (k > 0) {
      splinter(g, lp[3][0], lp[3][1], 1);
      splinter(g, rp[0][0], rp[0][1], -1);
      // щепки и брызги в момент щелчка
      const f = (br - 0.35) / 0.4;
      if (f > 0 && f < 1) {
        const r = seeded(7);
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI * (0.15 + r() * 0.7), v = 10 + r() * 12;
          const x = 21 + Math.cos(a) * v * f, y = 18 + Math.sin(a) * v * f + 30 * f * f;
          g.fillStyle = i % 2 ? '#f2d69c' : '#c8ecff';
          g.globalAlpha = 1 - f;
          g.fillRect(x - 1.5, y - 1, 3, 2);
        }
        g.globalAlpha = 1;
      }
    }
    g.restore();
  }

  // ---------- Нажимная плита ----------
  // load: 0 — пусто, 1 — шашка или герой (красная), 2 — бревно (жёлтая), 3 — прожата ящиком (зелёная)
  const MARK = { light: '#6fe04a', red: '#e8402a', blue: '#3a7ae0', yellow: '#f2c81e', bolt: '#f2c81e', diamond: '#b06ad8', tri: '#40c8e0' };
  function drawDoorSide(g, px, py, open, color) {
    const H = 15 * (1 - open);
    const box = (x, y, w, h, c) => { g.fillStyle = OUT; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = c; g.fillRect(x, y, w, h); };
    const post = (y, h) => {
      box(px + 12, y + 4 - h, 12, h, '#5a5e6c');
      g.fillStyle = '#777c8a'; g.fillRect(px + 12, y + 4 - h, 3, h);
      g.fillStyle = '#434754'; g.fillRect(px + 21, y + 4 - h, 3, h);
      box(px + 11, y - h - 1, 14, 5, '#7c818f');
      g.fillStyle = '#b4bac6'; g.fillRect(px + 11, y - h - 1, 14, 1);
    };
    if (open < 0.97) blob(g, px + 26, py + 19, 7, 15, `rgba(0,0,0,${0.22 * (1 - open)})`);
    g.fillStyle = 'rgba(50,34,20,0.75)'; g.fillRect(px + 16, py + 4, 4, 28);
    g.fillStyle = 'rgba(255,240,210,0.35)'; g.fillRect(px + 20, py + 4, 1, 28);
    post(py + 3, 12);
    if (open < 0.97) {
      const top = py + 3 - H;
      g.fillStyle = OUT; g.fillRect(px + 12, top - 1, 12, 29 + H);
      for (let i = 0; i < 5; i++) {
        const y = top + 1 + i * 5.6;
        g.fillStyle = '#8b909c'; g.fillRect(px + 13, y, 10, 4);
        g.fillStyle = '#d8dce4'; g.fillRect(px + 13, y, 10, 1);
        g.fillStyle = '#5f6370'; g.fillRect(px + 13, y + 3, 10, 1);
      }
      g.fillStyle = '#6a6e78'; g.fillRect(px + 16, top, 4, 28);
      g.fillStyle = '#a4a9b5'; g.fillRect(px + 16, top, 1, 28);
    }
    post(py + 31, 12 - open * 6);
    if (ICONS[color]) return doorTag(g, px + 18, py - 15, color, open);
    box(px + 12, py - 17, 12, 7, MARK[color]);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(px + 12, py - 17, 12, 2);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px + 12, py - 11, 12, 1);
  }
  function doorTag(g, x, y, kind, on) {
    g.fillStyle = OUT; g.beginPath(); g.roundRect(x - 10, y - 7, 20, 14, 3); g.fill();
    g.fillStyle = '#e8e4d8'; g.beginPath(); g.roundRect(x - 9, y - 6, 18, 12, 2); g.fill();
    drawIcon(g, x - 3, y + 0.3, kind, 4, false);
    blob(g, x + 5, y, 2.8, 2.8, OUT);
    blob(g, x + 5, y, 1.9, 1.9, on > 0.5 ? '#5cf03a' : '#e8402a');
  }
  function drawSwitch(g, px, py, on, kind) {
    const cx = px + S / 2, top = py + 3;
    shadow(g, cx + 2, py + S - 4, 9);
    g.fillStyle = OUT; g.fillRect(cx - 3.5, top + 18, 7, 14);
    g.fillStyle = '#6e7682'; g.fillRect(cx - 2.3, top + 18, 4.6, 13);
    g.fillStyle = '#aab2bd'; g.fillRect(cx - 2.3, top + 18, 1.3, 13);
    g.fillStyle = OUT; g.beginPath(); g.roundRect(cx - 9, top - 1, 18, 23, 2.5); g.fill();
    const q = g.createLinearGradient(cx - 8, 0, cx + 8, 0);
    q.addColorStop(0, '#f1ece0'); q.addColorStop(1, '#c3bba9');
    g.fillStyle = q; g.beginPath(); g.roundRect(cx - 7.8, top + 0.2, 15.6, 20.6, 1.8); g.fill();
    for (const [a, b] of [[-6, 2], [6, 2], [-6, 19], [6, 19]]) blob(g, cx + a, top + b, 0.8, 0.8, '#6b6456');
    const cu = (y) => { for (const k of [-3.4, 1.4]) { g.fillStyle = OUT; g.fillRect(cx + k - 0.7, y - 0.7, 3.4, 5.4); g.fillStyle = '#d98a3c'; g.fillRect(cx + k, y, 2, 4); g.fillStyle = '#ffd08a'; g.fillRect(cx + k, y, 0.8, 4); } };
    cu(top + 3.4);
    cu(top + 13.2);
    const px0 = cx, py0 = top + 15.4, a = -Math.PI / 2 + (1 - on) * 1.95, L = 12.5;
    const ex = px0 + Math.cos(a) * L, ey = py0 + Math.sin(a) * L, hx = px0 + Math.cos(a) * (L + 6.5), hy = py0 + Math.sin(a) * (L + 6.5);
    g.lineCap = 'butt';
    const ln = (x0, y0, x1, y1, w, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    ln(px0, py0, ex, ey, 4.4, OUT); ln(px0, py0, ex, ey, 2.4, '#e09a4a'); 
    g.lineCap = 'round';
    ln(ex, ey, hx, hy, 6.6, OUT); ln(ex, ey, hx, hy, 4.2, '#d8301e'); ln(ex - 0.6, ey - 0.6, hx - 0.6, hy - 0.6, 1.2, '#ff8a74');
    blob(g, px0, py0, 2.4, 2.4, OUT); blob(g, px0, py0, 1.4, 1.4, '#e8edf2');
    g.fillStyle = OUT; g.beginPath(); g.roundRect(cx - 6.5, top + 22.4, 13, 9.6, 2); g.fill();
    g.fillStyle = on > 0.5 ? '#c9f5b4' : '#e8e4d8'; g.beginPath(); g.roundRect(cx - 5.3, top + 23.6, 10.6, 7.2, 1.4); g.fill();
    drawIcon(g, cx, top + 27.3, kind, 2.8, false);
  }
  function drawPylons(g, at, w, h) {
    const e = (x, y) => at(x, y) === '/' && x >= 0 && y >= 0 && x < w && y < h, used = new Set(), list = [];
    let home = null;
    for (let y = 0; y + 2 < h; y++) for (let x = 1; x + 6 < w; x++) {
      let ok = true;
      for (let b = 0; ok && b < 3; b++) for (let a = 0; ok && a < 6; a++) ok = e(x + a, y + b);
      const d = Math.abs(x + 3 - w / 2) + Math.abs(y + 1.5 - h / 2);
      if (ok && (!home || d < home.d)) home = { x, y, d };
    }
    if (home) for (let b = -1; b < 3; b++) for (let a = 0; a < 6; a++) used.add((home.x + a) + ',' + (home.y + b));
    for (let y = 0; y + 1 < h; y++) for (let x = 0; x + 1 < w; x++) {
      const c = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
      if (!c.every(([a, b]) => e(a, b) && !used.has(a + ',' + b)) || hash(x, y) % 3 || list.some((p) => Math.abs(p[0] - x) + Math.abs(p[1] - y) < 5)) continue;
      c.forEach(([a, b]) => used.add(a + ',' + b));
      list.push([x, y]);
    }
    const all = list.map(([x, y]) => [y + 2, () => drawPylon(g, (x + 1) * S, (y + 2) * S - 5)]);
    for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (e(x, y) && e(x, y - 1) && !used.has(x + ',' + y) && !used.has(x + ',' + (y - 1)) && hash(x, y) % 5 === 1) { used.add(x + ',' + y); all.push([y + 1, () => drawTree(g, x * S + S / 2 + hash(y, x) % 7 - 3, (y + 1) * S - 5, hash(x, y) >> 3)]); }
    if (home) all.push([home.y + 3, () => drawStation(g, home.x * S, home.y * S)]);
    all.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
  }
  function drawStation(g, x, y) {
    const box = (a, b, w, h, c) => { g.fillStyle = OUT; g.fillRect(x + a - 2, y + b - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + 8, y + 96, 206, 9);
    for (const [a, h] of [[24, 74], [56, 60]]) {
      box(a, 44 - h + 14, 18, h, '#a5553a');
      g.fillStyle = '#c9775a'; g.fillRect(x + a, y + 58 - h, 4, h);
      g.fillStyle = '#7a3826'; g.fillRect(x + a + 14, y + 58 - h, 4, h);
      g.fillStyle = '#e8e2d6'; g.fillRect(x + a, y + 64 - h, 18, 6);
      box(a - 2, 40 - h + 14, 22, 5, '#6c7480');
    }
    box(8, 46, 200, 52, '#a5553a');
    const r = seeded(5);
    for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 15; xx++) { g.fillStyle = r() < 0.5 ? '#b5644a' : '#94492f'; g.fillRect(x + 9 + xx * 14 - (yy % 2) * 6 + (xx ? 0 : 6), y + 47 + yy * 7.4, xx > 13 ? 9 : 12.5, 6.2); }
    for (let i = 0; i < 4; i++) {
      const a = x + 8 + i * 50;
      g.beginPath(); g.moveTo(a, y + 46); g.lineTo(a, y + 26); g.lineTo(a + 50, y + 46); g.closePath();
      g.fillStyle = '#8593a3'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(a + 3, y + 43); g.lineTo(a + 3, y + 32); g.lineTo(a + 12, y + 36); g.lineTo(a + 12, y + 43); g.fill();
    }
    for (let i = 0; i < 5; i++) {
      const a = 20 + i * 27;
      box(a, 60, 15, 22, '#ffd96a');
      g.fillStyle = '#fff3c0'; g.fillRect(x + a, y + 60, 5, 22);
      g.fillStyle = OUT; g.fillRect(x + a + 6.8, y + 60, 1.6, 22); g.fillRect(x + a, y + 70, 15, 1.6);
    }
    box(162, 62, 32, 36, '#5a6572');
    g.fillStyle = '#7a8694'; for (let i = 0; i < 6; i++) g.fillRect(x + 162, y + 63 + i * 6, 32, 1.4);
    g.beginPath(); g.moveTo(x + 178, y + 66); g.lineTo(x + 188, y + 83); g.lineTo(x + 168, y + 83); g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.6; g.stroke();
    drawIcon(g, x + 178, y + 77, 'bolt', 4, false);
  }
  function drawTree(g, x, y, sd) {
    blob(g, x + 3, y + 1, 13, 4.5, 'rgba(0,0,0,0.28)');
    g.fillStyle = OUT; g.fillRect(x - 3.4, y - 13, 6.8, 14); g.fillStyle = '#7a5230'; g.fillRect(x - 2, y - 13, 4, 12.6);
    const c = [[-7, -19, 9], [7, -19, 9], [0, -28, 10], [0, -17, 9]];
    for (const [a, b, r] of c) blob(g, x + a, y + b, r + 1.8, r + 1.2, OUT);
    for (const [a, b, r] of c) blob(g, x + a, y + b, r, r - 0.6, sd % 2 ? '#4f8436' : '#5c8f3a');
    for (const [a, b, r] of c) blob(g, x + a - 2, y + b - 3, r * 0.5, r * 0.4, 'rgba(200,235,130,0.45)');
  }
  function drawPylon(g, x, y) {
    const H = 62, ln = (pts, w, c) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(x + a, y - b) : g.moveTo(x + a, y - b))); g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    blob(g, x + 4, y + 1, 22, 6, 'rgba(0,0,0,0.3)');
    const parts = [[[-14, 0], [-4, 40], [-3, H], [3, H], [4, 40], [14, 0]], [[-14, 0], [9, 20], [-4, 40]], [[14, 0], [-9, 20], [4, 40]], [[-20, 46], [20, 46]], [[-20, 46], [0, 54], [20, 46]], [[-15, 58], [15, 58]]];
    for (const p of parts) ln(p, 4.6, OUT);
    for (const p of parts) ln(p, 2.2, '#8e98a4');
    for (const p of parts) ln(p.map(([a, b]) => [a - 0.5, b + 0.5]), 0.8, '#d3dae2');
    for (const [a, b] of [[-19, 46], [19, 46], [-14, 58], [14, 58]]) { g.fillStyle = OUT; g.fillRect(x + a - 2.2, y - b, 4.4, 7.4); g.fillStyle = '#4fa39a'; g.fillRect(x + a - 1.2, y - b + 1, 2.4, 5); }
  }
  function drawDoor(g, px, py, open, color, at, gx, gy) {
    const wall = (c) => c && ('fGXjt'.includes(c) || (!PATH.includes(c) && !GRASS.includes(c) && c !== 'W'));
    const wv = at ? (wall(at(gx, gy - 1)) ? 1 : 0) + (wall(at(gx, gy + 1)) ? 1 : 0) : 0;
    const wh = at ? (wall(at(gx - 1, gy)) ? 1 : 0) + (wall(at(gx + 1, gy)) ? 1 : 0) : 0;
    const vert = wv > wh || (wv === wh && wv > 0 && wv < 2);
    if (vert) return drawDoorSide(g, px, py, open, color);
    g.save();
    g.fillStyle = OUT; g.fillRect(px, py + 2, 5, 32); g.fillRect(px + 31, py + 2, 5, 32);
    g.fillStyle = '#5a5e6c'; g.fillRect(px + 1, py + 3, 3, 30); g.fillRect(px + 32, py + 3, 3, 30);
    const lift = open * 24;
    g.save();
    g.beginPath(); g.rect(px + 4, py, 28, 34); g.clip();
    const y0 = py + 3 - lift;
    for (let i = 0; i < 5; i++) {
      const bx = px + 6 + i * 5.5;
      g.fillStyle = OUT; g.fillRect(bx - 1, y0, 4, 30);
      g.fillStyle = '#9aa0ac'; g.fillRect(bx, y0, 2, 30);
      g.fillStyle = '#d8dce4'; g.fillRect(bx, y0, 1, 30);
    }
    for (const by of [8, 22]) { g.fillStyle = OUT; g.fillRect(px + 4, y0 + by - 1, 28, 5); g.fillStyle = '#6a6e78'; g.fillRect(px + 4, y0 + by, 28, 3); }
    for (let i = 0; i < 5; i++) {
      g.fillStyle = OUT; g.beginPath(); g.moveTo(px + 5 + i * 5.5, y0 + 30); g.lineTo(px + 7 + i * 5.5, y0 + 34); g.lineTo(px + 9 + i * 5.5, y0 + 30); g.fill();
    }
    g.restore();
    if (ICONS[color]) { doorTag(g, px + 18, py + 2, color, open); g.restore(); return; }
    g.fillStyle = OUT; g.fillRect(px + 12, py - 1, 12, 7);
    g.fillStyle = MARK[color]; g.fillRect(px + 13, py, 10, 5);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(px + 13, py, 10, 1);
    g.restore();
  }
  function drawPlate(g, px, py, load, t = 0, color) {
    const sink = [0, 1.2, 2.2, 3][load] + (load === 1 || load === 2 ? Math.sin(t * 9) * 0.6 : 0);
    const glow = ['', '#ff4a3a', '#ffd23a', '#7cff4a'][load];
    const tone = [['#c2c6cc', '#7c828a'], ['#d8b8b2', '#8e6a66'], ['#d8d4a8', '#8a8660'], ['#a9b2a0', '#6a7466']][load];
    // углубление в земле
    g.fillStyle = '#3e3022';
    g.beginPath(); g.roundRect(px + 3, py + 4, 30, 29, 5); g.fill();
    const x = px + 4, y = py + 3 + sink, w = 28, h = 27 - sink * 0.5;
    if (load) { g.save(); g.shadowColor = glow; g.shadowBlur = load === 3 ? 10 + Math.sin(t * 4) * 3 : 7; }
    const grd = g.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, tone[0]);
    grd.addColorStop(1, tone[1]);
    g.fillStyle = grd;
    g.beginPath(); g.roundRect(x, y, w, h, 4); g.fill();
    if (load) g.restore();
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.beginPath(); g.roundRect(x, y, w, h, 4); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.45)';
    g.fillRect(x + 4, y + 2, w - 8, 1.5);
    // вырезанная гирька в центре
    g.fillStyle = 'rgba(30,20,12,.35)';
    g.beginPath();
    g.moveTo(px + 14, py + 12 + sink); g.lineTo(px + 22, py + 12 + sink);
    g.lineTo(px + 25, py + 21 + sink); g.lineTo(px + 11, py + 21 + sink);
    g.closePath(); g.fill();
    g.beginPath(); g.arc(px + 18, py + 10 + sink, 2.5, 0, Math.PI * 2); g.lineWidth = 1.5; g.strokeStyle = 'rgba(30,20,12,.35)'; g.stroke();
    // шкала веса: три деления
    const lit = load;
    for (let i = 0; i < 3; i++) {
      const bx = px + 9 + i * 7, by = y + h - 6;
      g.fillStyle = i < lit ? ['', '#ff4a3a', '#ffd23a', '#8cff58'][load] : '#4a4e54';
      g.fillRect(bx, by, 5, 3);
      g.strokeStyle = OUT; g.lineWidth = 1;
      g.strokeRect(bx + 0.5, by + 0.5, 4, 2);
    }
    if (ICONS[color]) drawIcon(g, px + 27.5, py + 9.5 + sink, color, 4.6, true);
    else if (color) {
      blob(g, px + 28, py + 9 + sink, 4, 4, OUT);
      blob(g, px + 28, py + 9 + sink, 3, 3, MARK[color]);
    }
  }
  // ящик одного размера везде: на земле, на плите, в воде
  const CRATE = 32;
  function drawCrate(g, px, py, lift = 0) {
    shadow(g, px + S / 2, py + S - 4, 14);
    g.drawImage(sp.crate, px + (S - CRATE) / 2, py + S - CRATE - 3 - lift, CRATE, CRATE);
  }
  function drawLogOn(g, px, py, sink = 0) {
    const y0 = py + 9 + sink, x0 = px + 2, len = S - 4, hgt = 18;
    shadow(g, px + S / 2 + 2, py + S - 5, 16);
    const grd = g.createLinearGradient(0, y0, 0, y0 + hgt);
    grd.addColorStop(0, '#b07a3e'); grd.addColorStop(0.5, '#8a5826'); grd.addColorStop(1, '#5e3a16');
    g.fillStyle = grd; g.fillRect(x0, y0, len, hgt);
    g.strokeStyle = 'rgba(50,25,8,0.7)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.moveTo(x0 + 4 + i * 6, y0 + 3 + (i % 2) * 4); g.lineTo(x0 + 11 + i * 6, y0 + 3 + (i % 2) * 4); g.stroke();
    }
    g.strokeStyle = OUT; g.lineWidth = 1.5; g.strokeRect(x0 + 0.5, y0 + 0.5, len - 1, hgt - 1);
    blob(g, x0 + len, y0 + hgt / 2, 5, hgt / 2, '#e0b878');
    g.strokeStyle = OUT;
    g.beginPath(); g.ellipse(x0 + len, y0 + hgt / 2, 5, hgt / 2, 0, 0, Math.PI * 2); g.stroke();
  }
  // предмет на плите: crate / log / branch
  function plateWith(g, px, py, what, t) {
    const load = what === 'crate' ? 3 : what === 'log' ? 2 : what ? 1 : 0;
    drawPlate(g, px, py, load, t);
    const sink = [0, 1.2, 2.2, 3][load];
    if (what === 'crate') drawCrate(g, px, py, 7 - sink);
    if (what === 'log') drawLogOn(g, px, py - 6, sink); // повыше, чтобы шкала была видна
    if (what === 'branch') drawBranch(g, px, py + sink - 2, false);
  }

  // ---------- Стрелка ----------
  const DIR = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
  function drawBelt(g, px, py, dir, t, on) {
    g.save();
    g.translate(px + S / 2, py + S / 2);
    g.rotate(DIR[dir]);
    g.fillStyle = OUT; g.fillRect(-18, -15, 36, 30);
    g.fillStyle = '#7d8792'; g.fillRect(-18, -14, 36, 28);
    g.fillStyle = '#aeb7c1'; g.fillRect(-18, -14, 36, 1.5);
    g.fillStyle = '#33363d'; g.fillRect(-18, -11, 36, 22);
    const k = on ? (t * 26) % 12 : 0;
    g.save();
    g.beginPath(); g.rect(-18, -11, 36, 22); g.clip();
    g.fillStyle = '#23252a';
    for (let x = -30 + k; x < 24; x += 12) g.fillRect(x, -11, 2, 22);
    g.lineJoin = 'round'; g.lineCap = 'round';
    for (let x = -24 + k; x < 30; x += 12) {
      g.beginPath(); g.moveTo(x - 2, -5); g.lineTo(x + 3, 0); g.lineTo(x - 2, 5);
      g.strokeStyle = on ? '#ffc62a' : '#6d6a60'; g.lineWidth = 2.6; g.stroke();
    }
    g.restore();
    g.fillStyle = OUT;
    for (const x of [-12, 0, 12]) for (const y of [-12.6, 12.6]) blob(g, x, y, 1.2, 1.2, OUT);
    g.restore();
  }
  function drawArrow(g, px, py, dir, t, belt) {
    if (belt) return drawBelt(g, px, py, dir, t, belt === 'on');
    // деревянная табличка, вбитая в тропинку
    g.save();
    shadow(g, px + S / 2, py + S - 3, 15);
    const grd = g.createLinearGradient(0, py + 3, 0, py + 33);
    grd.addColorStop(0, '#c48c4c'); grd.addColorStop(1, '#8a5626');
    g.fillStyle = grd;
    g.beginPath(); g.roundRect(px + 3, py + 3, 30, 30, 4); g.fill();
    g.strokeStyle = 'rgba(60,30,10,.55)'; g.lineWidth = 1;
    for (const yy of [13, 23]) { g.beginPath(); g.moveTo(px + 4, py + yy); g.lineTo(px + 32, py + yy); g.stroke(); }
    g.fillStyle = '#3a2a1a';
    for (const [a, b] of [[7, 7], [29, 7], [7, 29], [29, 29]]) { g.beginPath(); g.arc(px + a, py + b, 1.3, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.beginPath(); g.roundRect(px + 3, py + 3, 30, 30, 4); g.stroke();
    // стрелка краской
    g.translate(px + S / 2, py + S / 2);
    g.rotate(DIR[dir]);
    const shape = () => {
      g.beginPath();
      g.moveTo(-11, -4); g.lineTo(1, -4); g.lineTo(1, -10); g.lineTo(12, 0);
      g.lineTo(1, 10); g.lineTo(1, 4); g.lineTo(-11, 4); g.closePath();
    };
    shape();
    g.fillStyle = '#ffc62a'; g.fill();
    g.save();
    shape(); g.clip();
    // бегущий блик по направлению стрелки
    const off = ((t * 24) % 30) - 15;
    g.fillStyle = 'rgba(255,255,220,.75)';
    g.beginPath(); g.moveTo(off - 3, -12); g.lineTo(off + 3, -12); g.lineTo(off + 9, 12); g.lineTo(off + 3, 12); g.fill();
    g.fillStyle = '#d88a10';
    g.fillRect(-12, 2, 26, 10);
    g.restore();
    shape();
    g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
    g.restore();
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
    const kinds = [null, ['#c81e28', '#ffb0b0'], ['#2c4fd0', '#a8c0ff'], ['#7a2cb8', '#e0b4ff'], ['#ffb81e', '#fff0a0'], ['#ff6aa8', '#ffd0e4'], ['#f2f2f8', '#ffffff'], ['#e8541e', '#ffc8a0']];
    const kind = kinds[seed % kinds.length];
    if (kind) {
      const second = kinds[1 + ((seed >> 3) % (kinds.length - 1))];
      const spots = [[-8, -6], [6, -10], [9, -1], [-2, -1], [-5, -13], [3, -5]];
      const n = 4 + (seed % 3);
      for (let i = 0; i < n; i++) {
        const [dx, dy] = spots[i];
        const [col, hi] = seed % 5 === 0 && i % 2 ? second : kind;
        const r = 2 + rr() * 0.8;
        blob(g, cx + dx, base + dy - 2, r + 0.8, r + 0.8, '#0e2608');
        blob(g, cx + dx, base + dy - 2, r, r, col);
        g.fillStyle = hi;
        g.fillRect(cx + dx - 1, base + dy - 3, 1, 1);
      }
    }
  }

  const CACT = { out: '#14260c', dark: '#2f6a2c', mid: '#4f9440', light: '#86c060', spine: 'rgba(245,240,200,0.9)' };

  function limb(g, pts, r) {
    const draw = (color, width, ox) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x + ox, y) : g.moveTo(x + ox, y)));
      g.stroke();
    };
    return [() => draw(CACT.out, r * 2 + 4, 0), () => { draw(CACT.dark, r * 2, 0); draw(CACT.mid, r * 1.3, -r * 0.25); draw(CACT.light, Math.max(1, r * 0.35), -r * 0.45); }];
  }

  function spines(g, pts) {
    g.fillStyle = CACT.spine;
    for (const [x, y] of pts) g.fillRect(Math.round(x), Math.round(y), 1.4, 1.4);
  }

  function desertBloom(g, x, y, col, hi) {
    for (const [dx, dy] of [[-2.4, 0], [2.4, 0], [0, -2.4]]) blob(g, x + dx, y + dy, 2.8, 2.6, CACT.out);
    for (const [dx, dy] of [[-2.4, 0], [2.4, 0], [0, -2.4]]) blob(g, x + dx, y + dy, 1.9, 1.7, col);
    blob(g, x, y - 0.6, 1.1, 1.1, hi);
  }

  function drawCactus(g, px, py, seed) {
    const rr = seeded(seed % 1000 + 3);
    const cx = px + S / 2, base = py + S - 5;
    const kind = seed % 4;
    g.save();
    if (kind === 0) {
      shadow(g, cx + 2, base + 1, 13);
      const flip = seed % 8 < 4 ? 1 : -1;
      const parts = [
        limb(g, [[cx - 9 * flip, base - 17], [cx - 9 * flip, base - 10], [cx, base - 9]], 3),
        limb(g, [[cx + 9 * flip, base - 22], [cx + 9 * flip, base - 14], [cx, base - 13]], 3),
        limb(g, [[cx, base - 3], [cx, base - 25]], 5),
      ];
      for (const [a] of parts) a();
      for (const [, b] of parts) b();
      spines(g, [[cx - 2, base - 22], [cx + 2, base - 18], [cx - 2, base - 14], [cx + 2, base - 9], [cx - 2, base - 6], [cx - 9 * flip, base - 14], [cx + 9 * flip, base - 19]]);
      if (seed % 3 === 0) desertBloom(g, cx, base - 30, '#ff7a4a', '#ffe0a0');
    } else if (kind === 1) {
      shadow(g, cx + 2, base + 1, 15);
      const pads = [[0, -7, 8, 9, 0], [-9, -16, 6.5, 8, -0.5], [8, -17, 6.5, 8, 0.45], [0, -24, 5.5, 6.5, 0.1]];
      for (const [dx, dy, a, b, rot] of pads) {
        g.fillStyle = CACT.out; g.beginPath(); g.ellipse(cx + dx, base + dy, a + 2, b + 2, rot, 0, Math.PI * 2); g.fill();
      }
      for (const [dx, dy, a, b, rot] of pads) {
        const grd = g.createRadialGradient(cx + dx - a * 0.4, base + dy - b * 0.5, 1, cx + dx, base + dy, b);
        grd.addColorStop(0, '#9ccc66'); grd.addColorStop(0.6, '#5a9c44'); grd.addColorStop(1, '#35702e');
        g.fillStyle = grd; g.beginPath(); g.ellipse(cx + dx, base + dy, a, b, rot, 0, Math.PI * 2); g.fill();
        spines(g, [[cx + dx - 3, base + dy - 3], [cx + dx + 2, base + dy - 1], [cx + dx - 1, base + dy + 3], [cx + dx + 1, base + dy - 5]]);
      }
      for (const [dx, dy] of [[-13, -23], [12, -24], [2, -31]]) {
        blob(g, cx + dx, base + dy, 3, 3.6, CACT.out); blob(g, cx + dx, base + dy, 2, 2.6, '#c8324a'); blob(g, cx + dx - 0.6, base + dy - 1, 0.7, 0.8, '#ffb0b8');
      }
    } else if (kind === 2) {
      shadow(g, cx + 2, base + 1, 16);
      for (const [dx, dy, r] of [[2, -16, 8], [-8, -7, 8.5], [9, -6, 7]]) {
        const x = cx + dx, y = base + dy;
        blob(g, x, y, r + 2, r + 1.6, CACT.out);
        blob(g, x, y, r, r - 0.4, CACT.mid);
        g.save();
        g.beginPath(); g.ellipse(x, y, r, r - 0.4, 0, 0, Math.PI * 2); g.clip();
        for (let k = -2; k <= 2; k++) {
          g.strokeStyle = k % 2 ? CACT.light : CACT.dark; g.lineWidth = 1.6;
          g.beginPath(); g.ellipse(x, y, Math.abs(k) * r * 0.42 + 0.1, r, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2); g.stroke();
        }
        g.restore();
        spines(g, [[x - r * 0.6, y - 2], [x, y - r * 0.6], [x + r * 0.5, y - 1], [x - 1, y + 3]]);
        if (rr() < 0.6) desertBloom(g, x, y - r + 0.5, '#ff5e8a', '#fff0a0');
      }
    } else {
      shadow(g, cx + 2, base + 1, 15);
      const twigs = [];
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.33 + (rr() - 0.5) * 0.15;
        const len = 15 + rr() * 10 - Math.abs(i - 4) * 1.1;
        const mx = cx + Math.cos(a) * len * 0.55, my = base - 2 + Math.sin(a) * len * 0.55;
        twigs.push([cx, base - 2, mx, my, cx + Math.cos(a) * len + (rr() - 0.5) * 4, base - 2 + Math.sin(a) * len]);
        for (const q of [-0.7, 0.7]) twigs.push([mx, my, mx, my, mx + Math.cos(a + q) * len * 0.45, my + Math.sin(a + q) * len * 0.45]);
      }
      for (const [col, wd] of [['#1e0f04', 5], ['#7a4a20', 2.6], ['#b8843e', 1]]) {
        g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round';
        for (const [x0, y0, x1, y1, x2, y2] of twigs) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
      }
    }
    g.restore();
  }

  const JAIL = '#17130f';

  function drawSack(g, x, y, k, col) {
    const [dk, md, lt] = col;
    const body = () => {
      g.beginPath();
      g.moveTo(x - 4 * k, y - 17 * k);
      g.bezierCurveTo(x - 13 * k, y - 13 * k, x - 14 * k, y, x - 8 * k, y);
      g.lineTo(x + 8 * k, y);
      g.bezierCurveTo(x + 14 * k, y, x + 13 * k, y - 13 * k, x + 4 * k, y - 17 * k);
      g.lineTo(x + 7 * k, y - 23 * k);
      g.lineTo(x + 1 * k, y - 21 * k);
      g.lineTo(x - 6 * k, y - 23 * k);
      g.closePath();
    };
    body();
    g.strokeStyle = JAIL; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
    const grd = g.createLinearGradient(x - 10 * k, y - 18 * k, x + 10 * k, y);
    grd.addColorStop(0, lt); grd.addColorStop(0.45, md); grd.addColorStop(1, dk);
    g.fillStyle = grd; g.fill();
    g.strokeStyle = 'rgba(40,24,8,0.5)'; g.lineWidth = 1;
    for (const q of [-5, 0, 5]) { g.beginPath(); g.moveTo(x + q * 0.5 * k, y - 15 * k); g.quadraticCurveTo(x + q * 1.4 * k, y - 8 * k, x + q * 1.1 * k, y - 2); g.stroke(); }
    g.strokeStyle = JAIL; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 5 * k, y - 17 * k); g.lineTo(x + 5 * k, y - 17 * k); g.stroke();
    g.strokeStyle = '#d8c08a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 5 * k, y - 17 * k); g.lineTo(x + 5 * k, y - 17 * k); g.stroke();
  }

  function drawBucket(g, x, y) {
    g.beginPath(); g.moveTo(x - 11, y - 17); g.lineTo(x - 8, y); g.quadraticCurveTo(x, y + 3, x + 8, y); g.lineTo(x + 11, y - 17); g.closePath();
    g.strokeStyle = JAIL; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
    const grd = g.createLinearGradient(x - 11, 0, x + 11, 0);
    grd.addColorStop(0, '#6a4628'); grd.addColorStop(0.35, '#b08048'); grd.addColorStop(1, '#5a3a20');
    g.fillStyle = grd; g.fill();
    g.strokeStyle = 'rgba(30,16,6,0.6)'; g.lineWidth = 1;
    for (const q of [-5, 0, 5]) { g.beginPath(); g.moveTo(x + q * 1.2, y - 16); g.lineTo(x + q, y); g.stroke(); }
    for (const [dy, half] of [[-13, 10.4], [-4, 8.8]]) { g.strokeStyle = '#8a92a4'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - half, y + dy); g.quadraticCurveTo(x, y + dy + 3, x + half, y + dy); g.stroke(); }
    blob(g, x, y - 17, 13, 5, JAIL); blob(g, x, y - 17, 11, 3.6, '#c0925a'); blob(g, x, y - 16.6, 9, 2.6, '#26405c'); blob(g, x - 3, y - 17.4, 3, 0.7, '#8ab0d0');
    g.strokeStyle = JAIL; g.lineWidth = 3.4; g.beginPath(); g.arc(x, y - 17, 11, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.strokeStyle = '#a4acbc'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 17, 11, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }

  function drawPrisonJunk(g, px, py, seed) {
    const cx = px + S / 2, base = py + S - 5;
    const cloth = [['#6a4c28', '#a07c48', '#cba870'], ['#4a4a46', '#7c7a70', '#a8a698'], ['#5a4a36', '#8e7a58', '#b8a47c']];
    g.save();
    shadow(g, cx + 2, base + 1, 16);
    if (seed % 3 === 0) drawBucket(g, cx, base - 1);
    else if (seed % 3 === 1) drawSack(g, cx, base, 1.15, cloth[(seed >> 3) % 3]);
    else {
      drawSack(g, cx + 6, base - 5, 0.95, cloth[(seed >> 3) % 3]);
      drawSack(g, cx - 6, base, 0.9, cloth[((seed >> 3) + 1) % 3]);
    }
    g.restore();
  }

  function drawPowerJunk(g, px, py, seed) {
    const cx = px + S / 2, base = py + S - 5, K = '#1a1c20';
    const box = (x, y, w, h, c, r = 2) => {
      g.fillStyle = K; g.beginPath(); g.roundRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2, r + 1.4); g.fill();
      g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
    };
    g.save();
    shadow(g, cx + 2, base + 1, 15);
    if (seed % 3 === 0) {
      box(cx - 12, base - 23, 24, 23, '#6f8a5a');
      g.fillStyle = '#87a470'; g.fillRect(cx - 12, base - 23, 24, 4);
      g.fillStyle = '#4c6340'; for (let k = 0; k < 4; k++) g.fillRect(cx - 9 + k * 5, base - 5, 3, 5);
      for (const k of [-6, 0, 6]) {
        g.fillStyle = K; g.fillRect(cx + k - 2.6, base - 31, 5.2, 9);
        g.fillStyle = '#d8dce0'; g.fillRect(cx + k - 1.4, base - 30, 2.8, 7);
        g.fillStyle = '#9aa2aa'; g.fillRect(cx + k - 1.4, base - 27.5, 2.8, 1.2);
      }
      g.fillStyle = K; g.beginPath(); g.moveTo(cx, base - 18.5); g.lineTo(cx + 7, base - 7); g.lineTo(cx - 7, base - 7); g.closePath(); g.fill();
      g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(cx, base - 16); g.lineTo(cx + 4.8, base - 8.4); g.lineTo(cx - 4.8, base - 8.4); g.closePath(); g.fill();
      g.fillStyle = K; g.beginPath(); g.moveTo(cx + 1, base - 14); g.lineTo(cx - 1.8, base - 11); g.lineTo(cx, base - 11); g.lineTo(cx - 1, base - 8.8); g.lineTo(cx + 1.9, base - 11.8); g.lineTo(cx + 0.2, base - 11.8); g.closePath(); g.fill();
    } else if (seed % 3 === 1) {
      const c = ['#7d6a58', '#68737a', '#78725a'][(seed >> 3) % 3];
      for (const y of [base - 4, base - 21]) { blob(g, cx, y, 14, 6, K); blob(g, cx, y, 12.2, 4.6, '#a8743c'); }
      g.fillStyle = K; g.fillRect(cx - 10.6, base - 20, 21.2, 16);
      g.fillStyle = c; g.fillRect(cx - 9, base - 19, 18, 15);
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.1;
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(cx - 9, base - 16 + k * 3); g.quadraticCurveTo(cx, base - 13.6 + k * 3, cx + 9, base - 16 + k * 3); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(cx - 7, base - 18, 3, 13);
      blob(g, cx, base - 21, 14, 6, K); blob(g, cx, base - 21.6, 12.2, 4.6, '#c8925a'); blob(g, cx, base - 21.6, 3.4, 1.6, K);
    } else {
      box(cx - 11, base - 27, 22, 27, '#8a939c');
      g.fillStyle = '#a8b1ba'; g.fillRect(cx - 11, base - 27, 22, 4);
      box(cx - 7.5, base - 20, 15, 7, '#22303a', 1);
      g.fillStyle = '#7ce08a'; g.fillRect(cx - 6, base - 18, 5, 3);
      for (const [k, c] of [[-5, '#e04434'], [0, '#ffd23a'], [5, '#4ac86a']]) { blob(g, cx + k, base - 7, 2.7, 2.7, K); blob(g, cx + k, base - 7, 1.7, 1.7, c); }
    }
    g.restore();
  }
  function drawCableBeds(g, at, w, h) {
    const bed = (x, y) => at(x, y) === '*';
    const COL = ['#d86a2c', '#2f8a86', '#c8a428', '#a83c34'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const cx = x * S + S / 2, cy = y * S + S / 2 + 2, sag = (hash(x, y) % 9) - 4, c = COL[hash(x >> 1, y >> 1) % 4];
      blob(g, cx + 2, cy + 4, 16, 11, 'rgba(0,0,0,0.28)');
      g.lineCap = 'round';
      const path = () => {
        g.beginPath();
        for (let k = 0; k <= 46; k++) {
          const a = k * 0.44 + (hash(x, y) % 7), q = 4.5 + (k / 46) * 9;
          const X = cx + Math.cos(a) * q * 1.1, Y = cy + Math.sin(a) * q * 0.82;
          if (k) g.lineTo(X, Y); else g.moveTo(X, Y);
        }
        if (bed(x + 1, y)) g.lineTo(cx + S * 0.7, cy + sag);
        else if (bed(x, y + 1)) g.lineTo(cx + 4, cy + S * 0.7);
        else g.lineTo(cx + 14, cy + 11);
      };
      path(); g.strokeStyle = '#1a1c20'; g.lineWidth = 5.4; g.stroke();
      path(); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
      path(); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 0.9; g.stroke();
      if (!bed(x + 1, y)) { g.fillStyle = '#1a1c20'; g.fillRect(cx + 10.5, cy + 7.5, 8, 7); g.fillStyle = '#d8dce0'; g.fillRect(cx + 12, cy + 9, 5, 4); }
    }
  }
  function drawStrawBeds(g, at, w, h) {
    const mask = canvas(w * S, h * S);
    const m = mask.getContext('2d');
    m.fillStyle = '#000';
    const bed = (x, y) => at(x, y) === '*';
    let any = false;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      any = true;
      const px = x * S, py = y * S, rr = seeded(hash(x, y) % 1000 + 21);
      for (const [ox, oy] of [[11, 13], [25, 13], [11, 25], [25, 25]]) { m.beginPath(); m.arc(px + ox, py + oy, 10.5, 0, Math.PI * 2); m.fill(); }
      if (bed(x + 1, y)) m.fillRect(px + 12, py + 5, S, S - 9);
      if (bed(x, y + 1)) m.fillRect(px + 4, py + 12, S - 8, S);
      m.lineCap = 'round'; m.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const a = rr() * Math.PI * 2, bx = px + 18 + Math.cos(a) * 13, by = py + 19 + Math.sin(a) * 12;
        m.beginPath(); m.moveTo(bx, by); m.lineTo(bx + Math.cos(a) * 5, by + Math.sin(a) * 4); m.stroke();
      }
    }
    if (!any) return;
    g.globalAlpha = 0.35;
    g.drawImage(tint(mask, '#000'), 2, 4);
    g.globalAlpha = 1;
    const dark = tint(mask, JAIL);
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(dark, ox, oy);
    const straw = canvas(w * S, h * S);
    const lg = straw.getContext('2d');
    lg.drawImage(mask, 0, 0);
    lg.globalCompositeOperation = 'source-in';
    lg.fillStyle = '#8c7434';
    lg.fillRect(0, 0, w * S, h * S);
    lg.globalCompositeOperation = 'source-atop';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const rr = seeded(hash(x, y) % 1000 + 33);
      for (let i = 0; i < 95; i++) {
        const bx = x * S + rr() * S, by = y * S + rr() * S, a = (rr() - 0.5) * 2.2 + (rr() < 0.5 ? 0 : Math.PI), len = 5 + rr() * 8, t = i / 95;
        lg.strokeStyle = ['#665222', '#7c6428', '#a88c42', '#c8ac5c', '#e2cc82'][Math.min(4, Math.floor(t * 4 + rr() * 1.4))];
        lg.lineWidth = 1.1 + rr() * 0.8;
        lg.beginPath(); lg.moveTo(bx, by); lg.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len * 0.6); lg.stroke();
      }
    }
    lg.drawImage(tint(mask, 'rgba(255,240,190,0.16)'), 0, -9);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(mask, 0, 0);
    g.drawImage(straw, 0, 0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const sd = hash(x, y), cx = x * S + S / 2, cy = y * S + S / 2 + 2;
      if (sd % 4 === 0) {
        g.save(); g.translate(cx, cy); g.rotate(-0.25);
        g.fillStyle = JAIL; g.beginPath(); g.roundRect(-12, -8, 24, 16, 5); g.fill();
        g.fillStyle = '#7c8290'; g.beginPath(); g.roundRect(-10, -6, 20, 12, 4); g.fill();
        g.clip();
        g.fillStyle = '#4a5268'; for (let k = -9; k < 12; k += 6) g.fillRect(k, -7, 2.6, 14);
        g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(-10, -6, 20, 2.5);
        g.restore();
      } else if (sd % 4 === 1) {
        blob(g, cx, cy + 2, 10.5, 6.4, JAIL); blob(g, cx, cy + 2, 8.6, 4.6, '#7c8494'); blob(g, cx, cy + 0.8, 8.6, 4.2, '#b4bccc'); blob(g, cx, cy + 1.2, 6.6, 2.9, '#5a4a34'); blob(g, cx - 2, cy + 0.6, 2, 0.8, '#9a8258');
      } else if (sd % 4 === 2) {
        g.lineWidth = 3.6; g.strokeStyle = JAIL;
        const links = [[-9, -4], [-5, -6], [-1, -5], [3, -2]];
        for (const [lx, ly] of links) { g.beginPath(); g.ellipse(cx + lx, cy + ly, 2.6, 1.9, 0.3, 0, Math.PI * 2); g.stroke(); }
        g.lineWidth = 1.5; g.strokeStyle = '#a8b0c0';
        for (const [lx, ly] of links) { g.beginPath(); g.ellipse(cx + lx, cy + ly, 2.6, 1.9, 0.3, 0, Math.PI * 2); g.stroke(); }
        blob(g, cx + 7, cy + 4, 7.4, 7.4, JAIL);
        const grd = g.createRadialGradient(cx + 4.5, cy + 1, 0.5, cx + 7, cy + 4, 6);
        grd.addColorStop(0, '#aab2c2'); grd.addColorStop(0.45, '#5a6272'); grd.addColorStop(1, '#30343e');
        g.fillStyle = grd; g.beginPath(); g.arc(cx + 7, cy + 4, 5.8, 0, Math.PI * 2); g.fill();
      }
    }
  }

  function drawAgaveBeds(g, at, w, h) {
    const mask = canvas(w * S, h * S);
    const m = mask.getContext('2d');
    m.fillStyle = '#000';
    const bed = (x, y) => at(x, y) === '*';
    let any = false;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      any = true;
      const px = x * S, py = y * S;
      for (const [ox, oy] of [[11, 14], [25, 14], [11, 25], [25, 25]]) {
        m.beginPath(); m.arc(px + ox, py + oy, 10.5, 0, Math.PI * 2); m.fill();
      }
      if (bed(x + 1, y)) m.fillRect(px + 12, py + 7, S, S - 12);
      if (bed(x, y + 1)) m.fillRect(px + 4, py + 12, S - 8, S);
    }
    if (!any) return;
    g.globalAlpha = 0.28;
    g.drawImage(tint(mask, '#000'), 2, 4);
    g.globalAlpha = 1;
    const dark = tint(mask, '#4a2c12');
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(dark, ox, oy);
    const soil = canvas(w * S, h * S);
    const lg = soil.getContext('2d');
    lg.drawImage(mask, 0, 0);
    lg.globalCompositeOperation = 'source-in';
    lg.fillStyle = '#9a6c3a';
    lg.fillRect(0, 0, w * S, h * S);
    lg.globalCompositeOperation = 'source-atop';
    const rr = seeded(57);
    for (let i = 0; i < (w * h * S * S) / 22; i++) {
      const t = rr();
      blob(lg, rr() * w * S, rr() * h * S, 1.5 + rr() * 2.4, 1 + rr() * 1.4, t < 0.35 ? '#7c5228' : t < 0.75 ? '#b08048' : '#caa064');
    }
    g.drawImage(soil, 0, 0);
    const list = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const sd = hash(x, y), fr = seeded(sd % 1000 + 9), px = x * S, py = y * S;
      const big = sd % 3;
      if (big) list.push([px + 18 + (fr() - 0.5) * 4, py + 26, 14, sd]);
      else { list.push([px + 11, py + 20, 9.5, sd]); list.push([px + 26, py + 28, 9.5, sd >> 2]); }
      for (let k = 0; k < 2; k++) list.push([px + 6 + fr() * 24, py + 9 + fr() * 22, 0, sd >> k]);
    }
    list.sort((a, b) => a[1] - b[1]);
    const tones = [['#2f6a5a', '#5aa28a', '#a6dcc0'], ['#4a6e2e', '#86a84a', '#cfe08a'], ['#3a5f74', '#6e9cae', '#b8dce4']];
    for (const [x, y, r, sd] of list) {
      const fr = seeded(sd % 1000 + 1);
      if (!r) {
        g.strokeStyle = '#4a2c12'; g.lineWidth = 2.6; g.lineCap = 'round';
        const blades = [-0.5, -0.1, 0.35].map((a) => [x + Math.sin(a) * 9, y - 7 - fr() * 3]);
        for (const [bx, by] of blades) { g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.stroke(); }
        g.strokeStyle = '#e8c878'; g.lineWidth = 1.2;
        for (const [bx, by] of blades) { g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.stroke(); }
        continue;
      }
      const [dk, md, lt] = tones[(sd >> 4) % tones.length];
      const leaves = [];
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i / 8) * Math.PI;
        leaves.push([a, r * (0.95 + 0.35 * Math.abs(Math.sin(a)))]);
      }
      leaves.sort((p, q) => Math.abs(Math.cos(q[0])) - Math.abs(Math.cos(p[0])));
      const leaf = (a, len, wd) => {
        const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len * 1.15 - 1;
        const nx = -Math.sin(a) * wd, ny = Math.cos(a) * wd;
        const mx = x + Math.cos(a) * len * 0.45, my = y + Math.sin(a) * len * 0.5;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx + nx, my + ny, tx, ty); g.quadraticCurveTo(mx - nx, my - ny, x, y); g.closePath();
        return [tx, ty];
      };
      for (const [a, len] of leaves) {
        leaf(a, len, r * 0.42);
        g.strokeStyle = CACT.out; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
        const [tx, ty] = leaf(a, len, r * 0.42);
        const grd = g.createLinearGradient(x, y, tx, ty);
        grd.addColorStop(0, dk); grd.addColorStop(0.6, md); grd.addColorStop(1, lt);
        g.fillStyle = grd; g.fill();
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
    const colors = [['#ff3e66', '#ffc0d0'], ['#ffcc1e', '#fff3a8'], ['#ffffff', '#ffffff'], ['#9a5cff', '#dcc4ff'], ['#ff7e1e', '#ffcc98'], ['#3e8cff', '#b8d8ff'], ['#ff5ec4', '#ffc8ec'], ['#e01e2a', '#ffb0a8'], ['#2ed6c8', '#b8fff4'], ['#c8e83a', '#f4ffa8']];
    const cores = ['#ffc21e', '#fff3a8', '#e8541e', '#ffffff'];
    const flowers = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!bed(x, y)) continue;
      const fr = seeded(hash(x, y) % 1000 + 5);
      const base = hash(x, y) % colors.length;
      for (const [ox, oy] of [[11, 12], [24, 11], [17, 22], [27, 25]].slice(0, 3 + (hash(x, y) % 2))) {
        const [col, hi] = colors[fr() < 0.5 ? base : Math.floor(fr() * colors.length)];
        flowers.push([x * S + ox + (fr() - 0.5) * 4, y * S + oy + (fr() - 0.5) * 4, col, hi, 2.6 + fr() * 1.6, 4 + Math.floor(fr() * 3), cores[Math.floor(fr() * cores.length)]]);
      }
    }
    flowers.sort((a, b) => a[1] - b[1]);
    for (const [fx, fy, col, hi, r, pn, core] of flowers) {
      // лепестки с общим контуром
      g.fillStyle = OUT;
      for (let k = 0; k < pn; k++) {
        const a = (k / pn) * Math.PI * 2 - Math.PI / 2;
        g.beginPath();
        g.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r + 1, 0, Math.PI * 2);
        g.fill();
      }
      for (let k = 0; k < pn; k++) {
        const a = (k / pn) * Math.PI * 2 - Math.PI / 2;
        blob(g, fx + Math.cos(a) * r, fy + Math.sin(a) * r, r, r, col);
        blob(g, fx + Math.cos(a) * r - r * 0.3, fy + Math.sin(a) * r - r * 0.3, r * 0.4, r * 0.35, hi);
      }
      blob(g, fx, fy, r * 0.75, r * 0.75, '#7a4a08');
      blob(g, fx - 0.4, fy - 0.4, r * 0.55, r * 0.55, core);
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
  function drawFence(g, px, py, at, x, y, kind) {
    drawFenceKind(g, px, py, fenceLinks(at, x, y), kind || 'wood', hash(x, y) % 9973 + 1);
  }

  function drawGateSide(g, px, py, broken, wood) {
    const C = wood ? ['#8a5626', '#c08048', '#5e3814'] : ['#6a6e78', '#c8ccd6', '#43464f'];
    const box = (x, y, w, h) => {
      g.fillStyle = OUT; g.fillRect(x - 1, y - 1, w + 2, h + 2);
      g.fillStyle = C[0]; g.fillRect(x, y, w, h);
      g.fillStyle = C[1]; g.fillRect(x, y, 2, h);
      g.fillStyle = C[2]; g.fillRect(x + w - 2, y, 2, h);
    };
    const cap = (y) => {
      g.fillStyle = OUT; g.fillRect(px + 11, y - 1, 14, 6);
      g.fillStyle = C[0]; g.fillRect(px + 12, y, 12, 4);
      g.fillStyle = C[1]; g.fillRect(px + 12, y, 12, 1);
    };
    const post = (foot, h) => { box(px + 13, foot - h, 10, h); cap(foot - h - 3); };
    if (broken) {
      const line = (a, w, c, dx) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(px + a[0] + dx, py + a[1] + dx); g.quadraticCurveTo(px + a[2] + dx, py + a[3] + dx, px + a[4] + dx, py + a[5] + dx); g.stroke(); };
      post(py + 7, 9);
      for (const a of [[5, 14, 9, 19, 7, 26], [28, 12, 31, 18, 27, 24], [23, 27, 28, 29, 32, 27], [11, 11, 7, 10, 4, 7]]) {
        line(a, wood ? 5.5 : 4.5, OUT, 0); line(a, wood ? 3.5 : 2.5, C[0], 0); line(a, 1, C[1], -0.6);
      }
      post(py + 35, 7);
      return;
    }
    blob(g, px + 26, py + 20, 6, 15, 'rgba(0,0,0,0.25)');
    post(py + 6, 14);
    const top = py - 4, len = 34;
    g.fillStyle = OUT; g.fillRect(px + 13, top, 10, len + 1);
    for (let i = 0; i < (wood ? 4 : 6); i++) {
      const st = wood ? 8.5 : 5.7, y = top + 1 + i * st, h = st - 1.5;
      g.fillStyle = C[0]; g.fillRect(px + 14, y, 8, h);
      g.fillStyle = C[1]; g.fillRect(px + 14, y, 8, 1.2);
      g.fillStyle = C[2]; g.fillRect(px + 14, y + h - 1.2, 8, 1.2);
    }
    for (const y of [top + 5, top + len - 9]) {
      g.fillStyle = OUT; g.fillRect(px + 12, y - 1, 12, 5);
      g.fillStyle = wood ? '#a86a34' : '#8b909c'; g.fillRect(px + 13, y, 10, 3);
      g.fillStyle = C[1]; g.fillRect(px + 13, y, 10, 1);
    }
    post(py + 35, 14);
    g.strokeStyle = OUT; g.lineWidth = 4; g.beginPath(); g.arc(px + 18, py + 11, 3.4, Math.PI, 0); g.stroke();
    g.strokeStyle = '#a8acb6'; g.lineWidth = 2; g.beginPath(); g.arc(px + 18, py + 11, 3.4, Math.PI, 0); g.stroke();
    g.fillStyle = OUT; g.fillRect(px + 12, py + 10, 12, 10);
    g.fillStyle = '#e0b020'; g.fillRect(px + 13, py + 11, 10, 8);
    g.fillStyle = '#fff0a0'; g.fillRect(px + 13, py + 11, 10, 1.2);
    g.fillStyle = OUT; g.fillRect(px + 17, py + 13.5, 2, 3.5);
  }

  // Решётка: железные прутья в раме, замок. После взрыва — погнутые прутья.
  function drawGate(g, px, py, at, x, y, broken) {
    // решётка поперёк прохода к другу: друг сверху или снизу — прутья лежат горизонтально
    const horiz = gateHoriz(at, x, y);
    if (!horiz) return drawGateSide(g, px, py, broken, false);
    g.save();
    if (broken) {
      g.fillStyle = 'rgba(30,20,10,0.45)';
      g.beginPath(); g.ellipse(px + S / 2, py + S - 8, 16, 5, 0, 0, Math.PI * 2); g.fill();
      const bar = (pts, w) => {
        const line = () => { g.beginPath(); g.moveTo(px + pts[0], py + pts[1]); g.quadraticCurveTo(px + pts[2], py + pts[3], px + pts[4], py + pts[5]); };
        g.lineCap = 'round';
        line(); g.strokeStyle = OUT; g.lineWidth = w + 2.5; g.stroke();
        line(); g.strokeStyle = '#6a6e78'; g.lineWidth = w; g.stroke();
        g.save(); g.translate(-0.8, -0.8); line(); g.strokeStyle = '#c8ccd6'; g.lineWidth = 1; g.stroke(); g.restore();
      };
      g.fillStyle = OUT; g.fillRect(px + 1, py + 5, 11, 6); g.fillRect(px + S - 13, py + 5, 12, 6);
      g.fillStyle = '#4a4c54'; g.fillRect(px + 2, py + 6, 9, 4); g.fillRect(px + S - 12, py + 6, 10, 4);
      g.fillStyle = '#9a9ea8'; g.fillRect(px + 2, py + 6, 9, 1); g.fillRect(px + S - 12, py + 6, 10, 1);
      bar([5, 10, 2, 18, 6, 26], 3);
      bar([9, 10, 14, 17, 10, 23], 3);
      bar([S - 9, 10, S - 3, 16, S - 6, 24], 3);
      bar([6, 31, 13, 24, 19, 30], 3);
      bar([20, 33, 26, 25, 33, 30], 3);
      g.fillStyle = OUT; g.fillRect(px + 15, py + 26, 7, 4);
      g.fillStyle = '#4a4c54'; g.fillRect(px + 16, py + 27, 5, 2);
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

  const RAFT_LOGS = [
    { top: 2, len: 23, c: ['#6e4218', '#a86f34', '#d09a58'] },
    { top: 0, len: 25, c: ['#7a4c1e', '#ba8142', '#e0ac68'] },
    { top: 1, len: 25, c: ['#683c14', '#9e662c', '#c68e4c'] },
    { top: 3, len: 22, c: ['#744618', '#b07638', '#d8a25e'] },
  ];
  function drawRaftRope(g, x, y, w) {
    g.fillStyle = OUT; g.fillRect(x - 1, y - 1, w + 2, 6);
    g.fillStyle = '#c9a75c'; g.fillRect(x, y, w, 4);
    g.fillStyle = '#f2dc9a'; g.fillRect(x, y, w, 1);
    g.fillStyle = '#7e5c24';
    for (let i = 1; i < w - 1; i += 4) { g.fillRect(x + i, y + 2, 2, 1); g.fillRect(x + i + 1, y + 1, 1, 1); g.fillRect(x + i - 1, y + 3, 1, 1); }
  }
  function drawRaft(g, px, py, inWater) {
    const x0 = px + 1, y0 = py + (inWater ? 5 : 3), lw = 8.5;
    if (inWater) {
      blob(g, px + S / 2, y0 + 25, 18, 5, 'rgba(0,25,60,0.4)');
      g.strokeStyle = 'rgba(225,242,255,0.75)'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(px + S / 2, y0 + 24, 17.5, 5.5, 0, 0.15, Math.PI - 0.15); g.stroke();
    } else blob(g, px + S / 2 + 1, y0 + 28, 17, 4, 'rgba(0,0,0,0.35)');
    RAFT_LOGS.forEach((L, i) => {
      const x = x0 + i * lw, y = y0 + L.top, r = rnd(i * 37 + 11);
      g.fillStyle = OUT;
      g.fillRect(x, y + 1, lw, L.len - 1); g.fillRect(x + 1, y, lw - 2, L.len);
      blob(g, x + lw / 2, y + L.len, lw / 2, 4, OUT);
      g.fillStyle = L.c[0]; g.fillRect(x + 1, y + 1, lw - 2, L.len - 1);
      g.fillStyle = L.c[1]; g.fillRect(x + 1, y + 1, lw - 4, L.len - 1);
      g.fillStyle = L.c[2]; g.fillRect(x + 2, y + 1, 2, L.len - 2);
      for (let k = 0; k < 7; k++) {
        g.fillStyle = k % 2 ? 'rgba(50,25,8,0.45)' : 'rgba(255,225,165,0.4)';
        g.fillRect(x + 1.5 + r() * (lw - 4), y + 2 + r() * (L.len - 8), 1, 2 + r() * 4);
      }
      blob(g, x + lw / 2, y + L.len, lw / 2 - 1, 3, '#e6c084');
      g.strokeStyle = '#99682e'; g.lineWidth = 0.8;
      g.beginPath(); g.ellipse(x + lw / 2, y + L.len, 1.8, 1.4, 0, 0, Math.PI * 2); g.stroke();
    });
    blob(g, x0 + lw * 1.5, y0 + 12.5, 1.8, 2.2, '#5a3210');
    blob(g, x0 + lw * 1.5, y0 + 12.5, 0.8, 1.1, '#9a6a30');
    drawRaftRope(g, x0, y0 + 6, lw * 4);
    drawRaftRope(g, x0, y0 + 16, lw * 4);
    for (const y of [y0 + 8, y0 + 18]) {
      blob(g, x0 + lw * 3, y, 3.6, 3.2, OUT);
      blob(g, x0 + lw * 3, y, 2.6, 2.2, '#dcbc70');
      g.fillStyle = '#fff0bc'; g.fillRect(x0 + lw * 3 - 1.5, y - 1.5, 2, 1);
    }
    if (inWater) {
      g.fillStyle = 'rgba(70,140,200,0.45)';
      RAFT_LOGS.forEach((L, i) => g.fillRect(x0 + i * lw + 1, y0 + L.top + L.len + 1, lw - 2, 2));
      g.fillStyle = 'rgba(240,250,255,0.85)';
      g.fillRect(x0 + 1, y0 + 28, 6, 1); g.fillRect(x0 + 13, y0 + 30, 8, 1); g.fillRect(x0 + 26, y0 + 28, 6, 1);
    }
  }

  const LOG_H = 18;
  function hedgeNudge(at, x, y) {
    const l = at(x - 1, y) === 'H', r = at(x + 1, y) === 'H';
    return l === r ? 0 : l ? 4 : -4;
  }
  function logEnd(g, cx, cy, rx, ry) {
    blob(g, cx, cy, rx + 1, ry + 1, OUT);
    blob(g, cx, cy, rx, ry, '#e0b878');
    g.strokeStyle = '#9a6a30'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(cx, cy, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2); g.stroke();
    blob(g, cx, cy, rx * 0.22, ry * 0.22, '#9a6a30');
  }
  function logBody(g, x, y, w, h, seed, wet) {
    const grd = g.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, '#9a6630');
    grd.addColorStop(0.25, '#bd874a');
    grd.addColorStop(0.6, '#8a5826');
    grd.addColorStop(1, '#5a3614');
    g.fillStyle = grd;
    g.fillRect(x, y, w, h);
    const r = rnd(seed % 9973 + 1);
    for (let i = 0; i < w / 2.4; i++) {
      const a = r() * Math.max(1, w - 7), c = 2 + r() * (h - 5), n = 3 + r() * 5;
      g.fillStyle = i % 3 ? 'rgba(50,25,8,0.5)' : 'rgba(255,220,160,0.35)';
      g.fillRect(x + a, y + c, n, 1);
    }
    if (wet) { g.fillStyle = 'rgba(30,80,140,0.35)'; g.fillRect(x, y + h - 5, w, 5); }
  }
  function logFoam(g, x, y, n, seed) {
    const r = rnd(seed % 9973 + 3);
    for (let i = 0; i < n - 3; i += 6 + r() * 4) {
      const k = Math.min(3 + r() * 4, n - i);
      g.fillStyle = r() < 0.6 ? 'rgba(235,248,255,0.85)' : 'rgba(190,225,250,0.6)';
      g.fillRect(x + i, y + (r() < 0.5 ? 0 : 1), k, 1);
    }
  }

  const LOG_WATER = 'WkuhIJMNDrqK{}';
  const logLand = (c) => c !== 'H' && c !== '/' && c !== 'B' && !LOG_WATER.includes(c);
  const BRIDGE_H = 27;
  function drawLogBridge(g, px, py, at, x, y) {
    const side = (d) => {
      const c = at(x + d, y);
      return c === 'B' ? 'join' : c === 'H' ? 'hedge' : logLand(c) ? 'bank' : 'end';
    };
    const PAD = { join: 0, bank: 1, end: 2, hedge: 9 };
    const s0 = side(-1), s1 = side(1), H = BRIDGE_H;
    const x0 = px + PAD[s0], x1 = px + S - PAD[s1], y0 = py + 4, w = x1 - x0;
    const rl = s0 === 'join' ? 0 : 5, rr = s1 === 'join' ? 0 : 5;
    const shape = (k) => {
      const l = x0 + (rl ? k : 0), r = x1 - (rr ? k : 0);
      g.beginPath();
      g.roundRect(l, y0 + k, r - l, H - k * 2, [Math.max(0, rl - k), Math.max(0, rr - k), Math.max(0, rr - k), Math.max(0, rl - k)]);
    };
    g.fillStyle = 'rgba(10,40,85,0.35)';
    g.fillRect(x0 + (rl ? 3 : 0), y0 + H - 2, w - (rl ? 3 : 0) - (rr ? 3 : 0), 4);
    g.fillStyle = '#3b2712'; shape(0); g.fill();
    g.save();
    shape(1); g.clip();
    const grd = g.createLinearGradient(0, y0, 0, y0 + H);
    grd.addColorStop(0, '#5f4526');
    grd.addColorStop(0.22, '#83623a');
    grd.addColorStop(0.5, '#947046');
    grd.addColorStop(0.78, '#7b5a34');
    grd.addColorStop(1, '#4c4433');
    g.fillStyle = grd; g.fillRect(x0, y0, w, H);
    for (let j = 0; j < 7; j++) {
      const r = rnd(hash(x, y) % 9973 + j * 31 + 1);
      const ly = y0 + 3 + j * 3.4;
      for (let sx = px - r() * 8; sx < px + S;) {
        const n = 6 + r() * 12;
        g.fillStyle = r() < 0.7 ? 'rgba(50,30,12,0.45)' : 'rgba(215,180,125,0.28)';
        g.fillRect(sx, Math.round(ly + (r() < 0.3 ? 1 : 0)), n, 1);
        sx += n + 2 + r() * 5;
      }
    }
    const r = rnd(hash(x, y) % 9973 + 77);
    const kx = px + 10 + r() * 16, ky = y0 + 8 + r() * 11;
    blob(g, kx, ky, 3.2, 2, 'rgba(50,30,12,0.6)');
    blob(g, kx, ky, 1.6, 1, '#8a683e');
    g.fillStyle = 'rgba(45,100,155,0.3)';
    g.fillRect(x0, y0, w, 2); g.fillRect(x0, y0 + H - 4, w, 4);
    g.restore();
    const f = rnd(hash(x, y) % 9973 + 5);
    g.fillStyle = 'rgba(205,230,250,0.5)';
    for (let i = x0 + 4; i < x1 - 8; i += 9 + f() * 6) g.fillRect(i, y0 + H + (f() < 0.5 ? 0 : 1), 3 + f() * 4, 1);
  }

  function drawLog(g, px, py, inWater, hollow) {
    const x0 = px + 4, len = 24, y0 = py + 9, cy = y0 + LOG_H / 2;
    if (inWater) {
      g.fillStyle = 'rgba(0,25,60,0.35)'; g.fillRect(x0, y0 + LOG_H, len + 2, 4);
      logFoam(g, x0 - 1, y0 + LOG_H + 1, len + 4, 5);
    } else shadow(g, px + S / 2, py + S - 6, 14);
    logBody(g, x0, y0, len, LOG_H, 7, inWater);
    g.fillStyle = OUT;
    g.fillRect(x0, y0 - 1, len, 1.5); g.fillRect(x0, y0 + LOG_H - 0.5, len, 1.5); g.fillRect(x0 - 0.5, y0, 1.5, LOG_H);
    logEnd(g, x0 + len, cy, 4, LOG_H / 2);
    if (hollow) blob(g, x0 + len, cy, 3, LOG_H / 2 - 2.5, '#1a0e06');
  }

  function drawCoin(g, px, py) {
    const cx = px + S / 2, cy = py + S / 2;
    if (!flatItem) shadow(g, cx, py + S - 7, 7);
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
    if (!flatItem) shadow(g, cx, py + S - 7, 8);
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


  function shard(g, x, y, a, len = 5) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#f2d69c';
    g.strokeStyle = OUT;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, -3);
    g.lineTo(len, -1.5);
    g.lineTo(len * 0.45, 0);
    g.lineTo(len * 0.9, 2);
    g.lineTo(0, 3);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  function chip(g, x, y, a, w = 4, h = 1.6, col = '#e8c88a') {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = OUT;
    g.fillRect(-w / 2 - 0.8, -h / 2 - 0.8, w + 1.6, h + 1.6);
    g.fillStyle = col;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.restore();
  }

  function drawBrokenBranch(g, px, py, seed = 1) {
    const r = seeded(seed % 997 + 3);
    g.save();
    g.translate(px, py);
    shadow(g, 18, 28, 16);
    const L = [[3, 25], [9, 22.5], [15, 23.5], [18.5, 21]];
    const R = [[21, 15], [25, 17.5], [30, 16.5], [34, 19]];
    stick(g, [[11, 23], [12, 16], [15, 11]], 2.5);
    leaf(g, 15, 11, -0.7);
    leaf(g, 12.5, 15.5, 2.6);
    stick(g, L, 6);
    stick(g, R, 5.5);
    blob(g, 7, 22.5, 1.6, 1.4, '#3e2208');
    blob(g, 28, 16.5, 1.4, 1.2, '#3e2208');
    shard(g, 18.5, 21, -0.5, 6);
    shard(g, 21, 15, Math.PI + 0.6, 5);
    blob(g, 21.5, 15.5, 2, 2.6, '#f2d69c');
    for (let i = 0; i < 5; i++) chip(g, 16 + r() * 12, 25 + r() * 6, r() * 3, 3 + r() * 2);
    chip(g, 24, 23, 0.4, 2.5, 1.4, '#c89a5a');
    g.restore();
  }

  function drawBrokenBrick(g, px, py, nb, pal) {
    const P = pal || PAL;
    const c = P.brick;
    const cv = canvas(S, S);
    const cg = cv.getContext('2d');
    drawBrick(cg, 0, 0, 1, P, { x: nb.x, y: nb.y, l: nb.l, r: nb.r, u: false, d: nb.d });
    const r = seeded((nb.x * 31 + nb.y * 17) % 997 + 11);
    const top = [[0, nb.l ? 0 : 12], [6, nb.l ? 4 : 14], [11, 15 + r() * 3], [16, 12], [21, 21 + r() * 3], [27, 18], [31, nb.r ? 6 : 15], [S, nb.r ? 0 : 13]];
    const edge = () => {
      cg.beginPath();
      top.forEach(([x, y], i) => (i ? cg.lineTo(x, y) : cg.moveTo(x, y)));
    };
    cg.globalCompositeOperation = 'destination-in';
    cg.fillStyle = '#000';
    edge();
    cg.lineTo(S, S); cg.lineTo(0, S); cg.closePath();
    cg.fill();
    cg.globalCompositeOperation = 'source-over';
    cg.save();
    edge();
    cg.lineTo(S, S); cg.lineTo(0, S); cg.closePath();
    cg.clip();
    cg.lineJoin = 'round';
    edge(); cg.strokeStyle = c[3]; cg.lineWidth = 6; cg.globalAlpha = 0.55; cg.stroke();
    cg.globalAlpha = 1;
    cg.fillStyle = 'rgba(0,0,0,0.55)';
    cg.fillRect(13, 22, 7, 5);
    cg.fillRect(4, 28, 5, 4);
    cg.fillStyle = 'rgba(0,0,0,0.3)';
    cg.fillRect(13, 22, 7, 2);
    cg.restore();
    edge(); cg.strokeStyle = OUT; cg.lineWidth = 2; cg.stroke();
    g.save();
    g.globalAlpha = 0.3;
    g.drawImage(cv, px + 2, py + 3);
    g.restore();
    g.drawImage(cv, px, py);
    const piece = (x, y, w, h, a) => {
      g.save();
      g.translate(px + x, py + y);
      g.rotate(a);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillRect(-w / 2 + 1, -h / 2 + 2, w, h);
      g.fillStyle = OUT;
      g.fillRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2);
      g.fillStyle = c[0];
      g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = c[1];
      g.fillRect(-w / 2, -h / 2, w, 2);
      g.fillStyle = c[3];
      g.fillRect(-w / 2 + 1, h / 2 - 2, 2, 1);
      g.restore();
    };
    piece(9, S + 1, 9, 5, 0.25);
    piece(22, S + 3, 6, 4, -0.4);
    piece(29, S - 1, 5, 4, 0.7);
    piece(17, 13, 6, 4, -0.2);
    g.fillStyle = c[3];
    g.fillRect(px + 14, py + S + 5, 2, 1);
    g.fillRect(px + 26, py + S - 3, 1, 1);
  }

  const WOODS = {
    wood: { post: ['#7a4a1c', '#a86e34', '#c99358'], rail: ['#9a5f26', '#c4874a'] },
    planks: { post: ['#6e5a44', '#94785a', '#b8a080'], rail: ['#8a7458', '#ab9474'] },
  };

  function fenceToDoor(at, x, y) {
    const seen = new Set([x + ',' + y]);
    const todo = [[x, y]];
    while (todo.length) {
      const [cx, cy] = todo.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, c = at(nx, ny);
        if ('UVДЩЪЫ'.includes(c)) return true;
        const k = nx + ',' + ny;
        if (c === 'f' && !seen.has(k)) { seen.add(k); todo.push([nx, ny]); }
      }
    }
    return false;
  }

  function fenceLinks(at, x, y) {
    const f = (c) => c === 'f' || c === 'G' || c === 'X' || c === 'j' || c === 't' || 'UVДЩЪЫ'.includes(c || ' ');
    return { l: f(at(x - 1, y)), r: f(at(x + 1, y)), u: f(at(x, y - 1)), d: f(at(x, y + 1)) };
  }

  function grain(g, x0, y0, w, h, vert, seed) {
    const r = seeded(seed);
    g.strokeStyle = 'rgba(50,25,8,0.45)';
    g.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      if (vert) { const gx = x0 + 1.5 + r() * (w - 3); const gy = y0 + r() * h * 0.5; g.moveTo(gx, gy); g.lineTo(gx, gy + 4 + r() * 8); }
      else { const gy = y0 + 1.5 + r() * (h - 3); const gx = x0 + r() * w * 0.6; g.moveTo(gx, gy); g.lineTo(gx + 4 + r() * 9, gy); }
      g.stroke();
    }
  }

  function board(g, x0, y0, w, h, col, vert, seed) {
    g.fillStyle = col[0];
    g.fillRect(x0, y0, w, h);
    g.fillStyle = col[1];
    if (vert) g.fillRect(x0, y0, 1.5, h); else g.fillRect(x0, y0, w, 1.5);
    grain(g, x0, y0, w, h, vert, seed);
    g.strokeStyle = OUT;
    g.lineWidth = 1;
    g.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);
  }

  function staple(g, x, y, vert) {
    g.fillStyle = OUT;
    if (vert) g.fillRect(x - 3.5, y - 1.5, 7, 4); else g.fillRect(x - 1.5, y - 3.5, 4, 7);
    g.fillStyle = '#b0562a';
    if (vert) g.fillRect(x - 2.5, y - 0.5, 5, 2); else g.fillRect(x - 0.5, y - 2.5, 2, 5);
    g.fillStyle = '#e08a4a';
    if (vert) g.fillRect(x - 2.5, y - 0.5, 2, 1); else g.fillRect(x - 0.5, y - 2.5, 1, 2);
  }

  function mesh(g, x0, y0, w, h) {
    g.save();
    g.beginPath();
    g.rect(x0, y0, w, h);
    g.clip();
    g.fillStyle = 'rgba(20,24,32,0.18)';
    g.fillRect(x0, y0, w, h);
    for (const [col, off] of [['rgba(10,12,18,0.7)', 1], ['#a8b2c0', 0]]) {
      g.strokeStyle = col;
      g.lineWidth = 1;
      g.beginPath();
      for (let k = -h; k < w + h; k += 5) {
        g.moveTo(x0 + k + off, y0 + off); g.lineTo(x0 + k + h + off, y0 + h + off);
        g.moveTo(x0 + k + off, y0 + h + off); g.lineTo(x0 + k + h + off, y0 + off);
      }
      g.stroke();
    }
    g.restore();
  }

  function pipe(g, x0, y0, w, h, vert) {
    g.fillStyle = OUT;
    g.fillRect(x0 - 1, y0 - 1, w + 2, h + 2);
    g.fillStyle = '#5c6270';
    g.fillRect(x0, y0, w, h);
    g.fillStyle = '#b8c0cc';
    if (vert) g.fillRect(x0, y0, 1, h); else g.fillRect(x0, y0, w, 1);
  }

  function ironRoom(g, p, part, open) {
    const x0 = p.x * S + 3, x1 = (p.x + p.w) * S - 3, w = x1 - x0, mx = (x0 + x1) / 2, floor = (p.y + p.h) * S - 7, top = p.y * S - (p.h === 1 ? 6 : 2);
    const dx = p.gx * S, dy = p.gy * S, low = p.gy === p.y + p.h - 1;
    const side = !p.core.some((c) => c[0] === p.gx && c[1] !== p.gy) ? (p.gx === p.x ? -1 : 1) : 0;
    const roof = (x) => { const e = Math.min(x - x0, x1 - x, 14) / 14; return top + 10 - Math.sin(e * Math.PI / 2) * 8; };
    const dome = () => { g.moveTo(x0, floor); g.lineTo(x0, top + 10); g.quadraticCurveTo(x0 + 2, top + 2, x0 + 14, top + 2); g.lineTo(x1 - 14, top + 2); g.quadraticCurveTo(x1 - 2, top + 2, x1, top + 10); g.lineTo(x1, floor); };
    if (part === 'back') {
      blob(g, mx + 1, floor + 5, w / 2 + 3, 5, 'rgba(0,0,0,0.26)');
      g.fillStyle = OUT; g.beginPath(); g.roundRect(x0 - 2, floor - 1, w + 4, 8, 3); g.fill();
      g.fillStyle = '#9a968a'; g.beginPath(); g.roundRect(x0 - 1, floor, w + 2, 6, 2); g.fill();
      g.fillStyle = '#c8c4b6'; g.fillRect(x0 + 1, floor + 1, w - 2, 1);
      g.beginPath(); dome(); g.closePath();
      const q = g.createLinearGradient(0, top, 0, floor); q.addColorStop(0, '#3a322a'); q.addColorStop(1, '#5e5242');
      g.fillStyle = q; g.fill();
      return;
    }
    const n = Math.round((w - 3) / 8), hole = (x) => open && x > dx - 1 && x < dx + S;
    for (let i = 0; i <= n; i++) {
      const bx = x0 + i * (w - 3) / n, by = roof(bx + 1);
      if (hole(bx)) continue;
      g.fillStyle = OUT; g.fillRect(bx - 0.5, by, 3, floor - by);
      g.fillStyle = '#7a7e88'; g.fillRect(bx, by, 2, floor - by);
      g.fillStyle = '#d4d8e0'; g.fillRect(bx, by, 1, floor - by);
    }
    g.lineCap = 'butt';
    const arch = () => { g.beginPath(); g.moveTo(x0, top + 10); g.quadraticCurveTo(x0 + 2, top + 2, x0 + 14, top + 2); g.lineTo(x1 - 14, top + 2); g.quadraticCurveTo(x1 - 2, top + 2, x1, top + 10); };
    arch(); g.strokeStyle = OUT; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#8a8e98'; g.lineWidth = 2; g.stroke();
    const rim = (yy, a, b) => { if (b - a < 3) return; g.fillStyle = OUT; g.fillRect(a - 2, yy - 2, b - a + 4, 5); g.fillStyle = '#6a6e78'; g.fillRect(a - 1, yy - 1, b - a + 2, 3); g.fillStyle = '#b8bcc6'; g.fillRect(a - 1, yy - 1, b - a + 2, 1); };
    for (const yy of [top + 11, floor - 2]) { if (open && !side && (yy > dy || !low)) { rim(yy, x0, dx); rim(yy, dx + S, x1); } else rim(yy, x0, x1); }
    g.beginPath(); g.arc(mx, top - 2, 3.5, 0, Math.PI * 2); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#a0a4ae'; g.lineWidth = 1.5; g.stroke();
    if (open) return;
    const lx = side ? (side < 0 ? x0 : x1) : dx + S / 2, ly = side ? Math.min(floor - 8, dy + S / 2) : low ? floor - 3 : top + 4;
    g.beginPath(); g.arc(lx, ly - 1, 3.5, Math.PI, 0); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#c09018'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = OUT; g.beginPath(); g.roundRect(lx - 5.5, ly - 1.5, 11, 9, 2); g.fill();
    g.fillStyle = '#f0c030'; g.beginPath(); g.roundRect(lx - 4.5, ly - 0.5, 9, 7, 1.5); g.fill();
    g.fillStyle = '#fff0a0'; g.fillRect(lx - 3.5, ly, 3, 1);
    g.fillStyle = OUT; g.fillRect(lx - 0.5, ly + 2, 1.5, 3);
  }
  function bigCage(g, p, part, open) {
    if (!p.vip) return ironRoom(g, p, part, open);
    const V = p.vip, C = p.family ? ['#d8407c', '#ff9cc4', '#7c1840'] : p.steel ? ['#5a6675', '#97a5b6', '#2c343f'] : V ? ['#8a3aa8', '#cc7ae8', '#4e1a68'] : ['#a86a34', '#d09a58', '#6e4218'], W0 = p.w * S, x0 = p.x * S + 2, x1 = x0 + W0 - 4, y1 = (p.y + p.h) * S - 2, y0 = p.y * S + 1 - (p.h === 1 ? 16 : 0), w = x1 - x0;
    const beam = (y, h, sd) => {
      g.fillStyle = OUT; g.beginPath(); g.roundRect(x0 - 3, y - 1.5, w + 6, h + 3, 4); g.fill();
      const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, C[1]); q.addColorStop(0.45, C[0]); q.addColorStop(1, C[2]);
      g.fillStyle = q; g.beginPath(); g.roundRect(x0 - 1.5, y, w + 3, h, 3); g.fill();
      grain(g, x0 + 4, y + 2, w - 8, h - 3, false, sd);
      for (const x of [x0 + 5, x1 - 5]) { blob(g, x, y + h / 2, 2.8, 2.8, OUT); blob(g, x, y + h / 2, 1.8, 1.8, V ? '#ffd84a' : '#d4d8e0'); }
    };
    const dx = p.gx * S, dy = p.gy * S;
    if (part === 'back') {
      blob(g, (x0 + x1) / 2 + 3, y1 + 3, w / 2 + 5, 7, 'rgba(0,0,0,0.32)');
      const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#1e1410'); q.addColorStop(0.55, '#3a271a'); q.addColorStop(0.56, '#7a5630'); q.addColorStop(1, '#94693a');
      g.fillStyle = q; g.fillRect(x0, y0 + 6, w, y1 - y0 - 8);
      g.strokeStyle = 'rgba(30,14,4,0.45)'; g.lineWidth = 1;
      for (let x = x0 + 14; x < x1 - 4; x += 14) { g.beginPath(); g.moveTo(x, y0 + (y1 - y0) * 0.58); g.lineTo((x - (x0 + x1) / 2) * 1.08 + (x0 + x1) / 2, y1 - 4); g.stroke(); }
      return;
    }
    const bars = [x0];
    for (let x = p.x * S + 11; x < x1 - 9; x += 12) bars.push(x);
    bars.push(x1 - 3);
    for (const x of bars) {
      if (open && x > Math.min(...p.core.map((c) => c[0] * S)) - 1 && x < Math.max(...p.core.map((c) => c[0] * S)) + S - 2) continue;
      if (p.steel && !p.family) {
        g.fillStyle = OUT; g.fillRect(x - 2.5, y0 + 8, 8, y1 - y0 - 14);
        const q = g.createLinearGradient(x - 1.5, 0, x + 4.5, 0); q.addColorStop(0, '#c4d0dc'); q.addColorStop(0.45, '#7d8a99'); q.addColorStop(1, '#3a434f');
        g.fillStyle = q; g.fillRect(x - 1.5, y0 + 8, 6, y1 - y0 - 14);
        continue;
      }
      g.fillStyle = OUT; g.fillRect(x - 1, y0 + 8, 5, y1 - y0 - 14);
      g.fillStyle = V ? '#d8960c' : '#8d95a2'; g.fillRect(x, y0 + 8, 3, y1 - y0 - 14);
      g.fillStyle = V ? '#fff0a0' : '#eef2f6'; g.fillRect(x, y0 + 8, 1.2, y1 - y0 - 14);
    }
    const cx = V && p.gy === p.y && p.w > 2 ? x0 + 20 : (x0 + x1) / 2;
    if (p.family) {
      for (const [a, b, k] of [[-20, -3, 0.62], [20, -3, 0.62], [0, -6, 1]]) {
        g.save(); g.translate(cx + a, y0 + b); g.scale(k, k); g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-20, -4, -12, -17, 0, -7); g.bezierCurveTo(12, -17, 20, -4, 0, 9); g.closePath();
        const q = g.createLinearGradient(0, -14, 0, 9); q.addColorStop(0, '#ff9a9a'); q.addColorStop(1, '#d81c3c'); g.fillStyle = q; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); blob(g, -5, -6, 2.6, 1.8, 'rgba(255,255,255,0.8)'); g.restore();
      }
    } else if (V) {
      g.beginPath(); g.moveTo(cx - 13, y0 + 1); g.lineTo(cx - 15, y0 - 11); g.lineTo(cx - 7, y0 - 5); g.lineTo(cx, y0 - 15); g.lineTo(cx + 7, y0 - 5); g.lineTo(cx + 15, y0 - 11); g.lineTo(cx + 13, y0 + 1); g.closePath();
      const q = g.createLinearGradient(0, y0 - 15, 0, y0); q.addColorStop(0, '#fff0a0'); q.addColorStop(0.5, '#ffc82a'); q.addColorStop(1, '#c8820c'); g.fillStyle = q; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
      for (const [a, b, c] of [[-15, -12, '#ffd84a'], [0, -16, '#ff5a5a'], [15, -12, '#ffd84a']]) { blob(g, cx + a, y0 + b, 3.2, 3.2, OUT); blob(g, cx + a, y0 + b, 2, 2, c); }
    } else { g.beginPath(); g.arc(cx, y0, 7, Math.PI, 0); g.strokeStyle = OUT; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#a4acb8'; g.lineWidth = 3; g.stroke(); }
    beam(y0, 9, 3);
    const low = p.gy === p.y + p.h - 1;
    if (!(open && low)) beam(y1 - 8, 9, 5);
    else for (const [a, b] of [[x0, dx], [dx + S, x1]]) if (b - a > 6) board(g, a - 1, y1 - 8, b - a + 1, 9, C, false, 5);
    if (open) {
      const r = (a, b, c, d, e, f) => { g.beginPath(); g.moveTo(dx + a, dy + b); g.quadraticCurveTo(dx + c, dy + d, dx + e, dy + f); g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#a4acb8'; g.lineWidth = 2.6; g.stroke(); };
      r(3, 8, -3, 16, 5, 24); r(33, 8, 39, 16, 31, 26);
      return;
    }
    const side = !p.core.some((c) => c[0] === p.gx && c[1] !== p.gy) ? (p.gx === p.x ? -1 : 1) : 0;
    if (side) {
      const ex = side < 0 ? x0 - 2 : x1 + 2, ey = Math.min(y1 - 22, dy + S - 24);
      g.fillStyle = OUT; g.fillRect(ex - 4, ey - 4, 8, 5); g.fillStyle = '#8d95a2'; g.fillRect(ex - 3, ey - 3, 6, 3);
      const lx = ex + side * 3;
      g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, ey - 2); g.lineTo(lx, ey + 6); g.strokeStyle = OUT; g.lineWidth = 4.4; g.stroke(); g.strokeStyle = '#d4dae2'; g.lineWidth = 2; g.stroke();
      g.fillStyle = OUT; g.beginPath(); g.roundRect(lx - 4, ey + 4, 8, 13, 2.5); g.fill();
      g.fillStyle = '#c8960f'; g.beginPath(); g.roundRect(lx - 2.6, ey + 5.4, 5.2, 10.2, 1.5); g.fill();
      g.fillStyle = '#ffe070'; g.fillRect(side < 0 ? lx - 2.6 : lx + 0.8, ey + 6, 1.8, 9);
      return;
    }
    const lx = dx + S / 2, ly = low ? y1 - 8 : y0 + 3;
    g.strokeStyle = OUT; g.lineWidth = 4.4; g.beginPath(); g.arc(lx, ly - 1, 4.2, Math.PI, 0); g.stroke();
    g.strokeStyle = '#d4dae2'; g.lineWidth = 2; g.stroke();
    g.fillStyle = OUT; g.beginPath(); g.roundRect(lx - 7.5, ly - 2, 15, 11.5, 3); g.fill();
    g.fillStyle = '#f0c030'; g.beginPath(); g.roundRect(lx - 6, ly - 0.5, 12, 8.5, 2); g.fill();
    g.fillStyle = '#fff0a0'; g.fillRect(lx - 5, ly, 10, 1.4);
    g.fillStyle = OUT; g.fillRect(lx - 1, ly + 2, 2, 4);
    if (p.steel) steelLock(g, dx + 18, ly - 6);
  }
  function steelLock(g, x, y) {
    g.fillStyle = OUT; g.beginPath(); g.roundRect(x - 11, y - 4, 22, 23, 4); g.fill();
    const q = g.createLinearGradient(0, y - 3, 0, y + 18); q.addColorStop(0, '#dfe7ef'); q.addColorStop(1, '#76838f');
    g.fillStyle = q; g.beginPath(); g.roundRect(x - 9.5, y - 2.5, 19, 20, 3); g.fill();
    Komiks.art.keg(g, x, y + 16, 0.36);
    for (const [a, b] of [[-7.5, -0.5], [7.5, -0.5], [-7.5, 15.5], [7.5, 15.5]]) blob(g, x + a, y + b, 1.1, 1.1, OUT);
  }
  function drawFenceKind(g, px, py, link, kind, seed = 1) {
    const cx = px + S / 2, cy = py + S / 2;
    shadow(g, cx + 2, py + S - 3, 10);
    if (window.Biomy && Biomy.has(kind)) return Biomy.fence(g, px, py, link, kind);
    if (kind === 'metal') {
      if (link.l) { mesh(g, px, cy - 13, S / 2, 20); pipe(g, px, cy - 14, S / 2, 3); }
      if (link.r) { mesh(g, cx, cy - 13, S / 2, 20); pipe(g, cx, cy - 14, S / 2, 3); }
      if (link.u) { mesh(g, cx - 4, py - 2, 8, S / 2 + 2); pipe(g, cx - 5, py - 2, 2, S / 2 + 2, true); pipe(g, cx + 3, py - 2, 2, S / 2 + 2, true); }
      if (link.d) { mesh(g, cx - 4, cy, 8, S / 2 + 2); pipe(g, cx - 5, cy, 2, S / 2 + 2, true); pipe(g, cx + 3, cy, 2, S / 2 + 2, true); }
      const grd = g.createLinearGradient(cx - 3.5, 0, cx + 3.5, 0);
      grd.addColorStop(0, '#9aa2b0');
      grd.addColorStop(0.35, '#d6dce6');
      grd.addColorStop(1, '#4a4f5c');
      g.fillStyle = OUT;
      g.fillRect(cx - 4.5, cy - 16, 9, 28);
      g.fillStyle = grd;
      g.fillRect(cx - 3.5, cy - 15, 7, 26);
      g.fillStyle = 'rgba(0,0,0,0.3)';
      g.fillRect(cx - 3.5, cy + 6, 7, 5);
      blob(g, cx, cy - 16, 5, 3.2, OUT);
      blob(g, cx, cy - 16, 4, 2.4, '#7a8290');
      blob(g, cx - 1, cy - 17, 1.8, 1, '#e6eaf0');
      return;
    }
    const W = WOODS[kind] || WOODS.wood;
    const plank = kind === 'planks';
    if (plank) {
      if (link.l) { board(g, px, cy - 11, S / 2, 7, W.rail, false, seed + 1); board(g, px, cy - 2, S / 2, 7, W.rail, false, seed + 2); }
      if (link.r) { board(g, cx, cy - 12, S / 2, 7, W.rail, false, seed + 3); board(g, cx, cy - 1, S / 2, 7, W.rail, false, seed + 4); }
      if (link.u) { board(g, cx - 8, py - 2, 6, S / 2 + 2, W.rail, true, seed + 5); board(g, cx + 2, py - 2, 6, S / 2 + 2, W.rail, true, seed + 6); }
      if (link.d) { board(g, cx - 8, cy, 6, S / 2 + 2, W.rail, true, seed + 7); board(g, cx + 2, cy, 6, S / 2 + 2, W.rail, true, seed + 8); }
    } else {
      if (link.l) { board(g, px, cy - 9, S / 2, 5, W.rail, false, seed + 1); board(g, px, cy + 1, S / 2, 5, W.rail, false, seed + 2); }
      if (link.r) { board(g, cx, cy - 9, S / 2, 5, W.rail, false, seed + 3); board(g, cx, cy + 1, S / 2, 5, W.rail, false, seed + 4); }
      if (link.u) { board(g, cx - 8, py - 2, 5, S / 2 + 2, W.rail, true, seed + 5); board(g, cx + 3, py - 2, 5, S / 2 + 2, W.rail, true, seed + 6); }
      if (link.d) { board(g, cx - 8, cy, 5, S / 2 + 2, W.rail, true, seed + 7); board(g, cx + 3, cy, 5, S / 2 + 2, W.rail, true, seed + 8); }
    }
    const [p0, p1, p2] = W.post;
    g.fillStyle = OUT;
    if (plank) {
      g.beginPath();
      g.moveTo(cx - 6, cy + 12); g.lineTo(cx - 6, cy - 13); g.lineTo(cx, cy - 20); g.lineTo(cx + 6, cy - 13); g.lineTo(cx + 6, cy + 12);
      g.closePath(); g.fill();
      g.fillStyle = p0;
      g.beginPath();
      g.moveTo(cx - 4.5, cy + 10.5); g.lineTo(cx - 4.5, cy - 12.5); g.lineTo(cx, cy - 18); g.lineTo(cx + 4.5, cy - 12.5); g.lineTo(cx + 4.5, cy + 10.5);
      g.closePath(); g.fill();
      g.fillStyle = p1;
      g.fillRect(cx - 4.5, cy - 12, 2.5, 22);
      g.fillStyle = p2;
      g.beginPath(); g.moveTo(cx - 4.5, cy - 12.5); g.lineTo(cx, cy - 18); g.lineTo(cx, cy - 13); g.closePath(); g.fill();
      grain(g, cx - 4, cy - 10, 8, 20, true, seed + 9);
      if (link.l) { staple(g, cx - 5, cy - 7.5, false); staple(g, cx - 5, cy + 1.5, false); }
      if (link.r) { staple(g, cx + 5, cy - 8.5, false); staple(g, cx + 5, cy + 2.5, false); }
      if (link.u || link.d) staple(g, cx, cy - 4, true);
    } else {
      g.fillRect(cx - 6, cy - 16, 12, 28);
      g.fillStyle = p0;
      g.fillRect(cx - 4.5, cy - 15, 9, 26);
      g.fillStyle = p1;
      g.fillRect(cx - 4.5, cy - 15, 3, 26);
      grain(g, cx - 4, cy - 12, 8, 22, true, seed + 9);
      blob(g, cx, cy - 15.5, 6, 3.3, OUT);
      blob(g, cx, cy - 15.5, 4.8, 2.4, p2);
      g.strokeStyle = '#9a6a30';
      g.lineWidth = 1;
      g.beginPath(); g.ellipse(cx, cy - 15.5, 2.4, 1.1, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#3a3c42';
      if (link.l || link.r) { g.fillRect(cx - 1, cy - 7.5, 2, 2); g.fillRect(cx - 1, cy + 2.5, 2, 2); }
    }
  }

  function gateHoriz(at, x, y) {
    const isFriend = Game.isFriend;
    const bar = (c) => !!c && ('fGXjtUVДЩЪЫH'.includes(c) || (!PATH.includes(c) && !GRASS.includes(c) && c !== 'W' && c !== ' '));
    const lr = (bar(at(x - 1, y)) ? 1 : 0) + (bar(at(x + 1, y)) ? 1 : 0);
    const ud = (bar(at(x, y - 1)) ? 1 : 0) + (bar(at(x, y + 1)) ? 1 : 0);
    if (lr !== ud) return lr > ud;
    return isFriend(at(x, y - 1)) || isFriend(at(x, y + 1));
  }

  function drawWoodGate(g, px, py, at, x, y, broken) {
    const horiz = at ? gateHoriz(at, x, y) : true;
    if (!horiz) return drawGateSide(g, px, py, broken, true);
    g.save();
    const col = ['#8a5626', '#c08048', '#5e3814'];
    if (broken) {
      g.fillStyle = 'rgba(30,20,10,0.5)';
      g.beginPath(); g.ellipse(px + S / 2, py + S - 9, 16, 5.5, 0, 0, Math.PI * 2); g.fill();
      for (const [bx, len, h] of [[2, 9, 3], [11, 5, 4], [21, 8, 2], [30, 4, 4]]) {
        board(g, px + bx, py + 4, 5, len, col, true, bx);
        shard(g, px + bx + 2.5, py + 4 + len, Math.PI / 2, h + 2);
      }
      const r = seeded(x * 7 + y * 13 + 5);
      stick(g, [[px + 3, py + 27], [px + 15, py + 23]], 4.5, ['#8a5626', '#5e3814', '#c08048']);
      stick(g, [[px + 21, py + 30], [px + 33, py + 25]], 4, ['#8a5626', '#5e3814', '#c08048']);
      shard(g, px + 15, py + 23, -0.35, 4);
      shard(g, px + 21, py + 30, Math.PI - 0.4, 4);
      for (let i = 0; i < 6; i++) chip(g, px + 4 + r() * 28, py + 17 + r() * 15, r() * 3);
      g.restore();
      return;
    }
    const top = py + 5, bot = py + S - 5;
    for (let i = 0; i < 4; i++) board(g, px + 1 + i * 9, top, 7, bot - top, col, true, i * 3 + x);
    g.save();
    g.beginPath(); g.rect(px, top, S, bot - top); g.clip();
    g.translate(px + S / 2, py + S / 2);
    g.rotate(-0.62);
    board(g, -24, -3, 48, 6, col, false, 7);
    g.restore();
    board(g, px - 1, top + 1, S + 2, 6, col, false, 3);
    board(g, px - 1, bot - 7, S + 2, 6, col, false, 4);
    for (const nx of [px + 4, px + S - 4]) for (const ny of [top + 4, bot - 4]) {
      g.fillStyle = OUT; g.fillRect(nx - 1.5, ny - 1.5, 3, 3);
      g.fillStyle = '#9aa0aa'; g.fillRect(nx - 1, ny - 1, 1, 1);
    }
    g.strokeStyle = '#6a6c72';
    g.lineWidth = 2;
    g.beginPath(); g.arc(px + S / 2, py + S / 2 - 1, 3.5, Math.PI, 0); g.stroke();
    g.fillStyle = OUT;
    g.fillRect(px + S / 2 - 5, py + S / 2 - 1.5, 10, 8);
    g.fillStyle = '#e0b020';
    g.fillRect(px + S / 2 - 4, py + S / 2 - 0.5, 8, 6);
    g.fillStyle = '#fff0a0';
    g.fillRect(px + S / 2 - 4, py + S / 2 - 0.5, 8, 1);
    g.fillStyle = OUT;
    g.fillRect(px + S / 2 - 0.5, py + S / 2 + 1.5, 1.5, 2.5);
    g.restore();
  }

  const WIRE_CH = { C: 'bolt', '(': 'diamond', '[': 'tri' };
  function wireLinks(at, x, y) {
    const me = at(x, y), k = WIRE_CH[me] ? me : 'C';
    const f = (c) => c === k;
    return { l: f(at(x - 1, y)), r: f(at(x + 1, y)), u: f(at(x, y - 1)), d: f(at(x, y + 1)) };
  }
  function drawWireAny(g, px, py, at, x, y, on, t, rise) {
    drawElectric(g, px, py, wireLinks(at, x, y), on, t, hash(x, y) % 97, WIRE_CH[at(x, y)] || 'bolt', rise);
  }
  function drawLavaAny(g, px, py, t, at, x, y) {
    drawLava(g, px, py, t, at, x, y);
  }


  function lavaSurface(g, px, py, t, pad) {
    g.fillStyle = '#e4541a';
    g.fillRect(px - pad, py - pad, S + pad * 2, S + pad * 2);
    const G = 12;
    const x0 = Math.floor((px - pad - 10) / G), x1 = Math.ceil((px + S + pad + 10) / G);
    const y0 = Math.floor((py - pad - 10) / G), y1 = Math.ceil((py + S + pad + 10) / G);
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      const r = seeded(hash(gx + 500, gy + 500) % 9973 + 1);
      const ph = r() * 6.28;
      const wx = gx * G + r() * G + Math.sin(t * 0.7 + ph) * 3, wy = gy * G + r() * G + Math.cos(t * 0.5 + ph) * 2;
      const kind = r();
      if (kind < 0.45) {
        blob(g, wx, wy, 7 + r() * 4, 3 + r() * 2, '#ff8a22');
        blob(g, wx + 1, wy - 0.5, 4, 1.6, '#ffc23a');
        if (r() < 0.5) blob(g, wx + 2, wy - 1, 1.8, 0.8, '#fff2b0');
      } else if (kind < 0.62) {
        blob(g, wx, wy, 5 + r() * 3, 2.4, '#c8340e');
      }
    }
    const C = 24;
    const cx0 = Math.floor((px - pad - 14) / C), cx1 = Math.ceil((px + S + pad + 14) / C);
    const cy0 = Math.floor((py - pad - 14) / C), cy1 = Math.ceil((py + S + pad + 14) / C);
    for (let gy = cy0; gy <= cy1; gy++) for (let gx = cx0; gx <= cx1; gx++) {
      const r = seeded(hash(gx + 900, gy + 900) % 9973 + 7);
      if (r() > 0.42) continue;
      const ph = r() * 6.28, rr = 5 + r() * 4;
      const cx = gx * C + 4 + r() * (C - 8) + Math.sin(t * 0.35 + ph) * 3, cy = gy * C + 4 + r() * (C - 8) + Math.cos(t * 0.3 + ph) * 1.5;
      blob(g, cx, cy, rr + 2.5, rr * 0.7 + 2.2, '#ff6a14');
      blob(g, cx, cy + 0.5, rr + 0.8, rr * 0.7 + 0.8, OUT);
      blob(g, cx, cy, rr, rr * 0.7, '#3e1c12');
      blob(g, cx - rr * 0.25, cy - rr * 0.25, rr * 0.55, rr * 0.3, '#64301c');
      g.strokeStyle = '#ffa030';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx - rr * 0.7, cy + 0.5);
      g.lineTo(cx - rr * 0.1, cy + 1.5);
      g.lineTo(cx + rr * 0.2, cy - 1);
      g.lineTo(cx + rr * 0.65, cy);
      g.stroke();
    }
    const B = 18;
    const bx0 = Math.floor(px / B), bx1 = Math.floor((px + S - 1) / B), by0 = Math.floor(py / B), by1 = Math.floor((py + S - 1) / B);
    for (let gy = by0; gy <= by1; gy++) for (let gx = bx0; gx <= bx1; gx++) {
      const r = seeded(hash(gx + 300, gy + 300) % 9973 + 3);
      if (r() < 0.5) continue;
      const ph = (t * 0.5 + r()) % 1, bx = gx * B + 4 + r() * (B - 8), by = gy * B + 4 + r() * (B - 8);
      if (ph < 0.82) {
        const rad = 1 + ph * 3.5;
        blob(g, bx, by, rad + 1, rad + 1, '#a8280a');
        blob(g, bx, by, rad, rad, '#ffc23a');
        blob(g, bx - rad * 0.35, by - rad * 0.35, rad * 0.35, rad * 0.35, '#fff6c8');
      } else {
        const k = (ph - 0.82) / 0.18;
        g.fillStyle = `rgba(255,230,120,${1 - k})`;
        for (let j = 0; j < 4; j++) {
          const a = j * 1.57 + 0.7;
          g.fillRect(bx + Math.cos(a) * 6 * k - 1, by + Math.sin(a) * 6 * k - 4 * k - 1, 2, 2);
        }
      }
    }
  }

  function drawLava(g, px, py, t = 0, at, x = 0, y = 0) {
    const isL = (c) => c === 'l';
    const n = at ? { l: isL(at(x - 1, y)), r: isL(at(x + 1, y)), u: isL(at(x, y - 1)), d: isL(at(x, y + 1)) } : { l: false, r: false, u: false, d: false };
    const dg = (dx, dy) => (at ? isL(at(x + dx, y + dy)) : false);
    const E = 8, R = 11;
    const sx0 = px - (n.l ? E : 0), sy0 = py - (n.u ? E : 0), sx1 = px + S + (n.r ? E : 0), sy1 = py + S + (n.d ? E : 0);
    const rad = [!n.u && !n.l ? R : 0, !n.u && !n.r ? R : 0, !n.d && !n.r ? R : 0, !n.d && !n.l ? R : 0];
    const shape = (ins) => {
      g.beginPath();
      g.roundRect(sx0 + ins, sy0 + ins, sx1 - sx0 - ins * 2, sy1 - sy0 - ins * 2, rad.map((v) => Math.max(0, v - ins)));
    };
    g.save();
    g.beginPath();
    g.rect(px, py, S, S);
    g.clip();
    shape(0);
    g.fillStyle = '#2a1610';
    g.fill();
    g.save();
    shape(3);
    g.clip();
    lavaSurface(g, px, py, t, 2);
    g.restore();
    shape(1.5); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke();
    shape(3); g.strokeStyle = '#5a3424'; g.lineWidth = 1.5; g.stroke();
    shape(5); g.strokeStyle = 'rgba(255,236,150,0.6)'; g.lineWidth = 2.5; g.stroke();
    const notch = (cx, cy, sa) => {
      g.beginPath();
      g.arc(cx, cy, 5, sa, sa + Math.PI / 2);
      g.lineTo(cx, cy);
      g.closePath();
      g.fillStyle = '#2a1610';
      g.fill();
      g.beginPath();
      g.arc(cx, cy, 5, sa, sa + Math.PI / 2);
      g.strokeStyle = 'rgba(255,236,150,0.6)';
      g.lineWidth = 2;
      g.stroke();
    };
    if (n.u && n.l && !dg(-1, -1)) notch(px, py, 0);
    if (n.u && n.r && !dg(1, -1)) notch(px + S, py, Math.PI / 2);
    if (n.d && n.r && !dg(1, 1)) notch(px + S, py + S, Math.PI);
    if (n.d && n.l && !dg(-1, 1)) notch(px, py + S, -Math.PI / 2);
    g.restore();
  }

  function bolt(g, a, b, seed, amp) {
    const r = seeded(seed);
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
    const pts = [a];
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < n; i++) {
      const k = i / n, o = (r() - 0.5) * 2 * amp;
      pts.push([a[0] + (b[0] - a[0]) * k + (nx / L) * o, a[1] + (b[1] - a[1]) * k + (ny / L) * o]);
    }
    pts.push(b);
    const line = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    line(); g.strokeStyle = 'rgba(120,200,255,0.35)'; g.lineWidth = 6; g.stroke();
    line(); g.strokeStyle = '#8fd8ff'; g.lineWidth = 2.5; g.stroke();
    line(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke();
    g.restore();
  }

  function cable(g, a, b, on) {
    g.save();
    g.lineCap = 'round';
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + (on ? 0 : 3);
    const line = () => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); };
    line(); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke();
    line(); g.strokeStyle = on ? '#6a7080' : '#50545e'; g.lineWidth = 1.5; g.stroke();
    g.restore();
  }

  function post(g, x, y, top, on, t, kind) {
    shadow(g, x + 2, y + 3, 7);
    g.fillStyle = OUT;
    g.fillRect(x - 4, top, 8, y - top + 2);
    for (let yy = top + 1, i = 0; yy < y + 1; yy += 5, i++) {
      g.fillStyle = i % 2 ? '#2a2a2e' : '#f0c020';
      g.fillRect(x - 3, yy, 6, Math.min(5, y + 1 - yy));
    }
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fillRect(x - 3, top + 1, 1.5, y - top);
    if (on) {
      g.save();
      g.globalAlpha = 0.5 + Math.sin(t * 10 + x) * 0.2;
      blob(g, x, top - 2, 8, 6, 'rgba(140,210,255,0.55)');
      g.restore();
    }
    blob(g, x, top - 1, 5, 3.4, OUT);
    blob(g, x, top - 1, 4, 2.6, on ? '#e8f6ff' : '#c8c8c0');
    blob(g, x, top - 3, 3.5, 2.4, OUT);
    blob(g, x, top - 3, 2.6, 1.7, on ? '#ffffff' : '#deded6');
    blob(g, x - 1, top - 3.6, 1, 0.6, '#ffffff');
    if (ICONS[kind]) {
      const sy = top + 10;
      g.fillStyle = OUT;
      g.beginPath(); g.roundRect(x - 6, sy - 5.5, 12, 11, 2.5); g.fill();
      g.fillStyle = '#e8e4d8';
      g.beginPath(); g.roundRect(x - 5, sy - 4.5, 10, 9, 2); g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(x - 4, sy - 3.5, 8, 1);
      drawIcon(g, x, sy + 0.3, kind, 3.3, false);
    }
  }

  const ICONS = { bolt: 1, diamond: 1, tri: 1 };
  function drawIcon(g, x, y, kind, r, light) {
    const pts = kind === 'diamond' ? [[0, -1.15], [0.8, 0], [0, 1.15], [-0.8, 0]]
      : kind === 'tri' ? [[0, -1.05], [1, 0.8], [-1, 0.8]]
      : [[0.25, -1.2], [-0.65, 0.15], [-0.05, 0.15], [-0.3, 1.2], [0.7, -0.2], [0.1, -0.2], [0.45, -1.2]];
    g.save();
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(x + a * r, y + b * r) : g.moveTo(x + a * r, y + b * r)));
    g.closePath();
    g.lineJoin = 'round';
    g.strokeStyle = light ? OUT : '#fff6e0';
    g.lineWidth = light ? 2 : 1.2;
    g.stroke();
    g.fillStyle = light ? '#ffffff' : '#2a2420';
    g.fill();
    g.restore();
  }

  function postLid(g, x, y, kind) {
    blob(g, x, y + 1.5, 9, 5.4, 'rgba(20,14,8,0.35)');
    blob(g, x, y, 8.4, 5, OUT);
    blob(g, x, y, 7.2, 4, '#7d8288');
    blob(g, x, y - 0.6, 6.2, 3.1, '#a2a7ac');
    g.save();
    g.translate(x, y - 0.5);
    g.scale(1, 0.62);
    g.globalAlpha = 0.75;
    if (ICONS[kind]) drawIcon(g, 0, 0, kind, 3.4, false);
    g.restore();
  }

  function drawElectric(g, px, py, link, on, t = 0, seed = 1, kind = 'bolt', rise = on ? 1 : 0) {
    const cx = px + S / 2, hy = py + 10, base = py + S - 6;
    const n = link.l + link.r + link.u + link.d;
    const node = [cx, hy];
    const posts = [];
    const segs = [];
    if (n === 0) {
      posts.push(px + 6, px + S - 6);
      segs.push([[px + 6, hy - 4], [px + S - 6, hy - 4]]);
    } else {
      if (link.l) segs.push([[px, hy], node]);
      if (link.r) segs.push([node, [px + S, hy]]);
      if (link.u) segs.push([[cx, py - 8], node]);
      if (link.d) segs.push([node, [cx, py + 28]]);
      if (n === 1) {
        posts.push(cx);
        segs.forEach((s) => { if (s[0] === node) s[0] = [cx, hy - 4]; else s[1] = [cx, hy - 4]; });
      }
    }
    if (yard) {
      const mid = py + 27, ends = [];
      if (n === 0) ends.push([[px + 6, mid], [px + S - 6, mid]]);
      if (link.l) ends.push([[px, mid], [cx, mid]]);
      if (link.r) ends.push([[cx, mid], [px + S, mid]]);
      if (link.u) ends.push([[cx, py], [cx, mid]]);
      if (link.d) ends.push([[cx, mid], [cx, py + S]]);
      g.save();
      g.globalAlpha = 0.16 + 0.84 * rise;
      g.lineCap = 'butt';
      for (const [[ax, ay], [bx, by]] of ends) {
        const ln = (w, c, d) => { g.setLineDash(d || []); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
        ln(8, 'rgba(30,20,12,0.55)');
        ln(5.6, '#d9b02a');
        g.lineDashOffset = ax === bx ? ay % 12 : ax % 12;
        ln(5.6, '#2c2a28', [6, 6]);
        g.lineDashOffset = 0;
      }
      g.restore();
    }
    if (on) {
      for (const [a, b] of segs) cable(g, a, b, on);
      const f = Math.floor(t * 14);
      segs.forEach(([a, b], i) => bolt(g, a, b, (seed * 31 + f * 7 + i * 13) % 99991 + 1, 3));
      segs.forEach(([a, b], i) => {
        const k = (t * 2.2 + i * 0.37 + seed * 0.11) % 1;
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        blob(g, x, y, 3, 3, 'rgba(200,240,255,0.6)');
        blob(g, x, y, 1.5, 1.5, '#ffffff');
      });
    }
    for (const x of posts) {
      postLid(g, x, base, kind);
      if (rise <= 0) continue;
      g.save();
      if (rise < 1) { g.beginPath(); g.rect(x - 14, hy - 40, 28, base + 2 - (hy - 40)); g.clip(); g.translate(0, (1 - rise) * (base - hy + 12)); }
      post(g, x, base, hy - 2, on, t, kind);
      g.restore();
    }
  }

  function inCell(g, px, py, T, fn) {
    g.save();
    g.translate(px, py);
    g.scale(T / 48, T / 48);
    fn();
    g.restore();
  }

  function drawLavaDeath(g, px, py, T, lt, time) {
    const k = Math.min(1, lt / 1.4);
    const cx = px + T / 2, sy = py + T - 6;
    g.save();
    g.beginPath();
    g.rect(px - T, py - T, T * 3, T - 6 + T * 0.04 + T);
    g.clip();
    g.filter = `sepia(1) saturate(3) hue-rotate(-25deg) brightness(${1 - 0.55 * k})`;
    Sprites.drawFurball(g, cx + Math.sin(time * 30) * (1 - k) * 1.5, py + T - 4 + k * T * 0.85, Sprites.HERO, { helmet: k < 0.9, armsUp: true, wave: time * 18 });
    g.restore();
    for (let i = 0; i < 5; i++) {
      const fx = cx + (i - 2) * T * 0.14, h = T * (0.22 + 0.12 * Math.sin(time * 12 + i * 2)) * (1 - k * 0.6);
      g.beginPath();
      g.moveTo(fx - T * 0.07, sy);
      g.quadraticCurveTo(fx - T * 0.06, sy - h * 0.6, fx + Math.sin(time * 9 + i) * 2, sy - h);
      g.quadraticCurveTo(fx + T * 0.06, sy - h * 0.6, fx + T * 0.07, sy);
      g.closePath();
      g.fillStyle = i % 2 ? '#ffb020' : '#ff6a10';
      g.fill();
      g.strokeStyle = OUT; g.lineWidth = 1; g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const p = (lt * 0.6 + i / 4) % 1;
      const x = cx + Math.sin(i * 2 + p * 4) * T * 0.15, y = sy - T * 0.2 - p * T * 1.1;
      g.fillStyle = `rgba(70,64,60,${(1 - p) * 0.55})`;
      g.beginPath(); g.arc(x, y, T * (0.06 + p * 0.14), 0, Math.PI * 2); g.fill();
    }
    if (k >= 0.9) {
      const b = Math.sin(time * 3) * 1.2;
      inCell(g, px, py, T, () => {
        g.translate(24 + Math.sin(time * 1.3) * 2, 38 + b);
        g.rotate(0.35);
        g.fillStyle = OUT;
        g.beginPath(); g.ellipse(0, 0, 11, 7, 0, Math.PI, 0); g.fill();
        g.fillStyle = '#b89020';
        g.beginPath(); g.ellipse(0, 0, 9.5, 5.8, 0, Math.PI, 0); g.fill();
        g.fillStyle = 'rgba(40,20,10,0.5)';
        g.fillRect(-6, -4, 5, 3);
      });
    }
  }

  function drawShockDeath(g, px, py, T, lt, time) {
    const zap = lt < 1.1;
    const f = Math.floor(time * 18);
    const flick = zap && f % 2 === 0;
    const r = seeded(f % 997 + 3);
    const cx = px + T / 2, cy = py + T * 0.55;
    g.save();
    const jx = zap ? (r() - 0.5) * 3 : 0;
    g.translate(cx + jx, py + T - 4);
    if (zap) g.scale(1.14, 1.14);
    g.translate(-cx, -(py + T - 4));
    if (flick) g.filter = 'invert(1) hue-rotate(180deg) brightness(1.5)';
    else if (!zap) g.filter = 'brightness(0.4)';
    Sprites.drawFurball(g, cx, py + T - 4, Sprites.HERO, { helmet: true, armsUp: true, wave: zap ? time * 30 : 0 });
    g.restore();
    if (zap) {
      for (let i = 0; i < 5; i++) {
        const a = r() * Math.PI * 2, d0 = T * 0.25, d1 = T * (0.45 + r() * 0.2);
        bolt(g, [cx + Math.cos(a) * d0, cy + Math.sin(a) * d0], [cx + Math.cos(a) * d1, cy + Math.sin(a) * d1], f * 7 + i, 2.5);
      }
      return;
    }
    for (let i = 0; i < 3; i++) {
      const p = ((lt - 1.1) * 0.5 + i / 3) % 1;
      const x = cx + (i - 1) * T * 0.15 + Math.sin(p * 6 + i) * 3, y = py + T * 0.15 - p * T * 0.8;
      g.fillStyle = `rgba(60,60,64,${(1 - p) * 0.5})`;
      g.beginPath(); g.arc(x, y, T * (0.05 + p * 0.1), 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 3; i++) {
      const p = (time * 1.5 + i / 3) % 1;
      if (p > 0.25) continue;
      const a = i * 2.1 + Math.floor(time * 1.5);
      bolt(g, [cx + Math.cos(a) * T * 0.3, cy + Math.sin(a) * T * 0.3], [cx + Math.cos(a) * T * 0.42, cy + Math.sin(a) * T * 0.42], i + 1, 1.5);
    }
  }


  const FENCE_KINDS = ['wood', 'planks', 'metal', 'metal', 'metal'];
  function fenceKind(ch) { return FENCE_KINDS[chapterIndex(ch)]; }

  window.Terrain = { drawCord, drawSpark, drawBomb, drawVent, drawJet, drawPalm, drawPalmDown, drawParrot, drawWheel, drawCrane, drawPlank, drawGangway, drawMark, drawFlower, drawCat, drawFishCrate, drawPotion, drawMirror, drawEye, drawGuard, drawSwitch, drawPylon, setYard: (v) => { yard = v; }, drawCracks, drawMetal, drawLever, drawNugget, drawFossil, drawRelic, S, OUT, sp, render, PALETTES, palette, chapterIndex, drawBrick, drawStone, drawRubble, rnd, drawHatch, drawRope, drawPrisonWall, drawStick, drawRemote, drawDoor, MARK, drawLantern, drawLamppost, drawSpot, drawSand, drawRails, drawScree, drawBoulder, drawBasalt, drawChunk, drawCart, drawBarrel, drawLily, drawReeds, drawPool, drawCurrent, currentFrom, drawDam, drawDry, seeded, hash, canvas, addNoise, tint, blob, shadow,
    drawIronCage, bigCage, drawGate, drawFence, drawCritter, drawLog, drawItem, hedgeNudge, drawRaft, drawCoin, drawGem, drawBush,
    drawDetonator, drawEntrance, drawBranch, drawPlate, drawArrow, drawCrate,
    drawBrokenBranch, drawBrokenBrick, drawWireAny, drawLavaAny, wireLinks, currentLinks: wireLinks, drawLava, drawElectric, drawLavaDeath, drawShockDeath, drawFenceKind, fenceKind, fenceLinks, drawWoodGate };
})();
