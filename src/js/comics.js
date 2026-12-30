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

  const { mix, lock, drawCoat: coat, drawCrown, drawBeard, drawBulbs, drawSpecs, drawSkipper } = Sprites;
  const RUBBER = '#ff5a3c';
  let glove = null;
  function paw(g, x, y, a, grip) {
    g.save(); g.translate(x, y); g.rotate(a);
    const F = glove || '#eab074';
    if (glove && !grip) { g.scale(0.92, 0.92); P(g, [[-6.5, 4], [6.5, 4], [9, 15], [-9, 15]]); sh(g, lin(g, -9, 0, 9, 0, '#ff8a6a', F, '#c8341e'), 2.4); g.beginPath(); g.roundRect(-10.5, 12, 21, 5.4, 2.7); sh(g, '#ff8468', 2.2); }
    if (grip) for (const k of [-6, 0, 6]) { g.beginPath(); g.roundRect(-7, k - 3.6, 15, 7.2, 3.6); sh(g, F, 2.2); }
    else { for (const k of [-0.55, 0, 0.55]) { g.save(); g.rotate(k); g.beginPath(); g.roundRect(-3.8, -16, 7.6, 14, 3.8); sh(g, F, 2.2); g.restore(); } E(g, 0, 0, 8, 7.5); sh(g, F, 2.2); E(g, 0, 0, 6.6, 6); g.fillStyle = F; g.fill(); }
    g.restore();
  }
  function limb(g, c, x0, y0, x1, y1, bx, by) {
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(bx, by, x1, y1); g.strokeStyle = K; g.lineWidth = 17; g.lineCap = 'round'; g.stroke(); g.strokeStyle = mix(c.fur, c.dark, 0.25); g.lineWidth = 11.5; g.stroke();
  }
  function hero(g, x, y, s, o = {}, c = Sprites.HERO) {
    const mood = o.mood || 'happy', R = 38, cy = -60, look = o.look || [0, 0], step = o.step || 0;
    g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
    if (o.shadow !== false) { E(g, 0, 0, 44, 9); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); }
    for (const [k, d] of [[-1, step], [1, -step]]) { E(g, k * 16 + d * 9, -6 - Math.max(0, d) * 7, 14, 8.5, d * -0.25); sh(g, lin(g, 0, -14, 0, 2, '#f6cf98', '#d8935a'), 3); }
    const L = o.left || [-50, -34], Q = o.right || [50, -34];
    glove = o.gloves ? RUBBER : null;
    limb(g, c, -28, cy + 6, L[0], L[1], (L[0] - 34) / 2 - 8, (L[1] + cy) / 2 + 10);
    if (!o.back && !o.front) limb(g, c, 28, cy + 6, Q[0], Q[1], (Q[0] + 34) / 2 + 6, (Q[1] + cy) / 2 + 12);
    const turn = (q, bx, by) => (o.gloves ? Math.atan2(by - q[1], bx - q[0]) - Math.PI / 2 : q[2] || 0);
    paw(g, L[0], L[1], turn(L, -28, cy + 14), false);
    if (!o.front) { if (o.item) { o.item(g, Q[0], Q[1]); paw(g, Q[0], Q[1], Q[2] || 0, true); } else paw(g, Q[0], Q[1], turn(Q, 28, cy + 14), false); }
    if (c.bald) {
      Sprites.drawBald(g, c, cy, 0, c.bald !== 'smooth');
    } else coat(g, c, cy, R, 41, { back: o.back });
    if (!o.helmet && !c.bald) drawCrown(g, c, cy - R + 5, o.tilt || 0, o.crown);
    if (!o.back) {
      const lx = look[0] * 9, ly = look[1] * 5;
      E(g, lx, cy + 2, 27, 25); g.fillStyle = mix(c.fur, '#ffffff', 0.12); g.fill();
      const wow = mood === 'wow' ? 1.14 : 1;
      for (const k of [-1, 1]) {
        const ex = k * 14 + lx, ey = cy - 7 + ly;
        if (c.bulbs) for (const [a, b] of [[10, -13], [14, -8]]) { g.beginPath(); g.moveTo(ex + k * a, ey + b); g.lineTo(ex + k * (a + 7), ey + b - 6); g.strokeStyle = K; g.lineWidth = 3; g.lineCap = 'round'; g.stroke(); }
        if (mood === 'sleep' || (o.wink && k === o.wink)) { E(g, ex, ey, 13, 14); sh(g, mix(c.fur, '#ffffff', 0.18), 3); g.beginPath(); g.moveTo(ex - 11, ey + 3); g.quadraticCurveTo(ex, ey + 10, ex + 11, ey + 3); g.strokeStyle = K; g.lineWidth = 3.4; g.stroke(); continue; }
        E(g, ex, ey, 13 * wow, 16 * wow); sh(g, '#ffffff', 3);
        const px = ex + look[0] * 4.6, py = ey + 2 + look[1] * 6;
        if (c.iris) { E(g, px, py, 8, 9.4); sh(g, c.iris, 1.4); }
        E(g, px, py, c.iris ? 4.4 : 6.2 / (mood === 'wow' ? 1.3 : 1), c.iris ? 5.6 : 8.2 / (mood === 'wow' ? 1.3 : 1)); g.fillStyle = '#18120c'; g.fill();
        E(g, px - 2.4, py - 3.6, 2.3, 2.8); g.fillStyle = '#fff'; g.fill();
        const br = { angry: [-9, -21], sad: [-24, -14], wow: [-25, -25], happy: null }[mood];
        if (br && !(c.bald === 'smooth' && mood === 'wow')) { g.beginPath(); g.moveTo(ex - k * 12, ey + br[0]); g.quadraticCurveTo(ex, ey + (br[0] + br[1]) / 2 - (mood === 'wow' ? 5 : 0), ex + k * 13, ey + br[1]); g.strokeStyle = K; g.lineWidth = mood === 'angry' ? 7 : 4.6; g.lineCap = 'round'; g.stroke(); }
      }
      const my = cy + 15 + ly;
      if (mood === 'happy') { g.beginPath(); g.moveTo(lx - 14, my - 1); g.quadraticCurveTo(lx, my + 20, lx + 14, my - 1); g.quadraticCurveTo(lx, my + 5, lx - 14, my - 1); g.closePath(); sh(g, '#5a1410', 2.8); g.save(); g.clip(); E(g, lx, my + 12, 7, 5); g.fillStyle = '#ee6a78'; g.fill(); g.restore(); }
      else if (mood === 'sleep') { g.beginPath(); g.moveTo(lx - 8, my + 5); g.quadraticCurveTo(lx, my + 11, lx + 8, my + 5); g.strokeStyle = K; g.lineWidth = 3.4; g.stroke(); }
      else if (mood === 'wow') { E(g, lx, my + 7, 5.5, 8); sh(g, '#5a1410', 2.8); }
      else if (mood === 'angry') { g.beginPath(); g.roundRect(lx - 13, my + 1, 26, 9.5, 4); sh(g, '#fff6e4', 2.8); g.beginPath(); for (const q of [-6.5, 0, 6.5]) { g.moveTo(lx + q, my + 2); g.lineTo(lx + q, my + 9.5); } g.lineWidth = 1.6; g.stroke(); }
      else { g.beginPath(); g.moveTo(lx - 9, my + 10); g.quadraticCurveTo(lx, my + 1, lx + 9, my + 10); g.strokeStyle = K; g.lineWidth = 3.4; g.stroke(); }
    }
    if (c.specs && !o.back) { g.save(); g.translate(look[0] * 9, look[1] * 5); drawSpecs(g, c, cy); g.restore(); }
    if (c.beard && !o.back) { g.save(); g.translate(look[0] * 9, look[1] * 5); drawBeard(g, c, cy); g.restore(); }
    if (c.bulbs && !o.back) { g.save(); g.translate(look[0] * 7, look[1] * 4); drawBulbs(g, cy); g.restore(); }
    if (c.extra) { if (!o.back) { g.save(); g.translate(look[0] * 9, look[1] * 5); Sprites.drawExtra(g, c.extra, cy, false, 'face'); g.restore(); } Sprites.drawExtra(g, c.extra, cy, false, 'top'); }
    if (c.skipper) drawSkipper(g, cy);
    if (o.helmet) hat(g, 0, cy - R + 8, 1, 0, o.back ? 'back' : o.lamp);
    if (o.front) { limb(g, c, 24, cy + 20, Q[0], Q[1], (Q[0] + 30) / 2 + 10, (Q[1] + cy + 34) / 2 + 12); if (o.item) o.item(g, Q[0], Q[1]); paw(g, Q[0], Q[1], Q[2] || 0, true); }
    glove = null;
    g.restore();
  }
  function hat(g, x, y, s, a = 0, lamp) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.beginPath(); g.moveTo(-31, 0); g.bezierCurveTo(-31, -40, 31, -40, 31, 0); g.closePath(); sh(g, lin(g, -30, -30, 30, 0, '#ffe46a', '#f4c020', '#c08c08'), 3.2);
    g.beginPath(); g.moveTo(-5, -30); g.quadraticCurveTo(-7, -14, -6, 0); g.moveTo(5, -30); g.quadraticCurveTo(7, -14, 6, 0); g.strokeStyle = 'rgba(120,80,0,0.55)'; g.lineWidth = 2; g.stroke();
    E(g, -17, -17, 6, 3.4, -0.8); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
    g.beginPath(); g.roundRect(-38, -3, 76, 9, 4.5); sh(g, lin(g, 0, -3, 0, 6, '#ffd83a', '#cf9a0c'), 3);
    if (lamp === 'back') { g.restore(); return; }
    g.beginPath(); g.roundRect(-9, -24, 18, 17, 4); sh(g, '#6a7280', 2.8); E(g, 0, -15.5, 5.6); sh(g, lamp === 'on' ? '#fffbd0' : lamp === 'off' ? '#7e8790' : rad(g, -2, -17, 1, 6, '#ffffff', '#cfe0ea'), 2);
    if (lamp === 'off') { g.beginPath(); g.moveTo(-3, -19); g.lineTo(0, -16); g.lineTo(-1, -13); g.lineTo(3, -11.5); g.strokeStyle = K; g.lineWidth = 1.4; g.stroke(); }
    if (lamp === 'on') { E(g, 0, -15.5, 46); g.fillStyle = rad(g, 0, -15.5, 3, 46, 'rgba(255,246,170,0.95)', 'rgba(255,232,110,0.35)', 'rgba(255,220,80,0)'); g.fill(); }
    g.restore();
  }
  const one = (a = 0.12, s = 1.35, lit = false) => (g, x, y) => stick(g, x, y - 3, s, a, lit);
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
  function say(g, W0, x, foot, s, w, h, side, text, size) {
    const tip = [x + side * 15 * s, foot - 117 * s];
    bubble(g, Math.max(w / 2 + 8, Math.min(W0 - w / 2 - 8, tip[0] + side * w * 0.25)), tip[1] - 21 - h / 2, w, h, side, text, size, tip);
  }
  function bubble(g, x, y, w, h, side, text, size, tip) {
    const a = w / 2, b = h / 2, d = side;
    const q0 = Math.PI / 2 + d * 0.62, q1 = Math.PI / 2 + d * 0.24;
    g.beginPath(); const from = d > 0 ? q0 : q1, to = d > 0 ? q1 : q0;
    g.ellipse(x, y, a, b, 0, from, to + TAU);
    const [tx, ty] = tip || [x - d * a * 0.5, y + b + 23];
    const ex = x + Math.cos(from) * a, ey = y + Math.sin(from) * b;
    if (d > 0) { g.quadraticCurveTo(x - a * 0.27, y + b + 12, tx, ty); g.quadraticCurveTo(x - a * 0.56, y + b + 9, ex, ey); }
    else { g.quadraticCurveTo(x + a * 0.56, y + b + 9, tx, ty); g.quadraticCurveTo(x + a * 0.27, y + b + 12, ex, ey); }
    g.closePath(); sh(g, '#fffdf2', 4);
    g.fillStyle = K; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; text.split('\n').forEach((t, i, all) => g.fillText(t, x, y + 1 + (i - (all.length - 1) / 2) * size * 1.18));
  }
  function fur(g, x, y, s, c, d, a = 0, seed = 5, bare = false, kind = 'shaggy') {
    const r = rnd(seed), hi = mix(c, '#ffffff', 0.3), lo = mix(c, d, 0.55);
    g.save(); g.translate(x, y); g.scale(s, s); if (!bare) { E(g, 3, 5, 34, 7); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); } g.rotate(a);
    if (kind === 'fluffy') { const B = [[-22, -9, 11], [22, -9, 11], [-12, -20, 12], [12, -20, 12], [0, -27, 12], [0, -10, 14]]; for (const [q, w, e] of B) { E(g, q, w, e); sh(g, null, 5); } B.forEach(([q, w, e], i) => { E(g, q, w, e); sh(g, [c, hi, lo][i % 3], 0); }); }
    else {
    const L = []; for (let i = 0; i < 9; i++) L.push(i); L.sort((p, q) => Math.abs(q - 4) - Math.abs(p - 4));
    for (const i of L) { const k = i - 4; lock(g, k * 4.6, 0, k * 0.23, 30 + r() * 12 - Math.abs(k) * 1.5, 6.4, k < 0 ? -9 : 9, [c, hi, lo][i % 3], 2.4); }
    }
    E(g, 0, 2, 25, 6); sh(g, mix(c, '#ffffff', 0.45), 2.6);
    g.strokeStyle = d; g.lineWidth = 1.6; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 4, 0); g.lineTo(i * 4 + 1, 4); g.stroke(); }
    g.restore();
  }
  function scissorHand(g, x, y, s, a) {
    const F = '#f0b490'; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const cap = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = w + 5; g.stroke(); g.strokeStyle = F; g.lineWidth = w; g.stroke(); };
    cap(16, 21, 31, 27, 8); cap(14, 15, 36, 20, 9);
    E(g, 7, 4, 19, 20); sh(g, F, 3);
    g.save(); g.translate(76, 0);
    for (const k of [-1, 1]) {
      g.save(); g.rotate(k * 0.2);
      E(g, -40, -k * 9, 15, 11.5); g.strokeStyle = K; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#d8402a'; g.lineWidth = 6; g.stroke();
      P(g, [[92, k * 4], [0, -k * 6], [-25, -k * 8], [-25, k * 1], [0, k * 6]]); sh(g, lin(g, 0, -8, 0, 8, '#f4f8fc', '#b8c2cc', '#78828e'), 2.8); g.restore();
    }
    E(g, 0, 0, 4.8); sh(g, '#e8c04a', 2); g.restore();
    cap(10, -9, 38, -16, 10); cap(17, 8, 40, 15, 9.5);
    for (const [q, w] of [[38, -16], [40, 15]]) { E(g, q + 2, w - 2, 2.6, 1.8); g.fillStyle = 'rgba(255,240,225,0.8)'; g.fill(); }
    g.restore();
  }
  function fist(g, x, y, s, a) {
    const F = '#f0b490'; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.beginPath(); g.roundRect(-14, -15, 25, 31, 10); sh(g, F, 3);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-2, -16 + i * 8, 18 - (i === 3 ? 3 : 0), 8.4, 4.2); sh(g, F, 2.4); }
    g.beginPath(); g.moveTo(-9, -9); g.quadraticCurveTo(-2, -20, 9, -17); g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 13; g.stroke(); g.strokeStyle = F; g.lineWidth = 8; g.stroke();
    g.restore();
  }
  function tree(g, x, y, s, a, b, seed) {
    const r = rnd(seed); g.save(); g.translate(x, y); g.scale(s, s);
    E(g, 0, 0, 40, 8); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fill();
    P(g, [[-9, 0], [-6, -60], [6, -60], [10, 0]]); sh(g, lin(g, -9, 0, 9, 0, '#a86a34', '#5e3814'), 3);
    const C = [[-26, -74, 26], [26, -72, 27], [0, -58, 26], [-14, -100, 27], [16, -102, 26], [0, -84, 32]];
    for (const [q, w, e] of C) { E(g, q, w, e); sh(g, null, 6); }
    for (const [q, w, e] of C) { E(g, q, w, e); sh(g, rad(g, q - 9, w - 11, 3, e * 1.25, a, b), 0); }
    g.lineWidth = 2; g.strokeStyle = 'rgba(20,50,10,0.45)'; for (let i = 0; i < 12; i++) { const q = -36 + r() * 72, w = -110 + r() * 62; g.beginPath(); g.arc(q, w, 6, 0.3, 2.6); g.stroke(); }
    g.restore();
  }
  function flowers(g, x0, x1, y0, y1, n, seed) {
    const r = rnd(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); for (let a = 0; a < 5; a++) { E(g, x + Math.cos(a * 1.26) * 4, y + Math.sin(a * 1.26) * 4, 3); g.fillStyle = ['#ffffff', '#ffe040', '#ff8ab8'][i % 3]; g.fill(); } E(g, x, y, 2); g.fillStyle = '#e07a10'; g.fill(); }
  }
  const GR = ['#3f8a22', '#2a6a16', '#8cd45a'];
  const ROOF = [['#f0cc6a', '#d8a23c', '#96661c'], ['#e8945a', '#c8642c', '#84380e'], ['#a8d06a', '#74a63a', '#446a1c']];
  function stool(g, x, y, s, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineCap = 'round';
    for (const [p, q, c, d] of [[-14, 0, -18, 32], [14, 0, 18, 32], [-16, 18, 16, 18]]) { g.beginPath(); g.moveTo(p, q); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#b87840'; g.lineWidth = 4.6; g.stroke(); }
    g.beginPath(); g.roundRect(-22, -6, 44, 11, 4); sh(g, lin(g, 0, -6, 0, 5, '#dca060', '#a8703a'), 2.8); g.restore();
  }
  function mug(g, x, y, s, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.arc(13, 0, 8, -1.3, 1.3); g.strokeStyle = K; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#d8dce4'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.roundRect(-11, -13, 22, 26, 4); sh(g, lin(g, -11, 0, 11, 0, '#f4f6fa', '#b8bec8'), 2.6); g.fillStyle = '#d8402a'; g.fillRect(-9.6, -4, 19.2, 5); g.restore();
  }
  const VIO = ['#9466d0', '#5a3290'], PINK = ['#ec6aa8', '#a8306a'], LIME = ['#74d64a', '#2f7a1a'], SUN = ['#f0d050', '#a07c10'];


  function p1(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.7, '#3f8fe0', '#8accf4', '#e6f4d8'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, 60, 46, 8, 110, '#fffbe0', 'rgba(255,240,150,0.8)', 'rgba(255,240,150,0)'); g.fillRect(0, 0, w, h);
    cloud(g, 190, 52, 0.62, '#ffffff', '#bcdcf4'); cloud(g, 372, 36, 0.5, '#ffffff', '#c8e2f6');
    hill(g, w, h, 152, 12, 0.012, 4.2, '#a8dc80', '#6eb04a');
    house(g, 330, 160, 0.24, { roof: ROOF[0], seed: 5 }); house(g, 372, 163, 0.2, { roof: ROOF[1], seed: 9 }); house(g, 296, 163, 0.18, { roof: ROOF[2], seed: 13 });
    hill(g, w, h, 196, 14, 0.013, 1.2, '#84cc54', '#4a9a30');
    g.beginPath(); g.moveTo(10, h + 10); g.bezierCurveTo(130, 280, 300, 300, 330, 232); g.quadraticCurveTo(342, 205, 326, 196); g.lineTo(338, 193); g.quadraticCurveTo(366, 212, 362, 240); g.bezierCurveTo(350, 310, 270, 320, 236, h + 10); g.closePath(); sh(g, lin(g, 0, 200, 0, h, '#ecd29a', '#c49a58'), 2.4);
    tree(g, 400, 262, 0.95, '#9ad85a', '#2f7a1e', 4); tree(g, 30, 236, 0.85, '#8ccc50', '#2a6a16', 9);
    tufts(g, 0, 90, 270, h, 9, 4, GR); tufts(g, 280, w, 290, h, 16, 8, GR); flowers(g, 292, w, 286, 326, 11, 12); flowers(g, 6, 60, 262, 300, 4, 5);
    hero(g, 158, 312, 1.62, { step: 1, look: [0.9, -0.1], right: [74, -50, 0], left: [-66, -34, 2.2], item: one(0.16, 1.3), tilt: -0.18 });
  }
  function p2(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.7, '#4a94e0', '#98d0f2', '#f2f2d0'); g.fillRect(0, 0, w, h);
    cloud(g, 404, 44, 0.62, '#ffffff', '#c0def4');
    hill(g, w, h, 170, 9, 0.012, 2, '#9ad46a', '#5ea83a');
    house(g, 398, 214, 0.82, { open: true, roof: ROOF[1], seed: 9 }); house(g, 262, 196, 0.6, { open: true, roof: ROOF[2], seed: 13 });
    hill(g, w, h, 236, 6, 0.014, 3.2, '#7cc84a', '#3a8424');
    g.beginPath(); g.moveTo(40, h + 10); g.bezierCurveTo(200, 290, 330, 290, 412, 216); g.lineTo(436, 220); g.bezierCurveTo(400, 300, 330, 320, 290, h + 10); g.closePath(); sh(g, lin(g, 0, 210, 0, h, '#ecd29a', '#c49a58'), 2.4);
    tufts(g, 330, w, 272, h, 13, 8, GR); tufts(g, 0, 60, 280, h, 6, 3, GR); flowers(g, 350, w, 280, 326, 8, 21);
    hero(g, 128, 316, 1.72, { look: [0.8, 0], left: [-62, -104, -0.35], right: [76, -46, 0], item: one(0.14, 1.25) });
    bubble(g, 232, 76, 164, 66, 1, 'Я дома!', 27);
  }
  const mom = () => ({ ...Sprites.FRIENDS[1], tuft: 'curl' });
  const son = () => { const H = Sprites.HERO; return { ...H, fur: mix(H.fur, H.fur === '#e6ecf2' ? '#8ab4e8' : '#ffffff', 0.38), dark: mix(H.dark, H.fur, 0.4), tuft: 'twin', iris: null }; };
  const momFur = (g, x, y, s, a, b) => { const m = mom(); fur(g, x, y, s, m.fur, m.dark, a, 8, b); };
  const sonFur = (g, x, y, s, a, b) => { const m = son(); fur(g, x, y, s, m.fur, m.dark, a, 5, b, m.coat); };
  const FR = (i) => ({ ...Sprites.FRIENDS[i], coat: 'shaggy' });
  function bow(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); for (const k of [-1, 1]) { P(g, [[0, 0], [k * 19, -11], [k * 17, 11]]); sh(g, '#ffd23a', 3); } E(g, 0, 0, 5.5); sh(g, '#f0a020', 2.6); g.restore(); }
  function cage(g, x, y, s, who, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.a || 0); g.scale(s, s);
    if (o.shadow !== false) { E(g, 0, 3, 82, 13); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill(); }
    g.beginPath(); g.rect(-62, -132, 124, 126); sh(g, lin(g, 0, -132, 0, -6, '#2a1d16', '#4a3426'), 3);
    hero(g, 0, -10, 1, { shadow: false, mood: 'wow', look: o.look || [0, 0], left: [-46, -86, -0.3], right: [46, -86, 0.3], ...o.pose }, who);
    for (let k = 0; k < 6; k++) { g.beginPath(); g.roundRect(-62 + k * 23.4, -134, 7.4, 130, 3); sh(g, lin(g, -62 + k * 23.4, 0, -54 + k * 23.4, 0, '#eef2f6', '#a4acb8', '#646c78'), 2.6); }
    for (const q of [-144, -14]) { g.beginPath(); g.roundRect(-72, q, 144, 18, 5); sh(g, lin(g, 0, q, 0, q + 18, '#d09050', '#7a4a20'), 3.4); for (const k of [-60, 60]) { E(g, k, q + 9, 3); sh(g, '#c8ccd4', 1.6); } }
    g.beginPath(); g.arc(0, -146, 12, Math.PI, 0); g.strokeStyle = K; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#a4acb8'; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  function track(g, a, b, c, h, y, col, bend = 40) {
    g.beginPath(); g.moveTo(a, h + 6); g.bezierCurveTo(a + bend, h - 44, c - 30, y + 46, c, y); g.lineTo(c + 7, y); g.bezierCurveTo(c - 8, y + 50, b + bend - 8, h - 36, b, h + 6); g.closePath(); g.fillStyle = col; g.fill();
  }
  function horse(g, x, y, s, ph) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const leg = (a, b, k1, k2) => { g.beginPath(); g.moveTo(a, b); g.lineTo(a + k1, b + 17); g.lineTo(a + k1 + k2, b + 33); g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    leg(-24, -34, ph ? -14 : 8, -8); leg(-16, -34, ph ? 6 : -10, -10); leg(20, -34, ph ? 16 : 4, ph ? -8 : -12); leg(26, -36, ph ? 6 : 18, ph ? -12 : -4);
    E(g, 0, -44, 34, 14.5, -0.05); g.fill();
    P(g, [[14, -50], [34, -84], [46, -80], [34, -38]]); g.fill();
    g.save(); g.translate(44, -80); g.rotate(0.62); E(g, 8, 0, 17, 7.5); g.fill(); g.restore();
    P(g, [[35, -84], [36, -97], [43, -86]]); g.fill();
    g.beginPath(); g.moveTo(38, -92); g.quadraticCurveTo(18, -92, 8, -58); g.quadraticCurveTo(16, -62, 26, -66); g.fill();
    g.beginPath(); g.moveTo(-32, -50); g.quadraticCurveTo(-56, -56, -64, -34); g.quadraticCurveTo(-48, -40, -32, -40); g.fill(); g.restore();
  }

  function p3(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.62, '#4a94e0', '#98d0f2', '#eef4d0'); g.fillRect(0, 0, w, h);
    cloud(g, 214, 44, 0.7, '#ffffff', '#c0def4'); cloud(g, 500, 58, 0.6, '#ffffff', '#c0def4');
    hill(g, w, h, 176, 9, 0.011, 2, '#9ad46a', '#5ea83a');
    house(g, 262, 196, 0.6, { open: true, roof: ROOF[2], seed: 13 });
    house(g, 94, 232, 1.02, { open: true, roof: ROOF[0], seed: 5 }); house(g, 420, 232, 1.02, { open: true, roof: ROOF[1], seed: 9 });
    hill(g, w, h, 246, 4, 0.016, 1, '#7cc84a', '#3a8424');
    track(g, 336, 366, w + 10, h, 262, 'rgba(110,74,30,0.75)', 60); track(g, 418, 446, w + 40, h, 278, 'rgba(110,74,30,0.75)', 60);
    tufts(g, 0, 320, 262, h, 13, 6, GR); flowers(g, 6, 130, 300, 328, 5, 9);
    stool(g, 398, 292, 1, 1.35); mug(g, 60, 288, 0.95, -1.3);
    hero(g, 246, 326, 1.42, { mood: 'wow', look: [-0.5, 0], left: [-66, -28, 2.6], right: [72, -28, 0.4], item: one(0.6, 1.25) });
  }
  function p4(g, w, h) {
    g.fillStyle = '#3a2414'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.beginPath(); g.roundRect(-20, i * 27 - 8, w + 40, 28, 12); sh(g, lin(g, 0, i * 27 - 8, 0, i * 27 + 20, '#8a6238', '#664224', '#3c2612'), 2.6); }
    g.fillStyle = lin(g, 0, 226, 0, h, '#7a5630', '#9a7040'); g.fillRect(0, 226, w, h); g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 226); g.lineTo(w, 226); g.stroke();
    for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(130 + (i - 2.5) * 26, 226); g.lineTo(130 + (i - 2.5) * 74, h); g.lineWidth = 1.8; g.strokeStyle = 'rgba(30,14,4,0.6)'; g.stroke(); }
    g.save(); g.translate(-72, 0);
    g.beginPath(); g.roundRect(118, 26, 156, 206, [78, 78, 0, 0]); sh(g, '#5a3414', 5);
    g.save(); g.beginPath(); g.roundRect(130, 38, 132, 194, [66, 66, 0, 0]); g.clip(); g.fillStyle = lin(g, 0, 38, 0, 232, '#8accf4', '#d8f0f0', '#a8d070'); g.fillRect(130, 38, 132, 200); g.fillStyle = '#6cb840'; g.fillRect(130, 178, 132, 60); g.restore();
    g.beginPath(); g.roundRect(130, 38, 132, 194, [66, 66, 0, 0]); sh(g, null, 4);
    P(g, [[130, 230], [262, 230], [340, h], [52, h]]); g.fillStyle = 'rgba(255,246,190,0.42)'; g.fill();
    P(g, [[176, 232], [216, 232], [236, h], [150, h]]); g.fillStyle = 'rgba(40,20,6,0.32)'; g.fill(); g.restore();
    g.save(); g.translate(300, 116); g.rotate(0.12); g.beginPath(); g.rect(-72, -62, 144, 122); sh(g, lin(g, -72, -62, 72, 60, '#e8b060', '#a8702c'), 4.6); g.beginPath(); g.rect(-60, -50, 120, 98); g.fillStyle = lin(g, 0, -50, 0, 48, '#bfe2f4', '#e4f2cc'); g.fill();
    g.save(); g.clip(); hero(g, -29, 54, 0.62, { shadow: false }); hero(g, 32, 52, 0.55, { shadow: false }, mom()); bow(g, 45, 2, 0.55); hero(g, 3, 60, 0.36, { shadow: false }, son()); g.restore();
    g.beginPath(); g.rect(-60, -50, 120, 98); sh(g, null, 3); g.beginPath(); g.moveTo(20, -50); g.lineTo(8, -22); g.lineTo(18, -10); g.lineTo(8, 14); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke(); g.restore();
    stool(g, 40, 272, 1.25, 1.5); mug(g, 336, 246, 1, 1.2);
    momFur(g, 268, 322, 1.05, 0.12); momFur(g, 192, 292, 0.62, -0.25); sonFur(g, 348, 304, 0.72, -0.1); sonFur(g, 96, 326, 0.62, 0.15);
    hero(g, 124, 240, 0.98, { mood: 'wow', look: [0.5, 0.8], shadow: false, left: [-62, -66, -0.8], right: [70, -40, 0], item: one(0.1, 1.2) });
  }
  function p5(g, w, h) {
    g.fillStyle = rad(g, w * 0.6, h * 0.4, 20, 330, '#e8a050', '#a05c30', '#4a2614'); g.fillRect(0, 0, w, h);
    g.save(); g.globalAlpha = 0.2; for (let i = 0; i < 9; i++) { g.fillStyle = '#1e0e04'; g.fillRect(0, i * 38 + 30, w, 4); } g.restore();
    hero(g, 146, 356, 2.75, { mood: 'sad', look: [0.85, 0.5], shadow: false, front: true, left: [-60, -20, 0], right: [63, -40, 0.1], item: (q, x, y) => { const m = mom(); fur(q, x + 1, y - 9, 0.72, m.fur, m.dark, 0.1, 8, true); } });
  }
  function p6(g, w, h) {
    g.fillStyle = '#d8341c'; g.fillRect(0, 0, w, h); const cx = 200, cy = 200;
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + 0.06; P(g, [[cx, cy], [cx + Math.cos(a) * 700, cy + Math.sin(a) * 700], [cx + Math.cos(a + 0.12) * 700, cy + Math.sin(a + 0.12) * 700]]); g.fillStyle = '#ffb428'; g.fill(); }
    g.fillStyle = rad(g, cx, cy, 20, 330, 'rgba(255,246,190,0.95)', 'rgba(255,210,80,0.55)', 'rgba(255,120,30,0)'); g.fillRect(0, 0, w, h);
    hero(g, 200, 388, 3.1, { mood: 'angry', look: [0.25, 0.1], shadow: false, front: true, left: [-52, -30, 0], right: [62, -46, 0], item: one(0.14, 1.25) });
    bubble(g, 392, 62, 200, 68, 1, 'Ну, держись!', 24);
  }
  const EV = ['#4a5a24', '#26340f', '#b0903c'];
  function p7(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.62, '#2e2454', '#8a3a62', '#f07a44', '#ffc858'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, 318, 150, 10, 190, '#fff4b8', 'rgba(255,206,96,0.75)', 'rgba(255,150,60,0)'); g.fillRect(0, 0, w, h);
    E(g, 318, 146, 40); g.fillStyle = '#fff0a4'; g.fill();
    cloud(g, 90, 46, 0.6, '#d86a6a', '#7a3a66');
    hill(g, w, h, 172, 8, 0.012, 3, '#8a4a4e', '#5a3040');
    rig(g, 246, 104, 0.32);
    hill(g, w, h, 178, 5, 0.013, 1.4, '#7c8a3c', '#38501e');
    house(g, 62, 196, 0.5, { open: true, roof: ROOF[1], seed: 9 });
    P(g, [[-10, 296], [150, 262], [262, 222], [300, 180], [306, 181], [276, 230], [160, 276], [-10, 316]]); g.fillStyle = '#6a4a26'; g.fill(); P(g, [[-10, 336], [190, 290], [306, 232], [326, 182], [332, 183], [320, 242], [206, 306], [-10, 354]]); g.fill();
    tufts(g, 290, w, 296, h, 9, 7, EV); tufts(g, 0, 120, 250, 274, 7, 3, EV);
    for (const [x, y, q] of [[74, 306, 15], [52, 314, 11], [96, 314, 10], [34, 308, 7]]) { E(g, x, y, q, q * 0.8); g.fillStyle = 'rgba(236,190,140,0.8)'; g.fill(); }
    g.strokeStyle = 'rgba(255,240,210,0.75)'; g.lineWidth = 4; g.lineCap = 'round'; for (const [x, y, l] of [[40, 216, 46], [24, 240, 60], [42, 264, 40]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    g.save(); g.translate(176, 318); g.rotate(0.13); hero(g, 0, 0, 1.5, { mood: 'angry', look: [0.95, -0.2], step: 1.25, left: [-66, -46, -1.2], right: [76, -58, 0], item: one(0.2, 1.3), tilt: -0.35 }); g.restore();
  }
  function wagon(g, S) {
    g.fillStyle = S; g.strokeStyle = S;
    const box = (x, y, s, e) => { g.fillStyle = S; g.fillRect(x, y - 6 * s, 52 * s, 6 * s); g.fillRect(x, y - 50 * s, 52 * s, 6 * s); for (let k = 0; k < 6; k++) g.fillRect(x + 1 + k * 9.6 * s, y - 50 * s, 3 * s, 48 * s);
      const cx = x + 26 * s, cy = y - 22 * s; E(g, cx, cy, 14 * s); g.fill(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; lock(g, cx + Math.cos(a) * 11 * s, cy + Math.sin(a) * 11 * s, a + 1.57 + Math.cos(a) * 0.4, 9 * s, 3 * s, 2, S, 0); }
      for (const k of [-1, 1]) { E(g, cx + k * 5 * s, cy - 2 * s, 4 * s, 5 * s); g.fillStyle = '#ffe9a8'; g.fill(); E(g, cx + k * 5 * s + e, cy - 1 * s, 1.6 * s, 2.1 * s); g.fillStyle = S; g.fill(); } };
    g.fillRect(-20, 196, 274, 10); const r = rnd(6), q = 0.6;
    [[-14, 8], [-12, 8], [2, 7], [16, 6], [32, 5], [62, 3], [92, 1]].forEach(([x0, n], row) => { for (let i = 0; i < n; i++) box(x0 + i * 32.6 + (r() - 0.5) * 3, 197 - row * 27.6, q, (r() - 0.5) * 1.6); });
    g.strokeStyle = S; g.lineWidth = 2.6; for (const [a, b] of [[-16, 80], [250, 128]]) { g.beginPath(); g.moveTo(a, 198); g.quadraticCurveTo((a + b) / 2 + (a < 0 ? -22 : 34), 70, b, 6); g.stroke(); }
    for (const x of [18, 118, 214]) { E(g, x, 212, 22); g.lineWidth = 7; g.stroke(); for (let k = 0; k < 4; k++) { const a = k * 0.785 + 0.2; g.beginPath(); g.moveTo(x + Math.cos(a) * 22, 212 + Math.sin(a) * 22); g.lineTo(x - Math.cos(a) * 22, 212 - Math.sin(a) * 22); g.lineWidth = 3; g.stroke(); } E(g, x, 212, 6); g.fillStyle = S; g.fill(); }
  }
  function rig(g, x, y, k) {
    const S = '#170d16'; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = S; horse(g, 360, 226, 0.92, 1); horse(g, 392, 228, 0.92, 0);
    wagon(g, S); g.fillStyle = S; g.strokeStyle = S;
    g.lineWidth = 4; g.beginPath(); g.moveTo(250, 200); g.lineTo(380, 196); g.stroke();
    g.fillRect(244, 172, 42, 8); P(g, [[270, 178], [294, 200], [286, 204], [260, 186]]); g.fill();
    g.beginPath(); g.moveTo(246, 174); g.bezierCurveTo(238, 142, 254, 124, 272, 126); g.bezierCurveTo(292, 130, 298, 152, 290, 174); g.closePath(); g.fill();
    g.lineWidth = 11; g.beginPath(); g.moveTo(270, 172); g.lineTo(296, 174); g.lineTo(299, 198); g.stroke(); g.fillRect(294, 194, 17, 8);
    g.lineWidth = 9; g.beginPath(); g.moveTo(272, 138); g.lineTo(284, 156); g.lineTo(306, 150); g.stroke(); E(g, 308, 150, 6.5); g.fill();
    g.lineWidth = 2.2; for (const [a, b] of [[396, 152], [428, 154]]) { g.beginPath(); g.moveTo(310, 150); g.quadraticCurveTo(358, 174, a, b); g.stroke(); }
    g.fillRect(264, 110, 15, 22); E(g, 272, 96, 19, 24); g.fill(); P(g, [[288, 92], [305, 103], [288, 108]]); g.fill();
    g.beginPath(); g.moveTo(280, 107); g.quadraticCurveTo(306, 118, 316, 86); g.quadraticCurveTo(302, 104, 282, 102); g.fill(); P(g, [[274, 114], [290, 110], [297, 130]]); g.fill();
    const r = rnd(9); E(g, 270, 74, 29, 23); g.fill(); for (let i = 0; i < 30; i++) { const a = Math.PI * (0.8 + i / 29 * 1.4), q = Math.cos(a); lock(g, 270 + q * 24, 77 + Math.sin(a) * 19, a + 1.57 + q * 0.45, 13 + r() * 7, 6.5, q * 6, S, 0); }
    g.restore();
  }
  function p8(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.62, '#2e2454', '#8a3a62', '#f07a44', '#ffc858'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, 250, 196, 20, 230, '#fff4b8', 'rgba(255,206,96,0.8)', 'rgba(255,150,60,0)'); g.fillRect(0, 0, w, h);
    E(g, 250, 190, 78); g.fillStyle = '#fff0a4'; g.fill();
    cloud(g, 430, 60, 0.7, '#d86a6a', '#7a3a66'); cloud(g, 60, 50, 0.55, '#d86a6a', '#7a3a66');
    hill(g, w, h, 176, 10, 0.012, 4.4, '#8a4a4e', '#5a3040');
    rig(g, 24, 2, 1);
    hill(g, w, h, 240, 5, 0.012, 0.5, '#4e5426', '#26340f'); track(g, 8, 42, 90, h, 239, '#6a4a26'); track(g, 150, 190, 206, h, 239, '#6a4a26');
    g.fillStyle = 'rgba(214,170,120,0.55)'; for (const [x, y, q] of [[44, 226, 15], [26, 232, 11], [62, 233, 11], [8, 234, 7]]) { E(g, x, y, q); g.fill(); }
    tufts(g, 220, w, 270, h, 17, 5, ['#5a6a24', '#1e2a0c', '#a88a3a'], 1.2);
  }
  function p9(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.7, '#0e1238', '#26306e', '#4a5a96'); g.fillRect(0, 0, w, h);
    const r = rnd(8); for (let i = 0; i < 34; i++) { E(g, r() * w, r() * 150, 0.8 + r() * 1.3); g.fillStyle = '#fff6d8'; g.fill(); }
    g.beginPath(); g.arc(66, 56, 27, -1.9, 1.5); g.quadraticCurveTo(88, 52, 57, 30.5); g.closePath(); g.fillStyle = '#fff6d8'; g.fill();
    hill(g, w, h, 176, 12, 0.012, 1.6, '#2c3a6a', '#1c2650'); hill(g, w, h, 240, 6, 0.012, 4, '#2e5a4a', '#142e28');
    P(g, [[-10, 292], [w + 10, 272], [w + 10, 306], [-10, 330]]); sh(g, '#5a5470', 2.4);
    g.save(); g.translate(w - 112, 282); g.rotate(-0.12);
    [[-46, 5], [-40, 5], [-22, 4], [2, 3], [30, 2]].forEach(([x0, n], row) => { for (let i = 0; i < n; i++) cage(g, x0 + 4 + i * 57, -53 - row * 58, 0.37, FR((i * 2 + row * 3 + 1) % 6), { shadow: false, look: [-0.8, 0.4], a: ((i * 7 + row * 5) % 3 - 1) * 0.03 }); });
    g.beginPath(); g.roundRect(-68, -54, 230, 20, 4); sh(g, lin(g, 0, -54, 0, -34, '#a87040', '#5a3416'), 4);
    E(g, 26, -8, 44); sh(g, null, 17); g.strokeStyle = '#8a5a30'; g.lineWidth = 9; E(g, 26, -8, 44); g.stroke(); for (let k = 0; k < 4; k++) { const a = k * 0.785 + 0.3; g.beginPath(); g.moveTo(26 + Math.cos(a) * 40, -8 + Math.sin(a) * 40); g.lineTo(26 - Math.cos(a) * 40, -8 - Math.sin(a) * 40); g.strokeStyle = K; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#a87040'; g.lineWidth = 4.6; g.stroke(); } E(g, 26, -8, 10); sh(g, '#c8a050', 3); g.restore();
    g.beginPath(); g.moveTo(w - 118, 312); g.quadraticCurveTo(w - 108, 282, w - 82, 286); g.quadraticCurveTo(w - 58, 290, w - 56, 314); g.closePath(); sh(g, lin(g, 0, 284, 0, 314, '#a8aec4', '#5a6078'), 3.4);
    g.strokeStyle = '#ffe860'; g.lineWidth = 5; g.lineCap = 'round'; for (const [a, b, c, d] of [[w - 128, 286, w - 146, 272], [w - 134, 302, w - 156, 300], [w - 110, 272, w - 118, 252]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    cage(g, 160, 258, 0.92, FR(0), { a: -0.42, shadow: false, look: [0.5, 0.6] });
    E(g, 150, 312, 66, 9); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; for (const [x0, y0, x1, y1, x2, y2] of [[312, 104, 288, 84, 262, 92], [318, 134, 302, 118, 282, 122], [290, 74, 260, 54, 226, 66]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
  }
  function p10(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.62, '#7a86cc', '#f0a4a8', '#ffe0a0'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, 276, 142, 8, 150, '#fffbe0', 'rgba(255,226,140,0.85)', 'rgba(255,200,130,0)'); g.fillRect(0, 0, w, h); E(g, 276, 142, 30); g.fillStyle = '#fff6c0'; g.fill();
    cloud(g, 80, 50, 0.6, '#ffe4dc', '#d090a8');
    hill(g, w, h, 150, 10, 0.013, 2, '#a8dc78', '#68b044');
    tree(g, 40, 178, 0.7, '#9ad85a', '#2f7a1e', 4); tree(g, 350, 176, 0.62, '#9ad85a', '#2f7a1e', 9);
    hill(g, w, h, 188, 5, 0.013, 1, '#8cd45a', '#4a9a30');
    g.beginPath(); g.moveTo(-10, 206); g.bezierCurveTo(120, 188, 260, 220, w + 10, 196); g.lineTo(w + 10, 240); g.bezierCurveTo(260, 262, 120, 228, -10, 250); g.closePath(); sh(g, lin(g, 0, 196, 0, 250, '#5cc0f0', '#2a86cc'), 3);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y, l] of [[40, 222, 34], [130, 214, 26], [214, 232, 38], [310, 220, 30], [100, 236, 20]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke(); }
    P(g, [[236, h + 6], [286, h + 6], [270, 244], [262, 243]]); g.fillStyle = '#8a6430'; g.fill(); P(g, [[336, h + 6], [386, h + 6], [328, 246], [320, 246]]); g.fill();
    tufts(g, 0, 60, 272, h, 7, 4, GR); flowers(g, 12, 70, 290, 326, 5, 3);
    hero(g, 142, 324, 1.62, { mood: 'sad', look: [0.75, 0.2], left: [-60, -92, 0.5], right: [70, -26, 0.5], item: one(1, 1.25), tilt: 0.2 });
    for (const [x, y, q] of [[238, 172, 1], [60, 176, 0.8], [250, 196, 0.7]]) { g.save(); g.translate(x, y); g.scale(q, q); g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(9, 3, 0, 7); g.quadraticCurveTo(-9, 3, 0, -11); sh(g, '#c8ecff', 2.4); g.restore(); }
  }
  function meadow(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.6, '#3f8fe0', '#8accf4', '#e6f4d8'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, w - 60, 44, 8, 110, '#fffbe0', 'rgba(255,240,150,0.8)', 'rgba(255,240,150,0)'); g.fillRect(0, 0, w, h);
    hill(g, w, h, 156, 12, 0.012, 4.2, '#a8dc80', '#6eb04a');
  }
  function p11(g, w, h) {
    meadow(g, w, h); cloud(g, 110, 50, 0.6, '#ffffff', '#bcdcf4');
    tree(g, 30, 196, 0.8, '#9ad85a', '#2f7a1e', 4);
    hero(g, 128, 196, 0.72, { mood: 'wow', look: [0.9, 0.3], left: [-62, -100, -0.4], right: [74, -50, 0], item: one(0.1, 1.3) });
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d] of [[100, 110, 92, 96], [128, 104, 128, 88], [156, 110, 164, 96]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    hill(g, w, h, 204, 9, 0.013, 0.4, '#84cc54', '#3a8a26');
    tufts(g, 0, 190, 262, h, 12, 4, GR); flowers(g, 20, 190, 270, 326, 10, 5);
    P(g, [[388, h], [330, 318], [250, 322], [214, h]]); g.fillStyle = 'rgba(90,60,24,0.35)'; g.fill();
    cage(g, 336, 318, 1.3, FR(0), { a: 0.1, look: [-0.9, -0.3], pose: { left: [-60, -104, -0.4], right: [54, -96, 0.4] } });
    tufts(g, 236, 420, 316, h + 4, 9, 15, GR, 1.2);
    bubble(g, 300, 40, 190, 62, -1, 'Помогите!', 24);
  }
  function p12(g, w, h) {
    meadow(g, w, h); cloud(g, 236, 46, 0.7, '#ffffff', '#bcdcf4');
    hill(g, w, h, 206, 7, 0.013, 2, '#84cc54', '#3a8a26'); tufts(g, 0, w, 236, 290, 16, 9, GR); flowers(g, 210, 300, 270, 324, 5, 8);
    cage(g, 376, 312, 1.12, FR(0), { look: [-0.9, 0.5], pose: { left: [-40, -98, -0.3], right: [40, -98, 0.3] } });
    g.fillStyle = rad(g, 284, 246, 4, 62, 'rgba(255,248,180,0.9)', 'rgba(255,220,110,0.4)', 'rgba(255,220,110,0)'); E(g, 284, 246, 62); g.fill();
    stick(g, 266, 298, 2, 0.1, true);
    hero(g, 116, 322, 1.62, { mood: 'happy', look: [0.95, 0.35], left: [-64, -80, -1.1], right: [70, -44, 1.3] });
    bubble(g, 216, 62, 226, 66, 1, 'Сейчас бахнет!', 23);
  }
  const PAGES = [
    [[18, 18, 440, 334, p1], [470, 18, 472, 334, p2], [18, 364, 520, 338, p3], [550, 364, 392, 338, p4]],
    [[18, 18, 392, 334, p5], [422, 18, 520, 334, p8], [18, 364, 512, 338, p6], [542, 364, 400, 338, p7]],
    [[18, 18, 520, 334, p9], [550, 18, 392, 334, p10], [18, 364, 440, 338, p11], [470, 364, 472, 338, p12]],
  ];
  function noise(g, w, h, a) {
    const d = g.getImageData(0, 0, w, h), r = rnd(77);
    for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * a; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0);
  }
  function page(cv, list, k = 2) {
    cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = lin(g, 0, 0, W, H, '#f6ead0', '#e6d2a6'); g.fillRect(0, 0, W, H);
    for (const [x, y, w, h, f] of list) {
      g.fillStyle = 'rgba(60,30,8,0.35)'; g.fillRect(x + 4, y + 5, w, h);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(g, w, h); g.restore();
      g.strokeStyle = K; g.lineWidth = 5; g.lineJoin = 'miter'; g.strokeRect(x, y, w, h);
    }
    noise(g, W * k, H * k, 14);
  }

  function wick(g, pts, w = 13) {
    const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); };
    g.lineJoin = 'round'; g.lineCap = 'round'; path(); g.strokeStyle = K; g.lineWidth = w + 5; g.stroke();
    path(); g.strokeStyle = '#9466d0'; g.lineWidth = w; g.stroke(); g.lineCap = 'butt'; g.setLineDash([6, 12]); for (const [q, c] of [[0, '#5fbf3a'], [6, '#f0a030']]) { path(); g.lineDashOffset = q; g.strokeStyle = c; g.stroke(); } g.setLineDash([]); g.lineDashOffset = 0;
  }
  function villain(g, x, y, s, wig, o = {}) {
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
    const arm = (pts, hx, hy) => { g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.strokeStyle = K; g.lineWidth = 25; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#f2ece0'; g.lineWidth = 19; g.stroke(); g.setLineDash([5, 9]); g.lineCap = 'butt'; g.strokeStyle = '#c8362a'; g.stroke(); g.setLineDash([]); };
    if (!o.pose) {
    arm([[42, -146], [92, -112], [108, -146]], 0, 0);
    arm([[-42, -146], [-100, -112], [-88, -164]], 0, 0);
    fur(g, -91, -190, 0.95, ...(o.tuft || ['#ec6aa8', '#a8306a']), -0.1, 8, true);
    scissorHand(g, 112, -158, 0.86, -0.42);
    g.save(); g.translate(-90, -178); g.scale(-1, 1); fist(g, 0, 0, 1, 0.1); g.restore();
    } else if (o.pose === 'drive') {
      arm([[-40, -146], [10, -92], [92, -104]], 0, 0); arm([[42, -146], [84, -112], [112, -120]], 0, 0);
      g.strokeStyle = '#5a3414'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(108, -106); g.quadraticCurveTo(170, -70, 260, -80); g.moveTo(124, -122); g.quadraticCurveTo(180, -90, 260, -92); g.stroke();
      fist(g, 104, -104, 0.95, 0.2); fist(g, 122, -122, 0.95, 0.1);
    } else if (o.pose === 'dip') {
      arm([[-42, -146], [-96, -96], [-66, -92]], 0, 0); arm([[42, -146], [88, -112], [108, -150]], 0, 0);
      wick(g, [[-56, -100], [-20, -60], [40, -70], [70, -150], [112, -166], [134, -156], [131, -106]]);
      fist(g, 112, -162, 0.95, 0.1); g.save(); g.translate(-58, -98); g.scale(-1, 1); fist(g, 0, 0, 0.95, 0.1); g.restore();
    } else if (o.pose === 'push') {
      arm([[-40, -146], [20, -100], [96, -128]], 0, 0); arm([[42, -146], [84, -120], [112, -150]], 0, 0); fist(g, 108, -130, 1, 0.1); fist(g, 126, -154, 1, 0);
    } else if (o.pose === 'aim') {
      arm([[-42, -146], [-96, -110], [-70, -88]], 0, 0); arm([[42, -146], [80, -104], [116, -106]], 0, 0); fist(g, 130, -108, 1, 0.1); g.save(); g.translate(-62, -92); g.scale(-1, 1); fist(g, 0, 0, 0.95, 0.1); g.restore();
    } else if (o.pose === 'point') {
      arm([[-42, -146], [-96, -110], [-70, -88]], 0, 0); arm([[42, -146], [92, -130], [104, -184]], 0, 0); fist(g, 108, -196, 1, -0.2); g.save(); g.translate(-62, -92); g.scale(-1, 1); fist(g, 0, 0, 0.95, 0.1); g.restore();
    } else if (o.pose === 'up') {
      for (const k of [-1, 1]) arm([[k * 42, -146], [k * 100, -124], [k * 96, -188]], 0, 0);
      fist(g, 98, -200, 1, 0.1); g.save(); g.translate(-98, -200); g.scale(-1, 1); fist(g, 0, 0, 1, 0.1); g.restore();
    }
    P(g, [[-26, -168], [0, -154], [26, -168], [26, -146], [0, -156], [-26, -146]]); sh(g, '#2c2434', 2.6);
    for (const k of [-1, 1]) { E(g, k * 40, -212, 10, 14, k * 0.25); sh(g, '#e8a27c', 3); E(g, k * 41, -212, 4.5, 8, k * 0.25); g.fillStyle = '#c87a58'; g.fill(); }
    g.beginPath(); g.moveTo(-36, -196); g.bezierCurveTo(-46, -262, -26, -296, 0, -296); g.bezierCurveTo(26, -296, 46, -262, 36, -196); g.bezierCurveTo(30, -160, -30, -160, -36, -196); g.closePath(); sh(g, rad(g, -12, -262, 6, 96, '#ffe0c4', '#f4b890', '#c87c58'), 3.6);
    E(g, -14, -272, 11, 6, -0.6); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); E(g, -1, -281, 3.4, 2.4, -0.3); g.fill();
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(k * 35, -222 - i * 5); g.quadraticCurveTo(k * 48, -230 - i * 6, k * (50 - i * 3), -240 - i * 7); g.strokeStyle = K; g.lineWidth = 4.6; g.stroke(); g.strokeStyle = '#8a86a8'; g.lineWidth = 2.2; g.stroke(); }
    if (o.shock) {
      for (const k of [-1, 1]) { E(g, k * 14, -224, 12.5, 14.5); sh(g, '#fffbe8', 2.8); E(g, k * 14 + 1, -224, 3, 3.6); g.fillStyle = K; g.fill(); P(g, [[k * 4, -244], [k * 6, -253], [k * 30, -248], [k * 31, -240], [k * 16, -244]]); sh(g, '#6e6a90', 2.6); }
      E(g, 0, -178, 13, 13); sh(g, '#4a1410', 3); g.save(); g.clip(); g.fillStyle = '#fff6dc'; g.fillRect(-14, -192, 28, 6); E(g, 0, -168, 9, 6); g.fillStyle = '#e0606a'; g.fill(); g.restore();
    } else {
    for (const k of [-1, 1]) {
      E(g, k * 14, -222, 11, 9.5); sh(g, '#fffbe8', 2.8); E(g, k * 14 + 4, -220, 3.4, 4.4); g.fillStyle = K; g.fill(); E(g, k * 14 + 3, -222, 1.2); g.fillStyle = '#fff'; g.fill();
      g.beginPath(); g.ellipse(k * 14, -222, 11, 9.5, 0, Math.PI, TAU); g.lineTo(k * 14 - 11, -222); sh(g, '#d89a78', 2.6);
      P(g, [[k * 2, -226], [k * 4, -235], [k * 30, -248], [k * 34, -240], [k * 20, -234]]); sh(g, '#6e6a90', 2.6);
      g.beginPath(); g.arc(k * 14, -207, 8, 0.4, 2.7); g.strokeStyle = 'rgba(120,50,40,0.6)'; g.lineWidth = 2; g.stroke();
    }
    g.beginPath(); g.moveTo(-24, -184); g.quadraticCurveTo(0, -164, 24, -188); g.quadraticCurveTo(0, -178, -24, -184); g.closePath(); sh(g, '#fff6dc', 2.6); for (const k of [-10, 0, 10]) { g.beginPath(); g.moveTo(k, -182); g.lineTo(k, -174); g.lineWidth = 1.6; g.stroke(); }
    }
    for (const k of [-1, 1]) {
      g.beginPath(); g.moveTo(0, -198); g.quadraticCurveTo(k * 26, -186, k * 46, -200); g.quadraticCurveTo(k * 58, -212, k * 60, -238); g.quadraticCurveTo(k * 48, -214, k * 34, -207); g.quadraticCurveTo(k * 16, -204, 0, -207); g.closePath(); sh(g, lin(g, 0, -238, 0, -190, '#b4b0d0', '#6e6a90'), 2.8);
    }
    g.beginPath(); g.moveTo(-11, -171); g.quadraticCurveTo(-9, -146, 6, -134); g.quadraticCurveTo(12, -150, 11, -171); g.quadraticCurveTo(0, -164, -11, -171); g.closePath(); sh(g, lin(g, 0, -171, 0, -134, '#8a86a8', '#5a5678'), 2.8);
    g.beginPath(); g.moveTo(-6, -214); g.quadraticCurveTo(-16, -196, 4, -194); g.quadraticCurveTo(26, -190, 20, -200); g.quadraticCurveTo(10, -204, 6, -216); g.closePath(); sh(g, rad(g, -3, -210, 1, 12, '#ffc4a8', '#e88468'), 2.8);
    if (wig) {
      g.save(); g.translate(2, -289); g.rotate(0.05);
      const C = [LIME, PINK, SUN, VIO, ['#5ab4f0', '#1a4c94']], q = rnd(21), of = (x) => C[Math.max(0, Math.min(4, Math.floor((x + 50) / 20)))];
      const put = (x, y, a, l, w, b) => { const [p, d] = of(x), t = q(); if (o.bite && x > 6 && x < 34 && y < 22) return; lock(g, x, y, a, l, w, b, t < 0.3 ? mix(p, '#ffffff', 0.28) : t > 0.75 ? mix(p, d, 0.45) : p, 2.6); };
      E(g, 0, 12, 44, 30); sh(g, o.bite ? '#7a5a3a' : '#5a3290', 3); if (o.bite) { g.strokeStyle = 'rgba(255,240,200,0.45)'; g.lineWidth = 1.4; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(2 + k * 5, -18); g.lineTo(-4 + k * 5, 26); g.moveTo(0, -16 + k * 5); g.lineTo(42, -14 + k * 5); g.stroke(); } }
      for (const [n, rx, ry, l] of [[17, 46, 38, 27], [14, 38, 28, 27], [11, 26, 17, 25], [7, 13, 8, 23]]) for (let k = 0; k < n; k++) {
        const m = k % 2 ? (k + 1) / 2 : n - 1 - k / 2, v = Math.PI * (1.17 - (m / (n - 1)) * 1.34), x = Math.cos(v) * rx, y = 20 - Math.sin(v) * ry;
        put(x, y, Math.cos(v) * 1.35, l + q() * 9, 9.5, Math.sign(x || 1) * (6 + q() * 5));
      }
      for (let k = 0; k < 11; k++) { const x = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 8.4; put(x, 20 + Math.abs(x) * 0.2, Math.PI - x * 0.013, 21 + q() * 9, 7.5, (q() - 0.5) * 9); }
      g.strokeStyle = '#fff3d0'; g.lineWidth = 2.2; for (const x of [-30, -10, 10, 30]) for (let k = 0; k < 2; k++) { const y = 2 + k * 11 + Math.abs(x) * 0.22; g.beginPath(); g.moveTo(x - 5, y - 3); g.lineTo(x + 5, y + 3); g.moveTo(x + 5, y - 3); g.lineTo(x - 5, y + 3); g.stroke(); }
      if (o.bite) for (const [x, y, u, v] of [[10, -14, 16, -30], [20, -10, 30, -24], [32, 0, 46, -8], [14, 14, 10, 28]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 10, u, v); g.strokeStyle = '#fff3d0'; g.lineWidth = 2; g.stroke(); }
      g.restore();
    }
    if (o.pose === 'panic') {
      arm([[42, -146], [104, -150], [62, -226]], 0, 0); arm([[-42, -146], [-104, -150], [-62, -226]], 0, 0);
      g.save(); g.translate(56, -242); g.scale(-1, 1); fist(g, 0, 0, 1.05, 0.5); g.restore(); fist(g, -56, -242, 1.05, 0.5);
    }
    g.restore();
  }
  function villainSheet(cv, k = 2) {
    cv.width = W * k; cv.height = 560 * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = lin(g, 0, 0, W, 560, '#f6ead0', '#e0c894'); g.fillRect(0, 0, W, 560);
    villain(g, 196, 510, 1.22, true); villain(g, 660, 510, 1.22, false);
    g.font = `900 20px ${FONT}`; g.textAlign = 'center'; g.fillStyle = K; g.fillText('В парике', 196, 548); g.fillText('Без парика, только в финале', 660, 548);
    noise(g, W * k, 560 * k, 12);
  }
  function old(g, x, y, s, o = {}) { hero(g, x, y, s, { helmet: true, lamp: 'off', ...o }, o.fur || Sprites.HEROES[6]); }
  function mesa(g, x, y, w, h, a, b, sd) {
    const r = rnd(sd); P(g, [[x, y], [x + w * 0.08, y - h * 0.55], [x + w * 0.16, y - h], [x + w * 0.8, y - h * 0.96], [x + w * 0.9, y - h * 0.5], [x + w, y]]); sh(g, lin(g, 0, y - h, 0, y, a, b), 2.6);
    g.save(); g.clip(); g.strokeStyle = 'rgba(70,20,0,0.28)'; g.lineWidth = 2.4; for (let k = 1; k < h / 13; k++) { const q = y - k * 13 + r() * 5; g.beginPath(); g.moveTo(x, q); g.lineTo(x + w, q + r() * 6 - 3); g.stroke(); } g.restore();
  }
  function desert(g, w, h, gy) {
    g.fillStyle = lin(g, 0, 0, 0, gy, '#5a2a6a', '#d0506a', '#ff9a50', '#ffd27a'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, w * 0.62, gy - 26, 14, 170, '#fff4c0', 'rgba(255,220,120,0.7)', 'rgba(255,170,80,0)'); g.fillRect(0, 0, w, h);
    E(g, w * 0.62, gy - 26, 36); g.fillStyle = '#fff2b0'; g.fill();
  }
  function keg(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(-15, -40); g.quadraticCurveTo(-23, -20, -15, 0); g.quadraticCurveTo(0, 5, 15, 0); g.quadraticCurveTo(23, -20, 15, -40); g.closePath(); sh(g, lin(g, -20, 0, 20, 0, '#c8623a', '#a03c20', '#5e1e0e'), 3);
    for (const q of [-32, -9]) { g.beginPath(); g.moveTo(-18, q); g.quadraticCurveTo(0, q + 5, 18, q); g.strokeStyle = K; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = '#8a919c'; g.lineWidth = 3; g.stroke(); }
    E(g, 0, -40, 15, 5); sh(g, '#7a4a2a', 2.8); E(g, 0, -20, 7.5); sh(g, '#ffd23a', 2); P(g, [[0, -26], [5, -16], [-5, -16]]); g.fillStyle = K; g.fill(); g.restore();
  }
  function cart(g, x, y, s, a, load) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); if (load) load(g);
    P(g, [[-44, -46], [44, -46], [34, -10], [-34, -10]]); sh(g, lin(g, 0, -46, 0, -10, '#a8b0bc', '#6a727e', '#3e444e'), 3.4);
    g.beginPath(); g.roundRect(-49, -52, 98, 10, 4); sh(g, lin(g, 0, -52, 0, -42, '#d0d6de', '#7a828e'), 3);
    for (const k of [-26, 0, 26]) { E(g, k, -47, 1.8); g.fillStyle = K; g.fill(); }
    for (const k of [-20, 20]) { E(g, k, -5, 10); sh(g, '#4a5058', 3.4); E(g, k, -5, 3.6); sh(g, '#c8ced8', 2); } g.restore();
  }
  function rails(g, x0, y0, x1, y1, n, wd = 7) {
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; g.save(); g.translate(x, y + 2); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.beginPath(); g.rect(-4, -2, 8, wd + 5); sh(g, '#7a4a24', 2); g.restore(); }
    for (const q of [0, wd]) { g.beginPath(); g.moveTo(x0, y0 + q); g.lineTo(x1, y1 + q); g.lineCap = 'butt'; g.strokeStyle = K; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#b4bcc8'; g.lineWidth = 2.8; g.stroke(); }
  }
  function puff(g, x, y, r, c) { g.beginPath(); for (const [a, b, q] of [[0, 0, 1], [-0.8, 0.3, 0.7], [0.85, 0.25, 0.72], [-0.3, -0.6, 0.7], [0.45, -0.5, 0.62]]) { g.moveTo(x + a * r + r * q, y + b * r); g.arc(x + a * r, y + b * r, r * q, 0, TAU); } g.fillStyle = c; g.fill(); }
  function wigTuft(g, x, y, s, a = 0) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const C = [LIME, VIO, PINK, SUN, ['#5ab4f0', '#1a4c94']]; for (const [i, k] of [[0, -4], [4, 4], [1, -3], [3, 3], [2, -2], [0, 2], [4, -1], [1, 1], [2, 0]]) lock(g, k * 4.6, 0, k * 0.21, 34 + (i % 3) * 5, 7, k < 0 ? -9 : 9, C[i][0], 2.4);
    g.beginPath(); g.roundRect(-22, -4, 44, 11, 4); sh(g, '#7a5a3a', 2.6); g.strokeStyle = '#fff3d0'; g.lineWidth = 1.8; for (const k of [-14, 0, 14]) { g.beginPath(); g.moveTo(k - 4, -2); g.lineTo(k + 4, 5); g.moveTo(k + 4, -2); g.lineTo(k - 4, 5); g.stroke(); } g.restore();
  }
  function stars(g, x, y, r) { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5; g.save(); g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.32); g.beginPath(); for (let k = 0; k < 10; k++) { const q = k / 10 * TAU - 1.57, l = k % 2 ? 3.6 : 8.5; g.lineTo(Math.cos(q) * l, Math.sin(q) * l); } g.closePath(); sh(g, '#ffe24a', 2.4); g.restore(); } }

  function k1(g, w, h) {
    meadow(g, w, h); hill(g, w, h, 214, 7, 0.013, 2, '#84cc54', '#3a8a26'); tufts(g, 0, w, 250, h, 10, 9, GR);
    puff(g, 136, 122, 28, '#8f8a88'); puff(g, 250, 116, 26, '#8f8a88'); puff(g, 192, 158, 50, '#6a6664'); puff(g, 200, 140, 32, '#7f7a78');
    for (const [x, y, a, l] of [[128, 304, 0.5, 46], [250, 306, -0.3, 46], [170, 322, -0.12, 46]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-l / 2, -6, l, 12, 4); sh(g, lin(g, 0, -6, 0, 6, '#d09050', '#7a4a20'), 3); g.restore(); }
    g.lineCap = 'round'; for (const [a, b, c, d, e, f] of [[134, 284, 126, 262, 138, 246], [256, 282, 268, 264, 258, 246]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.strokeStyle = K; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#a4acb8'; g.lineWidth = 4; g.stroke(); }
    old(g, 196, 308, 1.12, { mood: 'wow', look: [-0.3, 0], left: [-66, -36, 2.4], right: [66, -36, -2.4], fur: { ...Sprites.HEROES[6], fur: '#4c4846', dark: '#181614', beard: '#77726c' } });
    hero(g, 66, 320, 1.02, { look: [0.9, 0], left: [-54, -108, -0.4], right: [62, -108, 0.4] });
    say(g, w, 196, 308, 1.12, 156, 58, -1, 'Кхе-кхе!', 23);
  }
  function k2(g, w, h) {
    meadow(g, w, h); mesa(g, 236, 190, 116, 82, '#e89058', '#b4563a', 3); puff(g, 298, 92, 11, '#a8a09e'); puff(g, 312, 70, 8, '#bab2b0');
    hill(g, w, h, 200, 7, 0.013, 0.6, '#90d05c', '#46962c'); hill(g, w, h, 248, 5, 0.012, 2.6, '#7cc84a', '#348020'); tufts(g, 0, w, 280, h, 10, 5, GR); flowers(g, 290, w, 290, 326, 4, 5);
    hero(g, 82, 320, 1.16, { mood: 'sad', look: [0.6, -0.9], left: [-34, -122, 0.7], right: [62, -34, -2.2], tilt: 0.12 });
    g.strokeStyle = '#fff6d0'; g.lineWidth = 3.4; g.lineCap = 'round'; for (const [a, b, c, d] of [[22, 176, 12, 164], [32, 162, 26, 148], [18, 192, 5, 188]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    old(g, 214, 318, 1.22, { mood: 'happy', look: [0.6, 0], left: [-66, -34, 2.4], right: [80, -88, 1.3] });
    say(g, w, 214, 318, 1.22, 224, 92, -1, 'Всех увезли\nв карьер!', 23);
  }
  function k3(g, w, h) {
    desert(g, w, h, 226); mesa(g, 380, 230, 190, 120, '#e08a54', '#a84a34', 4); mesa(g, -40, 230, 150, 84, '#d87e4c', '#9a4632', 8);
    g.fillStyle = lin(g, 0, 224, 0, h, '#e8a45c', '#b46a34'); g.beginPath(); g.moveTo(-5, 236); g.quadraticCurveTo(w / 2, 220, w + 5, 236); g.lineTo(w + 5, h + 5); g.lineTo(-5, h + 5); g.closePath(); sh(g, null, 0); g.fill(); sh(g, null, 2.6);
    P(g, [[-10, 300], [w + 10, 282], [w + 10, 306], [-10, 328]]); g.fillStyle = 'rgba(110,56,24,0.4)'; g.fill();
    for (const [x0, n, row] of [[-20, 5, 0], [-20, 5, 1], [6, 4, 2], [30, 3, 3]]) for (let i = 0; i < n; i++) cage(g, x0 + i * 55, 254 - row * 57, 0.37, FR((i * 2 + row * 3) % 6), { shadow: false, look: [0.5, -0.4], a: ((i * 7 + row * 5) % 3 - 1) * 0.03 });
    g.beginPath(); g.roundRect(-20, 250, 356, 18, 4); sh(g, lin(g, 0, 250, 0, 268, '#a87040', '#5a3416'), 3.6);
    g.save(); g.beginPath(); g.rect(0, 0, w, 262); g.clip(); villain(g, 330, 298, 0.86, true, { pose: 'drive' }); g.restore();
    P(g, [[252, 250], [400, 250], [414, 284], [252, 284]]); sh(g, lin(g, 0, 250, 0, 284, '#b87c46', '#643a1a'), 3.6);
    for (const x of [60, 296]) { E(g, x, 288, 30); sh(g, null, 14); g.strokeStyle = '#8a5a30'; g.lineWidth = 7; E(g, x, 288, 30); g.stroke(); for (let k = 0; k < 4; k++) { const a = k * 0.785 + 0.3; g.beginPath(); g.moveTo(x + Math.cos(a) * 28, 288 + Math.sin(a) * 28); g.lineTo(x - Math.cos(a) * 28, 288 - Math.sin(a) * 28); g.strokeStyle = K; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#a87040'; g.lineWidth = 3; g.stroke(); } E(g, x, 288, 7); sh(g, '#c8a050', 2.6); }
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d, e, f] of [[20, 60, 90, 6, 172, 26], [40, 84, 96, 36, 156, 48], [30, 34, 80, 0, 140, 6]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); }
    g.save(); g.translate(224, 92); g.rotate(0.45); hero(g, 0, 40, 0.86, { mood: 'angry', look: [0.95, 0.4], shadow: false, step: 1.2, left: [-66, -66, -1], right: [84, -80, 1.2], tilt: -0.5 }); g.restore();
  }
  function k4(g, w, h) {
    g.fillStyle = '#5a2a8a'; g.fillRect(0, 0, w, h); const cx = 200, cy = 190;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; P(g, [[cx, cy], [cx + Math.cos(a) * 600, cy + Math.sin(a) * 600], [cx + Math.cos(a + 0.13) * 600, cy + Math.sin(a + 0.13) * 600]]); g.fillStyle = '#e8508a'; g.fill(); }
    g.fillStyle = rad(g, cx, cy, 10, 260, 'rgba(255,240,200,0.9)', 'rgba(255,180,190,0.35)', 'rgba(255,120,160,0)'); g.fillRect(0, 0, w, h);
    villain(g, 196, 552, 1.36, true, { pose: 'panic', shock: true, bite: true });
    for (const [x, y, a, i] of [[330, 96, 0.8, 0], [352, 150, 1.4, 2], [300, 74, 0.3, 1], [66, 108, -0.7, 4]]) lock(g, x, y, a, 24, 6, 7, [LIME, PINK, SUN, VIO, ['#5ab4f0']][i][0], 2.4);
    bubble(g, 188, 42, 318, 62, -1, 'Моя причёска!!!', 25);
  }
  function k5(g, w, h) {
    desert(g, w, h, 190); mesa(g, 236, 192, 180, 96, '#e08a54', '#a84a34', 4); mesa(g, -50, 192, 130, 70, '#d87e4c', '#9a4632', 8);
    g.fillStyle = lin(g, 0, 190, 0, h, '#eaa860', '#b86c36'); g.fillRect(0, 190, w, h); g.strokeStyle = K; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 190); g.lineTo(w, 190); g.stroke();
    puff(g, 290, 184, 18, 'rgba(240,206,160,0.9)'); puff(g, 326, 180, 12, 'rgba(240,206,160,0.8)'); g.save(); g.translate(330, 134); g.scale(0.24, 0.24); wagon(g, '#2a1420'); g.fillStyle = '#2a1420'; E(g, 272, 130, 26, 50); g.fill(); horse(g, 360, 226, 0.92, 1); g.restore();
    E(g, 168, 312, 92, 13); g.fillStyle = 'rgba(80,30,10,0.35)'; g.fill();
    puff(g, 78, 306, 17, 'rgba(244,214,170,0.95)'); puff(g, 262, 310, 15, 'rgba(244,214,170,0.95)');
    hero(g, 160, 328, 1.95, { look: [0.7, -0.6], shadow: false, front: true, left: [-66, -30, 2.4], right: [62, -66, 0.1], item: (q, x, y) => wigTuft(q, x, y - 9, 0.92, 0.1) });
    stars(g, 156, 88, 76);
  }
  function k6(g, w, h) {
    meadow(g, w, h); cloud(g, 40, 60, 0.5, '#ffffff', '#bcdcf4'); hill(g, w, h, 214, 7, 0.013, 1.2, '#84cc54', '#3a8a26'); tufts(g, 0, w, 262, h, 9, 12, GR); flowers(g, 6, 60, 290, 326, 3, 4);
    old(g, 212, 318, 1.16, { helmet: false, look: [-0.8, -0.1], left: [-74, -106, -0.7], right: [64, -34, -2.4] });
    hero(g, 76, 322, 1.06, { look: [0.5, -0.9], left: [-62, -36, 2.4], right: [58, -34, -2.2] });
    hat(g, 80, 198, 1.1, 0.1, 'off'); g.strokeStyle = '#fff6d0'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d] of [[32, 186, 18, 178], [44, 160, 33, 147]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    say(g, w, 180, 318, 1.16, 154, 54, 1, 'Пригодится!', 20);
  }
  function k7(g, w, h) {
    desert(g, w, h, 170); mesa(g, 208, 196, 270, 150, '#e08a54', '#8e3c2c', 4);
    g.fillStyle = lin(g, 0, 186, 0, h, '#e4a058', '#a85c2e'); g.fillRect(0, 190, w, h); g.strokeStyle = K; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 190); g.lineTo(w, 190); g.stroke();
    g.beginPath(); g.moveTo(322, 236); g.lineTo(322, 150); g.quadraticCurveTo(366, 108, 412, 150); g.lineTo(412, 236); g.closePath(); sh(g, '#1c0e0a', 3); for (const [a, b, c, d] of [[312, 132, 16, 106], [406, 132, 16, 106], [302, 122, 130, 16]]) { g.beginPath(); g.rect(a, b, c, d); sh(g, lin(g, a, b, a + c, b + d, '#b87c46', '#6a3e1c'), 3); }
    rails(g, -10, 236, 366, 226, 16); rails(g, -10, 304, w + 10, 292, 20);
    cart(g, 252, 230, 0.8, -0.03, (q) => { for (const [x, i] of [[-24, 1], [24, 2]]) cage(q, x, -44, 0.36, FR(i), { shadow: false }); });
    cart(g, 92, 234, 0.8, -0.03, (q) => { for (const [x, i] of [[-24, 5], [24, 3]]) cage(q, x, -44, 0.36, FR(i), { shadow: false }); });
    cart(g, 342, 296, 1, -0.03, (q) => { for (const x of [-26, 0, 26]) keg(q, x, -38, 0.76); }); cart(g, 176, 301, 1, -0.03, (q) => { for (const x of [-26, 0, 26]) keg(q, x, -38, 0.76); });
    const arrow = (x, y, d) => { P(g, [[x, y], [x - d * 16, y - 12], [x - d * 16, y - 5], [x - d * 38, y - 5], [x - d * 38, y + 5], [x - d * 16, y + 5], [x - d * 16, y + 12]]); sh(g, '#fff3d0', 3); }; arrow(190, 206, 1); arrow(34, 282, -1);
  }
  function k8(g, w, h) {
    desert(g, w, h, 190); mesa(g, -30, 214, 170, 118, '#e08a54', '#8e3c2c', 4); mesa(g, 350, 250, 170, 96, '#d87e4c', '#9a4632', 9);
    P(g, [[-10, 158], [w + 10, 322], [w + 10, h + 10], [-10, h + 10]]); sh(g, lin(g, 0, 170, 0, h, '#e4a058', '#a0542a'), 2.8);
    const r = rnd(5); for (let i = 0; i < 16; i++) { const x = r() * w, y = 190 + x * 0.345 + 20 + r() * 90; E(g, x, y, 5 + r() * 7, 3 + r() * 3); g.fillStyle = 'rgba(110,50,20,0.35)'; g.fill(); }
    rails(g, -20, 160, w + 20, 332, 18, 9);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.lineCap = 'round'; for (const [x, y, l] of [[30, 108, 80], [92, 116, 62], [6, 128, 60]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + l * 0.34); g.stroke(); }
    cart(g, 262, 254, 1.62, 0.34, (q) => hero(q, 0, -20, 0.92, { helmet: true, lamp: 'off', look: [0.9, 0.1], shadow: false, left: [-64, -110, -0.5], right: [66, -108, 0.5] }));
    for (const [x, y] of [[196, 256], [186, 240], [206, 270], [318, 302]]) { P(g, [[x, y], [x - 16, y - 5], [x - 6, y - 1], [x - 15, y + 5]]); sh(g, '#ffd23a', 1.6); }
    bubble(g, 136, 62, 186, 64, -1, 'Э-ге-гей!', 26);
  }
  const iskra = (g, x, y, s, o = {}) => hero(g, x, y, s, o, o.fur || Sprites.HEROES[7]);
  function dusk(g, w, h, gy) {
    g.fillStyle = lin(g, 0, 0, 0, gy, '#1c1a48', '#5a2f78', '#c85a70', '#ffa860'); g.fillRect(0, 0, w, h);
    const r = rnd(w); for (let i = 0; i < 18; i++) { E(g, r() * w, r() * gy * 0.45, 0.8 + r() * 1.2); g.fillStyle = '#fff6d8'; g.fill(); }
  }
  function sand(g, w, h, gy) { g.fillStyle = lin(g, 0, gy, 0, h, '#c98448', '#8a4a2c'); g.fillRect(0, gy, w, h); g.strokeStyle = K; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, gy); g.lineTo(w, gy); g.stroke(); }
  function ray(g, x, y, a, l, wd) { g.save(); g.translate(x, y); g.rotate(a); P(g, [[0, -3], [l, -wd], [l, wd], [0, 3]]); g.fillStyle = lin(g, 0, 0, l, 0, 'rgba(255,248,190,0.8)', 'rgba(255,248,190,0)'); g.fill(); g.restore(); }
  function tower(g, x, y, s, big) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const wall = (a, b, w, h, sd) => {
      g.beginPath(); g.rect(a, b, w, h); sh(g, lin(g, a, 0, a + w, 0, '#6a7394', '#525a7a', '#343a54'), 3.4); g.save(); g.clip(); g.strokeStyle = 'rgba(16,18,34,0.55)'; g.lineWidth = 2;
      for (let q = 0, i = 0; q < h; q += 16, i++) { g.beginPath(); g.moveTo(a, b + q); g.lineTo(a + w, b + q); for (let k = i % 2 ? 0 : 15; k < w; k += 30) { g.moveTo(a + k, b + q); g.lineTo(a + k, b + q + 16); } g.stroke(); } g.restore();
      for (let k = 0; k < Math.floor(w / 24); k++) { g.beginPath(); g.rect(a + 3 + k * 24, b - 13, 14, 15); sh(g, '#525a7a', 3.2); }
    };
    wall(-170, -96, 340, 96, 3); wall(-52, -236, 104, 236, 5);
    g.beginPath(); g.moveTo(-34, 0); g.lineTo(-34, -52); g.quadraticCurveTo(0, -88, 34, -52); g.lineTo(34, 0); g.closePath(); sh(g, '#17121c', 3.6); for (let k = 0; k < 5; k++) { g.beginPath(); g.rect(-28 + k * 13, -66 + Math.abs(k - 2) * 6, 4, 66); sh(g, '#8d95a2', 1.8); }
    g.beginPath(); g.moveTo(-33, -130); g.lineTo(-33, -186); g.quadraticCurveTo(0, -222, 33, -186); g.lineTo(33, -130); g.closePath(); sh(g, rad(g, 0, -168, 4, 60, '#fff2a0', '#ffb838', '#d87a18'), 3.8);
    if (big) {
      g.save(); g.clip(); g.fillStyle = '#170d16'; g.strokeStyle = '#170d16'; g.beginPath(); g.moveTo(-24, -128); g.quadraticCurveTo(-20, -152, 0, -152); g.quadraticCurveTo(20, -152, 24, -128); g.fill();
      E(g, 0, -162, 10, 13); g.fill(); E(g, 0, -174, 15, 11); g.fill(); for (let i = 0; i < 22; i++) { const a = Math.PI * (0.9 + i / 21 * 1.2), q = Math.cos(a); lock(g, q * 12, -172 + Math.sin(a) * 9, a + 1.57 + q * 0.4, 8, 3.4, q * 3, '#170d16', 0); }
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, -157); g.quadraticCurveTo(k * 15, -154, k * 18, -166); g.quadraticCurveTo(k * 11, -159, 0, -160); g.fill(); }
      g.restore();
    }
    g.beginPath(); g.moveTo(-33, -130); g.lineTo(33, -130); sh(g, null, 6); g.restore();
  }
  function guard(g, x, y, s) {
    hero(g, x, y, s, { mood: 'sleep', left: [-60, -36, 2.4], right: [60, -36, -2.4] }, { fur: '#8a92a4', dark: '#444a5a', coat: 'shaggy', tuft: 'curl' });
    g.save(); g.translate(x, y - 90 * s); g.scale(s, s);
    g.beginPath(); g.moveTo(-27, 0); g.quadraticCurveTo(-40, -26, -22, -27); g.lineTo(22, -27); g.quadraticCurveTo(40, -26, 27, 0); g.closePath(); sh(g, lin(g, 0, -27, 0, 0, '#3c5aa0', '#22356a'), 3.2);
    g.beginPath(); g.roundRect(-29, -5, 58, 9, 3); sh(g, '#17203e', 3); g.beginPath(); g.moveTo(-24, 4); g.quadraticCurveTo(0, 15, 24, 4); g.closePath(); sh(g, '#17203e', 2.6); E(g, 0, -15, 6); sh(g, '#ffd23a', 2.4); g.restore();
  }
  function zzz(g, x, y, s) { g.fillStyle = '#e8f0ff'; g.strokeStyle = K; g.lineJoin = 'round'; g.textAlign = 'center'; [[0, 0, 26], [22, -24, 20], [40, -44, 15]].forEach(([a, b, q]) => { g.font = `900 ${q * s}px ${FONT}`; g.lineWidth = 5 * s; g.strokeText('Z', x + a * s, y + b * s); g.fillText('Z', x + a * s, y + b * s); }); }

  function t1(g, w, h) {
    dusk(g, w, h, 214); mesa(g, -30, 218, 150, 92, '#b0584a', '#5e2c3c', 8); mesa(g, 200, 218, 130, 64, '#a04c44', '#542838', 4); sand(g, w, h, 214);
    puff(g, 136, 124, 28, '#7c7684'); puff(g, 250, 118, 26, '#7c7684'); puff(g, 192, 160, 50, '#565060'); puff(g, 200, 142, 32, '#6a6472');
    for (const [x, y, a, l] of [[126, 306, 0.5, 46], [250, 308, -0.3, 46], [176, 324, -0.12, 46]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-l / 2, -6, l, 12, 4); sh(g, lin(g, 0, -6, 0, 6, '#d09050', '#7a4a20'), 3); g.restore(); }
    iskra(g, 198, 310, 1, { mood: 'wow', look: [-0.3, 0], left: [-66, -38, 2.4], right: [66, -38, -2.4], fur: { ...Sprites.HEROES[7], fur: '#4e4a4c', dark: '#1a181a' } });
    g.strokeStyle = '#ffe24a'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d] of [[136, 226, 122, 214], [262, 226, 276, 214], [246, 200, 254, 186]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    hero(g, 66, 320, 1.02, { helmet: true, lamp: 'off', look: [0.9, 0], left: [-54, -108, -0.4], right: [62, -108, 0.4] });
    say(g, w, 198, 310, 1, 156, 58, -1, 'Апчхи!', 24);
  }
  function t2(g, w, h) {
    dusk(g, w, h, 206); g.fillStyle = rad(g, 280, 190, 10, 120, 'rgba(255,220,130,0.5)', 'rgba(255,200,100,0)'); g.fillRect(0, 0, w, h);
    hill(g, w, h, 200, 6, 0.012, 4.4, '#4a3a5e', '#30243e'); ray(g, 288, 116, -2.3, 130, 22); ray(g, 288, 116, -0.75, 110, 20); tower(g, 288, 206, 0.36);
    sand(g, w, h, 238);
    hero(g, 80, 320, 1.16, { helmet: true, lamp: 'off', mood: 'wow', look: [0.9, -0.4], left: [-62, -36, 2.4], right: [62, -34, -2.2] });
    iskra(g, 214, 320, 1.04, { mood: 'sad', look: [0.5, 0], left: [-64, -36, 2.4], right: [78, -98, 0.9] });
    say(g, w, 214, 320, 1.04, 234, 88, -1, 'Самых упрямых\nувезли туда!', 21);
  }
  function t3(g, w, h) {
    dusk(g, w, h, 214); mesa(g, 190, 218, 140, 80, '#a04c44', '#542838', 4); sand(g, w, h, 214);
    E(g, 100, 322, 58, 11); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill();
    g.save(); g.translate(88, 322); g.rotate(0.33); hero(g, 0, 0, 1.14, { look: [0.5, -0.8], helmet: true, lamp: 'on', shadow: false, left: [-62, -30, 2.4], right: [56, -30, -2.2] }); g.restore();
    iskra(g, 218, 320, 1.02, { look: [-0.9, 0.1], left: [-62, -92, -0.9], right: [62, -38, -2.4] });
    g.save(); g.translate(150, 222); g.rotate(-1.0); g.beginPath(); g.roundRect(-3, -24, 6, 20, 2); sh(g, '#c8d0da', 2.4); g.beginPath(); g.roundRect(-5.5, -4, 11, 17, 4); sh(g, '#e0402c', 2.6); g.restore();
    say(g, w, 218, 320, 1.02, 178, 54, -1, 'Там темно!', 23);
  }
  function t4(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.8, '#090c2a', '#1c2560', '#3c4a8c'); g.fillRect(0, 0, w, h);
    const r = rnd(21); for (let i = 0; i < 40; i++) { E(g, r() * w, r() * 190, 0.8 + r() * 1.4); g.fillStyle = '#fff6d8'; g.fill(); }
    E(g, 62, 62, 34); g.fillStyle = '#fff2c4'; g.fill(); for (const [a, b, q] of [[50, 54, 7], [72, 72, 5], [70, 48, 4]]) { E(g, a, b, q); g.fillStyle = '#e6d49c'; g.fill(); }
    cloud(g, 372, 54, 0.6, '#5a6498', '#30386a');
    ray(g, 262, 62, Math.PI - 0.45, 230, 34); ray(g, 330, 62, 0.42, 200, 34);
    g.fillStyle = lin(g, 0, 262, 0, h, '#2e3e4a', '#141c26'); g.fillRect(0, 266, w, h); tower(g, 296, 270, 0.94, true);
    g.strokeStyle = K; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 270); g.lineTo(w, 270); g.stroke(); P(g, [[268, 271], [324, 271], [352, h], [246, h]]); g.fillStyle = '#4a4e68'; g.fill();
    tufts(g, 0, 60, 290, h, 6, 4, ['#24383a', '#182628', '#4a6658']); tufts(g, 360, w, 290, h, 8, 7, ['#24383a', '#182628', '#4a6658']);
    E(g, 142, 318, 54, 17); sh(g, '#6a7088', 4); E(g, 142, 318, 45, 12.5); sh(g, '#04040a', 3);
    g.save(); g.translate(190, 300); g.rotate(-0.08); E(g, 0, 6, 52, 17); sh(g, '#3a4056', 3.4); E(g, 0, 0, 52, 17); sh(g, lin(g, -50, 0, 50, 0, '#a4acc0', '#7a829a', '#525a74'), 3.6); for (const k of [-26, -9, 9, 26]) { E(g, k, 0, 5, 2.6); sh(g, '#2a2e40', 1.8); } g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3.6; g.lineCap = 'round'; for (const [a, b, c, d] of [[250, 314, 272, 312], [246, 324, 264, 323]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    E(g, 62, 318, 46, 9); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill();
    g.save(); g.translate(58, 316); g.rotate(0.24); hero(g, 0, 0, 0.98, { helmet: true, lamp: 'on', shadow: false, mood: 'angry', look: [0.9, 0.5], step: -0.7, left: [-50, -34, 2.4], right: [80, -40, 1.5] }); g.restore();
  }
  function t5(g, w, h) {
    g.fillStyle = '#07070f'; g.fillRect(0, 0, w, h);
    const lx = 106, ly = 164;
    g.save(); P(g, [[lx, ly - 8], [w + 30, 44], [w + 30, 326], [lx, ly + 8]]); g.clip();
    g.fillStyle = lin(g, 0, 0, w, 0, '#8a86a0', '#5e6690'); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(16,18,40,0.6)'; g.lineWidth = 3; for (let q = 0, i = 0; q < 270; q += 30, i++) { g.beginPath(); g.moveTo(0, q); g.lineTo(w, q); for (let k = i % 2 ? 0 : 30; k < w; k += 60) { g.moveTo(k, q); g.lineTo(k, q + 30); } g.stroke(); }
    g.fillStyle = '#4a4e70'; g.fillRect(0, 270, w, h); g.beginPath(); g.moveTo(0, 270); g.lineTo(w, 270); g.stroke();
    guard(g, 366, 312, 1.35);
    g.fillStyle = lin(g, lx, 0, w, 0, 'rgba(255,244,170,0.75)', 'rgba(255,236,150,0.22)', 'rgba(255,230,140,0.12)'); g.fillRect(0, 0, w, h); g.restore();
    const c = document.createElement('canvas'); c.width = 440; c.height = 676; const q = c.getContext('2d'); q.scale(2, 2);
    hero(q, 104, 322, 1.5, { helmet: true, shadow: false, mood: 'wow', look: [0.9, 0], left: [-62, -40, 2.4], right: [62, -40, -2.2] });
    g.save(); g.globalAlpha = 0.34; g.drawImage(c, 0, 0, 220, 338); g.restore();
    for (const k of [-1, 1]) { const ex = 104 + (k * 14 + 8.1) * 1.5, ey = 322 - 67 * 1.5; E(g, ex, ey, 22, 27); sh(g, '#ffffff', 0); E(g, ex + 8, ey + 3, 6, 7.4); g.fillStyle = '#0a0a12'; g.fill(); }
    E(g, lx - 2, ly, 34); g.fillStyle = rad(g, lx - 2, ly, 3, 34, '#fffde0', 'rgba(255,240,140,0.55)', 'rgba(255,230,120,0)'); g.fill();
    P(g, [[36, 0], [150, 0], [142, 20], [46, 20]]); sh(g, '#343850', 0); g.fillStyle = '#c8ccd8'; for (const x of [58, 122]) { E(g, x, 10, 3); g.fill(); } g.strokeStyle = 'rgba(255,250,210,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(44, 22); g.lineTo(144, 22); g.stroke();
    zzz(g, 412, 128, 1.15); bubble(g, 162, 82, 124, 60, 1, 'Ой…', 28);
  }
  function pylon(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
    const L = [[-26, 0, -7, -118], [26, 0, 7, -118], [-7, -118, 0, -142], [7, -118, 0, -142], [-21, -30, 21, -30], [-15, -66, 15, -66], [-10, -98, 10, -98], [-26, 0, 21, -30], [26, 0, -21, -30], [-21, -30, 15, -66], [21, -30, -15, -66], [-15, -66, 10, -98], [15, -66, -10, -98], [-40, -98, 40, -98], [-40, -98, -8, -112], [40, -98, 8, -112], [-30, -122, 30, -122], [-30, -122, 0, -136], [30, -122, 0, -136]];
    for (const [w, c] of [[7, K], [3, '#9aa6b8']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [a, b, d, e] of L) { g.moveTo(a, b); g.lineTo(d, e); } g.stroke(); }
    for (const [a, b] of [[-40, -98], [40, -98], [-30, -122], [30, -122]]) { g.beginPath(); g.roundRect(a - 3, b, 6, 11, 2); sh(g, '#d8f0e8', 2); } g.restore();
  }
  function wires(g, a, b, s0, s1, sag) { for (const [x, y] of [[-40, -88], [40, -88], [-30, -112], [30, -112]]) { const p = [a[0] + x * s0, a[1] + y * s0], q = [b[0] + x * s1, b[1] + y * s1]; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag, ...q); g.strokeStyle = '#0c0e18'; g.lineWidth = 2.2; g.stroke(); } }
  function bolt(g, pts, w) { g.lineJoin = 'miter'; g.lineCap = 'round'; for (const [q, c] of [[w * 4, 'rgba(150,210,255,0.35)'], [w * 1.8, '#9adcff'], [w * 0.7, '#ffffff']]) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } }
  function plant(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const [a, h] of [[-104, 190], [-66, 160]]) { P(g, [[a - 13, 0], [a - 9, -h], [a + 9, -h], [a + 13, 0]]); sh(g, lin(g, a - 13, 0, a + 13, 0, '#a85a44', '#7a3a34', '#4a2028'), 3.4); for (const q of [0.12, 0.24]) { g.beginPath(); g.rect(a - 10, -h * (1 - q * 0.4), 20, 9); sh(g, '#e8dcc8', 2.4); } }
    puff(g, -92, -214, 22, '#4a4a6a'); puff(g, -64, -246, 28, '#555578'); puff(g, -52, -182, 16, '#4a4a6a');
    g.beginPath(); g.rect(-130, -92, 200, 92); sh(g, lin(g, 0, -92, 0, 0, '#8a4a44', '#5a2c34'), 3.6); g.save(); g.clip(); g.strokeStyle = 'rgba(30,10,20,0.45)'; g.lineWidth = 1.6; for (let q = 0, i = 0; q < 92; q += 9, i++) { g.beginPath(); g.moveTo(-130, -92 + q); g.lineTo(70, -92 + q); for (let k = i % 2 ? 0 : 10; k < 200; k += 20) { g.moveTo(-130 + k, -92 + q); g.lineTo(-130 + k, -83 + q); } g.stroke(); } g.restore();
    for (let k = 0; k < 4; k++) P(g, [[-130 + k * 50, -92], [-130 + k * 50, -122], [-80 + k * 50, -92]]), sh(g, '#6a7894', 3);
    for (let k = 0; k < 4; k++) { const a = -118 + k * 47; g.beginPath(); g.moveTo(a, -20); g.lineTo(a, -58); g.quadraticCurveTo(a + 15, -78, a + 30, -58); g.lineTo(a + 30, -20); g.closePath(); sh(g, rad(g, a + 15, -40, 3, 34, '#fffbd0', '#ffd84a', '#f09a20'), 3); g.beginPath(); g.moveTo(a + 15, -70); g.lineTo(a + 15, -20); g.moveTo(a, -42); g.lineTo(a + 30, -42); g.lineWidth = 2.4; g.stroke(); }
    for (const a of [96, 142]) { g.beginPath(); g.rect(a - 12, -22, 24, 22); sh(g, '#5a6478', 3); for (let k = 0; k < 6; k++) { E(g, a, -28 - k * 11, 12 - k * 0.9, 6); sh(g, k % 2 ? '#d8e4ea' : '#a8bac8', 2.4); } E(g, a, -98, 13); sh(g, rad(g, a - 4, -102, 1, 14, '#ffffff', '#a8c8e8', '#5a7aa8'), 3); }
    bolt(g, [[108, -100], [114, -108], [119, -96], [125, -106], [131, -99]], 3);
    P(g, [[-42, -118], [-12, -118], [-27, -146]]); g.beginPath(); g.moveTo(-30, -166); g.lineTo(-2, -116); g.lineTo(-58, -116); g.closePath(); sh(g, '#ffd23a', 4); P(g, [[-26, -152], [-40, -134], [-31, -134], [-35, -121], [-20, -139], [-29, -139]]); g.fillStyle = K; g.fill();
    g.restore();
  }
  const roza = (g, x, y, s, o = {}) => hero(g, x, y, s, o, Sprites.HEROES[8]);
  function e1(g, w, h) {
    const Y = 268, X0 = 62, X1 = 274, M = (X0 + X1) / 2;
    g.fillStyle = lin(g, 0, 0, 0, Y, '#0b0e2c', '#23295e', '#5c4688'); g.fillRect(0, 0, w, h);
    const r = rnd(19); for (let i = 0; i < 46; i++) { E(g, r() * w, r() * 210, 0.9 + r() * 1.5); g.fillStyle = '#fff6d8'; g.fill(); }
    E(g, 74, 66, 32); g.fillStyle = '#fff2c4'; g.fill(); for (const [a, b, q] of [[62, 58, 7], [84, 76, 5]]) { E(g, a, b, q); g.fillStyle = '#e6d49c'; g.fill(); }
    g.fillStyle = rad(g, w, 210, 10, 280, 'rgba(255,214,110,0.75)', 'rgba(255,190,90,0)'); g.fillRect(0, 0, w, Y);
    g.beginPath(); g.rect(-6, Y, w + 12, h); sh(g, lin(g, 0, Y, 0, h, '#6a4a36', '#3a2620'), 4);
    for (let i = 0; i < 26; i++) { const x = r() * w, y = Y + 50 + r() * (h - Y - 60); if (x > X0 - 46 && x < X1 + 46) continue; E(g, x, y, 7 + r() * 11, 5 + r() * 7, r()); sh(g, i % 2 ? '#8a6a52' : '#54392c', 2.4); }
    g.beginPath(); g.moveTo(-6, Y + 22); for (let x = -6; x <= w + 10; x += 19) g.quadraticCurveTo(x + 5, Y + 36 + (x % 3) * 3, x + 19, Y + 20); g.lineTo(w + 10, Y - 2); g.lineTo(-6, Y - 2); g.closePath(); sh(g, lin(g, 0, Y, 0, Y + 34, '#4f8a3e', '#2a5428'), 3.6);
    tufts(g, 0, 40, Y - 2, Y + 4, 5, 4, ['#3c7030', '#7ab05a'], 1.5); tufts(g, 330, w, Y - 2, Y + 4, 9, 9, ['#3c7030', '#7ab05a'], 1.5);
    const S = 30; g.beginPath(); g.rect(X0 - S, Y + 4, X1 - X0 + S * 2, h); sh(g, '#6f7690', 4);
    g.strokeStyle = 'rgba(20,22,44,0.75)'; g.lineWidth = 2.6; for (let y = Y + 30, i = 0; y < h; y += 26, i++) { g.beginPath(); g.moveTo(X0 - S, y); g.lineTo(X0, y); g.moveTo(X1, y); g.lineTo(X1 + S, y); for (const a of [X0 - S, X1]) { const q = a + (i % 2 ? 11 : 20); g.moveTo(q, y); g.lineTo(q, y + 26); } g.stroke(); }
    g.beginPath(); g.rect(X0, Y, X1 - X0, h); sh(g, lin(g, 0, Y, 0, h, '#34384e', '#14162a', '#07070f'), 4);
    for (const [q, c] of [[13, K], [7, '#a4acc0']]) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'butt'; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(M + k * 74, Y - 8); g.lineTo(M + k * 74, h); } for (let y = Y + 64; y < h; y += 46) { g.moveTo(M - 74, y); g.lineTo(M + 74, y); } g.stroke(); }
    hero(g, M, 678, 1.32, { helmet: true, lamp: 'on', shadow: false, gloves: true, mood: 'happy', look: [0.1, -1], left: [-57, -112], right: [57, -92] });
    hero(g, M, 494, 1.12, { shadow: false, mood: 'happy', look: [0.1, -1], left: [-64, -92, 0], right: [64, -70, 0] }, FR(4));
    g.beginPath(); g.rect(X0 - S - 8, Y - 10, S + 8, 20); sh(g, lin(g, 0, Y - 10, 0, Y + 10, '#a4acc0', '#5a627c'), 4); g.beginPath(); g.rect(X1, Y - 10, S + 8, 20); sh(g, lin(g, 0, Y - 10, 0, Y + 10, '#a4acc0', '#5a627c'), 4);
    roza(g, M, 326, 1.5, { shadow: false, mood: 'happy', look: [0.9, -0.1], left: [-76, -42, -0.4], right: [84, -72, 1.3] });
    g.save(); g.translate(372, Y - 8); g.rotate(-0.1); E(g, 0, 0, 62, 13); sh(g, '#3a4056', 3.6); E(g, 0, -7, 62, 13); sh(g, lin(g, -60, 0, 60, 0, '#a4acc0', '#7a829a', '#525a74'), 3.6); for (const k of [-32, -11, 11, 32]) { E(g, k, -7, 6, 2.6); sh(g, '#2a2e40', 1.8); } g.restore();
    say(g, w, M, 326, 1.5, 262, 104, 1, 'Туда ведут\nвсе провода!', 27);
  }
  function e2(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, 470, '#0c0e30', '#2a2c66', '#6a4a8a', '#e08a78'); g.fillRect(0, 0, w, h);
    const r = rnd(31); for (let i = 0; i < 40; i++) { E(g, r() * w, 110 + r() * 130, 0.9 + r() * 1.5); g.fillStyle = '#fff6d8'; g.fill(); }
    hill(g, w, h, 398, 18, 0.013, 1.2, '#4a4278', '#2a2650');
    g.fillStyle = rad(g, 220, 380, 20, 300, 'rgba(255,220,120,0.7)', 'rgba(255,190,90,0)'); g.fillRect(0, 60, w, 480);
    pylon(g, 52, 420, 1.15); pylon(g, 414, 404, 1.05);
    wires(g, [-90, 330], [52, 420], 1.1, 1.15, 26); wires(g, [52, 420], [150, 424], 1.15, 0.6, 14); wires(g, [330, 404], [414, 404], 0.6, 1.05, 14); wires(g, [414, 404], [560, 320], 1.05, 1, 24);
    hill(g, w, h, 452, 10, 0.011, 2.4, '#46586a', '#243040');
    plant(g, 208, 474, 1.36);
    puff(g, 60, 30, 62, '#30325c'); puff(g, 180, 12, 58, '#26284e'); puff(g, 300, 22, 66, '#30325c'); puff(g, 420, 34, 70, '#1e2042');
    bolt(g, [[392, 96], [368, 140], [394, 144], [362, 206], [384, 210], [372, 262]], 4.4); bolt(g, [[214, 78], [198, 108], [214, 112], [196, 150]], 3);
    g.beginPath(); g.moveTo(236, 474); g.bezierCurveTo(300, 520, 180, 550, 236, 600); g.lineTo(330, 600); g.bezierCurveTo(280, 550, 360, 520, 272, 474); g.closePath(); g.fillStyle = '#7a7a86'; g.fill();
    g.beginPath(); g.moveTo(-10, h + 10); g.lineTo(-10, 556); g.bezierCurveTo(110, 526, 320, 526, w + 10, 566); g.lineTo(w + 10, h + 10); g.closePath(); sh(g, lin(g, 0, 540, 0, h, '#4f8a3e', '#1c3a22'), 4);
    tufts(g, 0, w, 580, h - 4, 30, 5, ['#2c5a2a', '#1a3a1c', '#7ab05a'], 1.5);
    hero(g, 92, 604, 1.05, { back: true, left: [-58, -36, 2.4], right: [60, -36, -2.4] }, FR(4));
    roza(g, 362, 606, 1.12, { back: true, left: [-60, -36, 2.4], right: [58, -34, -2.4] });
    hero(g, 222, 666, 1.55, { back: true, helmet: true, gloves: true, left: [-60, -30], right: [60, -30] });
  }
  function cell(g, w, h, y = 268) {
    g.fillStyle = lin(g, 0, 0, 0, y, '#3a4064', '#5a628a'); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(16,18,40,0.55)'; g.lineWidth = 2.4;
    for (let q = 0, i = 0; q < y; q += 28, i++) { g.beginPath(); g.moveTo(0, q); g.lineTo(w, q); for (let k = i % 2 ? 0 : 28; k < w; k += 56) { g.moveTo(k, q); g.lineTo(k, q + 28); } g.stroke(); }
    g.fillStyle = lin(g, 0, y, 0, h, '#3c405e', '#20233a'); g.fillRect(0, y, w, h); g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
  }
  function knife(g, x, y, s, on) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.roundRect(-44, -62, 88, 124, 7); sh(g, lin(g, -44, 0, 44, 0, '#b0bac8', '#7c8698', '#525c70'), 4); g.beginPath(); g.roundRect(-34, -52, 68, 104, 4); sh(g, '#2c3244', 3);
    for (const q of [-34, 34]) for (const k of [-15, 15]) { g.beginPath(); g.roundRect(k - 6, q - 9, 12, 18, 2); sh(g, '#e8a848', 2.6); }
    const T = on ? -34 : 34;
    for (const k of [-15, 15]) { g.beginPath(); g.moveTo(k, on ? 30 : -30); g.lineTo(k, T); g.strokeStyle = K; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#ffd080'; g.lineWidth = 5.4; g.stroke(); }
    g.beginPath(); g.moveTo(-15, T); g.lineTo(15, T); g.moveTo(0, T); g.lineTo(0, T + (on ? -16 : 16)); g.strokeStyle = K; g.lineWidth = 13; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#e23a2c'; g.lineWidth = 7; g.stroke();
    g.beginPath(); g.moveTo(0, -112); g.lineTo(30, -68); g.lineTo(-30, -68); g.closePath(); sh(g, '#ffd23a', 4); P(g, [[4, -102], [-10, -86], [-1, -86], [-5, -73], [11, -90], [1, -90]]); g.fillStyle = K; g.fill();
    g.restore();
  }
  const gloves = (g, x, y) => { for (const [a, b, r] of [[-7, -6, -0.35], [9, -4, 0.3]]) { g.save(); g.translate(x + a, y + b - 6); g.rotate(r); glove = RUBBER; g.scale(1.25, 1.25); paw(g, 0, 0, 0, false); glove = null; g.restore(); } };
  function u1(g, w, h) {
    cell(g, w, h, 262);
    for (const x of [8, 34, 60, 212, 238, 264]) { g.beginPath(); g.roundRect(x, -6, 9, 270, 3); sh(g, lin(g, x, 0, x + 9, 0, '#e4eaf0', '#8a94a4', '#525c6c'), 3); }
    for (const [x, y, a] of [[84, 262, 0.5], [196, 262, -0.6]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-4, -62, 9, 62, 3); sh(g, '#8a94a4', 3); g.restore(); }
    puff(g, 82, 130, 28, '#7c7684'); puff(g, 196, 122, 28, '#7c7684'); puff(g, 138, 152, 50, '#565060'); puff(g, 146, 136, 32, '#6a6472');
    for (const [x, y, a] of [[54, 312, 0.4], [222, 314, -0.3], [96, 324, -0.1]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-22, -4.5, 44, 9, 3); sh(g, '#8a94a4', 3); g.restore(); }
    g.strokeStyle = '#ffe24a'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d] of [[62, 214, 46, 204], [216, 214, 232, 204], [194, 186, 206, 172], [84, 186, 72, 172]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    hero(g, 138, 312, 1.12, { mood: 'happy', look: [0.2, 0], left: [-66, -40, 2.4], right: [66, -40, -2.4] }, { ...Sprites.HEROES[8], fur: '#4c5252', dark: '#181c1c' });
    say(g, w, 138, 312, 1.12, 190, 62, 1, 'Щекотно!', 25);
  }
  function u2(g, w, h) {
    cell(g, w, h, 268);
    const cx = 128, cy = 212;
    g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 98 : 150 + (i % 3) * 12; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); sh(g, rad(g, cx, cy, 20, 160, '#ffffff', '#fff2a0', '#ffd23a'), 4);
    knife(g, 274, 160, 0.94, true);
    hero(g, cx, 306, 1.3, { helmet: true, lamp: 'on', shadow: false, mood: 'wow', look: [0.5, 0], left: [-68, -96, -0.5], right: [80, -108, 0.9] }, { ...Sprites.HERO, coat: 'spiky' });
    bolt(g, [[262, 144], [244, 158], [250, 166], [230, 170]], 4); bolt(g, [[50, 96], [64, 118], [52, 122], [66, 146]], 3.4); bolt(g, [[40, 236], [58, 246], [52, 256], [70, 268]], 3.4); bolt(g, [[214, 226], [200, 240], [212, 246], [196, 264]], 3.4); bolt(g, [[178, 74], [168, 92], [180, 98], [170, 116]], 3.4);
  }
  function u3(g, w, h) {
    cell(g, w, h, 262);
    puff(g, 62, 96, 13, '#8a86a0'); puff(g, 84, 70, 17, '#7a7690'); puff(g, 58, 42, 12, '#6a6684');
    hero(g, 62, 318, 0.96, { helmet: true, lamp: 'on', mood: 'wow', look: [0.9, 0.1], left: [-52, -34, 2.4], right: [54, -34, -2.4] }, { ...Sprites.HERO, coat: 'spiky' });
    roza(g, 226, 318, 0.98, { mood: 'happy', look: [-0.9, 0], left: [-78, -46, -0.4], right: [54, -34, -2.4] });
    gloves(g, 145, 262);
    g.strokeStyle = '#ffe24a'; g.lineWidth = 3.6; g.lineCap = 'round'; for (const [a, b, c, d] of [[126, 220, 120, 210], [146, 214, 146, 202], [166, 220, 172, 210]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    say(g, w, 226, 318, 0.98, 172, 62, -1, 'Надевай!', 25);
  }
  function u4(g, w, h) {
    cell(g, w, h, 266);
    const X = 700;
    P(g, [[X - 62, 0], [X + 62, 0], [X + 150, 300], [X - 150, 300]]); g.fillStyle = lin(g, 0, 0, 0, 300, 'rgba(255,240,180,0.75)', 'rgba(255,236,170,0.12)'); g.fill(); E(g, X, 300, 150, 20); g.fillStyle = 'rgba(255,240,180,0.28)'; g.fill();
    P(g, [[X - 74, -4], [X + 74, -4], [X + 62, 24], [X - 62, 24]]); sh(g, '#7a829a', 4); P(g, [[X - 60, -4], [X + 60, -4], [X + 50, 15], [X - 50, 15]]); sh(g, '#23295e', 3); E(g, X + 14, 3, 7); g.fillStyle = '#fff2c4'; g.fill();
    for (const [q, c] of [[13, K], [7, '#b4bccc']]) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'butt'; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(X + k * 34, 6); g.lineTo(X + k * 34, 300); } for (let y = 42; y < 296; y += 36) { g.moveTo(X - 34, y); g.lineTo(X + 34, y); } g.stroke(); }
    knife(g, 268, 152, 1.24, false);
    hero(g, 138, 316, 1.5, { helmet: true, lamp: 'on', gloves: true, look: [0.9, -0.2], left: [-60, -34], right: [80, -82] });
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4.4; g.lineCap = 'round'; for (const q of [-16, 0, 16]) { g.beginPath(); g.moveTo(340 + Math.abs(q) * -0.3, 200 + q); g.lineTo(364, 200 + q * 1.7); g.stroke(); }
    hero(g, 822, 318, 1.12, { mood: 'happy', look: [-0.8, -0.8], left: [-56, -104, -0.4], right: [56, -104, 0.4] }, FR(4));
    roza(g, 556, 318, 1.26, { mood: 'happy', look: [0.6, -0.9], left: [-56, -34, 2.4], right: [66, -92, 0.7] });
    g.save(); g.translate(430, 128); g.rotate(-0.1); g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = K; g.strokeText('ЩЁЛК!', 0, 0); g.fillStyle = lin(g, 0, -20, 0, 20, '#fff6a0', '#ffc020'); g.fillText('ЩЁЛК!', 0, 0); g.restore();
  }
  function harbor(g, w, h, o) {
    const { y, x, s = 1, lit } = o, r = rnd(41);
    g.fillStyle = lit ? lin(g, 0, 0, 0, y + 60, '#0b1030', '#26346e', '#5a5a94', '#c88a8c') : lin(g, 0, 0, 0, y + 40, '#080c26', '#18204c', '#38406e'); g.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 11; i++) { E(g, r() * w, r() * y * 0.8, 0.8 + r() * 1.5); g.fillStyle = '#fff6d8'; g.fill(); }
    g.fillStyle = lin(g, 0, y, 0, h, lit ? '#3a5a94' : '#22305e', '#101c40'); g.fillRect(0, y, w, h - y); g.strokeStyle = lit ? 'rgba(200,220,255,0.35)' : 'rgba(160,180,230,0.2)'; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = 0; i < w / 24; i++) { const a = r() * w, b = y + 10 + r() * (h - y - 10); g.beginPath(); g.moveTo(a, b); g.lineTo(a + 14 + r() * 22, b); g.stroke(); }
    if (lit) { ray(g, x, y - 208 * s, Math.PI - 0.1, w * 0.72, 56 * s); ray(g, x, y - 208 * s, 0.1, 260, 40 * s); }
    g.save(); g.translate(x, y); g.scale(s, s); const D = (c, d) => (lit ? c : d);
    g.beginPath(); g.moveTo(-110, 36); g.quadraticCurveTo(-70, -32, 10, -24); g.quadraticCurveTo(110, -32, 210, 16); g.lineTo(210, 60); g.quadraticCurveTo(30, 76, -110, 36); g.closePath(); sh(g, lin(g, 0, -24, 0, 66, D('#6a6a86', '#343a5c'), D('#33364e', '#1c2038')), 4);
    for (let n = 0; n < 5; n++) { const a = 26 - n * 2.4, b = 26 - (n + 1) * 2.4, q = -12 - n * 34; P(g, [[-a, q], [a, q], [b, q - 34], [-b, q - 34]]); sh(g, n % 2 ? D('#f6f0e4', '#6a7098') : D('#e23a2c', '#4a2c50'), 3.4); }
    g.beginPath(); g.rect(-18, -226, 36, 40); sh(g, D('#fff6b0', '#1c2244'), 3.6); g.beginPath(); g.rect(-24, -190, 48, 9); sh(g, D('#5a6478', '#30385c'), 3.4); P(g, [[-26, -224], [26, -224], [0, -252]]); sh(g, D('#e23a2c', '#4a2c50'), 3.6);
    if (lit) { E(g, 0, -208, 70); g.fillStyle = rad(g, 0, -208, 4, 70, 'rgba(255,250,200,0.95)', 'rgba(255,240,150,0)'); g.fill(); }
    g.restore();
    if (o.ship) ship(g, o.ship, y + (o.dy || 38), o.ss || 1);
  }
  function ship(g, x, y, s, empty) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const spar = (a, b, c, d, w) => { g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = w + 5; g.stroke(); g.strokeStyle = '#8a5428'; g.lineWidth = w; g.stroke(); };
    const rope = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = 'rgba(20,14,12,0.75)'; g.lineWidth = 2; g.stroke(); };
    const sail = (cx, t, wt, wb, h) => {
      const shape = () => { g.beginPath(); g.moveTo(cx - wt, t); g.quadraticCurveTo(cx, t + 7, cx + wt, t); g.quadraticCurveTo(cx + wt + 20, t + h * 0.55, cx + wb, t + h); g.quadraticCurveTo(cx + 6, t + h - 17, cx - wb, t + h); g.quadraticCurveTo(cx - wt + 8, t + h * 0.5, cx - wt, t); g.closePath(); };
      shape(); sh(g, lin(g, cx - wt, 0, cx + wt + 14, 0, '#d8c8a8', '#fff8e6', '#e0d0b0'), 3.4); g.save(); shape(); g.clip(); g.fillStyle = 'rgba(200,60,44,0.85)'; for (let k = -2; k <= 2; k += 2) { g.beginPath(); g.moveTo(cx + k * wt * 0.4 - wt * 0.13, t - 4); g.quadraticCurveTo(cx + k * wt * 0.4 + 8, t + h / 2, cx + k * wb * 0.4 - wb * 0.13, t + h + 4); g.lineTo(cx + k * wb * 0.4 + wb * 0.13, t + h + 4); g.quadraticCurveTo(cx + k * wt * 0.4 + 24, t + h / 2, cx + k * wt * 0.4 + wt * 0.13, t - 4); g.fill(); } g.restore(); shape(); sh(g, null, 3.4);
    };
    rope(-96, -268, -196, -92); rope(24, -300, -96, -268); rope(24, -300, 124, -232); rope(124, -232, 236, -86);
    spar(150, -58, 240, -90, 6);
    for (const [q, t] of [[-96, -268], [24, -300], [124, -232]]) spar(q, -30, q, t, 7);
    g.beginPath(); g.moveTo(134, -214); g.quadraticCurveTo(176, -150, 228, -92); g.quadraticCurveTo(180, -96, 138, -84); g.closePath(); sh(g, lin(g, 134, 0, 228, 0, '#fff8e6', '#d8c8a8'), 3.4);
    for (const [q, a, b] of [[-96, 44, 46], [24, 52, 54]]) { const t = q < 0 ? -256 : -288; sail(q, t, a * 0.72, a * 0.86, 62); sail(q, t + 72, a * 0.95, b * 1.08, q < 0 ? 72 : 88); spar(q - a * 0.78, t, q + a * 0.78, t, 4); spar(q - a, t + 72, q + a, t + 72, 4); }
    for (const [q, t] of [[-96, -268], [24, -300], [124, -232]]) { g.beginPath(); g.moveTo(q, t); g.quadraticCurveTo(q + 14, t - 12, q + 26, t - 3); g.quadraticCurveTo(q + 36, t + 5, q + 46, t - 2); g.lineTo(q + 42, t + 14); g.quadraticCurveTo(q + 24, t + 20, q, t + 14); g.closePath(); sh(g, '#e23a2c', 2.8); }
    const C = [2, 3, 0, 1, 5, 4];
    const box = (q, v, n) => { g.beginPath(); g.rect(q - 12, v - 25, 24, 25); sh(g, FR(C[n % 6]).fur, 2.6); for (const k of [-1, 1]) { E(g, q + k * 4.4, v - 14, 3.8, 4.6); g.fillStyle = '#fff'; g.fill(); E(g, q + k * 4.4, v - 13, 1.7); g.fillStyle = K; g.fill(); } g.beginPath(); for (const k of [-7, 0, 7]) { g.moveTo(q + k, v - 25); g.lineTo(q + k, v); } g.strokeStyle = '#d8dee6'; g.lineWidth = 2; g.stroke(); };
    let n = 0; for (let row = 0; row < (empty ? 0 : 3); row++) for (let k = 0; k < 8 - row * 2; k++) box(-82 + row * 26 + k * 26, -34 - row * 26, n++ + row);
    const hull = () => { g.beginPath(); g.moveTo(-208, -112); g.lineTo(-118, -104); g.lineTo(-112, -44); g.quadraticCurveTo(20, -26, 176, -66); g.quadraticCurveTo(164, 4, 112, 28); g.lineTo(-146, 28); g.quadraticCurveTo(-196, -10, -208, -112); g.closePath(); };
    hull(); sh(g, lin(g, 0, -112, 0, 28, '#a85c38', '#7a3a22', '#40180e'), 4.4); g.save(); hull(); g.clip();
    g.strokeStyle = 'rgba(30,10,4,0.5)'; g.lineWidth = 2.6; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-214, -92 + k * 21); g.quadraticCurveTo(20, -22 + k * 14, 190, -58 + k * 15); g.stroke(); }
    g.beginPath(); g.moveTo(-214, -64); g.quadraticCurveTo(-110, -20, 20, -16); g.quadraticCurveTo(120, -20, 184, -48); g.strokeStyle = K; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#ffc83a'; g.lineWidth = 7; g.stroke(); g.restore();
    for (const q of [-186, -158, -130]) { g.beginPath(); g.moveTo(q - 8, -72); g.lineTo(q - 8, -86); g.quadraticCurveTo(q, -97, q + 8, -86); g.lineTo(q + 8, -72); g.closePath(); sh(g, '#ffe27a', 2.8); }
    for (const q of [-92, -46, 0, 46, 92]) { E(g, q, 4, 10); sh(g, '#e0a83a', 2.8); E(g, q, 4, 6); sh(g, '#1c1226', 2); }
    spar(-214, -114, -116, -106, 6);
    g.strokeStyle = 'rgba(230,240,255,0.85)'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, l] of [[-176, 46], [-108, 70], [-14, 60], [70, 66]]) { g.beginPath(); g.moveTo(a, 30); g.quadraticCurveTo(a + l / 2, 24, a + l, 30); g.stroke(); }
    g.restore();
  }
  function deck(g, w, h, y) {
    g.beginPath(); g.rect(-6, y, w + 12, h); sh(g, lin(g, 0, y, 0, h, '#8a94a8', '#4a5266'), 4); g.save(); g.beginPath(); g.rect(0, y + 16, w, h); g.clip(); g.strokeStyle = 'rgba(20,24,40,0.5)'; g.lineWidth = 5; for (let x = -80; x < w + 80; x += 44) { g.beginPath(); g.moveTo(x, y + 60); g.lineTo(x + 44, y + 16); g.moveTo(x + 44, y + 60); g.lineTo(x, y + 16); g.stroke(); } g.restore();
  }
  function tube(g, x, y, a, s) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); for (const [q, r, l, c] of [[0, 13, 40, '#e8b040'], [36, 17, 40, '#7a4a20'], [72, 21, 34, '#e8b040']]) { g.beginPath(); g.roundRect(q, -r, l, r * 2, 4); sh(g, lin(g, 0, -r, 0, r, '#fff0b0', c, '#5a3410'), 3.6); } g.restore(); }
  function boom(g, text, x, y, size, a) { g.save(); g.translate(x, y); g.rotate(a); g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.28; g.strokeStyle = K; g.strokeText(text, 0, 0); g.fillStyle = lin(g, 0, -size / 2, 0, size / 2, '#fff6a0', '#ffc020'); g.fillText(text, 0, 0); g.restore(); }
  function lens(g, w, h, draw) {
    const x = w / 2, y = h / 2, r = Math.min(w, h) / 2 - 10;
    g.fillStyle = '#0a0808'; g.fillRect(0, 0, w, h); g.save(); E(g, x, y, r); g.clip();
    g.fillStyle = lin(g, 0, 0, 0, 220, '#1c2658', '#4a5290', '#9a7494'); g.fillRect(0, 0, w, h); const q = rnd(9); for (let i = 0; i < 26; i++) { E(g, q() * w, q() * 130, 0.8 + q() * 1.3); g.fillStyle = '#fff6d8'; g.fill(); }
    g.beginPath(); g.rect(-5, 206, w + 10, 26); sh(g, lin(g, 0, 206, 0, 232, '#a06038', '#6a3a1e'), 3.4); g.fillStyle = lin(g, 0, 232, 0, h, '#b87a46', '#7a4824'); g.fillRect(0, 232, w, h); g.strokeStyle = 'rgba(50,24,8,0.6)'; g.lineWidth = 2.4; for (let k = -3; k < 9; k++) { g.beginPath(); g.moveTo(x + (k - 3) * 40, 232); g.lineTo(x + (k - 3) * 62, h); g.stroke(); }
    draw(); g.fillStyle = rad(g, x, y, r * 0.72, r, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.5)'); g.fillRect(0, 0, w, h); g.restore();
    E(g, x, y, r); g.strokeStyle = '#c89030'; g.lineWidth = 9; g.stroke(); E(g, x, y, r + 5); g.strokeStyle = K; g.lineWidth = 3; g.stroke(); E(g, x, y, r - 5); g.stroke();
  }
  const mig = (g, x, y, s, o = {}, c = Sprites.HEROES[9]) => hero(g, x, y, s, { wink: -1, ...o }, c);
  function r1(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h, '#080c26', '#1e2858', '#4a4a80'); g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 34; i++) { E(g, r() * w, r() * 200, 0.9 + r() * 1.4); g.fillStyle = '#fff6d8'; g.fill(); }
    deck(g, w, h, 288); puff(g, 82, 148, 26, '#7c7684'); puff(g, 196, 142, 26, '#7c7684'); puff(g, 140, 172, 48, '#565060'); puff(g, 148, 156, 30, '#6a6472');
    for (const [x, y, a, l] of [[40, 306, 0.5, 46], [240, 308, -0.3, 46], [84, 324, -0.12, 40]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-l / 2, -5, l, 10, 3); sh(g, '#8a94a4', 3); g.restore(); }
    mig(g, 138, 312, 1.14, { left: [-66, -96, -0.5], right: [66, -96, 0.5] }, { ...Sprites.HEROES[9], fur: '#56504a', dark: '#1c1814', beard: '#8a847c' });
    say(g, w, 176, 272, 1.14, 190, 58, -1, 'Полундра!', 24);
  }
  function r2(g, w, h) {
    harbor(g, w, h, { y: 226, x: 266, s: 0.62 }); deck(g, w, h, 296);
    mig(g, 92, 314, 1.22, { wink: 0, mood: 'sad', look: [0.9, 0], left: [-58, -34, 2.4], right: [80, -72, 1.4] });
    say(g, w, 66, 274, 1.22, 184, 62, 1, 'Маяк погас!', 22);
  }
  function r3(g, w, h) {
    g.fillStyle = '#1e2858'; g.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; P(g, [[190, 168], [190 + Math.cos(a) * 420, 168 + Math.sin(a) * 420], [190 + Math.cos(a + 0.17) * 420, 168 + Math.sin(a + 0.17) * 420]]); g.fillStyle = '#ffd84a'; g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1; }
    deck(g, w, h, 296); knife(g, 206, 186, 1.3, false);
    bolt(g, [[262, 250], [276, 226], [262, 220], [280, 192]], 4); bolt(g, [[150, 122], [136, 100], [150, 94], [134, 68]], 4);
    hero(g, 84, 316, 1.3, { helmet: true, lamp: 'on', gloves: true, mood: 'angry', look: [0.9, -0.2], left: [-56, -34], right: [90, -74] });
    boom(g, 'ЩЁЛК!', 116, 44, 38, -0.09);
  }
  function r4(g, w, h) {
    harbor(g, w, h, { y: 238, x: 856, s: 0.56, lit: true, ship: 606, ss: 0.94, dy: 62 }); deck(g, 384, h, 292); g.beginPath(); g.moveTo(386, 290); g.lineTo(386, h + 6); g.strokeStyle = K; g.lineWidth = 5; g.stroke();
    mig(g, 100, 314, 1.34, { look: [0.9, 0], left: [-60, -104, -0.5], right: [60, -104, 0.5] });
    hero(g, 268, 314, 1.34, { helmet: true, lamp: 'on', gloves: true, mood: 'happy', look: [1, -0.2], left: [-58, -34], right: [70, -92] });
  }
  function q1(g, w, h) {
    harbor(g, w, h, { y: 236, x: 292, s: 0.5, lit: true }); deck(g, w, h, 292);
    mig(g, 84, 314, 1.16, { look: [0.9, 0], left: [-56, -34, 2.4], right: [56, -34, -2.4] });
    hero(g, 214, 314, 1.12, { helmet: true, lamp: 'on', gloves: true, look: [1, -0.1], left: [-54, -34], right: [68, -58] });
    tube(g, 250, 238, -0.16, 0.74); say(g, w, 78, 274, 1.16, 162, 58, 1, 'Глянь-ка!', 23);
  }
  function q2(g, w, h) {
    lens(g, w, h, () => {
      const V = FR(2);
      hero(g, 200, 300, 0.86, { mood: 'sad', shadow: false, look: [-0.7, -0.6], left: [-30, -32, 0.6], right: [30, -32, -0.6] }, { ...V, bald: true });
      villain(g, 92, 276, 0.66, true, { tuft: [V.fur, V.dark] });
      for (const [x, y, a] of [[176, 112, 0.6], [206, 88, -0.4], [232, 122, 1.1], [150, 262, 1.4], [246, 206, -1.2]]) lock(g, x, y, a, 17, 5, 4, V.fur, 2.4);
    });
  }
  function q3(g, w, h) {
    lens(g, w, h, () => {
      keg(g, 214, 306, 2.05); E(g, 214, 224, 30, 10); sh(g, '#2a2628', 3); villain(g, 116, 304, 0.74, true, { pose: 'dip' });
      puff(g, 240, 212, 8, 'rgba(70,64,70,0.8)'); puff(g, 188, 208, 6, 'rgba(70,64,70,0.8)');
    });
  }
  function q4(g, w, h) {
    lens(g, w, h, () => {
      const x = 212, y = 214; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 48 : 84 + (i % 3) * 9; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); sh(g, rad(g, x, y, 8, 90, '#ffffff', '#fff08a', '#ff8a20'), 4); puff(g, x, y + 40, 26, '#6a6472'); puff(g, x + 30, y + 52, 18, '#565060');
      for (const [a, b, c] of [[186, 124, 0.7], [246, 160, -0.5], [168, 176, 1.2]]) { g.save(); g.translate(a, b); g.rotate(c); g.beginPath(); g.roundRect(-14, -4, 28, 8, 2); sh(g, '#b87a46', 2.6); g.restore(); }
      villain(g, 100, 304, 0.7, true, { pose: 'up' }); boom(g, 'БАХ!', 210, 206, 34, -0.12);
    });
  }
  function q5(g, w, h) {
    harbor(g, w, h, { y: 196, x: 592, s: 0.42, lit: true, ship: 486, ss: 0.62, dy: 44 });
    g.beginPath(); g.moveTo(-10, 262); g.bezierCurveTo(160, 232, 420, 262, w + 10, 292); g.lineTo(w + 10, h + 10); g.lineTo(-10, h + 10); g.closePath(); sh(g, lin(g, 0, 244, 0, h, '#4a6a4e', '#1e3228'), 4); tufts(g, 0, w, 290, h, 18, 6, ['#2c4a34', '#6a9a62'], 1.3);
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4.4; g.lineCap = 'round'; for (const [a, b, l] of [[14, 214, 42], [4, 246, 36], [172, 226, 34], [166, 262, 28]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + l, b); g.stroke(); }
    g.save(); g.translate(82, 318); g.rotate(0.08); mig(g, 0, 0, 1.12, { step: -0.9, look: [0.9, 0], left: [-60, -70, -0.8], right: [56, -34, -2.2] }); g.restore();
    g.save(); g.translate(268, 318); g.rotate(0.1); hero(g, 0, 0, 1.36, { helmet: true, lamp: 'on', gloves: true, mood: 'angry', step: 0.9, look: [1, 0], left: [-64, -52], right: [70, -62] }); g.restore();
    say(g, w, 280, 314, 1.36, 206, 62, -1, 'На корабль!', 25);
  }
  function palm(g, x, y, h, lean, s, seed) {
    const tx = x + lean, ty = y - h, r = rnd(seed);
    const at = (k) => [x + lean * k * k, y - h * k];
    g.beginPath(); for (let k = 0; k <= 1.001; k += 0.1) { const [a, b] = at(k); g.lineTo(a - (15 - k * 7) * s, b); } for (let k = 1; k >= -0.001; k -= 0.1) { const [a, b] = at(k); g.lineTo(a + (15 - k * 7) * s, b); } g.closePath(); sh(g, lin(g, x - 14 * s, 0, x + 14 * s + lean, 0, '#c08a50', '#8a5a2c', '#5a3616'), 3.6);
    g.strokeStyle = 'rgba(50,24,8,0.6)'; g.lineWidth = 2.4; for (let k = 0.06; k < 0.95; k += 0.075) { const [a, b] = at(k), w = (14 - k * 7) * s; g.beginPath(); g.moveTo(a - w, b); g.quadraticCurveTo(a, b + 6, a + w, b - 1); g.stroke(); }
    const leaf = (a, l) => { g.save(); g.translate(tx, ty); g.scale(Math.cos(a) < 0 ? -1 : 1, 1); const up = -Math.sin(a) * l * 0.7, dx = Math.abs(Math.cos(a)) * l + 18; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dx * 0.5, -up - 34 * s, dx, -up + 30 * s); const n = 7; for (let i = n; i > 0; i--) { const k = i / n, ex = dx * k, ey = (1 - k) * (1 - k) * 0 + 2 * (1 - k) * k * (-up - 34 * s) + k * k * (-up + 30 * s); g.lineTo(ex - 3, ey + (24 + 10 * (1 - k)) * s); g.lineTo(ex - dx / n * 0.6, ey + 6 * s); } g.closePath(); sh(g, lin(g, 0, -40 * s, dx, 50 * s, '#7ad04a', '#3a9a2e', '#1e6a24'), 3.2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dx * 0.5, -up - 32 * s, dx, -up + 30 * s); g.strokeStyle = 'rgba(16,60,16,0.7)'; g.lineWidth = 2; g.stroke(); g.restore(); };
    for (const a of [0.25, 2.9, -0.05, 3.2, -0.5, 3.7, -1.05, 4.25]) leaf(a, (96 + r() * 22) * s);
    for (const [a, b] of [[-9, 10], [8, 12], [0, 18]]) { E(g, tx + a * s, ty + b * s, 9 * s); sh(g, '#6a3e1c', 2.8); }
  }
  function cat(g, x, y, s, d = 1, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.a || 0); g.scale(s * d, s);
    if (o.shadow !== false) { E(g, 0, 0, 27, 5); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); }
    g.beginPath(); g.moveTo(-17, -9); g.quadraticCurveTo(-42, -12, -33, -40); g.strokeStyle = K; g.lineWidth = 12; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#f0922e'; g.lineWidth = 6.4; g.stroke();
    E(g, -3, -15, 22, 16); sh(g, lin(g, 0, -30, 0, 0, '#ffb04a', '#d8701a'), 3.2); for (const q of [-15, -7]) { g.beginPath(); g.moveTo(q, -29); g.lineTo(q + 1, -18); g.lineWidth = 3.4; g.strokeStyle = '#b05a10'; g.stroke(); }
    for (const q of [6, 15]) { E(g, q, -3, 6, 4.4); sh(g, '#ffe0b0', 2.6); }
    for (const k of [-1, 1]) { P(g, [[10 + k * 15, -36], [10 + k * 14, -58], [10 + k * 2, -46]]); sh(g, '#f0922e', 3.2); P(g, [[10 + k * 12, -41], [10 + k * 12, -51], [10 + k * 6, -45]]); g.fillStyle = '#ffb8c0'; g.fill(); }
    E(g, 10, -33, 19, 16); sh(g, lin(g, 0, -48, 0, -18, '#ffb04a', '#e8802a'), 3.2);
    for (const k of [-1, 1]) { if (o.happy) { g.beginPath(); g.arc(10 + k * 8, -34, 4.4, 3.3, 6.1); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); } else { E(g, 10 + k * 8, -36, 5, 6); sh(g, '#d8f06a', 2.2); E(g, 10 + k * 8, -36, o.wow ? 1.4 : 2, 4.6); g.fillStyle = K; g.fill(); } for (const q of [-3, 2]) { g.beginPath(); g.moveTo(10 + k * 11, -27 + q * 0.4); g.lineTo(10 + k * 28, -28 + q * 2.4); g.lineWidth = 1.7; g.strokeStyle = K; g.stroke(); } }
    E(g, 10, -28, 3, 2.2); g.fillStyle = '#e8506a'; g.fill(); if (o.wow) { E(g, 10, -21, 3, 4); sh(g, '#5a1410', 2); } else { g.beginPath(); g.moveTo(4, -24); g.quadraticCurveTo(7, -20, 10, -25); g.quadraticCurveTo(13, -20, 16, -24); g.lineWidth = 2; g.strokeStyle = K; g.stroke(); }
    g.restore();
  }
  function parrot(g, x, y, s, d = 1, o = {}) {
    g.save(); g.translate(x, y); g.scale(s * d, s); if (o.shadow !== false) { E(g, 0, 0, 26, 5); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); }
    if (!o.fly) for (const [k, u] of [[-7, o.step ? -7 : 0], [7, 0]]) { g.beginPath(); g.moveTo(k, -14); g.lineTo(k + (o.step && k < 0 ? -7 : 0), -3 + u); g.lineTo(k + 8 + (o.step && k < 0 ? -7 : 0), -2 + u); g.lineWidth = 5; g.strokeStyle = K; g.lineCap = 'round'; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = '#ffb02a'; g.stroke(); }
    for (const [a, c] of [[0.62, '#3a9ae8'], [0.36, '#ffd23a'], [0.1, '#e83a2c']]) { g.save(); g.translate(-8, -22); g.rotate(a); g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(-26, -8, -46, 4); g.quadraticCurveTo(-24, 9, 0, 6); g.closePath(); sh(g, c, 3); g.restore(); }
    E(g, 0, -34, 20, 25); sh(g, lin(g, 0, -58, 0, -10, '#ff5a44', '#c8281c'), 3.4); E(g, 6, -28, 11, 16); g.fillStyle = '#ffb04a'; g.fill();
    const wing = (px, a) => { g.save(); g.translate(px, -44); g.rotate(a); g.beginPath(); g.moveTo(-8, -2); g.quadraticCurveTo(-13, 22, -3, 41); g.lineTo(3, 32); g.lineTo(8, 39); g.lineTo(10, 26); g.quadraticCurveTo(13, 8, 8, -4); g.closePath(); sh(g, lin(g, 0, 0, 0, 40, '#ffd23a', '#4ab84a', '#2f7ad8'), 3.2); g.restore(); };
    if (o.fly) { wing(-10, 2.1); wing(13, -1.85); } else { wing(-12, 0.25); if (o.up) wing(14, -1.95); }
    E(g, 6, -66, 18, 17); sh(g, lin(g, 0, -84, 0, -50, '#ff6a50', '#d8301e'), 3.4); for (const [a, l] of [[-0.7, 17], [-0.25, 21], [0.2, 16]]) lock(g, 2, -80, a, l, 5, 4, '#ffd23a', 2.8);
    E(g, 11, -69, 8.4, 9.4); sh(g, '#ffffff', 2.8); E(g, 13, -68, 3.4, 4.4); g.fillStyle = K; g.fill(); E(g, 12, -70, 1.4); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.moveTo(20, -76); g.quadraticCurveTo(42, -74, 36, -52); g.quadraticCurveTo(28, -58, 20, -58); g.closePath(); sh(g, lin(g, 20, 0, 40, 0, '#ffd86a', '#e8902a'), 3);
    g.restore();
  }
  const boc = (g, x, y, s, o = {}, c = Sprites.HEROES[10]) => hero(g, x, y, s, o, c);
  function dudka(g, x, y, a, s) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.roundRect(0, -4.5, 32, 9, 4); sh(g, lin(g, 0, -4, 0, 5, '#fff6b0', '#f0b428', '#a86c10'), 3); E(g, 35, 4, 9.5); sh(g, rad(g, 32, 0, 1, 11, '#fff6b0', '#f0b428', '#a86c10'), 3); E(g, 27, -4, 4, 2.4); g.fillStyle = K; g.fill(); g.restore(); }
  function shipDeck(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, 250, '#7a9ab4', '#b8ccd6', '#e4ecec'); g.fillRect(0, 0, w, h); for (const [x, y, r] of [[30, 60, 34], [w * 0.5, 38, 42], [w - 30, 74, 38]]) puff(g, x, y, r, 'rgba(255,255,255,0.35)');
    for (const [q, c] of [[13, K], [8, '#c08a50']]) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, 206); g.lineTo(w, 206); for (let x = 24; x < w; x += 46) { g.moveTo(x, 206); g.lineTo(x, 252); } g.stroke(); }
    g.beginPath(); g.rect(-5, 250, w + 10, h); sh(g, lin(g, 0, 250, 0, h, '#c89058', '#8a5428'), 3.6); g.strokeStyle = 'rgba(60,28,8,0.55)'; g.lineWidth = 2.4; for (let k = -6; k < 12; k++) { g.beginPath(); g.moveTo(w / 2 + (k - 3) * 40, 250); g.lineTo(w / 2 + (k - 3) * 62, h); g.stroke(); }
  }
  function isle(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s);
    P(g, [[-70, 0], [-22, -74], [6, -128], [16, -121], [30, -126], [42, -128], [74, -70], [122, 0]]); sh(g, lin(g, 0, -128, 0, 0, '#8a6a7a', '#5a6a72', '#3a6a5a'), 4); P(g, [[6, -128], [16, -121], [30, -126], [42, -128], [47, -118], [34, -108], [24, -116], [10, -106], [2, -118]]); sh(g, '#ff8a3a', 2.8);
    if (t) { puff(g, 26, -152, 15, 'rgba(96,84,96,0.75)'); puff(g, 42, -186, 21, 'rgba(110,96,110,0.55)'); puff(g, 66, -222, 27, 'rgba(120,108,120,0.4)'); }
    for (const [a, b, r] of [[-96, -2, 25], [-52, -10, 30], [0, -8, 32], [54, -12, 30], [104, -6, 27], [142, 0, 20]]) { puff(g, a, b, r, K); puff(g, a, b, r - 3.4, a % 4 ? '#3a9a40' : '#4ab04a'); }
    g.beginPath(); g.ellipse(22, 14, 176, 19, 0, 0, TAU); sh(g, lin(g, 0, 0, 0, 32, '#ffe6a0', '#d8a458'), 3.6); g.restore();
  }
  function beach(g, w, h, y, o = {}) {
    g.fillStyle = lin(g, 0, 0, 0, y, '#2a9ad8', '#7ad8e8', '#fff0c0'); g.fillRect(0, 0, w, h);
    g.fillStyle = lin(g, 0, y - 46, 0, y + 10, '#3ac0c8', '#8ae8e0'); g.fillRect(0, y - 46, w, 60); g.strokeStyle = 'rgba(16,70,90,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y - 46); g.lineTo(w, y - 46); g.stroke();
    if (o.volcano) isle(g, o.volcano, y - 26, 0.98, true);
    if (o.jungle != null) for (let i = 0, x = o.jungle; x < w + 40; x += 44, i++) { const r = 44 + (i % 3) * 9; for (const [q, c] of [[r, K], [r - 3.6, i % 2 ? '#1e6a34' : '#2a7a38']]) puff(g, x, y - 34 - (i % 2) * 16, q, c); }
    hill(g, w, h, y, 6, 0.014, 1.4, '#ffe9a8', '#d8a458'); const r = rnd(7); for (let i = 0; i < w / 9; i++) { E(g, r() * w, y + 18 + r() * (h - y - 18), 1.3 + r() * 1.8); g.fillStyle = i % 2 ? 'rgba(150,100,40,0.4)' : 'rgba(255,250,220,0.8)'; g.fill(); }
  }
  function heart(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-17, -3, -9, -15, 0, -7); g.bezierCurveTo(9, -15, 17, -3, 0, 9); g.closePath(); sh(g, '#f03a5a', 3); g.restore(); }
  const GAVE = { ...Sprites.HEROES[10], extra: 'bosunGave' };
  const SOOT = { ...Sprites.HEROES[10], fur: '#5a5652', dark: '#1c1a18', stripe: '#3a3836' };
  function v1(g, w, h) {
    shipDeck(g, w, h); puff(g, 80, 160, 26, '#7c7684'); puff(g, 196, 154, 26, '#7c7684'); puff(g, 138, 184, 48, '#565060'); puff(g, 146, 168, 30, '#6a6472');
    for (const [x, y, a, l] of [[36, 300, 0.5, 46], [242, 304, -0.3, 46], [76, 324, -0.12, 40]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-l / 2, -5, l, 10, 3); sh(g, '#8a94a4', 3); g.restore(); }
    boc(g, 138, 314, 1.18, { mood: 'angry', left: [-66, -96, -0.5], right: [66, -96, 0.5] }, SOOT); say(g, w, 154, 314, 1.18, 232, 60, -1, 'Тысяча чертей!', 21);
  }
  function v2(g, w, h) {
    shipDeck(g, w, h); hero(g, 276, 316, 1, { helmet: true, look: [-0.9, -0.2], left: [-54, -34, 2.4], right: [54, -34, -2.4] });
    boc(g, 122, 316, 1.3, { look: [0.5, -0.5], left: [-58, -34, 2.4], right: [34, -30, -2.4] }); cat(g, 184, 306, 1.08, -1, { happy: true, shadow: false, a: -0.1 });
    g.save(); g.translate(166, 296); paw(g, 0, 0, -0.9, false); g.restore(); heart(g, 222, 196, 1.3); heart(g, 246, 164, 0.9); heart(g, 66, 172, 0.8);
    say(g, w, 112, 312, 1.3, 150, 58, 1, 'Рыжик!', 25);
  }
  function v3(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, 210, '#5a88b0', '#a8c8d8', '#f4e4c8'); g.fillRect(0, 0, w, h); g.fillStyle = lin(g, 0, 196, 0, h, '#4a98b0', '#1a4a70'); g.fillRect(0, 196, w, h); isle(g, 176, 192, 0.72, true);
    for (const [x, y, r] of [[20, 196, 26], [270, 204, 24], [110, 212, 18]]) puff(g, x, y, r, 'rgba(255,255,255,0.5)');
    g.save(); g.translate(206, 246); g.scale(0.62, 0.62); g.fillStyle = K; for (const [a, b] of [[-44, 0], [-20, 0], [4, 0], [-32, -24], [-8, -24], [-20, -48]]) { g.fillRect(a, b - 24, 22, 23); g.fillStyle = '#ffe24a'; for (const q of [6, 15]) { E(g, a + q, b - 13, 2.6); g.fill(); } g.fillStyle = K; } E(g, 46, -34, 11, 15); g.fill(); E(g, 46, -52, 9, 11); g.fill(); for (let i = 0; i < 13; i++) { const a = -2.6 + i * 0.36; lock(g, 46 + Math.sin(a + 1.57) * 8, -58 - Math.cos(a + 1.57) * 4, a + 1.57, 13, 5, 2, K, 0); } g.beginPath(); g.moveTo(44, -24); g.lineTo(78, 14); g.strokeStyle = K; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(-62, 0); g.lineTo(76, -4); g.quadraticCurveTo(62, 24, 40, 25); g.lineTo(-40, 25); g.quadraticCurveTo(-58, 18, -62, 0); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 3; g.lineCap = 'round'; for (const [a, b, l] of [[166, 264, 30], [208, 268, 40], [30, 240, 26], [240, 284, 26]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + l, b); g.stroke(); }
    boc(g, 62, 338, 1.12, { mood: 'angry', look: [0.9, -0.4], left: [-56, -34, 2.4], right: [70, -94, 0.7] }); say(g, w, 40, 338, 1.12, 138, 52, 1, 'Они там!', 21);
  }
  function v4(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, 230, '#2a9ad8', '#8ae0ec', '#fff0c0'); g.fillRect(0, 0, w, h); cloud(g, 90, 54, 0.6, '#ffffff', '#bcdcf4');
    isle(g, 730, 226, 1.12, true); palm(g, 604, 246, 120, -24, 0.5, 5); palm(g, 868, 246, 130, 20, 0.52, 9);
    g.fillStyle = lin(g, 0, 236, 0, h, '#4ac0d0', '#1a6a98'); g.fillRect(0, 240, w, h);
    g.save(); g.translate(420, 190); g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 96 : 146 + (i % 3) * 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9); } g.closePath(); sh(g, rad(g, 0, 0, 20, 160, '#ffffff', '#fff2a0', '#ffc83a'), 4.4); g.restore();
    g.save(); g.translate(236, 282); g.rotate(-0.2); ship(g, 0, 0, 0.86, true); g.restore();
    for (const [x, y, k] of [[404, 316, 1.2], [470, 326, 0.9], [350, 332, 0.8]]) { P(g, [[x - 62 * k, y + 60], [x - 26 * k, y - 40 * k], [x + 4 * k, y - 66 * k], [x + 30 * k, y - 30 * k], [x + 66 * k, y + 60]]); sh(g, lin(g, 0, y - 60 * k, 0, y + 16, '#a8a4a0', '#5a5a62'), 4); }
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.lineCap = 'round'; for (const [a, b, c, d] of [[330, 306, 300, 276], [480, 300, 508, 268], [440, 296, 452, 258], [372, 292, 362, 254]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, d - 6, c, d); g.stroke(); } g.lineWidth = 4; for (let x = 10; x < w; x += 74) { g.beginPath(); g.moveTo(x, 330 - (x % 5) * 3); g.quadraticCurveTo(x + 18, 322 - (x % 5) * 3, x + 36, 330 - (x % 5) * 3); g.stroke(); }
    g.save(); g.translate(560, 118); g.rotate(0.7); hero(g, 0, 40, 0.86, { helmet: true, shadow: false, mood: 'wow', left: [-60, -100, -0.5], right: [60, -100, 0.5] }); g.restore();
    g.save(); g.translate(452, 76); g.rotate(-0.6); boc(g, 0, 40, 0.84, { shadow: false, mood: 'wow', left: [-60, -100, -0.5], right: [60, -100, 0.5] }); g.restore();
    cat(g, 660, 92, 0.9, 1, { shadow: false, wow: true, a: 0.6 }); boom(g, 'ХРЯСЬ!', 392, 184, 48, -0.12);
  }
  function w1(g, w, h) {
    beach(g, w, h, 206); palm(g, 304, 236, 180, 14, 0.74, 3);
    g.save(); g.translate(30, 232); g.rotate(-0.24); g.beginPath(); g.rect(-6, -96, 12, 100); sh(g, '#8a5428', 3.2); P(g, [[6, -92], [66, -78], [60, -34], [6, -40]]); sh(g, '#fff3dc', 3.2); g.save(); P(g, [[6, -92], [66, -78], [60, -34], [6, -40]]); g.clip(); g.fillStyle = 'rgba(200,60,44,0.85)'; for (const q of [14, 38]) g.fillRect(q, -100, 11, 70); g.restore(); g.restore();
    boc(g, 100, 318, 1.24, { look: [0.9, 0], left: [-58, -34, 2.4], right: [70, -56, 1.3] }, GAVE);
    hero(g, 252, 320, 1.16, { helmet: true, look: [-0.9, 0], mood: 'happy', left: [-58, -52, -1.2], right: [54, -34, -2.4] }); g.save(); g.translate(274, 192); g.rotate(0.4); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? 9 : 21; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); sh(g, '#ff8a4a', 3.4); for (const k of [-4, 4]) { E(g, k, -2, 1.9); g.fillStyle = K; g.fill(); } g.restore();
    dudka(g, 164, 246, 0.12, 0.96); g.strokeStyle = '#fff6b0'; g.lineWidth = 3.6; for (const [a, b, c, d] of [[164, 226, 158, 214], [184, 220, 184, 206], [204, 226, 211, 214]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    say(g, w, 88, 318, 1.24, 176, 60, 1, 'Подуй-ка!', 24);
  }
  function w2(g, w, h) {
    beach(g, w, h, 214, { jungle: 190 });
    hero(g, 104, 318, 1.42, { helmet: true, mood: 'wow', look: [0.9, 0], left: [-60, -34, 2.4], right: [56, -52, 0.9] }); dudka(g, 122, 268, -0.12, 1.08);
    g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const [r, q] of [[24, 6], [42, 5], [60, 4]]) { g.beginPath(); g.arc(166, 262, r, -0.75, 0.45); g.strokeStyle = K; g.lineWidth = q + 4; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = q; g.stroke(); }
    for (const [x, y, a] of [[206, 176, 0.2], [246, 214, -0.2]]) { g.save(); g.translate(x, y); g.rotate(a); for (const [c, q] of [[K, 4], [0, 0]]) { const f = c || '#fff6b0'; E(g, 0, 0, 8.5 + q, 6.5 + q, -0.3); g.fillStyle = f; g.fill(); g.beginPath(); g.moveTo(7, -2); g.lineTo(7, -32); g.quadraticCurveTo(12, -22, 21, -20); g.strokeStyle = f; g.lineWidth = 4.6 + q * 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); } g.restore(); }
    boom(g, 'ФЬЮ-Ю-Ю!', 142, 62, 37, -0.1);
  }
  function w3(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h, '#1a5a34', '#0e3422'); g.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; for (const [q, c] of [[38, 'rgba(6,30,16,0.8)'], [35, i % 2 ? '#1e6a3a' : '#247a42']]) puff(g, x, y, q, c); }
    for (const [x, y] of [[44, 74], [236, 58], [246, 262], [34, 232]]) { E(g, x, y, 22, 13); g.fillStyle = '#06180e'; g.fill(); for (const k of [-8, 8]) { E(g, x + k, y, 5.4, 6.4); g.fillStyle = '#fff6a0'; g.fill(); E(g, x + k, y, 2, 3.6); g.fillStyle = K; g.fill(); } }
    g.save(); g.translate(141, 190); g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, q = i % 2 ? 92 : 126; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); sh(g, rad(g, 0, 0, 20, 130, '#fffbe0', '#fff0a0', '#ffd24a'), 4); g.restore();
    parrot(g, 134, 266, 1.72, 1, { fly: true, shadow: false }); for (const [x, y, a, c] of [[42, 130, 0.6, '#ffd23a'], [228, 304, -0.8, '#4ab84a'], [70, 304, 2, '#e83a2c'], [240, 150, 1.2, '#3a9ae8']]) lock(g, x, y, a, 26, 7, 6, c, 2.8);
    boom(g, 'КАР-РАМБА!', 141, 38, 27, -0.05);
  }
  function w4(g, w, h) {
    beach(g, w, h, 226, { jungle: 520, volcano: 640 }); palm(g, 50, 250, 226, 26, 0.9, 3); palm(g, 884, 256, 214, -30, 0.86, 8);
    boc(g, 132, 316, 1.3, { look: [0.9, 0], left: [-60, -104, -0.4], right: [58, -34, -2.4] }, GAVE); cat(g, 226, 322, 0.98, 1);
    hero(g, 404, 318, 1.42, { helmet: true, step: 0.8, look: [0.9, 0], left: [-60, -34, 2.4], right: [64, -106, 0.5] });
    parrot(g, 712, 320, 1.62, -1, { step: true, up: true });
    g.lineCap = 'round'; for (const [x0, x1] of [[508, 540], [636, 604]]) { for (const [q, c] of [[12, K], [6, '#ffffff']]) { g.beginPath(); g.moveTo(x0, 300); g.lineTo(x1, 300); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } const d = Math.sign(x1 - x0); P(g, [[x1 + d * 13, 300], [x1 - d * 4, 288], [x1 - d * 4, 312]]); sh(g, '#ffffff', 3); }
    say(g, w, 120, 316, 1.3, 236, 86, 1, 'Он всё\nповторяет!', 25);
  }
  const lia = (g, x, y, s, o = {}, c = Sprites.HEROES[11]) => hero(g, x, y, s, o, c);
  const SOOTL = { ...Sprites.HEROES[11], fur: '#5a5652', dark: '#1c1a18' };
  function chomp(g, x, y, s, o = {}) {
    const gap = o.open ? 26 : 5, d = o.d || 1;
    g.save(); g.translate(x, y); g.scale(s * d, s); if (o.shadow !== false) { E(g, 0, 0, 40, 7); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); }
    const base = o.pot ? -44 : -4;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, base + 2); g.quadraticCurveTo(k * 24, base - 28, k * 50, base - 12); g.quadraticCurveTo(k * 28, base + 9, 0, base + 2); g.closePath(); sh(g, lin(g, 0, base - 26, 0, base + 6, '#8ad84a', '#2f8a34'), 3.2); }
    g.beginPath(); g.moveTo(0, base + 2); g.quadraticCurveTo(-9, base - 18, 0, base - 40); g.strokeStyle = K; g.lineWidth = 13; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#4aa83a'; g.lineWidth = 7; g.stroke();
    if (o.pot) { P(g, [[-30, -40], [30, -40], [22, -2], [-22, -2]]); sh(g, lin(g, -30, 0, 30, 0, '#f0a060', '#c8662e', '#8a3c16'), 3.4); g.beginPath(); g.roundRect(-36, -50, 72, 14, 5); sh(g, lin(g, -36, 0, 36, 0, '#f8b478', '#d87a3c', '#9a4a1e'), 3.4); }
    g.translate(0, base - 42); g.rotate(o.a || 0);
    if (o.open) { g.beginPath(); g.moveTo(-36, 2); g.quadraticCurveTo(-46, -gap / 2 - 4, -36, -gap - 12); g.lineTo(34, -gap - 20); g.quadraticCurveTo(24, -gap / 2 - 6, 36, 2); g.closePath(); sh(g, lin(g, -40, 0, 36, 0, '#a01a5a', '#4a0a24'), 3.4); E(g, 5, -4, 20, 9); g.fillStyle = '#ff6a8a'; g.fill(); if (o.food) o.food(g); }
    else { g.beginPath(); g.rect(-35, -15, 70, 17); g.fillStyle = '#fffdf0'; g.fill(); }
    g.beginPath(); g.moveTo(-40, -10); for (const [a, b] of [[-29, 0], [-19, -11], [-9, 0], [1, -11], [11, 0], [21, -11], [30, 0], [40, -12]]) g.lineTo(a, b); g.quadraticCurveTo(36, 24, 0, 26); g.quadraticCurveTo(-36, 24, -40, -10); g.closePath(); sh(g, lin(g, 0, -10, 0, 26, '#ff7ac8', '#c42a8a'), 3.4);
    g.translate(0, -gap); g.rotate(o.open ? -0.18 : 0);
    g.beginPath(); g.moveTo(-40, -6); g.quadraticCurveTo(-38, -44, 0, -45); g.quadraticCurveTo(38, -44, 40, -6); for (const [a, b] of [[30, -14], [21, -1], [11, -13], [1, -1], [-9, -13], [-19, -1], [-29, -14]]) g.lineTo(a, b); g.closePath(); sh(g, lin(g, 0, -45, 0, 0, '#ff9ad8', '#e03aa0'), 3.4);
    for (const [a, b] of [[-26, -22], [27, -20], [0, -38]]) { E(g, a, b, 3.6, 2.8); g.fillStyle = '#ffd6f0'; g.fill(); }
    for (const k of [-1, 1]) { if (o.happy) { g.beginPath(); g.arc(k * 12, -24, 6, 3.3, 6.1); g.strokeStyle = K; g.lineWidth = 3.2; g.stroke(); } else { E(g, k * 12, -27, 8, 9); sh(g, '#ffffff', 2.6); E(g, k * 12 + 2, -26, 3.2, 4.4); g.fillStyle = K; g.fill(); } }
    g.restore();
  }
  function jungle(g, w, h, y, seed = 4) {
    g.fillStyle = lin(g, 0, 0, 0, y, '#1e6a3e', '#2f8a4a', '#a8d86a'); g.fillRect(0, 0, w, h); const r = rnd(seed);
    for (let x = 40; x < w; x += 150) { P(g, [[x, 0], [x + 52, 0], [x - 40, y], [x - 130, y]]); g.fillStyle = 'rgba(255,255,190,0.13)'; g.fill(); }
    for (const [yy, a, b, q] of [[y - 26, '#1e6a34', '#247a3e', 40], [y + 4, '#2a7a38', '#348a40', 28]]) for (let x = -10, i = 0; x < w + 40; x += q * 1.1, i++) { const u = yy - r() * 22; puff(g, x, u, q, K); puff(g, x, u, q - 3, i % 2 ? a : b); }
    for (let x = -14, i = 0; x < w + 40; x += 42, i++) { const u = -6 + r() * 12; puff(g, x, u, 30, K); puff(g, x, u, 27, i % 2 ? '#1a5c30' : '#22703a'); }
    for (let x = 30; x < w; x += 92) { const l = 58 + r() * 62, q = x + r() * 30; g.beginPath(); g.moveTo(q, 0); g.quadraticCurveTo(q + 12, l * 0.6, q + 2, l); g.strokeStyle = K; g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#6ab83a'; g.lineWidth = 3.4; g.stroke(); for (let k = 0.3; k < 1; k += 0.22) lock(g, q + 7, l * k, k * 9 % 2 > 1 ? 1.9 : -1.9, 13, 5, 3, '#7acc44', 2.2); }
    hill(g, w, h, y, 5, 0.016, seed, '#8ac850', '#4a8a30'); tufts(g, w, y + 14, h - 6, Math.round(w / 34), seed, '#b8e060', '#3a7a24');
  }
  function mount(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.save(); g.globalAlpha = 0.9; E(g, 0, -256, 130); g.fillStyle = rad(g, 0, -256, 10, 130, 'rgba(255,210,90,0.9)', 'rgba(255,110,40,0)'); g.fill(); g.restore();
    P(g, [[-270, 0], [-196, -56], [-150, -124], [-104, -168], [-62, -246], [-40, -238], [-10, -246], [22, -236], [60, -248], [98, -174], [150, -118], [190, -62], [276, 0]]); sh(g, lin(g, 0, -250, 0, 0, '#7a5a62', '#4c3c4a', '#2e2834'), 4.4);
    g.strokeStyle = 'rgba(20,10,20,0.4)'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d] of [[-90, -160, -130, -90], [-40, -120, -70, -40], [120, -120, 150, -60], [80, -80, 100, -30], [-170, -60, -200, -26]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    const flow = (pts, q) => { for (const [k, c] of [[q + 8, K], [q, '#ff5a1e'], [q * 0.5, '#ffd23a']]) { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = k; g.strokeStyle = c; g.stroke(); } };
    flow([[36, -226], [46, -188], [24, -146], [52, -96], [34, -50], [60, 0]], 18); flow([[46, -188], [84, -140], [92, -100]], 11); flow([[-48, -228], [-60, -196], [-44, -166]], 12);
    P(g, [[-62, -246], [-40, -238], [-10, -246], [22, -236], [60, -248], [50, -226], [20, -218], [-12, -226], [-46, -220]]); sh(g, lin(g, 0, -248, 0, -218, '#ffe24a', '#ff6a1e'), 3.4);
    g.restore();
  }
  function pool(g, x, y, rx, ry) { E(g, x, y, rx + 5, ry + 4); sh(g, '#3a2630', 3.4); E(g, x, y, rx, ry); sh(g, lin(g, 0, y - ry, 0, y + ry, '#ffb02a', '#ff4a1a'), 3); for (const [a, b, r] of [[-0.45, 0.1, 6], [0.3, -0.3, 5], [0.5, 0.35, 7], [-0.05, 0.45, 4]]) { E(g, x + a * rx, y + b * ry, r, r * 0.6); g.fillStyle = '#ffe66a'; g.fill(); } }
  function rock(g, w, h, y) { g.fillStyle = lin(g, 0, 0, 0, y, '#3a2450', '#8a3a52', '#ff9a4a'); g.fillRect(0, 0, w, h); hill(g, w, h, y, 6, 0.016, 2, '#6a5460', '#362a36'); const r = rnd(8); for (let i = 0; i < w / 16; i++) { E(g, r() * w, y + 16 + r() * (h - y - 16), 2 + r() * 4, 1.4 + r() * 2); g.fillStyle = i % 2 ? 'rgba(20,10,20,0.4)' : 'rgba(170,140,150,0.4)'; g.fill(); } for (let i = 0; i < w / 14; i++) { E(g, r() * w, r() * y, 1.4 + r() * 1.6); g.fillStyle = 'rgba(255,210,90,0.85)'; g.fill(); } }
  function x1(g, w, h) {
    jungle(g, w, h, 236, 3); for (const [a, b, r, c] of [[70, 178, 26, '#7c7684'], [206, 172, 26, '#7c7684'], [138, 194, 46, '#565060']]) puff(g, a, b, r, c);
    for (const [x, y, a, l] of [[38, 300, 0.5, 46], [242, 302, -0.3, 46], [80, 324, -0.12, 40]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-l / 2, -5, l, 10, 3); sh(g, '#8a94a4', 3); g.restore(); }
    lia(g, 138, 316, 1.18, { mood: 'wow', left: [-66, -96, -0.5], right: [66, -96, 0.5] }, SOOTL); say(g, w, 138, 316, 1.18, 214, 58, 1, 'Ой, божечки!', 21);
  }
  function vine(g, x0, y0, x1, y1, b = 0) {
    const at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * ((x0 + x1) / 2 + b) + t * t * x1, y0 + (y1 - y0) * t];
    for (const [q, c] of [[12, K], [6, '#6ab83a']]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + b, (y0 + y1) / 2, x1, y1); g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'round'; g.stroke(); }
    const m = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)); for (let i = 1; i < m; i++) { const [x, y] = at(i / m); lock(g, x, y, i % 2 ? 2 : -2, 22, 8, 4, i % 2 ? '#8ad84a' : '#5ab03a', 2.8); }
  }
  function x2(g, w, h) {
    jungle(g, w, h, 230, 12); chomp(g, 300, 240, 0.5, { happy: true }); lia(g, 90, 318, 1.24, { look: [0.9, 0], left: [-58, -34, 2.4], right: [56, -44, 1.3] }); hero(g, 262, 320, 1.16, { helmet: true, look: [-0.9, 0], left: [-54, -44, -1.2], right: [54, -34, -2.4] });
    chomp(g, 176, 324, 0.92, { pot: true, happy: true }); say(g, w, 78, 318, 1.24, 196, 58, 1, 'Он не кусается!', 20); heart(g, 212, 192, 1.1); heart(g, 146, 196, 0.8);
  }
  const bitten = (c) => { c.save(); c.translate(24, -8); c.rotate(0.35); hat(c, 0, 0, 0.72, 0); c.restore(); };
  function x3(g, w, h) {
    jungle(g, w, h, 232, 9); hero(g, 78, 318, 1.14, { mood: 'wow', look: [0.9, 0], left: [-56, -100, -0.5], right: [54, -104, 0.5] });
    chomp(g, 212, 324, 1.26, { d: -1, open: true, pot: true, food: bitten }); boom(g, 'ХРУМ!', 146, 62, 46, -0.1);
  }
  function x4(g, w, h) {
    jungle(g, w, h, 232, 6); chomp(g, 238, 322, 1.34, { open: true, pot: true, a: 0.12 }); chomp(g, 62, 288, 0.8, { happy: true });
    lia(g, 404, 316, 1.14, { look: [0.6, -0.4], left: [-58, -34, 2.4], right: [58, -100, 0.5] });
    g.save(); g.setLineDash([3, 17]); g.lineCap = 'round'; for (const [q, c] of [[12, K], [6, '#ffffff']]) { g.beginPath(); g.moveTo(312, 158); g.quadraticCurveTo(500, 26, 672, 116); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } g.restore();
    hero(g, 566, 318, 1.32, { mood: 'wow', look: [0.7, -0.8], step: 0.8, left: [-60, -34, 2.4], right: [66, -122, 0.5] });
    parrot(g, 756, 322, 1.6, -1, { up: true }); g.save(); g.translate(746, 188); g.rotate(-0.12); hat(g, 0, 0, 1.12, 0); g.restore();
    for (const [a, b, c, d] of [[694, 150, 678, 134], [746, 134, 746, 114], [798, 150, 814, 134]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fff6b0'; g.lineWidth = 4.4; g.stroke(); }
    boom(g, 'ТЬФУ!', 122, 72, 48, -0.1);
  }
  function leafTop(g, w) { for (let x = -14, i = 0; x < w + 40; x += 42, i++) { const u = -8 + (i * 7) % 11; puff(g, x, u, 30, K); puff(g, x, u, 27, i % 2 ? '#1a5c30' : '#22703a'); } }
  function y1(g, w, h) {
    rock(g, w, h, 330); mount(g, 262, 330, 0.62);
    P(g, [[-10, 256], [90, 250], [190, 254], [262, 250], [270, 262], [250, 290], [258, 340], [-10, 340]]); sh(g, lin(g, 0, 250, 0, 340, '#7a5a3a', '#4a3020'), 3.6); P(g, [[-10, 256], [90, 250], [190, 254], [262, 250], [272, 262], [262, 274], [238, 268], [214, 280], [186, 270], [150, 282], [116, 270], [80, 282], [44, 272], [-10, 280]]); sh(g, lin(g, 0, 250, 0, 282, '#8ad050', '#4a9a34'), 3.4);
    vine(g, 300, -10, 292, 350, 16); leafTop(g, w); lia(g, 66, 262, 1.06, { look: [0.9, 0.3], left: [-52, -34, 2.4], right: [62, -84, 1.1] }); hero(g, 198, 262, 1, { helmet: true, look: [0.9, 0.5], left: [-50, -34, 2.4], right: [92, -78, 1.1] });
    chomp(g, 132, 278, 0.56, { pot: true, happy: true }); say(g, w, 66, 262, 1.06, 166, 54, 1, 'Тут короче!', 20);
  }
  function y2(g, w, h) {
    rock(g, w, h, 420); mount(g, 150, 356, 0.72); vine(g, 196, -10, 172, 350, -20); leafTop(g, w);
    g.save(); g.translate(118, 262); g.rotate(0.2); hero(g, 0, 0, 1.12, { helmet: true, shadow: false, look: [0.4, 0.6], left: [-46, -30, 2.4], right: [48, -118, 0.4] }); chomp(g, -34, 24, 0.62, { pot: true, open: true, shadow: false }); g.restore();
    g.lineCap = 'round'; for (const [x, a, b] of [[36, 96, 60], [70, 84, 44], [232, 150, 50], [252, 176, 34]]) for (const [q, c] of [[9, K], [4, '#ffffff']]) { g.beginPath(); g.moveTo(x, a + (x < 100 ? 24 : 0)); g.lineTo(x, a + b + (x < 100 ? 24 : 0)); g.strokeStyle = c; g.lineWidth = q; g.stroke(); }
    boom(g, 'И-И-ИХ!', 141, 66, 42, -0.1);
  }
  function y3(g, w, h) {
    rock(g, w, h, 214); vine(g, 240, -10, 216, 236, 10); pool(g, 206, 290, 74, 30);
    for (const [a, b, r] of [[196, 254, 7], [226, 246, 5], [176, 240, 5], [210, 228, 4]]) { E(g, a, b, r); sh(g, '#ff8a2a', 2.8); }
    g.save(); g.lineCap = 'round'; g.setLineDash([3, 15]); for (const [q, c] of [[11, K], [5, '#ffffff']]) { g.beginPath(); g.moveTo(190, 280); g.quadraticCurveTo(196, 196, 150, 190); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } g.restore();
    g.save(); g.translate(92, 252); g.rotate(-0.24); hero(g, 0, 0, 1.12, { helmet: true, shadow: false, mood: 'wow', look: [0.6, 0.6], left: [-62, -96, -0.5], right: [62, -96, 0.5] }); g.restore();
    for (const [x, y, r] of [[128, 262, 9], [142, 246, 6], [66, 270, 7]]) puff(g, x, y, r, 'rgba(90,80,90,0.85)'); E(g, 88, 306, 42, 8); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill();
    chomp(g, 34, 330, 0.5, { pot: true, open: true }); boom(g, 'АЙ!', 118, 70, 58, -0.1);
  }
  function y4(g, w, h) {
    rock(g, w, h, 250); for (const [x, y, r] of [[600, 20, 44], [690, 2, 56], [800, 12, 48], [510, 4, 40]]) puff(g, x, y, r, 'rgba(50,30,50,0.75)');
    mount(g, 672, 258, 0.92); pool(g, 826, 304, 76, 18);
    wick(g, [[412, 346], [500, 320], [600, 312], [640, 290], [580, 254], [640, 220], [600, 170], [646, 130], [642, 44]], 13);
    cage(g, 780, 250, 0.44, Sprites.FRIENDS[4]); cage(g, 556, 214, 0.44, Sprites.FRIENDS[3]); cage(g, 494, 266, 0.5, Sprites.FRIENDS[1]);
    for (const [x, y, r] of [[52, 226, 12], [38, 204, 9], [30, 184, 6]]) puff(g, x, y, r, 'rgba(120,110,120,0.8)');
    hero(g, 128, 318, 1.42, { helmet: true, look: [0.9, -0.3], step: 0.8, left: [-60, -34, 2.4], right: [66, -112, 0.6] }); chomp(g, 292, 324, 1.08, { pot: true, open: true });
    say(g, w, 494, 252, 0.5, 170, 62, -1, 'Мы тут!', 25); say(g, w, 116, 318, 1.42, 136, 60, 1, 'Иду!', 27);
  }
  const boss = (g, x, y, s, wig, o = {}, d = 1) => { g.save(); g.translate(x, y); g.scale(d, 1); g.rotate(o.tilt || 0); villain(g, 0, 0, s, wig, o); g.restore(); };
  const wife = (g, x, y, s, o = {}) => { hero(g, x, y, s, o, mom()); bow(g, x + 24 * s, y - 97 * s, 0.86 * s); };
  const kid = (g, x, y, s, o = {}) => hero(g, x, y, s, o, son());
  function blast(g, x, y, r, seed = 3) { const q = rnd(seed); for (const [k, c] of [[1, ['#ffd23a', '#ff6a1e']], [0.62, ['#ffffff', '#ffe86a']]]) { g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + seed, l = (i % 2 ? 0.62 : 0.9 + q() * 0.3) * r * k; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.92); } g.closePath(); sh(g, rad(g, x, y, 2, r * k, c[0], c[1]), k === 1 ? 3.6 : 0); } }
  const bar = (g, x, y, a, l = 44) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-l / 2, -4.5, l, 9, 3); sh(g, '#a4acb8', 3); g.restore(); };
  function star(g, x, y, r, c = '#ffe24a', a = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU - 1.57 + a, l = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); } g.closePath(); sh(g, c, 3); }
  function wigBall(g, x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const C = [LIME[0], PINK[0], SUN[0], VIO[0], '#5ab4f0'], q = rnd(9); E(g, 0, 0, 30, 20); sh(g, '#5a3290', 3); for (const [n0, k, l] of [[17, 0.9, 24], [12, 0.55, 22], [6, 0.2, 20]]) for (let i = 0; i < n0; i++) { const v = i / n0 * TAU; lock(g, Math.cos(v) * 30 * k, Math.sin(v) * 20 * k, v + 1.57, l + q() * 8, 9, 6, C[Math.floor(q() * 5)], 2.6); } g.restore(); }
  function rim(g, w, h, y) {
    rock(g, w, h, y + 40); g.fillStyle = rad(g, w * 0.5, y + 20, 10, w * 0.6, 'rgba(255,190,70,0.75)', 'rgba(255,110,40,0)'); g.fillRect(0, 0, w, h);
    const t = [[-10, y - 66]]; for (let x = 0, i = 0; x < w + 50; x += 46, i++) t.push([x + 12, y - 40 - (i * 37) % 44]); P(g, [...t, [w + 20, y + 10], [-10, y + 10]]); sh(g, lin(g, 0, y - 80, 0, y, '#5a3c4a', '#3a2634'), 3.6);
    g.beginPath(); g.rect(-10, y - 12, w + 20, 60); sh(g, lin(g, 0, y - 12, 0, y + 30, '#ffc83a', '#ff5a1e'), 3); for (let x = 14; x < w; x += 58) { E(g, x, y + 2 + (x % 3) * 4, 8, 4); g.fillStyle = '#fff0a0'; g.fill(); }
    hill(g, w, h, y + 26, 5, 0.02, 1, '#6e5662', '#362a36');
  }
  function a1(g, w, h) {
    rock(g, w, h, 268); for (const [x, y, r] of [[330, 10, 50], [470, -6, 64], [610, 8, 52]]) puff(g, x, y, r, 'rgba(60,34,54,0.8)'); mount(g, 462, 276, 0.98);
    const L = [[84, 238, 54], [196, 270, 58], [306, 226, 50], [250, 150, 44], [388, 288, 56], [462, 208, 92], [540, 290, 56], [622, 222, 52], [672, 146, 44], [724, 272, 58], [842, 240, 56]]; L.forEach(([x, y, r], i) => blast(g, x, y, r, i + 2));
    for (const [x, y, a] of [[130, 160, 0.5], [270, 92, -0.4], [360, 130, 1.2], [580, 120, 0.7], [760, 170, -0.8], [880, 150, 0.3], [30, 190, -0.6]]) bar(g, x, y, a);
    for (const [i, x, y, a, s] of [[0, 150, 132, -0.3, 0.62], [2, 330, 74, 0.25, 0.6], [3, 614, 84, -0.25, 0.6], [4, 792, 128, 0.3, 0.62], [5, 50, 128, 0.35, 0.5]]) { g.save(); g.translate(x, y); g.rotate(a); hero(g, 0, 36, s, { shadow: false, left: [-60, -100, -0.5], right: [60, -100, 0.5] }, FR(i)); g.restore(); }
    boom(g, 'БА-БА-БА-БАХ!!!', 462, 206, 70, -0.05);
  }
  function a2(g, w, h) {
    rock(g, w, h, 232); g.fillStyle = rad(g, 220, 190, 20, 240, 'rgba(255,236,150,0.75)', 'rgba(255,200,90,0)'); g.fillRect(0, 0, w, h); bar(g, 40, 300, 0.4); bar(g, 404, 296, -0.5); bar(g, 372, 324, 0.1);
    wife(g, 296, 318, 1.3, { look: [-0.9, 0], left: [-66, -60, -1.2], right: [54, -34, -2.4] }); hero(g, 142, 320, 1.42, { helmet: true, look: [0.9, 0.1], left: [-58, -34, 2.4], right: [62, -52, 1.2] }); kid(g, 222, 328, 0.84, { look: [-0.4, -0.5], left: [-60, -96, -0.5], right: [58, -96, 0.5] });
    for (const [x, y, s] of [[84, 118, 1.5], [120, 88, 1], [346, 112, 1.6], [382, 144, 1]]) heart(g, x, y, s); bubble(g, 232, 96, 146, 64, 1, 'Папа!', 28, [222, 228]);
  }
  function a3(g, w, h) {
    rock(g, w, h, 214); const up = { left: [-60, -100, -0.5], right: [60, -100, 0.5] };
    [[0, 50], [2, 146], [3, 330], [5, 424]].forEach(([i, x]) => hero(g, x, 248, 0.9, up, FR(i))); hero(g, 238, 246, 0.98, { ...up, wink: -1 }, Sprites.HEROES[9]);
    [[10, 58], [7, 416], [11, 142], [8, 326]].forEach(([i, x]) => hero(g, x, 326, 0.98, { left: [-54, -40, 2.2], right: [54, -40, -2.2] }, Sprites.HEROES[i])); hero(g, 234, 332, 1.06, up, Sprites.HEROES[6]);
    for (const [x, y, a, c] of [[30, 90, 0.5, '#5fbf3a'], [90, 60, -0.4, '#ec6aa8'], [380, 62, 0.9, '#f0d050'], [440, 96, -0.7, '#5ab4f0'], [140, 104, 1.2, '#e04436'], [330, 106, 0.2, '#9466d0']]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.rect(-6, -4, 12, 8); sh(g, c, 2.4); g.restore(); }
    boom(g, 'УРА-А-А!', 236, 58, 50, -0.05);
  }
  function b1(g, w, h) {
    rock(g, w, h, 236); wife(g, 58, 300, 0.96, { look: [0.8, 0], left: [-48, -34, 2.4], right: [48, -34, -2.4] }); hero(g, 226, 320, 1.26, { helmet: true, look: [0.2, -0.7], left: [-64, -46, -1.4], right: [54, -34, -2.4], mood: 'sad' }); kid(g, 134, 326, 0.92, { look: [0.8, -0.3], mood: 'sad', step: -0.6, left: [-54, -34, 2.4], right: [50, -58, 1.2] });
    bubble(g, 146, 100, 196, 78, 1, 'Пап, пошли\nдомой!', 23, [132, 216]);
  }
  function b2(g, w, h) {
    rock(g, w, h, 330); mount(g, 160, 336, 1.02); boss(g, 178, 92, 0.24, true, { pose: 'up' });
    hero(g, 104, 356, 1.3, { helmet: true, mood: 'angry', look: [0.3, -0.9], left: [-56, -34, 2.4], right: [60, -46, -1.8] }); say(g, w, 106, 356, 1.3, 190, 60, 1, 'Сначала — он!', 21);
  }
  function b3(g, w, h) {
    rock(g, w, h, 236); hero(g, 208, 320, 1.26, { helmet: true, look: [-0.9, 0.1], left: [-50, -52, -1.2], right: [54, -34, -2.4] }); wife(g, 78, 318, 1.16, { look: [0.9, 0.1], left: [-52, -34, 2.4], right: [52, -34, 1.2], front: true, item: one(0.12, 1.4) }); heart(g, 146, 186, 1.1);
    say(g, w, 70, 318, 1.16, 186, 76, 1, 'Держи,\nпоследняя!', 22);
  }
  function b4(g, w, h) {
    rock(g, w, h, 420); g.fillStyle = rad(g, 760, 40, 10, 330, 'rgba(255,214,100,0.95)', 'rgba(255,110,40,0)'); g.fillRect(0, 0, w, h);
    P(g, [[-10, 330], [90, 300], [170, 306], [260, 262], [360, 254], [440, 204], [540, 196], [610, 146], [700, 138], [740, 118], [934, 126], [934, 350], [-10, 350]]); sh(g, lin(g, 0, 118, 0, h, '#7a5a62', '#3a2a36'), 4);
    for (const [a, b] of [[300, 300], [470, 262], [610, 214], [130, 326]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + 34, b + 24); g.strokeStyle = 'rgba(20,10,20,0.45)'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(); }
    wick(g, [[-10, 322], [120, 280], [240, 286], [330, 232], [440, 232], [520, 172], [620, 172], [690, 120], [790, 122], [840, 96]], 15); boss(g, 800, 130, 0.36, true, { pose: 'point' }, -1);
    g.save(); g.translate(392, 246); g.rotate(-0.22); hero(g, 0, 0, 1.36, { helmet: true, mood: 'angry', look: [0.9, -0.5], step: 1, left: [-60, -36, 2.4], right: [68, -92, 0.6], item: one(0.2, 1.05) }); chomp(g, -64, 8, 0.8, { pot: true }); g.restore();
    kid(g, 60, 322, 0.62, { look: [0.8, -0.6], mood: 'wow', right: [54, -98, 0.5] }); wife(g, 128, 316, 0.76, { look: [0.8, -0.5], right: [58, -98, 0.5] }); boom(g, 'ТОП! ТОП!', 236, 74, 40, -0.18);
  }
  function c1(g, w, h) {
    rim(g, w, h, 218); boss(g, 386, 326, 0.86, true, { pose: 'aim' }, -1); hero(g, 98, 320, 1.2, { helmet: true, mood: 'angry', look: [0.9, -0.5], left: [-56, -34, 2.4], right: [58, -40, -1.8] });
    bubble(g, 178, 70, 250, 106, -1, 'Опять ты!\nВсе планы\nмне рушишь!', 23, [328, 156]);
  }
  function c2(g, w, h) {
    rim(g, w, h, 222); cage(g, 214, 326, 1.32, Sprites.HERO, { pose: { helmet: true }, look: [0, 0] }); for (const [a, b, c, d] of [[96, 300, 66, 286], [92, 322, 56, 324], [332, 300, 362, 286], [336, 322, 372, 324]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
    boom(g, 'КЛАЦ!', 206, 66, 58, -0.08);
  }
  function thought(g, x, y, w, h, tip) { const L = [[-0.32, -0.2, 0.3], [0.02, -0.28, 0.34], [0.33, -0.18, 0.29], [-0.36, 0.17, 0.27], [0, 0.22, 0.32], [0.36, 0.17, 0.26]]; for (const q of [4, 0]) for (const [a, b, r] of L) { E(g, x + a * w, y + b * h, r * w * 0.72 + q, r * h + q); g.fillStyle = q ? K : '#fffdf2'; g.fill(); } g.fillStyle = '#fffdf2'; g.fillRect(x - w * 0.34, y - h * 0.24, w * 0.68, h * 0.5); if (tip) for (const [k, r] of [[0.3, 11], [0.62, 8], [0.9, 5]]) { E(g, tip[0] + (tip[2] - tip[0]) * k, tip[1] + (tip[3] - tip[1]) * k, r); sh(g, '#fffdf2', 3.4); } }
  function c3(g, w, h) {
    rim(g, w, h, 226); thought(g, 262, 102, 306, 160, [190, 176, 158, 206]);
    fur(g, 146, 108, 0.6, ...PINK, -0.1, 3); fur(g, 176, 118, 0.6, ...LIME, 0.1, 6); wick(g, [[230, 124], [250, 86], [276, 126], [300, 88], [312, 104]], 9); mount(g, 380, 136, 0.16);
    for (const x of [204, 330]) { P(g, [[x - 7, 92], [x + 3, 92], [x + 3, 84], [x + 17, 98], [x + 3, 112], [x + 3, 104], [x - 7, 104]]); sh(g, '#ffc83a', 2.6); }
    boss(g, 104, 330, 0.62, true, { pose: 'point' }); cage(g, 378, 328, 0.72, Sprites.HERO, { pose: { helmet: true, mood: 'angry' }, look: [-0.8, -0.2] });
    g.font = `900 22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = K; g.fillText('Шерсть — шнур — БУМ!', 268, 50);
  }
  function c4(g, w, h) {
    rim(g, w, h, 226); boss(g, 352, 334, 0.86, true, { shock: true, pose: 'drop' }, -1); g.save(); g.translate(352, 334); g.scale(-0.86, 0.86);
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 42, -146); g.quadraticCurveTo(k * 92, -124, k * 24, -170); g.strokeStyle = K; g.lineWidth = 25; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#f2ece0'; g.lineWidth = 19; g.stroke(); g.setLineDash([5, 9]); g.lineCap = 'butt'; g.strokeStyle = '#c8362a'; g.stroke(); g.setLineDash([]); } fist(g, 14, -178, 0.95, -0.4); g.save(); g.scale(-1, 1); fist(g, 14, -178, 0.95, -0.4); g.restore(); g.restore();
    bubble(g, 158, 68, 270, 106, -1, 'Все станут\nлысые, как я…\nОй!', 23, [304, 158]); cage(g, 96, 326, 0.94, Sprites.HERO, { pose: { helmet: true }, look: [0.9, -0.3] });
  }
  function d1(g, w, h) {
    rim(g, w, h, 232); boss(g, 126, 372, 0.92, true, { shock: true, pose: 'drop' }); chomp(g, 222, 150, 1.18, { d: -1, open: true, pot: false, shadow: false, a: 0.18 });
    g.beginPath(); g.moveTo(222, 150); g.quadraticCurveTo(300, 200, 250, 340); g.strokeStyle = K; g.lineWidth = 19; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#4aa83a'; g.lineWidth = 11; g.stroke(); boom(g, 'ХРУМ!', 92, 44, 40, -0.1);
  }
  function d2(g, w, h) {
    rim(g, w, h, 226); boss(g, 112, 340, 0.76, false, { shock: true, pose: 'panic' }); chomp(g, 254, 324, 1, { pot: true, open: true, d: -1, food: (c) => wigBall(c, 16, -14, 0.8, 0.2) });
    bubble(g, 178, 46, 232, 68, 1, 'МОИ ВОЛОСЫ!', 24, [126, 114]);
  }
  function d3(g, w, h) {
    rim(g, w, h, 228); cage(g, 144, 326, 1.24, Sprites.HERO, { look: [0.2, 0], pose: { helmet: true, mood: 'happy', wink: 1, right: [30, -40, 0], front: true, item: one(0.1, 1, true) } });
    bubble(g, 144, 58, 196, 66, 1, 'Сюрприз!', 26, [150, 140]);
  }
  function d4(g, w, h) {
    rim(g, w, h, 230); blast(g, 420, 186, 190, 5); for (const [x, y, a] of [[250, 86, 0.6], [592, 80, -0.6], [230, 210, 0.1], [620, 214, 0.2], [330, 34, 1.2], [520, 30, -1.1]]) bar(g, x, y, a, 58);
    g.save(); g.translate(300, 48); g.rotate(-0.4); g.beginPath(); g.roundRect(-72, -9, 144, 18, 5); sh(g, '#a8682c', 3.4); g.restore();
    g.save(); g.translate(424, 212); g.rotate(-0.1); hero(g, 0, 60, 1.55, { helmet: true, shadow: false, left: [-64, -104, -0.5], right: [64, -104, 0.5] }); g.restore();
    boss(g, 790, 336, 0.88, false, { shock: true, pose: 'panic' }, -1); for (const [x, y, r] of [[790, 30, 14], [812, 12, 10]]) puff(g, x, y, r, 'rgba(60,50,60,0.8)'); chomp(g, 110, 326, 1.2, { pot: true, happy: true }); wigBall(g, 34, 312, 0.7, 0.3); boom(g, 'БАБАХ!', 420, 292, 66, -0.05);
  }
  function f1(g, w, h) {
    rim(g, w, h, 232); const C = [[220, 190, 78], [140, 214, 54], [306, 210, 58], [190, 128, 50], [268, 130, 48], [230, 254, 56]]; for (const [x, y, r] of C) puff(g, x, y, r, K); for (const [x, y, r] of C) puff(g, x, y, r - 4, '#d8ccc4'); for (const [x, y, r] of [[200, 176, 40], [262, 206, 36], [160, 220, 26]]) puff(g, x, y, r, '#f0e8e0');
    g.save(); g.translate(72, 150); g.rotate(-0.5); g.scale(-1, 1); fist(g, 0, 0, 1.6, 0); g.restore(); fist(g, 372, 156, 1.6, 0.4); g.save(); g.translate(330, 268); g.rotate(0.6); scissorHand(g, 0, 0, 0.6, 0); g.restore(); g.save(); g.translate(112, 268); g.scale(2, 2); paw(g, 0, 0, -2.2, false); g.restore();
    g.save(); g.translate(208, 60); g.rotate(-0.3); hat(g, 0, 0, 1.1, 0); g.restore(); for (const [x, y, r, a] of [[50, 74, 20, 0.2], [386, 70, 22, -0.3], [402, 258, 16, 0.4], [36, 246, 17, 0]]) star(g, x, y, r, '#ffe24a', a);
    for (const [x, y, c, a] of [[318, 86, '#3b86dc', 0.8], [116, 92, '#ec6aa8', -0.7], [290, 58, '#74d64a', 0.2]]) lock(g, x, y, a, 28, 8, 5, c, 2.8); for (const k of [-1, 1]) { E(g, 218 + k * 17, 178, 14, 17); sh(g, '#fff', 3); E(g, 221 + k * 17, 180, 5, 7); g.fillStyle = K; g.fill(); }
    boom(g, 'БАЦ!', 330, 120, 40, 0.15); boom(g, 'БУМ!', 128, 158, 38, -0.2);
  }
  function f2(g, w, h) {
    rim(g, w, h, 226); wick(g, [[-10, 300], [60, 280], [140, 306], [210, 262]], 17); wick(g, [[320, 262], [390, 300], [430, 280], [490, 296]], 17); chomp(g, 266, 326, 1.42, { pot: true, happy: true }); for (const [x, y] of [[196, 262], [334, 262]]) for (const a of [-0.9, 0, 0.9]) lock(g, x, y, x < 266 ? 1.6 + a : -1.6 + a, 22, 6, 4, a ? '#9466d0' : '#f0a030', 2.6);
    star(g, 436, 262, 24, '#ffe24a', 0.2); star(g, 436, 262, 12, '#ffffff', 0); boom(g, 'ХРУМ!', 200, 74, 56, -0.08); g.save(); puff(g, 446, 226, 12, 'rgba(230,230,230,0.8)'); puff(g, 454, 200, 9, 'rgba(230,230,230,0.6)'); g.restore();
  }
  function f3(g, w, h) {
    rock(g, w, h, 420); g.fillStyle = rad(g, 420, 320, 10, 260, 'rgba(255,214,100,0.95)', 'rgba(255,110,40,0)'); g.fillRect(0, 0, w, h); P(g, [[-10, 262], [90, 256], [180, 262], [264, 258], [282, 276], [250, 300], [262, 350], [-10, 350]]); sh(g, lin(g, 0, 256, 0, h, '#7a5a62', '#3a2a36'), 4); g.beginPath(); g.rect(262, 312, 260, 40); sh(g, lin(g, 0, 312, 0, 340, '#ffe24a', '#ff5a1e'), 3.4);
    boss(g, 122, 272, 0.66, false, { pose: 'push' }); g.save(); g.translate(346, 178); g.rotate(0.6); hero(g, 0, 60, 1.3, { helmet: true, shadow: false, mood: 'wow', left: [-64, -100, -0.5], right: [64, -100, 0.5] }); g.restore();
    for (const [a, b, c, d] of [[224, 162, 246, 154], [228, 186, 252, 186], [222, 210, 244, 220]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
    bubble(g, 196, 36, 192, 58, 1, 'Ну и лети!', 24, [146, 96]);
  }
  function f4(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h, '#2a1a2c', '#5a2a34', '#ff8a2a'); g.fillRect(0, 0, w, h);
    for (const d of [0, 1]) { const L = [[d ? w + 10 : -10, -10]]; for (let y = -10, i = 0; y < h + 40; y += 44, i++) L.push([d ? w - 50 - (i * 31) % 44 : 50 + (i * 23) % 44, y]); L.push([d ? w + 10 : -10, h + 20]); P(g, L); sh(g, lin(g, 0, 0, 0, h, '#4a3440', '#7a4434'), 4); }
    for (const [x, a, b] of [[130, 20, 60], [170, 60, 50], [320, 30, 70], [356, 90, 44], [286, 10, 34]]) for (const [q, c] of [[9, K], [4, '#ffffff']]) { g.beginPath(); g.moveTo(x, a); g.lineTo(x, a + b); g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'round'; g.stroke(); }
    g.save(); g.translate(240, 196); g.rotate(2.7); hero(g, 0, 50, 1.2, { shadow: false, mood: 'wow', left: [-64, -100, -0.5], right: [64, -100, 0.5] }); g.restore(); g.save(); g.translate(334, 150); g.rotate(0.7); hat(g, 0, 0, 1, 0); g.restore();
    g.beginPath(); g.rect(-10, h - 34, w + 20, 60); sh(g, lin(g, 0, h - 34, 0, h, '#fff0a0', '#ff6a1e'), 3.4); boom(g, 'А-А-А-А!', 236, 60, 48, -0.08);
  }
  function h1(g, w, h) {
    g.fillStyle = '#050406'; g.fillRect(0, 0, w, h); for (const k of [-1, 1]) { E(g, w / 2 + k * 25, 150, 21, 25); g.fillStyle = '#ffffff'; g.fill(); E(g, w / 2 + k * 25, 155, 8, 11); g.fillStyle = '#050406'; g.fill(); E(g, w / 2 + k * 25 - 3, 150, 3, 4); g.fillStyle = '#fff'; g.fill(); }
    g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0e6d0'; g.fillText('. . .', w / 2, 248);
  }
  function airship(g, x, y, s, pilot) {
    g.save(); g.translate(x, y); g.scale(s, s); for (const k of pilot ? [-84, 84] : [-60, -20, 20, 60]) { g.beginPath(); g.moveTo(k * (pilot ? 0.9 : 1), 60); g.lineTo(pilot ? k : k * 0.6, pilot ? 176 : 108); g.strokeStyle = K; g.lineWidth = 3.4; g.stroke(); }
    for (const q of [-1, 0, 1]) { P(g, [[-150, q * 8], [-206, q * 54 - 14], [-206, q * 54 + 14], [-146, q * 20 + 10]]); sh(g, '#c8362a', 3.6); }
    const b = () => { g.beginPath(); g.moveTo(-170, 0); g.bezierCurveTo(-120, -92, 110, -96, 166, 0); g.bezierCurveTo(110, 96, -120, 92, -170, 0); g.closePath(); }; b(); sh(g, '#f2ece0', 0); g.save(); g.clip(); for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(-180, i * 22); g.quadraticCurveTo(0, i * 34, 180, i * 22); g.strokeStyle = i % 2 ? '#c8362a' : '#2c5a9a'; g.lineWidth = 11; g.stroke(); } g.fillStyle = lin(g, 0, -80, 0, 80, 'rgba(255,255,255,0.35)', 'rgba(30,10,30,0.4)'); g.fillRect(-200, -100, 400, 200); g.restore(); b(); sh(g, null, 4.6);
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(70, 4); g.quadraticCurveTo(70 + k * 30, 22, 70 + k * 52, 2); g.quadraticCurveTo(70 + k * 62, -14, 70 + k * 56, -28); g.quadraticCurveTo(70 + k * 44, -6, 70, -10); g.closePath(); sh(g, '#8a86a8', 3); }
    if (pilot) {
      g.save(); g.beginPath(); g.rect(-300, -200, 600, 378); g.clip(); pilot(); g.restore(); P(g, [[-98, 176], [98, 176], [80, 252], [-80, 252]]); sh(g, lin(g, 0, 176, 0, 252, '#d89a58', '#8a5428'), 4);
      g.save(); P(g, [[-96, 178], [96, 178], [79, 250], [-79, 250]]); g.clip(); g.strokeStyle = 'rgba(70,34,10,0.55)'; g.lineWidth = 3; for (let q = -160; q < 170; q += 19) { g.beginPath(); g.moveTo(q, 172); g.lineTo(q + 56, 256); g.moveTo(q + 56, 172); g.lineTo(q, 256); g.stroke(); } g.restore();
      g.beginPath(); g.roundRect(-106, 168, 212, 18, 8); sh(g, '#a8682c', 4); g.restore(); return;
    }
    g.beginPath(); g.roundRect(-52, 104, 104, 40, 10); sh(g, lin(g, 0, 104, 0, 144, '#b87a46', '#6a3e1e'), 4); for (const k of [-28, 0, 28]) { E(g, k, 121, 9); sh(g, '#ffe88a', 3); } g.restore();
  }
  function h2(g, w, h) {
    rock(g, w, h, 420); mount(g, 150, 340, 0.94); airship(g, 480, 84, 0.92, () => villain(g, 0, 228, 0.52, false, { pose: 'point' }));
    g.lineCap = 'round'; for (const [a, b, l] of [[214, 26, 54], [180, 50, 62]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + l, b); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 4.5; g.stroke(); }
    bubble(g, 268, 142, 214, 90, -1, 'Я ещё\nотрасту!', 27, [444, 206]);
  }
  function ward(g, w, h, y) {
    g.fillStyle = lin(g, 0, 0, 0, y, '#8adcc8', '#b8eee0'); g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, y - 78, w, 78); g.strokeStyle = 'rgba(80,190,170,0.6)'; g.lineWidth = 2; for (let x = 0; x < w; x += 34) { g.beginPath(); g.moveTo(x, y - 78); g.lineTo(x, y); g.stroke(); } g.beginPath(); g.moveTo(0, y - 39); g.lineTo(w, y - 39); g.stroke(); g.beginPath(); g.rect(-5, y - 88, w + 10, 11); sh(g, '#2a9a86', 3); g.beginPath(); g.rect(-5, y, w + 10, h); sh(g, lin(g, 0, y, 0, h, '#e0c49a', '#a8845a'), 3);
  }
  const BALD = () => ({ ...Sprites.HERO, bald: 'smooth' });
  function cot(g, x, y, s, who) {
    g.save(); g.translate(x, y); g.scale(s, s); for (const [a, b] of [[-112, 118], [104, 78]]) { g.beginPath(); g.roundRect(a, -b, 13, b, 5); sh(g, lin(g, a, 0, a + 13, 0, '#f0f4f8', '#a8b4c4'), 3.4); } g.beginPath(); g.roundRect(-100, -52, 206, 22, 6); sh(g, '#ffffff', 3.4); g.save(); g.translate(-66, -74); g.rotate(-0.2); g.beginPath(); g.roundRect(-34, -20, 68, 42, 14); sh(g, '#ffffff', 3.4); g.restore();
    who(); g.beginPath(); g.moveTo(-34, -34); g.quadraticCurveTo(-30, -84, 20, -80); g.quadraticCurveTo(90, -78, 106, -34); g.closePath(); sh(g, lin(g, 0, -84, 0, -30, '#9adcf8', '#4a9ad0'), 3.6); g.restore();
  }
  function h3(g, w, h) {
    ward(g, w, h, 244); cot(g, 160, 322, 1.24, () => hero(g, -34, -42, 1.02, { shadow: false, mood: 'wow', look: [0, -0.8], left: [-40, -92, 0.5], right: [40, -92, -0.5] }, BALD())); hero(g, 306, 326, 0.86, { look: [-0.8, 0] }, Sprites.HEROES[8]);
    g.beginPath(); g.roundRect(284, 214, 44, 24, 6); sh(g, '#ffffff', 3); heart(g, 306, 227, 0.55); bubble(g, 176, 50, 270, 70, 1, 'Где моя шерсть?!', 24, [128, 124]);
  }
  function h4(g, w, h) {
    ward(g, w, h, 246); g.beginPath(); g.rect(396, 28, 130, 92); sh(g, lin(g, 0, 28, 0, 120, '#8accf4', '#e0f4ff'), 5); g.beginPath(); g.moveTo(461, 28); g.lineTo(461, 120); g.moveTo(396, 74); g.lineTo(526, 74); g.strokeStyle = K; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
    cot(g, 400, 324, 1.3, () => hero(g, -34, -42, 1.02, { shadow: false, look: [-0.8, 0], left: [-46, -56, 2.4], right: [44, -36, -2.4] }, BALD()));
    wife(g, 156, 322, 1.36, { look: [0.8, 0], left: [-60, -40, 2.4], right: [62, -52, 1.2] }); g.save(); g.translate(244, 232); g.scale(0.56, 0.56); g.translate(-64, -60); Podarki.draw('vul', g); g.restore();
    kid(g, 56, 328, 0.9, { look: [0.8, -0.2], left: [-40, -104, -0.3], right: [58, -96, 0.5] }); chomp(g, 520, 330, 0.62, { pot: true, happy: true });
    for (const [x, y, s] of [[48, 150, 1.3], [84, 118, 0.8]]) heart(g, x, y, s); say(g, w, 148, 322, 1.36, 206, 66, 1, 'Отрастёт!', 28);
  }
  const TOK = [
    [[18, 18, 276, 334, u1], [306, 18, 336, 334, u2], [654, 18, 288, 334, u3], [18, 364, 924, 338, u4]],
    [[18, 18, 456, 684, e1], [486, 18, 456, 684, e2]],
  ];
  const POR = [
    [[18, 18, 276, 334, r1], [306, 18, 336, 334, r2], [654, 18, 288, 334, r3], [18, 364, 924, 338, r4]],
    [[18, 18, 336, 334, q1], [366, 18, 282, 334, q2], [660, 18, 282, 334, q3], [18, 364, 282, 338, q4], [312, 364, 630, 338, q5]],
  ];
  const TUR = [
    [[18, 18, 276, 334, t1], [306, 18, 336, 334, t2], [654, 18, 288, 334, t3], [18, 364, 440, 338, t4], [470, 364, 472, 338, t5]],
  ];
  const KAR = [
    [[18, 18, 276, 334, k1], [306, 18, 336, 334, k2], [654, 18, 288, 334, k6], [18, 364, 440, 338, k7], [470, 364, 472, 338, k8]],
  ];
  const ZAPAS = [[[18, 18, 520, 338, k3], [550, 18, 392, 338, k4], [18, 368, 392, 334, k5]]];
  const OST = [
    [[18, 18, 276, 334, v1], [306, 18, 336, 334, v2], [654, 18, 288, 334, v3], [18, 364, 924, 338, v4]],
    [[18, 18, 336, 334, w1], [366, 18, 282, 334, w2], [660, 18, 282, 334, w3], [18, 364, 924, 338, w4]],
  ];
  const VUL = [
    [[18, 18, 276, 334, x1], [306, 18, 336, 334, x2], [654, 18, 288, 334, x3], [18, 364, 924, 338, x4]],
    [[18, 18, 336, 334, y1], [366, 18, 282, 334, y2], [660, 18, 282, 334, y3], [18, 364, 924, 338, y4]],
  ];
  function kn1(g, w, h) {
    ward(g, w, h, 244); g.save(); g.translate(208, 150);
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 40, 100); g.lineTo(k * 58, 168); g.strokeStyle = K; g.lineWidth = 13; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#a8682c'; g.lineWidth = 7; g.stroke(); }
    E(g, 0, 20, 70, 108); sh(g, lin(g, -70, 0, 70, 0, '#e0a050', '#9a5a22'), 4); E(g, 0, 20, 58, 95); sh(g, lin(g, -50, -80, 50, 100, '#e8fbff', '#a8dcec'), 3); g.save(); E(g, 0, 20, 57, 94); g.clip();
    hero(g, 6, 112, 1.06, { shadow: false, look: [-0.8, 0], left: [-54, -92, 0.4], right: [56, -40, -2] }); g.beginPath(); P(g, [[-60, 10], [-20, -80], [2, -80], [-52, 50]]); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(); g.restore(); g.restore();
    hero(g, 82, 324, 1.28, { look: [0.9, 0], left: [-54, -100, -0.4], right: [50, -108, 0.4] }); for (const [x, y, r] of [[26, 158, 10], [142, 158, 9], [18, 226, 7]]) star(g, x, y, r, '#ffe24a', 0.2);
    bubble(g, 112, 48, 178, 62, 1, 'Отросла!', 25, [84, 170]);
  }
  function kn2(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.7, '#3f8fe0', '#8accf4', '#f2f6d0'); g.fillRect(0, 0, w, h); g.fillStyle = rad(g, 70, 44, 8, 120, '#fffbe0', 'rgba(255,240,150,0.8)', 'rgba(255,240,150,0)'); g.fillRect(0, 0, w, h); cloud(g, 236, 58, 0.62, '#ffffff', '#bcdcf4'); cloud(g, 440, 50, 0.5, '#ffffff', '#c8e2f6');
    hill(g, w, h, 158, 10, 0.012, 2, '#a8dc80', '#6eb04a'); house(g, 180, 182, 0.42, { roof: ROOF[0], seed: 5 }); house(g, 420, 180, 0.38, { roof: ROOF[2], seed: 13 }); hill(g, w, h, 196, 8, 0.013, 1.2, '#84cc54', '#4a9a30'); tree(g, 24, 226, 0.95, '#9ad85a', '#2f7a1e', 4); tree(g, 594, 228, 0.95, '#8ccc50', '#2a6a16', 9);
    g.beginPath(); g.moveTo(24, 92); g.quadraticCurveTo(165, 142, 308, 98); g.quadraticCurveTo(450, 142, 592, 92); g.strokeStyle = K; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 15; i++) { const t = (i % 7.5) / 7.5, x = 24 + i * 40, u = ((x - 24) % 284) / 284, y = 94 + Math.sin(u * Math.PI) * 24; P(g, [[x - 9, y], [x + 9, y], [x, y + 20]]); sh(g, ['#e83a2c', '#ffd23a', '#3a9ae8', '#5ab84a'][i % 4], 2.4); }
    const up = { left: [-52, -96, -0.4], right: [52, -96, 0.4], shadow: false }, sit = { left: [-44, -40, 2.4], right: [44, -40, -2.4], shadow: false };
    [[9, 100], [7, 196], [10, 424], [11, 520]].forEach(([i, x]) => hero(g, x, 254, 0.9, { ...(i === 7 || i === 10 ? up : sit), look: [x < 308 ? 0.4 : -0.4, 0] }, Sprites.HEROES[i]));
    hero(g, 60, 290, 0.98, { ...sit, look: [0.8, 0] }, Sprites.HEROES[6]); hero(g, 560, 290, 0.98, { ...sit, look: [-0.8, 0] }, Sprites.HEROES[8]);
    hero(g, 250, 290, 1.16, { ...up, look: [0.6, 0] }); wife(g, 366, 290, 1.12, { ...sit, look: [-0.7, 0] }); kid(g, 308, 282, 0.88, { ...up, look: [0, -0.2] });
    g.beginPath(); g.moveTo(96, 252); g.lineTo(520, 252); g.lineTo(548, 282); g.lineTo(68, 282); g.closePath(); sh(g, '#ffffff', 3.6); g.save(); g.beginPath(); g.moveTo(68, 282); for (let i = 0; i < 12; i++) g.quadraticCurveTo(88 + i * 40, 326 + (i % 2) * 6, 108 + i * 40, 282 + (i < 11 ? 24 : 0)); g.lineTo(548, 282); g.closePath(); sh(g, '#f4f0e4', 3.4); g.clip(); g.fillStyle = 'rgba(226,60,48,0.75)'; for (let x = 74; x < 550; x += 32) g.fillRect(x, 280, 15, 60); g.restore();
    g.save(); g.translate(142, 2); E(g, 308, 262, 44, 9); sh(g, '#e0e6ee', 3); g.beginPath(); g.roundRect(274, 226, 68, 34, 8); sh(g, lin(g, 0, 226, 0, 260, '#ffc0d4', '#e0607e'), 3.2); g.beginPath(); g.roundRect(271, 220, 74, 15, 7); sh(g, '#fff6ea', 3); for (const x of [286, 308, 330]) { E(g, x, 219, 5); sh(g, '#e8303a', 2.4); } g.restore();
    for (const [x, c] of [[132, '#f0902a'], [150, '#e8303a'], [142, '#9ad04a']]) { E(g, x, c === '#9ad04a' ? 252 : 260, 9); sh(g, c, 2.8); } for (const [x, c] of [[190, '#f0b030'], [372, '#e84a5a'], [512, '#f0b030']]) { g.beginPath(); g.roundRect(x - 9, 240, 18, 26, 4); sh(g, c, 3); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x - 5, 244, 3, 16); }
    flowers(g, 4, 60, 306, 330, 6, 5); flowers(g, 560, w, 306, 330, 6, 8);
  }
  const RU = '#e8dcc0';
  function yard(g, w, h, y) { g.fillStyle = lin(g, 0, 0, 0, y, '#4a94e0', '#a8dcf4', '#f2f2d0'); g.fillRect(0, 0, w, h); cloud(g, w * 0.7, 40, 0.5, '#ffffff', '#c0def4'); hill(g, w, h, y - 34, 8, 0.014, 2, '#a0d870', '#62ac3e'); hill(g, w, h, y, 6, 0.016, 1, '#84cc54', '#3f8c28'); tufts(g, 0, w, y + 20, h, Math.round(w / 26), 6, GR); }
  function card0(g, x, y, a, s) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.rect(-26, -19, 52, 38); sh(g, '#f6ecd4', 3 / s); g.beginPath(); g.rect(-21, -14, 42, 28); g.fillStyle = '#b89a6a'; g.fill(); for (const [q, r] of [[-13, 6], [-1, 6], [14, 4]]) { E(g, q, 5, r); g.fillStyle = '#6a4c2a'; g.fill(); } g.restore(); }
  function kn3(g, w, h) {
    yard(g, w, h, 226); chomp(g, 82, 322, 1.24, { pot: true, open: true, a: 0.22 }); g.save(); g.setLineDash([3, 15]); g.lineCap = 'round'; for (const [q, c] of [[11, K], [5, '#ffffff']]) { g.beginPath(); g.moveTo(142, 178); g.quadraticCurveTo(190, 118, 214, 152); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } g.restore();
    wigBall(g, 226, 204, 1.05, 0.4); card0(g, 244, 284, 0.3, 1); for (const [a, b, c, d] of [[206, 262, 198, 250], [272, 250, 280, 240]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = K; g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); } boom(g, 'ТЬФУ!', 146, 66, 50, -0.1);
  }
  function kn4(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h, '#8ad05a', '#3f8c28'); g.fillRect(0, 0, w, h); tufts(g, 0, w, 10, h, 40, 11, GR);
    g.save(); g.translate(w / 2, 166); g.rotate(-0.035); g.save(); g.translate(6, 8); g.beginPath(); g.rect(-158, -124, 316, 252); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill(); g.restore(); g.beginPath(); g.rect(-158, -124, 316, 252); sh(g, '#f8efd8', 4);
    g.save(); g.beginPath(); g.rect(-144, -110, 288, 204); g.clip(); g.fillStyle = lin(g, 0, -110, 0, 94, '#e8e0cc', '#b8ac90'); g.fillRect(-150, -120, 300, 220); g.beginPath(); g.rect(-128, -98, 118, 52); sh(g, '#6a665c', 3); g.fillStyle = '#7a766c'; g.fillRect(-150, 56, 300, 50);
    const pic = (x, y, s, i, o) => hero(g, x, y, s, { shadow: false, ...o }, { ...FR(i), iris: null });
    pic(-112, 34, 0.62, 0, { look: [0.6, 0] }); pic(-62, 30, 0.64, 2, {}); pic(-12, 34, 0.62, 4, { look: [0.4, 0] }); pic(32, 30, 0.6, 5, { look: [-0.4, 0] }); pic(-90, 84, 0.68, 3, { left: [-46, -90, -0.4], right: [46, -90, 0.4] }); pic(-34, 86, 0.7, 1, { look: [0.8, 0], right: [66, -62, 1.4] }); pic(22, 84, 0.68, 0, { look: [0.9, 0], wink: -1 });
    hero(g, 102, 84, 0.72, { shadow: false, mood: 'sad', look: [-0.2, 0.7], left: [-32, -32, 2.6], right: [32, -32, -2.6] }, { fur: '#cfc4b0', dark: '#6a5e4c', bald: 'smooth' });
    g.globalCompositeOperation = 'color'; g.fillStyle = '#b08a50'; g.fillRect(-150, -120, 300, 220); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(240,214,150,0.16)'; g.fillRect(-150, -120, 300, 220); g.restore();
    g.beginPath(); g.rect(-144, -110, 288, 204); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = 'rgba(120,80,40,0.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-158, 60); g.lineTo(-110, 128); g.moveTo(158, -80); g.lineTo(122, -124); g.stroke(); g.restore();
    for (const [x, y, a] of [[22, 300, 0.7], [w - 20, 296, -0.7]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(2.7, 2.7); paw(g, 0, 0, 0, false); g.restore(); }
  }
  function kn5(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, 230, '#5a6ab8', '#e89a7a', '#ffd89a'); g.fillRect(0, 0, w, h); cloud(g, 206, 52, 0.5, '#ffe0d0', '#e8a090'); hill(g, w, h, 196, 8, 0.014, 2, '#7a9a5a', '#4a6a3a'); hill(g, w, h, 226, 6, 0.016, 1, '#5e8a44', '#2e5426'); wigBall(g, 236, 246, 0.5, 0.3);
    hero(g, 122, 272, 1.72, { mood: 'sad', look: [0.1, 0.8], left: [-34, -14, 0.6], right: [34, -14, -0.6] }); g.save(); g.translate(122, 253); g.scale(0.92, 0.72); g.rotate(-0.04); g.beginPath(); g.rect(-50, -34, 100, 68); sh(g, '#f2e6c8', 3.6); g.strokeStyle = 'rgba(120,80,40,0.35)'; g.lineWidth = 1.6; g.strokeRect(-44, -28, 88, 56); g.restore(); for (const k of [-1, 1]) { g.save(); g.translate(122 + k * 47, 258); g.scale(1.72, 1.72); paw(g, 0, 0, k * -0.5, true); g.restore(); }
    g.fillStyle = 'rgba(30,16,8,0.86)'; g.fillRect(0, h - 54, w, 54); g.font = `900 18px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9a8'; g.fillText('Продолжение следует…', w / 2, h - 27);
  }
  const THREE = (a, b, c, d) => [[18, 18, 300, 334, a], [330, 18, 312, 334, b], [654, 18, 288, 334, c], [18, 364, 924, 338, d]];
  const GLA = [
    [[18, 18, 924, 334, a1], [18, 364, 440, 338, a2], [470, 364, 472, 338, a3]],
    THREE(b1, b2, b3, b4),
    [[18, 18, 520, 334, c1], [550, 18, 392, 334, c2], [18, 364, 440, 338, c3], [470, 364, 472, 338, c4]],
    THREE(d1, d2, d3, d4),
    [[18, 18, 440, 334, f1], [470, 18, 472, 334, f2], [18, 364, 472, 338, f3], [502, 364, 440, 338, f4]],
    [[18, 18, 240, 334, h1], [270, 18, 672, 334, h2], [18, 364, 352, 338, h3], [382, 364, 560, 338, h4]],
  ];
  const KON = [[[18, 18, 290, 334, kn1], [320, 18, 622, 334, kn2], [18, 364, 296, 338, kn3], [326, 364, 340, 338, kn4], [678, 364, 264, 338, kn5]]];
  const BOOKS = { lug: PAGES, kar: KAR, tur: TUR, tok: TOK, por: POR, ost: OST, vul: VUL, gla: GLA, kon: KON };
  class ComicView {
    constructor(canvas, prev, next, done) {
      Object.assign(this, { canvas, done, g: canvas.getContext('2d') });
      canvas.width = W * 2; canvas.height = H * 2;
      canvas.addEventListener('click', () => this.next());
      next.addEventListener('click', () => this.next());
      prev.addEventListener('click', () => this.prev());
      this.prevBtn = prev;
    }
    open(book, after) {
      this.pages = BOOKS[book]; this.after = after; this.n = 0; this.cache = [];
      this.show();
    }
    show(all) {
      this.prevBtn.hidden = !this.n;
      if (!this.cache[this.n]) { const c = document.createElement('canvas'); page(c, this.pages[this.n]); this.cache[this.n] = c; }
      this.i = all ? this.pages[this.n].length : 0;
      this.t0 = performance.now();
      if (!this.raf) this.raf = requestAnimationFrame((t) => this.draw(t));
    }
    draw() {
      const g = this.g, img = this.cache[this.n], list = this.pages[this.n], HOLD = 2.3;
      let t = (performance.now() - this.t0) / 1000;
      if (this.i < list.length && t > HOLD) { this.i++; this.t0 = performance.now(); t = 0; }
      g.setTransform(2, 0, 0, 2, 0, 0); g.globalAlpha = 1; g.fillStyle = '#eedfba'; g.fillRect(0, 0, W, H);
      const over = this.i >= list.length, shade = over ? 1 - Math.min(1, t / 0.4) : Math.min(1, t / 0.4);
      list.forEach(([x, y, w, h], i) => {
        if (i > this.i) return;
        const k = i < this.i ? 1 : Math.min(1, t / 0.3); if (!k) return;
        const e = 1 - (1 - k) ** 3, z = 0.94 + 0.06 * e, a = x - 8, b = y - 8, cw = w + 17, ch = h + 18;
        const dim = over ? (i < list.length - 1 ? shade : 0) : i === this.i ? 0 : i === this.i - 1 ? shade : 1;
        g.globalAlpha = e * (1 - 0.45 * dim); g.drawImage(img, a * 2, b * 2, cw * 2, ch * 2, a + cw * (1 - z) / 2, b + ch * (1 - z) / 2, cw * z, ch * z);
      });
      this.busy = !over || t < 0.4;
      if (!this.busy) { g.globalAlpha = 1; g.drawImage(img, 0, 0, W, H); }
      this.raf = this.busy ? requestAnimationFrame(() => this.draw()) : 0;
    }
    next() {
      if (this.i < this.pages[this.n].length - 1) {
        this.i++; this.t0 = performance.now();
        return;
      }
      if (this.n < this.pages.length - 1) { this.n++; this.show(); } else this.close();
    }
    prev() { if (this.n) { this.n--; this.show(true); } }
    close() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.busy = false; this.cache = []; const f = this.after; this.after = null; if (f) f(); }
    onKey(e, code) {
      if (e.repeat) return;
      if (['Enter', 'Space', 'ArrowRight'].includes(code)) { e.preventDefault(); this.next(); }
      else if (code === 'ArrowLeft') this.prev();
      else if (code === 'Escape') this.close();
    }
  }
  window.Komiks = { art: { sh, P, E, lin, rad, lock, mix, puff, ship, harbor, plant, pylon, wires, bolt, ray, tufts, keg, hat, hero, palm, cat, parrot, chomp, vine, jungle, beach, rock, mount, pool, cell, shipDeck, leafTop }, hat, ComicView, has: (k) => !!BOOKS[k], shots: (k) => (BOOKS[k] || []).flat().length, PAGES, KAR, TUR, TOK, POR, OST, VUL, GLA, KON, NEXT: { tur: 'tok', tok: 'por', por: 'ost', ost: 'vul', vul: 'gla', gla: 'kon' }, ZAPAS, page, villain, villainSheet };
})();
