(function () {
  const K = '#1e140c', W = 960, H = 720, TAU = Math.PI * 2;
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const FONT = '"Arial Black", "Trebuchet MS", sans-serif';
  function sh(g, fill, lw = 3) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (lw) { g.strokeStyle = K; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  const P = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  const E = (g, x, y, a, b = a, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
  const lin = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };
  const rad = (g, x, y, r0, r1, ...c) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };

  function hero(g, x, y, s, opts = {}, over = {}) {
    g.save();
    g.translate(x, y);
    E(g, 0, -1, 17 * s, 4 * s); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill();
    g.scale(s, s);
    Sprites.drawFurball(g, 0, 0, { ...Sprites.HERO, ...over }, opts);
    g.restore();
  }
  function hill(g, w, h, y, amp, f, ph, a, b) {
    g.beginPath(); g.moveTo(-10, h + 10);
    for (let x = -10; x <= w + 10; x += 6) g.lineTo(x, y + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.6 + ph) * amp * 0.3);
    g.lineTo(w + 10, h + 10); g.closePath(); sh(g, lin(g, 0, y - amp, 0, h, a, b), 2.5);
  }
  function tufts(g, x0, x1, y0, y1, n, seed, cols, k = 1) {
    const r = rnd(seed); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      g.strokeStyle = cols[i % cols.length]; g.lineWidth = 2 * k;
      for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(x + j * 2 * k, y); g.lineTo(x + j * 4.4 * k, y - (7 + r() * 8) * k); g.stroke(); }
    }
  }
  function cloud(g, x, y, s, a, b) {
    for (const [dx, dy, r] of [[-46, 8, 26], [44, 8, 28], [0, 0, 36], [-22, -14, 26], [24, -16, 28]]) { E(g, x + dx * s, y + dy * s, r * s); g.fillStyle = lin(g, 0, y - 40 * s, 0, y + 36 * s, a, b); g.fill(); }
  }
  function house(g, x, y, s, o) {
    const r = rnd(o.seed || 7);
    g.save(); g.translate(x, y); g.scale(s, s);
    E(g, 4, 0, 82, 11); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill();
    for (let i = 0; i < 5; i++) {
      const ly = -92 + i * 18.5, q = Math.abs(i - 2) * 3;
      g.beginPath(); g.roundRect(-64 + q * 0.6, ly, 128 - q * 1.2, 19, 9);
      sh(g, lin(g, 0, ly, 0, ly + 19, '#c48a4c', '#9a6430', '#643c16'), 2.4);
      g.strokeStyle = 'rgba(60,30,8,0.45)'; g.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) { const a = -50 + r() * 60; g.beginPath(); g.moveTo(a, ly + 6 + k * 4); g.lineTo(a + 26 + r() * 20, ly + 6 + k * 4 + r() * 2); g.stroke(); }
    }
    g.beginPath(); g.roundRect(-52, -70, 34, 30, 4); sh(g, o.lit ? '#ffd870' : lin(g, 0, -70, 0, -40, '#2e2a3a', '#4a4660'), 3);
    g.beginPath(); g.moveTo(-35, -70); g.lineTo(-35, -40); g.moveTo(-52, -55); g.lineTo(-18, -55); g.strokeStyle = '#8a5526'; g.lineWidth = 3.4; g.stroke();
    g.beginPath(); g.roundRect(4, -76, 44, 76, [22, 22, 0, 0]); sh(g, o.open ? rad(g, 26, -30, 4, 50, '#120a08', '#2c1a12') : lin(g, 4, 0, 48, 0, '#8a4a22', '#b86a34', '#7a3e18'), 3.4);
    if (o.open) {
      P(g, [[48, -66], [78, -56], [78, 10], [48, 0]]); sh(g, lin(g, 48, 0, 78, 0, '#c47840', '#8a4a22'), 3.2);
      g.strokeStyle = 'rgba(40,16,4,0.6)'; g.lineWidth = 1.6; for (const k of [0.33, 0.66]) { g.beginPath(); g.moveTo(48 + 30 * k, -66 + 10 * k); g.lineTo(48 + 30 * k, 10 * k); g.stroke(); }
      E(g, 72, -22, 2.6); sh(g, '#e8c04a', 1.6);
    } else { E(g, 40, -34, 3); sh(g, '#e8c04a', 1.6); }
    g.beginPath(); g.rect(-46, -158, 18, 40); sh(g, lin(g, -46, 0, -28, 0, '#b0a69a', '#6c645c'), 2.6);
    g.beginPath();
    const L = [[-84, -82], [-62, -128], [0, -156], [62, -128], [84, -82]];
    g.moveTo(...L[0]); g.quadraticCurveTo(-74, -122, -34, -146); g.quadraticCurveTo(0, -164, 34, -146); g.quadraticCurveTo(74, -122, 84, -82);
    for (let i = 0; i <= 22; i++) { const a = 84 - i * (168 / 22); g.lineTo(a, i % 2 ? -88 + r() * 4 : -70 + r() * 8); }
    g.closePath(); sh(g, lin(g, 0, -160, 0, -70, o.roof[0], o.roof[1], o.roof[2]), 3.2);
    g.save(); g.clip(); g.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const a = (r() - 0.5) * 150, b = -150 + r() * 70 + Math.abs(a) * 0.4; g.strokeStyle = i % 3 ? o.roof[2] : 'rgba(255,240,180,0.55)'; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + a * 0.05, b + 8, a + a * 0.12, b + 15); g.stroke(); }
    g.restore(); g.restore();
  }
  function stick(g, x, y, s, a, lit) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.beginPath(); g.roundRect(-6, -16, 12, 32, 3); sh(g, lin(g, -6, 0, 6, 0, '#ff7a5a', '#d8301c', '#8e140a'), 2.2);
    g.fillStyle = '#f4e4b8'; g.fillRect(-5, -5, 10, 9);
    g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(2, -24, 8, -25); g.strokeStyle = K; g.lineWidth = 2.2; g.stroke();
    if (lit) { for (let i = 0; i < 9; i++) { const q = i / 9 * TAU, l = i % 2 ? 7 : 13; P(g, [[8 + Math.cos(q) * l, -25 + Math.sin(q) * l], [8 + Math.cos(q + 0.4) * 3, -25 + Math.sin(q + 0.4) * 3], [8 + Math.cos(q - 0.4) * 3, -25 + Math.sin(q - 0.4) * 3]]); sh(g, i % 2 ? '#ff9a20' : '#ffe860', 0); } E(g, 8, -25, 4); sh(g, '#fffbe0', 0); }
    g.restore();
  }
  function bundle(g, x, y, s, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    for (const [k, q] of [[-11, -0.08], [11, 0.08], [0, 0]]) stick(g, k, 0, 1, q);
    g.beginPath(); g.roundRect(-19, -2, 38, 6, 2); sh(g, '#c8a060', 2);
    g.restore();
  }
  function bubble(g, x, y, w, h, tx, ty, text, size) {
    g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, TAU);
    const a = Math.atan2(ty - y, tx - x), b = 0.24;
    const e = (q) => [x + Math.cos(q) * w * 0.485, y + Math.sin(q) * h * 0.485];
    sh(g, '#fffdf2', 4);
    P(g, [e(a - b), [tx, ty], e(a + b)]); sh(g, '#fffdf2', 4);
    E(g, x, y, w / 2 - 2, h / 2 - 2); g.fillStyle = '#fffdf2'; g.fill();
    g.fillStyle = K; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
  }
  function fur(g, x, y, s, c, d, a = 0, seed = 5) {
    const r = rnd(seed); g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    E(g, 2, 6, 34, 8); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill();
    g.beginPath(); g.moveTo(-30, 4);
    for (let i = 0; i <= 12; i++) { const q = -30 + i * 5; g.lineTo(q, i % 2 ? -20 - r() * 20 + Math.abs(q) * 0.5 : -6 - (30 - Math.abs(q)) * 0.35); }
    g.lineTo(30, 4); g.quadraticCurveTo(0, 14, -30, 4); g.closePath(); sh(g, lin(g, 0, -30, 0, 10, c, d), 2.6);
    g.strokeStyle = d; g.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const q = -24 + r() * 48; g.beginPath(); g.moveTo(q, 3); g.lineTo(q + (r() - 0.5) * 8, -8 - r() * 6); g.stroke(); }
    g.restore();
  }
  function scissors(g, x, y, s, a, open = 0.3) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    for (const k of [-1, 1]) {
      g.save(); g.rotate(k * open);
      E(g, k * 9, 34, 11, 14); g.strokeStyle = K; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#d8402a'; g.lineWidth = 6; g.stroke();
      P(g, [[-k * 5, -78], [k * 5, 0], [k * 6, 22], [-k * 4, 20], [-k * 6, 0]]); sh(g, lin(g, -8, 0, 8, 0, '#f4f8fc', '#b8c2cc', '#78828e'), 2.6);
      g.restore();
    }
    E(g, 0, 0, 4.5); sh(g, '#e8c04a', 2); g.restore();
  }

  function p1(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.75, '#3f8fe0', '#8accf4', '#e6f4d8'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, w - 70, 50, 8, 110, '#fffbe0', 'rgba(255,240,150,0.8)', 'rgba(255,240,150,0)'); g.fillRect(0, 0, w, h);
    cloud(g, 90, 56, 0.8, '#ffffff', '#bcdcf4'); cloud(g, 392, 46, 0.5, '#ffffff', '#c8e2f6');
    hill(g, w, h, 170, 14, 0.013, 1, '#9ad46a', '#5ea83a');
    house(g, 330, 206, 0.52, { roof: ['#f0cc6a', '#d8a23c', '#96661c'], seed: 5 });
    house(g, 430, 200, 0.44, { roof: ['#e8945a', '#c8642c', '#84380e'], seed: 9 });
    house(g, 250, 194, 0.38, { roof: ['#a8d06a', '#74a63a', '#446a1c'], seed: 13 });
    hill(g, w, h, 236, 12, 0.012, 3.2, '#6cc040', '#2f7a1e');
    g.beginPath(); g.moveTo(60, h + 10); g.bezierCurveTo(130, 270, 250, 280, 318, 226); g.lineTo(344, 228); g.bezierCurveTo(300, 300, 250, 300, 230, h + 10); g.closePath(); sh(g, lin(g, 0, 220, 0, h, '#e8cc92', '#c49a58'), 2.4);
    tufts(g, 0, 90, 270, h, 14, 4, ['#3f8a22', '#2a6a16', '#8cd45a']); tufts(g, 260, w, 268, h, 26, 8, ['#3f8a22', '#2a6a16', '#8cd45a']);
    const r = rnd(12); for (let i = 0; i < 16; i++) { const x = 270 + r() * (w - 280), y = 272 + r() * 46; for (let a = 0; a < 5; a++) { E(g, x + Math.cos(a * 1.26) * 4, y + Math.sin(a * 1.26) * 4, 3); g.fillStyle = ['#ffffff', '#ffe040', '#ff8ab8'][i % 3]; g.fill(); } E(g, x, y, 2); g.fillStyle = '#e07a10'; g.fill(); }
    hero(g, 150, 314, 4.1, { walk: 1.1, look: { x: 1, y: 1 } }, { mood: 'happy' });
    bundle(g, 246, 254, 1.25, 0.3);
    bubble(g, 262, 92, 146, 64, 196, 176, 'Я дома!', 25);
  }
  function p2(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.7, '#5a4a8a', '#c87a8a', '#f4b878'); g.fillRect(0, 0, w, h);
    cloud(g, 300, 52, 0.7, '#e8a0a0', '#a46a90'); cloud(g, 60, 80, 0.5, '#e8a0a0', '#a46a90');
    hill(g, w, h, 178, 10, 0.014, 2, '#8a9a4a', '#4e6a2a');
    house(g, 292, 226, 0.82, { open: true, roof: ['#d88a50', '#a85426', '#6a2e0e'], seed: 9 });
    house(g, 78, 222, 0.9, { open: true, roof: ['#d8b45a', '#b48430', '#74500f'], seed: 5 });
    hill(g, w, h, 232, 5, 0.02, 1, '#7a9440', '#38581e');
    tufts(g, 0, w, 250, h, 22, 6, ['#4a6a22', '#2e4a14', '#98ac54']);
    g.save(); g.translate(318, 284); g.rotate(1.25);
    g.lineCap = 'round'; for (const [a, b, c, d] of [[-14, 0, -18, 30], [14, 0, 18, 30], [-14, 0, -14, -34], [14, 0, 14, -34], [-14, -30, 14, -30], [-14, -18, 14, -18]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#b87840'; g.lineWidth = 4; g.stroke(); }
    g.beginPath(); g.roundRect(-18, -4, 36, 9, 3); sh(g, '#d09050', 2.6); g.restore();
    g.save(); g.translate(46, 290); g.rotate(-1.3); g.beginPath(); g.roundRect(-11, -13, 22, 26, 4); sh(g, '#d8dce4', 2.6); g.beginPath(); g.arc(13, 0, 8, -1.3, 1.3); g.strokeStyle = K; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#d8dce4'; g.lineWidth = 2.6; g.stroke(); g.fillStyle = '#d8402a'; g.fillRect(-9, -4, 18, 5); g.restore();
    const r = rnd(3); for (let i = 0; i < 9; i++) { const x = r() * w, y = 90 + r() * 150; g.save(); g.translate(x, y); g.rotate(r() * 6); g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -7, 8, 0); g.quadraticCurveTo(0, 7, -8, 0); sh(g, ['#e8a030', '#c85a20', '#b8b040'][i % 3], 1.4); g.restore(); }
    hero(g, 186, 318, 3.1, { look: { x: 0, y: 1 } }, { mood: 'wow' });
    bubble(g, 196, 60, 100, 60, 190, 196, '? ? ?', 25);
  }
  function p3(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.5, '#3a2a5e', '#b04a5a', '#ffb04a'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, 255, 132, 10, 130, '#fff2b0', 'rgba(255,200,90,0.75)', 'rgba(255,160,60,0)'); g.fillRect(0, 0, w, h);
    E(g, 255, 132, 42); g.fillStyle = '#fff0a8'; g.fill();
    hill(g, w, h, 142, 6, 0.012, 0.6, '#5c6e2c', '#3e6420');
    const S = '#180e14'; g.fillStyle = S; g.strokeStyle = S;
    g.save(); g.translate(262, 134); g.scale(0.92, 0.92);
    g.fillRect(-40, -10, 74, 6); g.fillRect(-38, -46, 70, 5); for (let k = 0; k < 6; k++) g.fillRect(-37 + k * 13, -46, 3, 40);
    for (const x of [-24, 20]) { E(g, x, 0, 11); g.lineWidth = 3.5; g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + Math.cos(k * 1.05) * 11, Math.sin(k * 1.05) * 11); g.lineTo(x - Math.cos(k * 1.05) * 11, -Math.sin(k * 1.05) * 11); g.lineWidth = 2; g.stroke(); } }
    for (const x of [-22, 0, 20]) { g.beginPath(); for (let i = 0; i < 18; i++) { const q = i / 18 * TAU, l = i % 2 ? 9 : 13; g.lineTo(x + Math.cos(q) * l, -20 + Math.sin(q) * l); } g.fill(); }
    g.fillRect(34, -12, 26, 5); E(g, 56, -20, 11, 13); g.fill(); E(g, 57, -43, 9.5, 14); g.fill();
    g.lineWidth = 3.4; g.beginPath(); g.moveTo(58, -38); g.quadraticCurveTo(72, -35, 76, -50); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(56, -24); g.lineTo(72, -30); g.stroke();
    for (const k of [-0.28, 0.28]) { g.save(); g.translate(74, -34); g.rotate(0.35 + k); g.fillRect(-1.6, -34, 3.2, 34); E(g, k * 14, 7, 4, 5.5); g.lineWidth = 2.6; g.stroke(); g.restore(); }
    g.fillStyle = '#ffe9a8'; E(g, 54, -52, 2.4, 3.4, 0.5); g.fill(); g.restore();
    for (const [a, b, c] of [[84, 134, 240], [218, 274, 266]]) {
      g.beginPath(); g.moveTo(a, h + 5); g.bezierCurveTo(a + 60, 250, c - 20, 210, c, 156); g.lineTo(c + 7, 156); g.bezierCurveTo(c + 6, 220, b - 10, 250, b, h + 5); g.closePath(); sh(g, lin(g, 0, 150, 0, h, '#7a6236', '#5e4420'), 0);
      g.save(); g.clip(); g.strokeStyle = 'rgba(20,8,0,0.22)'; for (let i = 0; i < 16; i++) { const y = 160 + i * i * 0.72; g.lineWidth = 1 + i * 0.28; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y - 6); g.stroke(); } g.restore();
    }
    tufts(g, 0, 70, 220, h, 14, 5, ['#4a7a22', '#2e5214', '#a8c85a'], 1.5); tufts(g, 300, w, 220, h, 12, 9, ['#4a7a22', '#2e5214', '#a8c85a'], 1.5); tufts(g, 160, 200, 260, h, 5, 2, ['#4a7a22', '#a8c85a'], 1.4);
    fur(g, 170, 292, 1.75, '#74d64a', '#2f7a1a', -0.06, 5);
    fur(g, 318, 262, 0.8, '#ec6aa8', '#a8306a', 0.3, 8); fur(g, 62, 246, 0.7, '#9466d0', '#5a3290', -0.3, 11);
  }
  function p4(g, w, h) {
    g.fillStyle = '#d8341c'; g.fillRect(0, 0, w, h);
    const cx = 220, cy = 190;
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; P(g, [[cx, cy], [cx + Math.cos(a) * 700, cy + Math.sin(a) * 700], [cx + Math.cos(a + 0.12) * 700, cy + Math.sin(a + 0.12) * 700]]); g.fillStyle = '#ffb428'; g.fill(); }
    g.fillStyle = rad(g, cx, cy, 20, 330, 'rgba(255,246,190,0.95)', 'rgba(255,210,80,0.55)', 'rgba(255,120,30,0)'); g.fillRect(0, 0, w, h);
    hero(g, cx, 392, 9, { helmet: true, look: { x: 0, y: 1 } }, { mood: 'angry' });
    stick(g, 376, 262, 2.6, 0.12, true);
    bubble(g, 440, 84, 176, 78, 312, 176, 'Ну, держись!', 21);
  }
  const PANELS = [[18, 18, 540, 330, p1], [572, 18, 370, 330, p2], [18, 362, 370, 340, p3], [402, 362, 540, 340, p4]];
  function noise(g, w, h, a) {
    const d = g.getImageData(0, 0, w, h), r = rnd(77);
    for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * a; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0);
  }
  function page(cv, k = 2) {
    cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = lin(g, 0, 0, W, H, '#f6ead0', '#e6d2a6'); g.fillRect(0, 0, W, H);
    for (const [x, y, w, h, f] of PANELS) {
      g.fillStyle = 'rgba(60,30,8,0.35)'; g.fillRect(x + 4, y + 5, w, h);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(g, w, h); g.restore();
      g.strokeStyle = K; g.lineWidth = 5; g.lineJoin = 'miter'; g.strokeRect(x, y, w, h);
    }
    noise(g, W * k, H * k, 14);
  }

  function villain(g, x, y, s, wig) {
    g.save(); g.translate(x, y); g.scale(s, s);
    E(g, 0, 0, 92, 13); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill();
    for (const k of [-1, 1]) {
      g.beginPath(); g.roundRect(k * 24 - 9, -46, 18, 40, 4); sh(g, '#4a3a52', 3);
      g.beginPath(); g.moveTo(k * 24 - 14, -4); g.quadraticCurveTo(k * 24 - 14, -18, k * 24, -18); g.quadraticCurveTo(k * 24 + (k > 0 ? 40 : 14), -18, k * 24 + (k > 0 ? 40 : 14), -10); g.lineTo(k * 24 + (k > 0 ? 40 : 14), -4); g.closePath();
      if (k < 0) { g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(-10, -18, -24, -18); g.quadraticCurveTo(-64, -18, -64, -10); g.lineTo(-64, -4); g.closePath(); }
      sh(g, lin(g, 0, -18, 0, 0, '#7a3a2a', '#3e180e'), 3);
    }
    const body = () => { g.beginPath(); g.moveTo(-34, -168); g.bezierCurveTo(-60, -140, -88, -70, -62, -42); g.quadraticCurveTo(0, -24, 62, -42); g.bezierCurveTo(88, -70, 60, -140, 34, -168); g.closePath(); };
    body(); sh(g, '#f2ece0', 0); g.save(); g.clip();
    for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(i * 10 - 2, -175); g.quadraticCurveTo(i * 17, -90, i * 11, -20); g.strokeStyle = i % 2 ? '#c8362a' : '#2c5a9a'; g.lineWidth = 6; g.stroke(); }
    g.fillStyle = lin(g, -80, 0, 80, 0, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(30,10,30,0.45)'); g.fillRect(-100, -180, 200, 170); g.restore();
    body(); sh(g, null, 3.6);
    g.beginPath(); g.moveTo(-30, -128); g.lineTo(30, -128); g.quadraticCurveTo(54, -80, 48, -32); g.quadraticCurveTo(0, -18, -48, -32); g.quadraticCurveTo(-54, -80, -30, -128); g.closePath(); sh(g, lin(g, -50, 0, 50, 0, '#fbf8f0', '#e8e2d4', '#b8b0a4'), 3);
    g.beginPath(); g.roundRect(-26, -84, 52, 34, 5); sh(g, '#ece6d8', 2.4);
    g.beginPath(); g.roundRect(-18, -104, 9, 34, 2); sh(g, '#e8a040', 2); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-18, -102 + k * 3.4); g.lineTo(-13, -102 + k * 3.4); g.lineWidth = 1.2; g.stroke(); }
    for (const [px, c, d, q] of [[2, '#74d64a', '#2f7a1a', 3], [15, '#ec6aa8', '#a8306a', 6]]) { g.save(); g.translate(px, -82); g.scale(0.3, 0.42); fur(g, 0, 0, 1, c, d, 0, q); g.restore(); }
    g.beginPath(); g.roundRect(-26, -78, 52, 28, 5); sh(g, '#f2ece0', 2.4);
    const arm = (pts, hx, hy) => { g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.strokeStyle = K; g.lineWidth = 25; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#f2ece0'; g.lineWidth = 19; g.stroke(); g.setLineDash([5, 9]); g.lineCap = 'butt'; g.strokeStyle = '#c8362a'; g.stroke(); g.setLineDash([]); E(g, hx, hy, 13, 12); sh(g, '#f0b490', 3); };
    scissors(g, 116, -176, 1.1, 0.28, 0.32);
    arm([[42, -146], [84, -142], [100, -140]], 106, -141);
    arm([[-42, -146], [-104, -132], [-72, -98]], -66, -92);
    for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(-60 + k * 2, -92 + k * 7); g.lineTo(-48, -92 + k * 7); g.strokeStyle = K; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#f0b490'; g.lineWidth = 4; g.stroke(); }
    P(g, [[-26, -168], [0, -154], [26, -168], [26, -146], [0, -156], [-26, -146]]); sh(g, '#2c2434', 2.6);
    for (const k of [-1, 1]) { E(g, k * 40, -212, 10, 14, k * 0.25); sh(g, '#e8a27c', 3); E(g, k * 41, -212, 4.5, 8, k * 0.25); g.fillStyle = '#c87a58'; g.fill(); }
    g.beginPath(); g.moveTo(-36, -196); g.bezierCurveTo(-46, -262, -26, -296, 0, -296); g.bezierCurveTo(26, -296, 46, -262, 36, -196); g.bezierCurveTo(30, -160, -30, -160, -36, -196); g.closePath(); sh(g, rad(g, -12, -262, 6, 96, '#ffe0c4', '#f4b890', '#c87c58'), 3.6);
    E(g, -14, -272, 11, 6, -0.6); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); E(g, -1, -281, 3.4, 2.4, -0.3); g.fill();
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(k * 35, -222 - i * 5); g.quadraticCurveTo(k * 48, -230 - i * 6, k * (50 - i * 3), -240 - i * 7); g.strokeStyle = K; g.lineWidth = 4.6; g.stroke(); g.strokeStyle = '#8a86a8'; g.lineWidth = 2.2; g.stroke(); }
    for (const k of [-1, 1]) {
      E(g, k * 14, -222, 11, 9.5); sh(g, '#fffbe8', 2.8); E(g, k * 14 + 4, -220, 3.4, 4.4); g.fillStyle = K; g.fill(); E(g, k * 14 + 3, -222, 1.2); g.fillStyle = '#fff'; g.fill();
      g.beginPath(); g.ellipse(k * 14, -222, 11, 9.5, 0, Math.PI, TAU); g.lineTo(k * 14 - 11, -222); sh(g, '#d89a78', 2.6);
      P(g, [[k * 2, -226], [k * 4, -235], [k * 30, -248], [k * 34, -240], [k * 20, -234]]); sh(g, '#6e6a90', 2.6);
      g.beginPath(); g.arc(k * 14, -207, 8, 0.4, 2.7); g.strokeStyle = 'rgba(120,50,40,0.6)'; g.lineWidth = 2; g.stroke();
    }
    g.beginPath(); g.moveTo(-24, -184); g.quadraticCurveTo(0, -164, 24, -188); g.quadraticCurveTo(0, -178, -24, -184); g.closePath(); sh(g, '#fff6dc', 2.6); for (const k of [-10, 0, 10]) { g.beginPath(); g.moveTo(k, -182); g.lineTo(k, -174); g.lineWidth = 1.6; g.stroke(); }
    for (const k of [-1, 1]) {
      g.beginPath(); g.moveTo(0, -198); g.quadraticCurveTo(k * 26, -186, k * 46, -200); g.quadraticCurveTo(k * 58, -212, k * 60, -238); g.quadraticCurveTo(k * 48, -214, k * 34, -207); g.quadraticCurveTo(k * 16, -204, 0, -207); g.closePath(); sh(g, lin(g, 0, -238, 0, -190, '#b4b0d0', '#6e6a90'), 2.8);
    }
    g.beginPath(); g.moveTo(-11, -171); g.quadraticCurveTo(-9, -146, 6, -134); g.quadraticCurveTo(12, -150, 11, -171); g.quadraticCurveTo(0, -164, -11, -171); g.closePath(); sh(g, lin(g, 0, -171, 0, -134, '#8a86a8', '#5a5678'), 2.8);
    g.beginPath(); g.moveTo(-6, -214); g.quadraticCurveTo(-16, -196, 4, -194); g.quadraticCurveTo(26, -190, 20, -200); g.quadraticCurveTo(10, -204, 6, -216); g.closePath(); sh(g, rad(g, -3, -210, 1, 12, '#ffc4a8', '#e88468'), 2.8);
    if (wig) {
      g.save(); g.translate(5, -286); g.rotate(0.16);
      const r = rnd(21);
      const C = [['#74d64a', '#2f7a1a'], ['#ec6aa8', '#a8306a'], ['#f0d050', '#a07c10'], ['#9466d0', '#5a3290'], ['#5ab4f0', '#1a4c94']];
      C.forEach(([a, b], i) => { const x = -34 + i * 17; g.beginPath(); g.moveTo(x - 13, 14); for (let k = 0; k <= 6; k++) g.lineTo(x - 13 + k * 4.4, k % 2 ? -22 - r() * 14 + Math.abs(x) * 0.42 : -7 + Math.abs(x) * 0.3); g.lineTo(x + 13, 14); for (let k = 5; k > 0; k--) g.lineTo(x - 13 + k * 4.4, k % 2 ? 22 : 13); g.closePath(); sh(g, lin(g, 0, -30, 0, 20, a, b), 2.8); });
      g.strokeStyle = K; g.lineWidth = 2; for (let i = 0; i < 4; i++) for (const q of [-6, 1, 8]) { g.beginPath(); g.moveTo(-29 + i * 17, q); g.lineTo(-22 + i * 17, q + 2); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  function villainSheet(cv, k = 2) {
    cv.width = W * k; cv.height = 560 * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = lin(g, 0, 0, W, 560, '#f6ead0', '#e0c894'); g.fillRect(0, 0, W, 560);
    villain(g, 142, 510, 1.36, true); villain(g, 462, 510, 1.36, false);
    g.save(); const c = document.createElement('canvas'); c.width = 360 * k; c.height = 560 * k; const q = c.getContext('2d'); q.scale(k, k); villain(q, 128, 510, 1.36, false);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1a1018'; q.fillRect(0, 0, 360, 560);
    g.fillStyle = lin(g, 0, 0, 0, 560, '#3a2a5e', '#e07a4a'); g.fillRect(680, 0, 280, 560);
    g.beginPath(); g.rect(680, 0, 280, 560); g.clip(); g.drawImage(c, 660, 0, 360, 560); E(g, 769, 142, 14, 7, -0.6); g.fillStyle = '#ffe9a8'; g.fill(); g.restore();
    g.font = `900 20px ${FONT}`; g.textAlign = 'center'; g.fillStyle = K; g.fillText('В парике', 142, 548); g.fillText('Без парика', 462, 548); g.fillStyle = '#fff3d0'; g.fillText('В комиксах', 820, 548);
    noise(g, W * k, 560 * k, 12);
  }
  window.Komiks = { page, villain, villainSheet };
})();
