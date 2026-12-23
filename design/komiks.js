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

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function lock(g, x, y, a, len, wid, bend, fill, lw) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.moveTo(-wid, 3); g.bezierCurveTo(-wid * 1.25, -len * 0.45, bend * 0.2 - wid * 0.5, -len * 0.8, bend, -len);
    g.bezierCurveTo(bend * 0.5 + wid * 0.9, -len * 0.72, wid * 1.3, -len * 0.4, wid, 3); sh(g, fill, lw);
    g.restore();
  }
  function coat(g, c, cy, R, seed) {
    const r = rnd(seed), kind = c.coat || 'shaggy', hi = mix(c.fur, '#ffffff', 0.3), mid = c.fur, lo = mix(c.fur, c.dark, 0.6);
    const tone = (a, k) => { const t = -Math.sin(a) * 0.5 - Math.cos(a) * 0.35 + (r() - 0.5) * 0.35; return t > 0.42 ? hi : t < -0.18 ? lo : mix(mid, c.dark, k * 0.12); };
    if (kind === 'fluffy') {
      const N = 16; for (let i = 0; i < N; i++) { const a = i / N * TAU; E(g, Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.92, 11.5 + r() * 3); sh(g, null, 6); }
      for (let i = 0; i < N; i++) { const a = i / N * TAU; E(g, Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.92, 12.5); sh(g, tone(a, 0), 0); }
      E(g, 0, cy, R, R * 0.96); sh(g, mid, 0);
      for (let i = 0; i < 22; i++) { const a = r() * TAU, q = R * (0.35 + r() * 0.55), x = Math.cos(a) * q, y = cy + Math.sin(a) * q; g.beginPath(); g.arc(x, y, 7, 0.4, 3.4); g.strokeStyle = c.dark; g.lineWidth = 1.8; g.stroke(); }
      return;
    }
    const spiky = kind === 'spiky';
    const rows = spiky ? [[26, 0.92, 26, 6.5], [20, 0.62, 20, 6], [13, 0.34, 16, 5]] : [[24, 0.86, 27, 9], [19, 0.6, 25, 9], [12, 0.32, 22, 8]];
    E(g, 0, cy, R * 0.95, R * 0.9); sh(g, lo, 3);
    rows.forEach(([n, q, len, wid], k) => {
      for (let j = 0; j < n; j++) {
        const i = j % 2 ? (j + 1) / 2 : n - j / 2, a = -Math.PI / 2 + Math.PI + (i / n) * TAU + (r() - 0.5) * 0.12, x = Math.cos(a) * R * q, y = cy + Math.sin(a) * R * q * 0.95;
        const side = Math.cos(a), fall = spiky ? 0 : side * 0.42 * (Math.sin(a) < 0.2 ? 1 : 0.3);
        lock(g, x, y, a + Math.PI / 2 + fall, len * (0.85 + r() * 0.4), wid * (0.85 + r() * 0.3), spiky ? 0 : (side >= 0 ? 1 : -1) * (5 + r() * 6), tone(a, k), k ? 1.5 : 3);
      }
    });
  }
  function paw(g, x, y, a, grip) {
    g.save(); g.translate(x, y); g.rotate(a);
    const F = '#eab074';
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
    limb(g, c, -28, cy + 6, L[0], L[1], (L[0] - 34) / 2 - 8, (L[1] + cy) / 2 + 10);
    if (!o.back && !o.front) limb(g, c, 28, cy + 6, Q[0], Q[1], (Q[0] + 34) / 2 + 6, (Q[1] + cy) / 2 + 12);
    paw(g, L[0], L[1], L[2] || 0, false);
    if (!o.front) { if (o.item) { o.item(g, Q[0], Q[1]); paw(g, Q[0], Q[1], Q[2] || 0, true); } else paw(g, Q[0], Q[1], Q[2] || 0, false); }
    coat(g, c, cy, R, 41);
    const T = c.coat === 'fluffy' ? [[-0.5, 24], [0.5, 24], [0, 30]] : [[-0.62, 27], [0.62, 26], [-0.3, 34], [0.34, 34], [0, 40]];
    T.forEach(([a, l], i) => lock(g, a * 14, cy - R + 5, a * 0.9 + (o.tilt || 0), l, 7.5, a < 0 ? -7 : 8, i % 2 ? c.fur : mix(c.fur, '#ffffff', 0.25), 2.8));
    if (o.back) for (const [q, w, a] of [[-12, 2, 2.7], [12, 2, 3.6], [0, -4, 3.1], [-8, -14, 2.8], [8, -14, 3.5]]) lock(g, q, cy + w, a, 24, 9, q < 0 ? 6 : -6, mix(c.fur, c.dark, 0.18), 1.5);
    if (!o.back) {
      const lx = look[0] * 9, ly = look[1] * 5;
      E(g, lx, cy + 2, 27, 25); g.fillStyle = mix(c.fur, '#ffffff', 0.12); g.fill();
      const wow = mood === 'wow' ? 1.14 : 1;
      for (const k of [-1, 1]) {
        const ex = k * 14 + lx, ey = cy - 7 + ly;
        E(g, ex, ey, 13 * wow, 16 * wow); sh(g, '#ffffff', 3);
        const px = ex + look[0] * 4.6, py = ey + 2 + look[1] * 6;
        if (c.iris) { E(g, px, py, 8, 9.4); sh(g, c.iris, 1.4); }
        E(g, px, py, c.iris ? 4.4 : 6.2 / (mood === 'wow' ? 1.3 : 1), c.iris ? 5.6 : 8.2 / (mood === 'wow' ? 1.3 : 1)); g.fillStyle = '#18120c'; g.fill();
        E(g, px - 2.4, py - 3.6, 2.3, 2.8); g.fillStyle = '#fff'; g.fill();
        const br = { angry: [-9, -21], sad: [-24, -14], wow: [-25, -25], happy: null }[mood];
        if (br) { g.beginPath(); g.moveTo(ex - k * 12, ey + br[0]); g.quadraticCurveTo(ex, ey + (br[0] + br[1]) / 2 - (mood === 'wow' ? 5 : 0), ex + k * 13, ey + br[1]); g.strokeStyle = K; g.lineWidth = mood === 'angry' ? 7 : 4.6; g.lineCap = 'round'; g.stroke(); }
      }
      const my = cy + 15 + ly;
      if (mood === 'happy') { g.beginPath(); g.moveTo(lx - 14, my - 1); g.quadraticCurveTo(lx, my + 20, lx + 14, my - 1); g.quadraticCurveTo(lx, my + 5, lx - 14, my - 1); g.closePath(); sh(g, '#5a1410', 2.8); g.save(); g.clip(); E(g, lx, my + 12, 7, 5); g.fillStyle = '#ee6a78'; g.fill(); g.restore(); }
      else if (mood === 'wow') { E(g, lx, my + 7, 5.5, 8); sh(g, '#5a1410', 2.8); }
      else if (mood === 'angry') { g.beginPath(); g.roundRect(lx - 13, my + 1, 26, 9.5, 4); sh(g, '#fff6e4', 2.8); g.beginPath(); for (const q of [-6.5, 0, 6.5]) { g.moveTo(lx + q, my + 2); g.lineTo(lx + q, my + 9.5); } g.lineWidth = 1.6; g.stroke(); }
      else { g.beginPath(); g.moveTo(lx - 9, my + 10); g.quadraticCurveTo(lx, my + 1, lx + 9, my + 10); g.strokeStyle = K; g.lineWidth = 3.4; g.stroke(); }
    }
    if (o.front) { limb(g, c, 24, cy + 20, Q[0], Q[1], (Q[0] + 30) / 2 + 10, (Q[1] + cy + 34) / 2 + 12); if (o.item) o.item(g, Q[0], Q[1]); paw(g, Q[0], Q[1], Q[2] || 0, true); }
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
  function bubble(g, x, y, w, h, side, text, size) {
    const a = w / 2, b = h / 2, d = side;
    const q0 = Math.PI / 2 + d * 0.62, q1 = Math.PI / 2 + d * 0.24;
    g.beginPath(); const from = d > 0 ? q0 : q1, to = d > 0 ? q1 : q0;
    g.ellipse(x, y, a, b, 0, from, to + TAU);
    const tx = x - d * a * 0.72, ty = y + b + 24;
    const ex = x + Math.cos(from) * a, ey = y + Math.sin(from) * b;
    if (d > 0) { g.quadraticCurveTo(x - a * 0.34, y + b + 12, tx, ty); g.quadraticCurveTo(x - a * 0.62, y + b + 6, ex, ey); }
    else { g.quadraticCurveTo(x + a * 0.62, y + b + 6, tx, ty); g.quadraticCurveTo(x + a * 0.34, y + b + 12, ex, ey); }
    g.closePath(); sh(g, '#fffdf2', 4);
    g.fillStyle = K; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
  }
  function fur(g, x, y, s, c, d, a = 0, seed = 5, bare = false) {
    const r = rnd(seed), hi = mix(c, '#ffffff', 0.3), lo = mix(c, d, 0.55);
    g.save(); g.translate(x, y); g.scale(s, s); if (!bare) { E(g, 3, 5, 34, 7); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); } g.rotate(a);
    const L = []; for (let i = 0; i < 9; i++) L.push(i); L.sort((p, q) => Math.abs(q - 4) - Math.abs(p - 4));
    for (const i of L) { const k = i - 4; lock(g, k * 4.6, 0, k * 0.23, 30 + r() * 12 - Math.abs(k) * 1.5, 6.4, k < 0 ? -9 : 9, [c, hi, lo][i % 3], 2.4); }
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

  const F = (i) => [Sprites.FRIENDS[i].fur, Sprites.FRIENDS[i].dark];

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
    bubble(g, 268, 62, 164, 66, 1, 'Я дома!', 27);
  }
  function p3(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.62, '#7088a8', '#c8b8b0', '#f0d8a8'); g.fillRect(0, 0, w, h);
    cloud(g, 120, 40, 0.75, '#d8d4d8', '#98a0b4'); cloud(g, 400, 56, 0.85, '#d8d4d8', '#98a0b4');
    hill(g, w, h, 176, 9, 0.011, 2, '#a0b464', '#6a8a3a');
    house(g, 262, 196, 0.6, { open: true, roof: ROOF[2], seed: 13 });
    house(g, 94, 232, 1.02, { open: true, roof: ROOF[0], seed: 5 }); house(g, 420, 232, 1.02, { open: true, roof: ROOF[1], seed: 9 });
    hill(g, w, h, 246, 4, 0.016, 1, '#8cae4c', '#4a742a');
    g.save(); g.beginPath(); g.moveTo(330, h + 6); g.quadraticCurveTo(410, 290, w + 8, 262); g.lineTo(w + 8, 270); g.quadraticCurveTo(430, 296, 356, h + 6); g.closePath(); g.fillStyle = 'rgba(80,52,20,0.55)'; g.fill();
    g.beginPath(); g.moveTo(410, h + 6); g.quadraticCurveTo(450, 312, w + 8, 288); g.lineTo(w + 8, 298); g.quadraticCurveTo(470, 318, 440, h + 6); g.closePath(); g.fill(); g.restore();
    tufts(g, 0, w, 262, h, 20, 6, ['#567c2a', '#38581a', '#b0c468']);
    stool(g, 398, 292, 1, 1.35); mug(g, 52, 302, 0.95, -1.3); fur(g, 148, 322, 0.62, ...F(2), -0.2, 11); fur(g, 330, 276, 0.5, ...F(0), 0.25, 7);
    const r = rnd(3); for (let i = 0; i < 10; i++) { g.save(); g.translate(r() * w, 70 + r() * 170); g.rotate(r() * 6); g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -7, 8, 0); g.quadraticCurveTo(0, 7, -8, 0); sh(g, ['#e8a030', '#c85a20', '#b8b040'][i % 3], 1.4); g.restore(); }
    hero(g, 252, 326, 1.42, { mood: 'wow', look: [-0.5, 0], left: [-66, -28, 2.6], right: [72, -28, 0.4], item: one(0.6, 1.25) });
  }
  function p4(g, w, h) {
    g.fillStyle = '#3a2414'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.beginPath(); g.roundRect(-20, i * 27 - 8, w + 40, 28, 12); sh(g, lin(g, 0, i * 27 - 8, 0, i * 27 + 20, '#7a5430', '#5a3a1e', '#35200e'), 2.6); }
    g.fillStyle = lin(g, 0, 226, 0, h, '#6a4826', '#8a6236'); g.fillRect(0, 226, w, h); g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 226); g.lineTo(w, 226); g.stroke();
    for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(196 + (i - 2.5) * 26, 226); g.lineTo(196 + (i - 2.5) * 74, h); g.lineWidth = 1.8; g.strokeStyle = 'rgba(30,14,4,0.6)'; g.stroke(); }
    g.beginPath(); g.roundRect(118, 26, 156, 206, [78, 78, 0, 0]); sh(g, '#5a3414', 5);
    g.save(); g.beginPath(); g.roundRect(130, 38, 132, 194, [66, 66, 0, 0]); g.clip(); g.fillStyle = lin(g, 0, 38, 0, 232, '#fff4c8', '#ffe6a0', '#a8c868'); g.fillRect(130, 38, 132, 200); g.fillStyle = '#8ab850'; g.fillRect(130, 178, 132, 60); g.restore();
    g.beginPath(); g.roundRect(130, 38, 132, 194, [66, 66, 0, 0]); sh(g, null, 4);
    P(g, [[130, 230], [262, 230], [340, h], [52, h]]); g.fillStyle = 'rgba(255,236,160,0.42)'; g.fill();
    P(g, [[176, 232], [216, 232], [236, h], [150, h]]); g.fillStyle = 'rgba(40,20,6,0.32)'; g.fill();
    g.beginPath(); g.rect(20, 56, 66, 58); sh(g, lin(g, 0, 56, 0, 114, '#d8c89a', '#a8b46a'), 5); g.beginPath(); g.moveTo(53, 56); g.lineTo(53, 114); g.moveTo(20, 85); g.lineTo(86, 85); g.strokeStyle = '#5a3414'; g.lineWidth = 6; g.stroke();
    g.save(); g.translate(330, 126); g.rotate(0.22); g.beginPath(); g.rect(-28, -34, 56, 68); sh(g, '#c89048', 4); g.beginPath(); g.rect(-20, -26, 40, 52); sh(g, '#e8f0d8', 2.4); g.restore();
    g.save(); g.translate(330, 126); g.rotate(0.22); g.scale(0.36, 0.36); hero(g, -24, 58, 0.95, { shadow: false }, { ...Sprites.FRIENDS[1], coat: 'shaggy' }); hero(g, 26, 58, 0.72, { shadow: false }, { ...Sprites.FRIENDS[0], coat: 'shaggy' }); g.restore();
    stool(g, 62, 268, 1.35, 1.5); mug(g, 330, 244, 1, 1.2);
    fur(g, 96, 318, 0.95, ...F(1), -0.12, 8); fur(g, 300, 314, 1.1, ...F(0), 0.15, 5); fur(g, 350, 278, 0.7, ...F(3), -0.2, 14); fur(g, 204, 318, 0.62, ...F(1), 0.2, 17);
    hero(g, 196, 240, 0.98, { mood: 'wow', look: [0.1, 0.9], shadow: false, left: [-62, -66, -0.8], right: [70, -40, 0], item: one(0.1, 1.2) });
  }
  function p5(g, w, h) {
    g.fillStyle = rad(g, w * 0.52, h * 0.45, 20, 300, '#8a7ab0', '#4a3a72', '#251a44'); g.fillRect(0, 0, w, h);
    g.save(); g.globalAlpha = 0.16; for (let i = 0; i < 9; i++) { g.fillStyle = '#000'; g.fillRect(0, i * 38 + 30, w, 4); } g.restore();
    hero(g, 146, 356, 2.75, { mood: 'sad', look: [0.85, 0.5], shadow: false, front: true, left: [-60, -20, 0], right: [63, -40, 0.1], item: (q, x, y) => fur(q, x + 1, y - 9, 0.72, ...F(1), 0.1, 8, true) });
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
  function p6(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.62, '#2e2454', '#8a3a62', '#f07a44', '#ffc858'); g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, 200, 196, 20, 230, '#fff4b8', 'rgba(255,206,96,0.8)', 'rgba(255,150,60,0)'); g.fillRect(0, 0, w, h);
    E(g, 200, 192, 74); g.fillStyle = '#fff0a4'; g.fill();
    cloud(g, 420, 60, 0.7, '#d86a6a', '#7a3a66'); cloud(g, 66, 50, 0.55, '#d86a6a', '#7a3a66');
    hill(g, w, h, 176, 10, 0.012, 4.4, '#8a4a4e', '#5a3040');
    const S = '#170d16'; g.fillStyle = S; g.strokeStyle = S;
    g.save(); g.translate(0, 2);
    horse(g, 352, 226, 0.92, 1); horse(g, 384, 228, 0.92, 0);
    g.lineWidth = 4; g.beginPath(); g.moveTo(250, 200); g.lineTo(372, 196); g.stroke();
    g.fillRect(76, 196, 178, 10); g.fillRect(80, 96, 146, 9); P(g, [[74, 98], [92, 84], [214, 84], [232, 98]]); g.fill(); for (let k = 0; k < 9; k++) g.fillRect(82 + k * 17.2, 98, 4.4, 102);
    const r = rnd(4); for (const [x, y, q] of [[112, 196, 0.62], [153, 196, 0.72], [196, 196, 0.6]]) { E(g, x, y - 32 * q, 30 * q, 28 * q); g.fill(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; lock(g, x + Math.cos(a) * 24 * q, y - 32 * q + Math.sin(a) * 22 * q, a + 1.57 + Math.cos(a) * 0.4, (18 + r() * 8) * q, 6 * q, 5 * Math.sign(Math.cos(a)) * q, S, 0); }
      for (const k of [-1, 1]) { E(g, x + k * 8 * q, y - 37 * q, 6.5 * q, 8 * q); g.fillStyle = '#ffe9a8'; g.fill(); g.fillStyle = S; E(g, x + k * 8 * q, y - 36 * q, 2.6 * q, 3.4 * q); g.fill(); } }
    for (const x of [112, 214]) { E(g, x, 212, 22); g.lineWidth = 7; g.stroke(); for (let k = 0; k < 4; k++) { const a = k * 0.785 + 0.2; g.beginPath(); g.moveTo(x + Math.cos(a) * 22, 212 + Math.sin(a) * 22); g.lineTo(x - Math.cos(a) * 22, 212 - Math.sin(a) * 22); g.lineWidth = 3; g.stroke(); } E(g, x, 212, 6); g.fill(); }
    g.fillRect(236, 172, 40, 8); g.fillRect(236, 150, 7, 30); P(g, [[262, 178], [286, 200], [278, 204], [252, 186]]); g.fill();
    g.beginPath(); g.moveTo(236, 174); g.bezierCurveTo(228, 142, 244, 126, 262, 127); g.bezierCurveTo(284, 130, 290, 152, 282, 174); g.closePath(); g.fill();
    g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(262, 172); g.lineTo(288, 174); g.lineTo(291, 198); g.stroke(); g.fillRect(286, 194, 17, 8);
    g.lineWidth = 9; g.beginPath(); g.moveTo(264, 136); g.lineTo(276, 154); g.lineTo(298, 148); g.stroke(); E(g, 300, 148, 6.5); g.fill();
    g.lineWidth = 2.2; for (const [a, b] of [[388, 152], [420, 154]]) { g.beginPath(); g.moveTo(302, 148); g.quadraticCurveTo(350, 172, a, b); g.stroke(); }
    g.fillRect(256, 112, 16, 22);
    g.save(); g.translate(0, 13);
    g.beginPath(); g.moveTo(246, 104); g.bezierCurveTo(238, 72, 248, 50, 264, 50); g.bezierCurveTo(281, 50, 290, 74, 284, 102); g.bezierCurveTo(280, 122, 252, 122, 246, 104); g.fill();
    P(g, [[280, 92], [296, 102], [280, 107]]); g.fill(); g.beginPath(); g.moveTo(272, 104); g.quadraticCurveTo(298, 116, 308, 84); g.quadraticCurveTo(294, 102, 274, 100); g.fill(); E(g, 256, 92, 5, 7); g.fill(); P(g, [[247, 98], [236, 88], [246, 90], [238, 78], [250, 86]]); g.fill(); P(g, [[266, 112], [282, 106], [288, 124]]); g.fill();
    E(g, 257, 68, 5, 9, 0.35); g.fillStyle = '#fff6cc'; g.fill(); for (let i = 0; i < 4; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(254 - Math.cos(a) * 11, 61 - Math.sin(a) * 11); g.lineTo(254 + Math.cos(a) * 11, 61 + Math.sin(a) * 11); g.lineWidth = 1.7; g.strokeStyle = '#fff6cc'; g.stroke(); }
    g.restore();
    g.restore();
    hill(g, w, h, 240, 5, 0.012, 0.5, '#4e5426', '#26340f');
    const cut = (a, b, c, d) => { g.beginPath(); g.moveTo(a, h + 6); g.bezierCurveTo(a + 40, 290, c - 40, 270, c, 239); g.lineTo(c + 7, 239); g.bezierCurveTo(c - 20, 274, b + 20, 296, b, h + 6); g.closePath(); g.fillStyle = '#6a4a26'; g.fill(); }; cut(20, 52, 106); cut(150, 190, 206);
    g.fillStyle = 'rgba(214,170,120,0.55)'; for (const [x, y, q] of [[52, 226, 15], [34, 232, 11], [70, 233, 11], [16, 234, 7]]) { E(g, x, y, q); g.fill(); }
    tufts(g, 220, w, 270, h, 17, 5, ['#5a6a24', '#1e2a0c', '#a88a3a'], 1.2); fur(g, 92, 308, 0.85, ...F(0), 0.15, 5); fur(g, 268, 300, 0.6, ...F(2), -0.2, 11);
  }
  function p7(g, w, h) {
    g.fillStyle = '#d8341c'; g.fillRect(0, 0, w, h); const cx = 200, cy = 200;
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + 0.06; P(g, [[cx, cy], [cx + Math.cos(a) * 700, cy + Math.sin(a) * 700], [cx + Math.cos(a + 0.12) * 700, cy + Math.sin(a + 0.12) * 700]]); g.fillStyle = '#ffb428'; g.fill(); }
    g.fillStyle = rad(g, cx, cy, 20, 330, 'rgba(255,246,190,0.95)', 'rgba(255,210,80,0.55)', 'rgba(255,120,30,0)'); g.fillRect(0, 0, w, h);
    hero(g, 176, 388, 3.1, { mood: 'angry', look: [0.25, 0.1], shadow: false, front: true, left: [-52, -30, 0], right: [62, -46, 0], item: one(0.14, 1.25) });
    bubble(g, 330, 50, 200, 66, 1, 'Ну, держись!', 23);
  }
  function p8(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h * 0.6, '#1c1a48', '#5a3a7e', '#e8806a', '#ffc070'); g.fillRect(0, 0, w, h);
    const r = rnd(8); for (let i = 0; i < 26; i++) { E(g, r() * w, r() * 84, 0.8 + r() * 1.2); g.fillStyle = '#fff6d8'; g.fill(); }
    g.beginPath(); g.arc(388, 52, 25, -1.9, 1.5); g.quadraticCurveTo(408, 48, 380, 28.4); g.closePath(); g.fillStyle = '#fff6d8'; g.fill();
    hill(g, w, h, 158, 16, 0.012, 1.6, '#6a5478', '#4a3a58'); hill(g, w, h, 194, 10, 0.013, 4, '#5a7a3a', '#3a5a26');
    hill(g, w, h, 216, 5, 0.012, 2.6, '#6a9440', '#2e5218');
    g.save(); g.translate(376, 224); g.scale(0.72, 0.72); E(g, 0, 2, 44, 8); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(-32, -56, 64, 54); hero(g, 0, -4, 0.4, { mood: 'sad', shadow: false, left: [-56, -40, 0], right: [56, -40, 0] }, { ...Sprites.FRIENDS[0], coat: 'shaggy' });
    for (let k = 0; k < 5; k++) { g.beginPath(); g.rect(-30 + k * 13.5, -58, 5, 58); sh(g, '#a8aeb8', 1.8); } for (const y of [-64, -4]) { g.beginPath(); g.roundRect(-38, y, 76, 10, 3); sh(g, '#9a6430', 2.6); } g.restore();
    for (const [a, b, c] of [[60, 110, 320], [250, 312, 352]]) { g.beginPath(); g.moveTo(a, h + 6); g.bezierCurveTo(a + 50, 280, c - 20, 270, c, 222); g.lineTo(c + 7, 222); g.bezierCurveTo(c + 6, 276, b + 30, 290, b, h + 6); g.closePath(); g.fillStyle = '#6e5028'; g.fill(); }
    tree(g, 466, 262, 0.8, '#6a9a48', '#24481c', 4); tree(g, 24, 262, 1.1, '#6a9a48', '#24481c', 9);
    tufts(g, 0, 60, 280, h, 6, 4, ['#3a6a22', '#26480f', '#90b45a']); tufts(g, 340, w, 280, h, 11, 7, ['#3a6a22', '#26480f', '#90b45a']);
    hero(g, 196, 322, 1.6, { back: true, step: 1, right: [74, -54, 0], left: [-66, -34, 2.2], item: one(0.18, 1.3), tilt: 0.12 });
  }
  const PAGES = [
    [[18, 18, 440, 334, p1], [470, 18, 472, 334, p2], [18, 364, 520, 338, p3], [550, 364, 392, 338, p4]],
    [[18, 18, 392, 334, p5], [422, 18, 520, 334, p6], [18, 364, 440, 338, p7], [470, 364, 472, 338, p8]],
  ];
  function noise(g, w, h, a) {
    const d = g.getImageData(0, 0, w, h), r = rnd(77);
    for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * a; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0);
  }
  function page(cv, n = 0, k = 2) {
    cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = lin(g, 0, 0, W, H, '#f6ead0', '#e6d2a6'); g.fillRect(0, 0, W, H);
    for (const [x, y, w, h, f] of PAGES[n]) {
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
    const arm = (pts, hx, hy) => { g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.strokeStyle = K; g.lineWidth = 25; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#f2ece0'; g.lineWidth = 19; g.stroke(); g.setLineDash([5, 9]); g.lineCap = 'butt'; g.strokeStyle = '#c8362a'; g.stroke(); g.setLineDash([]); };
    arm([[42, -146], [92, -112], [108, -146]], 0, 0);
    arm([[-42, -146], [-100, -112], [-88, -164]], 0, 0);
    fur(g, -91, -190, 0.95, '#ec6aa8', '#a8306a', -0.1, 8, true);
    scissorHand(g, 112, -158, 0.86, -0.42);
    g.save(); g.translate(-90, -178); g.scale(-1, 1); fist(g, 0, 0, 1, 0.1); g.restore();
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
      const C = [LIME, PINK, SUN, VIO, ['#5ab4f0', '#1a4c94']], q = rnd(21);
      for (const i of [0, 4, 1, 3, 2]) { const x = (i - 2) * 15; for (const k of [-1, 1, 0]) lock(g, x + k * 6, 8 + Math.abs(i - 2) * 5, (i - 2) * 0.3 + k * 0.2, 27 + q() * 9, 7.5, (i - 2 || 0.6) * 5, k ? C[i][0] : mix(C[i][0], '#ffffff', 0.25), 2.6); g.beginPath(); g.roundRect(x - 9.5, 4 + Math.abs(i - 2) * 5, 19, 13, 5); sh(g, mix(C[i][0], C[i][1], 0.5), 2.6); }
      g.strokeStyle = '#fff3d0'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const x = -22.5 + i * 15, y = 11 + Math.abs(i - 1.5) * 4.6; g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 3); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 3); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  function villainSheet(cv, k = 2) {
    cv.width = W * k; cv.height = 560 * k; const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = lin(g, 0, 0, W, 560, '#f6ead0', '#e0c894'); g.fillRect(0, 0, W, 560);
    villain(g, 196, 510, 1.22, true); villain(g, 660, 510, 1.22, false);
    g.font = `900 20px ${FONT}`; g.textAlign = 'center'; g.fillStyle = K; g.fillText('В парике', 196, 548); g.fillText('Без парика', 660, 548);
    noise(g, W * k, 560 * k, 12);
  }
  window.Komiks = { page, villain, villainSheet };
})();
