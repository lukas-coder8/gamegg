const Biomy = (() => {
  const S = 36, K = '#1e140c', T = Terrain, { sh, P, E, lin } = Komiks.art;
  const rnd = (s) => { let v = (s * 9301 + 49297) % 233280; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const L = (g, pts, w, c) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const rope = (g, pts, w) => { L(g, pts, w + 2.4, K); L(g, pts, w, '#d8b06a'); };
  const RB = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const sha = (g, y, rx, k = 0.28) => { E(g, 18, y, rx, rx * 0.28); g.fillStyle = `rgba(0,0,0,${k})`; g.fill(); };

  const FLOOR = {
    quay(g, x, y) {
      const px = x * S, py = y * S;
      for (let j = 0; j < 2; j++) {
        const oy = py + j * 18, off = (y * 2 + j) % 2 ? 18 : 0;
        for (let i = -1; i < 1; i++) {
          const bx = px + i * 36 + off, r = rnd(Math.abs((bx * 7 + oy * 131) % 9973) + 3), c = ['#a8a79e', '#b2b0a5', '#9e9e98'][Math.floor(r() * 3)];
          g.save(); g.beginPath(); g.rect(px, oy, S, 18); g.clip();
          R(g, bx, oy, 36, 18, '#6c6a64'); R(g, bx + 1, oy + 1, 34, 16, c); R(g, bx + 1, oy + 1, 34, 1.5, 'rgba(255,255,255,0.28)'); R(g, bx + 1, oy + 15.5, 34, 1.5, 'rgba(0,0,0,0.14)');
          for (let q = 0; q < 6; q++) R(g, bx + 2 + r() * 31, oy + 2 + r() * 13, 1 + r() * 2, 1, r() < 0.5 ? 'rgba(70,66,60,0.4)' : 'rgba(240,238,225,0.4)');
          if (r() < 0.16) { E(g, bx + 8 + r() * 18, oy + 15, 7, 2.6); g.fillStyle = 'rgba(96,130,70,0.55)'; g.fill(); }
          g.restore();
        }
      }
    },
    deck(g, x, y) {
      const px = x * S, py = y * S;
      for (let j = 0; j < 4; j++) {
        const r = rnd((y * 4 + j) * 37 + (Math.floor((x + (y * 4 + j) * 2) / 3)) * 91 + 5), oy = py + j * 9;
        R(g, px, oy, S, 9, ['#c08a4e', '#b98246', '#c89458', '#b27c42'][Math.floor(r() * 4)]); R(g, px, oy, S, 1, 'rgba(255,230,170,0.35)'); R(g, px, oy + 8, S, 1, '#6a4320');
        if ((x + (y * 4 + j) * 2) % 3 === 0) { R(g, px, oy, 1, 9, '#6a4320'); R(g, px + 3, oy + 4, 1.4, 1.4, '#4a2c12'); R(g, px - 4 + 36, oy + 4, 1.4, 1.4, 'rgba(74,44,18,0)'); }
        const q = rnd(x * 51 + y * 77 + j * 13 + 1); for (let i = 0; i < 2; i++) R(g, px + q() * 26, oy + 2 + q() * 5, 4 + q() * 8, 1, 'rgba(100,60,24,0.35)');
      }
    },
    sand(g, x, y) {
      const px = x * S, py = y * S, r = rnd(x * 71 + y * 137 + 9);
      R(g, px, py, S, S, '#efd394');
      for (let i = 0; i < 7; i++) { E(g, px + r() * S, py + r() * S, 3 + r() * 5, 1 + r() * 1.6); g.fillStyle = r() < 0.5 ? '#f8e2ac' : '#e2c07c'; g.fill(); }
      for (let i = 0; i < 12; i++) R(g, px + r() * 35, py + r() * 35, 1, 1, r() < 0.5 ? '#b8935a' : '#fff4d0');
      if (r() < 0.12) { const a = px + 8 + r() * 18, b = py + 8 + r() * 18; g.beginPath(); g.arc(a, b, 3.4, Math.PI, 0); g.closePath(); g.fillStyle = '#fff0e4'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#a87858'; g.stroke(); }
    },
    jungle(g, x, y) {
      const px = x * S, py = y * S, r = rnd(x * 71 + y * 137 + 19);
      R(g, px, py, S, S, '#8a6a42');
      for (let i = 0; i < 8; i++) { E(g, px + r() * S, py + r() * S, 3 + r() * 5, 1.4 + r() * 2); g.fillStyle = r() < 0.5 ? '#9a784c' : '#775a36'; g.fill(); }
      for (let i = 0; i < 3; i++) { g.save(); g.translate(px + r() * S, py + r() * S); g.rotate(r() * 6); E(g, 0, 0, 3.2, 1.4); g.fillStyle = ['#7a9a3a', '#a88a34', '#5c8434'][Math.floor(r() * 3)]; g.fill(); g.restore(); }
      if (r() < 0.25) { E(g, px + r() * 30, py + r() * 30, 7, 3); g.fillStyle = 'rgba(96,140,56,0.45)'; g.fill(); }
    },
    ash(g, x, y) {
      const px = x * S, py = y * S, r = rnd(x * 71 + y * 137 + 29);
      R(g, px, py, S, S, '#5c4a46');
      for (let i = 0; i < 8; i++) { E(g, px + r() * S, py + r() * S, 3 + r() * 4, 1.4 + r() * 2); g.fillStyle = r() < 0.5 ? '#6a5650' : '#4e3e3a'; g.fill(); }
      for (let i = 0; i < 6; i++) R(g, px + r() * 34, py + r() * 34, 2, 1, r() < 0.5 ? '#362a28' : '#8a746a');
      if (r() < 0.1) { const a = px + 6 + r() * 14, b = py + 8 + r() * 18; L(g, [[a, b], [a + 6, b + 3], [a + 10, b - 1], [a + 16, b + 2]], 3, '#2a1a16'); L(g, [[a, b], [a + 6, b + 3], [a + 10, b - 1], [a + 16, b + 2]], 1, '#ff8a3a'); }
    },
    water(g, x, y) {
      const px = x * S, py = y * S, r = rnd(x * 71 + y * 137 + 39);
      R(g, px, py, S, S, '#2a84b8'); for (let i = 0; i < 4; i++) { E(g, px + r() * S, py + r() * S, 8, 2.4); g.fillStyle = r() < 0.5 ? '#3492c6' : '#2476a8'; g.fill(); }
      for (let i = 0; i < 3; i++) { const a = px + 3 + r() * 20, b = py + 6 + r() * 26; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 3, b - 2.4, a + 6, b); g.quadraticCurveTo(a + 9, b + 2.4, a + 12, b); g.lineWidth = 1.2; g.strokeStyle = 'rgba(200,238,255,0.75)'; g.stroke(); }
    },
  };

  const WALL = {
    quay: { dark: '#10242c', face: ['#24586a', '#163c4a'], body(g, w, h) { for (let x = 0; x < w; x += 12) { const r = rnd(x * 5 + 7); R(g, x, 0, 12, h, ['#3a7e94', '#357588', '#4389a0'][Math.floor(r() * 3)]); R(g, x, 0, 1.4, h, 'rgba(200,240,250,0.35)'); R(g, x + 10.6, 0, 1.4, h, '#1a4452'); for (let y = r() * 40; y < h; y += 30 + r() * 50) { R(g, x + 1, y, 10, 1, '#1a4452'); R(g, x + 5, y + 4, 1.8, 1.8, '#d0dce0'); } for (let i = 0; i < h / 22; i++) R(g, x + 3 + r() * 6, r() * h, 1, 5 + r() * 8, r() < 0.5 ? 'rgba(220,240,240,0.22)' : 'rgba(12,44,56,0.3)'); } } },
    deck: { dark: '#24130a', face: ['#6a3a1c', '#48240e'], body(g, w, h) { for (let y = 0; y < h; y += 9) { const r = rnd(y * 7 + 3); R(g, 0, y, w, 9, ['#85502a', '#7c4824', '#8e5830'][Math.floor(r() * 3)]); R(g, 0, y, w, 1, 'rgba(255,200,130,0.3)'); R(g, 0, y + 8, w, 1, '#3e200c'); for (let x = r() * 60; x < w; x += 54 + r() * 40) { R(g, x, y, 1, 9, '#3e200c'); R(g, x + 3, y + 4, 1.6, 1.6, '#d8a040'); } } } },
    sand: { dark: '#5a3a1c', face: ['#c08a50', '#94602e'], body(g, w, h) { const r = rnd(5); R(g, 0, 0, w, h, '#7cb848'); for (let i = 0; i < w * h / 26; i++) { E(g, r() * w, r() * h, 2 + r() * 3, 1.2 + r() * 1.6); g.fillStyle = ['#8ccc54', '#6aa63c', '#a4dc68'][Math.floor(r() * 3)]; g.fill(); } } },
    jungle: { dark: '#0a2410', face: ['#1a5226', '#0e3618'], body(g, w, h) { const r = rnd(8); R(g, 0, 0, w, h, '#1c5a2c'); for (let i = 0; i < w * h / 60; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 6 + r() * 6; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.5, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.5, 0, 0); g.fillStyle = ['#2a7a3a', '#247034', '#38923e', '#4aa844'][Math.floor(r() * 4)]; g.fill(); g.lineWidth = 0.7; g.strokeStyle = 'rgba(6,34,12,0.7)'; g.stroke(); g.restore(); } } },
    ash: { dark: '#120a0a', face: ['#3a2a2c', '#201618'], body(g, w, h) { const r = rnd(6); R(g, 0, 0, w, h, '#453538'); for (let y = -4; y < h + 12; y += 11) for (let x = (Math.round(y / 11) % 2) * 7 - 7; x < w + 12; x += 14) { const c = ['#4e3e42', '#443438', '#584648', '#3c2e32'][Math.floor(r() * 4)]; P(g, [[x, y - 6], [x + 6.4, y - 3], [x + 6.4, y + 4], [x, y + 7], [x - 6.4, y + 4], [x - 6.4, y - 3]]); g.fillStyle = c; g.fill(); g.lineWidth = 1.2; g.strokeStyle = r() < 0.09 ? '#ff7a2a' : '#241a1c'; g.stroke(); L(g, [[x - 5, y - 3], [x, y - 5.4], [x + 5, y - 3]], 0.9, 'rgba(255,230,220,0.18)'); } } },
  };

  function walls(g, W, H, isWall, kind) {
    const w = W * S, h = H * S, def = WALL[kind], m = cv(w, h), q = m.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isWall(x, y)) q.fillRect(x * S, y * S, S, S);
    if (kind === 'jungle' || kind === 'sand') for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!isWall(x, y)) continue;
      for (let i = 0; i < 3; i++) for (const [dx, dy, a, b] of [[0, -1, x * S + 6 + i * 12, y * S], [0, 1, x * S + 6 + i * 12, y * S + S], [-1, 0, x * S, y * S + 6 + i * 12], [1, 0, x * S + S, y * S + 6 + i * 12]]) if (!isWall(x + dx, y + dy)) { q.beginPath(); q.arc(a, b, kind === 'jungle' ? 7 : 3.4, 0, 7); q.fill(); }
    }
    const fill = (c) => { const n = cv(w, h), z = n.getContext('2d'); z.drawImage(m, 0, 0); z.globalCompositeOperation = 'source-in'; if (typeof c === 'string') { z.fillStyle = c; z.fillRect(0, 0, w, h); } else { const t = cv(w, h); c(t.getContext('2d'), w, h); z.drawImage(t, 0, 0); } return n; };
    const dep = kind === 'jungle' ? 6 : 11;
    g.globalAlpha = 0.3; g.drawImage(fill('#000'), 4, dep + 6); g.globalAlpha = 1;
    const dk = fill(def.dark), f1 = fill(def.face[1]), f0 = fill(def.face[0]);
    for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, dep], [2, dep], [0, dep + 2]]) g.drawImage(dk, a, b);
    for (let i = dep; i > 0; i--) g.drawImage(i > dep * 0.55 ? f1 : f0, 0, i);
    g.drawImage(dk, 0, 1); g.drawImage(fill(def.body), 0, 0);
    const top = cv(w, h), z = top.getContext('2d'); z.drawImage(fill('rgba(255,250,220,0.55)'), 0, 0); z.globalCompositeOperation = 'destination-out'; z.drawImage(m, 0, 2); g.drawImage(top, 0, 0);
  }

  const PROP = {
    coil(g) { sha(g, 32, 14); for (const [y, r] of [[28, 13], [23.5, 12], [19, 11]]) { E(g, 18, y, r, r * 0.42); sh(g, lin(g, 4, 0, 32, 0, '#e8c47c', '#a87a3a'), 2); E(g, 18, y - 0.5, r * 0.62, r * 0.22); g.lineWidth = 1; g.strokeStyle = '#7a5424'; g.stroke(); } E(g, 18, 18.4, 5.4, 2); g.fillStyle = '#4a2e12'; g.fill(); rope(g, [[28, 28], [33, 31], [31, 34]], 2.4); },
    bollard(g) { sha(g, 32, 12); E(g, 18, 31, 11, 4); sh(g, '#3c4048', 2); P(g, [[12, 30], [13, 14], [23, 14], [24, 30]]); sh(g, lin(g, 11, 0, 25, 0, '#6a707c', '#343840'), 2); RB(g, 7, 7, 22, 8, 4); sh(g, lin(g, 0, 7, 0, 15, '#8a92a0', '#444a54'), 2); L(g, [[10, 9.4], [22, 9.4]], 1.4, 'rgba(255,255,255,0.55)'); for (const y of [20, 23.4]) { E(g, 18, y, 7.4, 2.4); sh(g, '#d8b06a', 1.6); } rope(g, [[25, 23], [31, 27], [34, 33]], 2.4); },
    anchor(g) { sha(g, 33, 14); g.save(); g.translate(18, 18); g.rotate(0.28); L(g, [[0, -9], [0, 13]], 6.6, K); g.beginPath(); g.arc(0, 2, 11.4, 0.35, 2.8); g.lineWidth = 6.8; g.strokeStyle = K; g.stroke(); L(g, [[-7, -6], [7, -6]], 6, K); g.beginPath(); g.arc(0, 2, 11.4, 0.35, 2.8); g.lineWidth = 3.8; g.strokeStyle = '#8a929e'; g.stroke(); L(g, [[0, -9], [0, 13]], 3.8, '#a6aeba'); L(g, [[-7, -6], [7, -6]], 3.2, '#a6aeba'); for (const k of [-1, 1]) { P(g, [[k * 7, 5], [k * 14.4, 0], [k * 13.4, 10]]); sh(g, '#7a828e', 1.8); } E(g, 0, -12, 3.6); g.lineWidth = 4.6; g.strokeStyle = K; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#c8d0da'; g.stroke(); g.restore(); },
    ring(g) { sha(g, 33, 12); for (const k of [-1, 1]) L(g, [[18 + k * 3, 12], [18 + k * 9, 33]], 4.6, K), L(g, [[18 + k * 3, 12], [18 + k * 9, 33]], 2.4, '#a8703a'); E(g, 18, 16, 13); g.lineWidth = 2; g.fillStyle = K; g.fill(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(18, 16); g.arc(18, 16, 11.4, i * Math.PI / 4 - 0.39, (i + 1) * Math.PI / 4 - 0.39); g.closePath(); g.fillStyle = i % 2 ? '#fffdf4' : '#e8402e'; g.fill(); } E(g, 18, 16, 5.6); g.fillStyle = K; g.fill(); E(g, 18, 16, 4); g.fillStyle = '#7a7a74'; g.fill(); g.beginPath(); g.arc(18, 16, 9.4, 3.6, 4.9); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.stroke(); },
    net(g) { sha(g, 32, 15); g.beginPath(); g.moveTo(3, 32); g.quadraticCurveTo(4, 14, 15, 11); g.quadraticCurveTo(28, 9, 33, 32); g.closePath(); sh(g, lin(g, 0, 10, 0, 32, '#5aa890', '#2e6a5c'), 2); g.save(); g.clip(); for (let i = -30; i < 40; i += 6) { L(g, [[i, 34], [i + 26, 8]], 1, '#bfe6d4'); L(g, [[i + 26, 34], [i, 8]], 1, '#bfe6d4'); } g.restore(); for (const [x, y] of [[7, 28], [17, 30], [27, 27], [21, 13]]) { E(g, x, y, 3.8, 3.4); sh(g, '#ff8a2a', 1.7); E(g, x - 1, y - 1.2, 1.2, 0.8); g.fillStyle = '#ffe0b0'; g.fill(); } },
    sacks(g) { sha(g, 33, 15); for (const [x, y, c] of [[10, 25, '#d8bc84'], [25, 26, '#c8a86c'], [17, 14, '#e4cc98']]) { g.beginPath(); g.moveTo(x - 9, y + 7); g.quadraticCurveTo(x - 11, y - 5, x - 3, y - 7); g.lineTo(x + 3, y - 7); g.quadraticCurveTo(x + 11, y - 5, x + 9, y + 7); g.closePath(); sh(g, c, 2); P(g, [[x - 3, y - 7], [x - 5, y - 12], [x + 5, y - 12], [x + 3, y - 7]]); sh(g, c, 1.8); L(g, [[x - 3, y - 7], [x + 3, y - 7]], 2, '#a83a2a'); } },
    cannon(g) { sha(g, 33, 16); RB(g, 5, 21, 24, 8, 2); sh(g, lin(g, 0, 21, 0, 29, '#b87a3c', '#74441a'), 2); g.save(); g.translate(16, 17); g.rotate(-0.2); g.beginPath(); g.moveTo(-13, -6); g.lineTo(14, -4.4); g.lineTo(14, 4.4); g.lineTo(-13, 6); g.quadraticCurveTo(-18, 0, -13, -6); g.closePath(); sh(g, lin(g, 0, -6, 0, 6, '#7a828e', '#2e323a'), 2.2); RB(g, 13, -6.4, 5, 12.8, 2); sh(g, '#5a626e', 2); RB(g, -3, -6.4, 3.4, 12.8, 1); sh(g, '#d8a83a', 1.4); E(g, -17, 0, 2.6); sh(g, '#5a626e', 1.8); g.restore(); for (const x of [9, 25]) { E(g, x, 29, 5); sh(g, '#a86a30', 2); E(g, x, 29, 1.6); g.fillStyle = K; g.fill(); } },
    balls(g) { sha(g, 32, 14); RB(g, 4, 27, 28, 5, 2); sh(g, '#a86a30', 1.8); for (const [x, y] of [[9, 23], [18, 23], [27, 23], [13.5, 15.6], [22.5, 15.6], [18, 8.4]]) { E(g, x, y, 5); sh(g, '#3e444e', 1.8); E(g, x - 1.6, y - 1.8, 1.6, 1.2); g.fillStyle = '#a8b0bc'; g.fill(); } },
    grate(g) { RB(g, 2, 4, 32, 29, 2); sh(g, lin(g, 0, 4, 0, 33, '#c08a4a', '#7c4a1e'), 2.2); R(g, 6, 8, 24, 21, '#160c08'); for (let i = 0; i < 4; i++) { R(g, 9 + i * 6, 8, 2.6, 21, '#a8703a'); } for (let i = 0; i < 3; i++) R(g, 6, 12 + i * 6, 24, 2.4, '#bc8246'); },
    sail(g) { sha(g, 32, 16); RB(g, 1, 14, 34, 15, 7); sh(g, lin(g, 0, 14, 0, 29, '#fffaf0', '#c8bea6'), 2.2); for (const x of [8, 18, 28]) { L(g, [[x, 14.4], [x - 1.4, 28.6]], 4, K); L(g, [[x, 14.4], [x - 1.4, 28.6]], 2, '#d8a85a'); } L(g, [[11, 18], [15, 25]], 1, '#a89e88'); L(g, [[22, 18], [25, 26]], 1, '#a89e88'); E(g, 33, 21.5, 2.6, 5.4); sh(g, '#e8dec8', 1.8); },
    mop(g) { sha(g, 32, 13); L(g, [[25, 3], [15, 22]], 4.4, K); L(g, [[25, 3], [15, 22]], 2.2, '#e0b070'); P(g, [[6, 16], [28, 16], [25, 32], [9, 32]]); sh(g, lin(g, 6, 0, 28, 0, '#5a9ad0', '#2e6494'), 2); E(g, 17, 16, 11, 3.4); sh(g, '#bfe8fa', 1.8); for (const [x, y, r] of [[11, 14, 2.6], [15, 12.6, 3], [20, 14, 2.4]]) { E(g, x, y, r); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#8ab8d0'; g.stroke(); } },
    mast(g) { sha(g, 32, 13); P(g, [[11, 32], [12, -8], [24, -8], [25, 32]]); sh(g, lin(g, 11, 0, 25, 0, '#d8a05a', '#8a5426'), 2.2); for (const y of [2, 22]) { RB(g, 9, y, 18, 4.4, 1.6); sh(g, '#6a707c', 1.8); } for (const y of [10, 12.8, 15.6]) { E(g, 18, y, 7.4, 2); sh(g, '#e0bc74', 1.4); } },
    shell(g) { sha(g, 31, 13); g.beginPath(); g.moveTo(18, 31); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.08 + i * 0.14); g.quadraticCurveTo(18 + Math.cos(a - 0.2) * 19, 27 + Math.sin(a - 0.2) * 20, 18 + Math.cos(a) * 16, 27 + Math.sin(a) * 17); } g.closePath(); sh(g, lin(g, 0, 8, 0, 31, '#ffd8c8', '#f09a8a'), 2.2); for (let i = 1; i < 6; i++) { const a = Math.PI * (1.08 + i * 0.14); L(g, [[18, 30], [18 + Math.cos(a) * 14, 27 + Math.sin(a) * 15]], 1.4, '#c86a5e'); } },
    star(g) { sha(g, 30, 13, 0.18); g.save(); g.translate(18, 20); g.rotate(0.2); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 6 : 15; g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.86); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5.4; g.strokeStyle = K; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = '#ff9a3a'; g.stroke(); g.fillStyle = '#ff9a3a'; g.fill(); for (let i = 0; i < 5; i++) for (const q of [4, 8]) { const a = -Math.PI / 2 + i * Math.PI * 0.4; E(g, Math.cos(a) * q, Math.sin(a) * q * 0.86, 1); g.fillStyle = '#fff0c0'; g.fill(); } g.restore(); },
    drift(g) { sha(g, 30, 16); const b = [[2, 27], [12, 23], [24, 25], [34, 20]]; L(g, b, 11, K); L(g, [[14, 22], [18, 10]], 7, K); L(g, [[25, 24], [30, 13]], 6, K); L(g, b, 7.4, '#c8b89c'); L(g, [[14, 22], [18, 10]], 3.6, '#c8b89c'); L(g, [[25, 24], [30, 13]], 2.8, '#c8b89c'); L(g, [[4, 25.6], [12, 21.6], [23, 23.6]], 1.6, '#efe4cc'); L(g, [[8, 28], [16, 26.4]], 1, '#7a6a52'); },
    crab(g) { sha(g, 30, 12); for (const k of [-1, 1]) { for (const y of [22, 25, 28]) L(g, [[18 + k * 7, y - 2], [18 + k * 14, y + 1]], 2.6, K), L(g, [[18 + k * 7, y - 2], [18 + k * 13.4, y + 0.8]], 1.2, '#e8502e'); L(g, [[18 + k * 8, 20], [18 + k * 13, 13]], 4, K); L(g, [[18 + k * 8, 20], [18 + k * 13, 13]], 2, '#ff6a3e'); g.beginPath(); g.arc(18 + k * 13, 10, 4.6, k > 0 ? -0.9 : -1.6, k > 0 ? 4.4 : 3.8); g.lineTo(18 + k * 13, 10); g.closePath(); sh(g, '#ff6a3e', 1.8); L(g, [[18 + k * 3, 17], [18 + k * 3.6, 12]], 2, K); E(g, 18 + k * 3.6, 11, 2.6); sh(g, '#fff', 1.4); E(g, 18 + k * 3.4, 11.4, 1); g.fillStyle = K; g.fill(); } E(g, 18, 22, 10.4, 7); sh(g, lin(g, 0, 15, 0, 29, '#ff8a5a', '#d83e1e'), 2.2); g.beginPath(); g.arc(18, 22, 3.4, 0.3, 2.8); g.lineWidth = 1.4; g.strokeStyle = K; g.stroke(); },
    boat(g) { sha(g, 32, 17); P(g, [[0, 15], [36, 11], [30, 31], [7, 32]]); sh(g, lin(g, 0, 11, 0, 32, '#5aa8a0', '#2e6a68'), 2.2); P(g, [[4, 16.4], [32, 13.4], [29, 19], [7, 21]]); g.fillStyle = '#4a2c14'; g.fill(); L(g, [[5, 22], [31, 19]], 1.4, '#c8f0e4'); P(g, [[15, 23], [22, 22], [24, 29], [17, 30], [19, 26]]); g.fillStyle = '#180c06'; g.fill(); L(g, [[11, 21], [10, 31]], 1, '#1a4a48'); },
    fern(g) { sha(g, 32, 14); for (const [a, l] of [[-1.35, 17], [1.35, 17], [-0.85, 22], [0.85, 22], [-0.35, 25], [0.35, 25]]) { g.save(); g.translate(18, 31); g.rotate(a); g.beginPath(); g.moveTo(-1.4, 0); for (let i = 1; i <= 5; i++) { g.lineTo(-5.4 + i * 0.6, -l * i / 5.4 + 1); g.lineTo(-1.4, -l * i / 5.4 - 0.6); } g.lineTo(0, -l); for (let i = 5; i >= 1; i--) { g.lineTo(1.4, -l * i / 5.4 - 0.6); g.lineTo(5.4 - i * 0.6, -l * i / 5.4 + 1); } g.lineTo(1.4, 0); g.closePath(); sh(g, lin(g, 0, -l, 0, 0, '#a8ec62', '#38a03c'), 1); g.restore(); } },
    shroom(g) { sha(g, 33, 14); for (const [x, y, k, c] of [[13, 32, 1, '#3aa8c8'], [27, 33, 0.62, '#4ac8b8']]) { g.save(); g.translate(x, y); g.scale(k, k); P(g, [[-4, 0], [-3, -13], [3, -13], [4, 0]]); sh(g, '#f4ead0', 2); g.beginPath(); g.moveTo(-13, -11); g.quadraticCurveTo(-12, -28, 0, -28); g.quadraticCurveTo(12, -28, 13, -11); g.quadraticCurveTo(0, -7, -13, -11); g.closePath(); sh(g, c, 2.2); for (const [a, b, q] of [[-6, -17, 2.6], [3, -21, 2.8], [7.4, -14, 2]]) { E(g, a, b, q, q * 0.8); g.fillStyle = '#eafcff'; g.fill(); } g.restore(); } },
    idol(g) { sha(g, 33, 14); P(g, [[6, 32], [8, 6], [14, 1], [23, 1], [28, 6], [30, 32]]); sh(g, lin(g, 6, 0, 30, 0, '#a8a898', '#6a6c60'), 2.4); P(g, [[8, 11], [28, 11], [27, 15.4], [9, 15.4]]); g.fillStyle = '#4a4c44'; g.fill(); for (const k of [-1, 1]) { RB(g, 18 + k * 5 - 2.6, 14.4, 5.2, 4, 1); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 1; g.strokeStyle = K; g.stroke(); } P(g, [[16, 14], [20, 14], [21.4, 22], [14.6, 22]]); sh(g, '#8e9082', 1.4); RB(g, 11, 24.4, 14, 5, 1); sh(g, '#2a2420', 1.4); for (let i = 0; i < 4; i++) R(g, 12.4 + i * 3.2, 24.8, 2, 2.2, '#f0ead0'); E(g, 11, 3.4, 6, 3); g.fillStyle = '#6aa83e'; g.fill(); E(g, 27, 30, 5, 2.4); g.fill(); L(g, [[9, 5], [8, 13]], 1.8, '#5a9a34'); },
    bloom(g) { sha(g, 32, 13); for (const [a, c] of [[-1.1, '#2e8a34'], [1.1, '#2e8a34'], [-0.4, '#3fa03e'], [0.5, '#3fa03e']]) { g.save(); g.translate(18, 32); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-7, -11, 0, -20); g.quadraticCurveTo(7, -11, 0, 0); sh(g, c, 1.8); L(g, [[0, -2], [0, -16]], 1, 'rgba(210,255,160,0.7)'); g.restore(); } for (let i = 0; i < 5; i++) { g.save(); g.translate(18, 12); g.rotate(i * Math.PI * 0.4); E(g, 0, -6, 4, 6); sh(g, '#ffb02a', 1.6); g.restore(); } E(g, 18, 12, 3.4); sh(g, '#fff6c8', 1.5); },
    stump(g) { sha(g, 33, 15); P(g, [[4, 33], [8, 16], [28, 16], [33, 33], [25, 30], [18, 34], [11, 30]]); sh(g, lin(g, 4, 0, 32, 0, '#8a6236', '#54381a'), 2.2); E(g, 18, 15, 10.4, 5); sh(g, '#dcb478', 2); for (const r of [7, 4, 1.6]) { E(g, 18, 15, r, r * 0.46); g.lineWidth = 1; g.strokeStyle = '#a07640'; g.stroke(); } for (const [x, y] of [[8, 24], [27, 27]]) { E(g, x, y, 4.6, 2.6); g.fillStyle = '#6aa83e'; g.fill(); } g.beginPath(); g.arc(30, 24, 4, Math.PI, 0); g.closePath(); sh(g, '#e8c890', 1.5); },
    vent(g) { sha(g, 32, 16); P(g, [[2, 33], [11, 15], [25, 15], [34, 33]]); sh(g, lin(g, 2, 0, 34, 0, '#6e5a58', '#382a2c'), 2.2); E(g, 18, 15, 7.4, 3); sh(g, '#ff8a2a', 2); E(g, 18, 15.4, 4.4, 1.6); g.fillStyle = '#ffe27a'; g.fill(); L(g, [[13, 17], [11, 24], [13, 29]], 2, '#ff7a2a'); for (const [x, y, r, a] of [[17, 8, 5, 0.6], [21, 1, 6, 0.42], [15, -6, 6.6, 0.25]]) { E(g, x, y, r, r * 0.84); g.fillStyle = `rgba(190,176,174,${a})`; g.fill(); } },
    glass(g) { sha(g, 32, 14); for (const [x, w, h, a] of [[9, 7, 17, -0.25], [28, 7, 15, 0.3], [18, 10, 30, 0.02]]) { g.save(); g.translate(x, 32); g.rotate(a); P(g, [[-w / 2, 0], [-w / 2 - 1, -h * 0.7], [0, -h], [w / 2 + 1, -h * 0.72], [w / 2, 0]]); sh(g, lin(g, -w / 2, 0, w / 2, 0, '#6a5a8a', '#1e1830'), 2); P(g, [[-w / 2 + 1, -2], [-w / 2, -h * 0.68], [-0.6, -h + 3], [-1, -3]]); g.fillStyle = 'rgba(214,200,255,0.4)'; g.fill(); g.restore(); } },
    burnt(g) { sha(g, 33, 12); const t = [[18, 32], [17, 20], [19, 10], [16, 1]], b = [[[17.4, 20], [8, 13], [6, 5]], [[18.4, 14], [27, 9], [30, 1]], [[8, 13], [2, 12]]]; L(g, t, 9, K); b.forEach((q) => L(g, q, 5.4, K)); L(g, t, 5.4, '#4a3c3a'); b.forEach((q) => L(g, q, 2.6, '#4a3c3a')); L(g, [[16.4, 29], [15.8, 20], [17.4, 11]], 1.4, '#8a7672'); for (const [x, y] of [[19, 24], [18, 17], [25.4, 10]]) { E(g, x, y, 1.5); g.fillStyle = '#ff8a2a'; g.fill(); } },
    bones(g) { sha(g, 31, 14); for (const [x0, y0, x1, y1] of [[4, 21, 31, 31], [31, 21, 5, 31]]) { L(g, [[x0, y0], [x1, y1]], 6, K); for (const [x, y] of [[x0, y0], [x1, y1]]) for (const k of [-2, 2]) { E(g, x, y + k, 3.6); g.fillStyle = K; g.fill(); } L(g, [[x0, y0], [x1, y1]], 3, '#efe6d0'); for (const [x, y] of [[x0, y0], [x1, y1]]) for (const k of [-2, 2]) { E(g, x, y + k, 2.2); g.fillStyle = '#efe6d0'; g.fill(); } } g.beginPath(); g.moveTo(9, 15); g.quadraticCurveTo(9, 4, 18, 4); g.quadraticCurveTo(27, 4, 27, 15); g.lineTo(23, 18); g.lineTo(23, 23); g.lineTo(13, 23); g.lineTo(13, 18); g.closePath(); sh(g, lin(g, 0, 4, 0, 23, '#fffaf0', '#d0c4a8'), 2.2); for (const k of [-1, 1]) { E(g, 18 + k * 4.4, 13.6, 2.8, 3.2); g.fillStyle = K; g.fill(); } P(g, [[18, 16], [16.8, 18.6], [19.2, 18.6]]); g.fill(); for (const x of [16, 18, 20]) L(g, [[x, 20.6], [x, 22.6]], 0.9, K); },
    column(g) { sha(g, 33, 15); for (const [x, h] of [[8, 17], [28, 13], [15, 28], [23, 22]]) { P(g, [[x - 5, 32], [x - 5, 32 - h], [x + 5, 32 - h], [x + 5, 32]]); sh(g, lin(g, x - 5, 0, x + 5, 0, '#7e6c6e', '#3e3034'), 1.9); P(g, [[x - 5, 32 - h], [x - 2.6, 29 - h], [x + 2.6, 29 - h], [x + 5, 32 - h], [x + 2.6, 34.6 - h], [x - 2.6, 34.6 - h]]); sh(g, '#988688', 1.6); } L(g, [[19, 30], [19, 22]], 1.6, '#ff7a2a'); },
  };

  const post = (g, x, y0, y1, c, w = 6) => { R(g, x - w / 2 - 1, y0 - 1, w + 2, y1 - y0 + 2, K); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, ...c); g.fillRect(x - w / 2, y0, w, y1 - y0); };
  const FENCE = {
    quay(g, l, r) { if (l || r) { const a = l ? 0 : 18, b = r ? 36 : 18; for (const y of [15, 23]) { g.beginPath(); g.moveTo(a, y - 1); g.quadraticCurveTo((a + b) / 2, y + 5, b, y - 1); g.lineWidth = 4; g.strokeStyle = K; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#d8b06a'; g.stroke(); } } post(g, 18, 8, 32, ['#f4f0e4', '#b8b2a2'], 7); R(g, 14.5, 13, 7, 4, '#e8402e'); E(g, 18, 8, 5, 3); sh(g, '#e8402e', 1.8); },
    deck(g) { R(g, 0, 7, S, 8, K); R(g, 0, 8.4, S, 5.2, '#c8884a'); R(g, 0, 8.4, S, 1.4, '#eebc7c'); R(g, 0, 27, S, 6, K); R(g, 0, 28.2, S, 3.6, '#a86a32'); for (const x of [6, 18, 30]) { g.beginPath(); g.moveTo(x - 2, 15); g.quadraticCurveTo(x - 5, 21, x - 2, 27); g.lineTo(x + 2, 27); g.quadraticCurveTo(x + 5, 21, x + 2, 15); g.closePath(); sh(g, '#fff4dc', 1.6); } },
    bamboo(g, l, r) { for (const y of [15, 25]) { R(g, l ? 0 : 4, y - 3, (r ? 36 : 32) - (l ? 0 : 4), 6, K); R(g, l ? 0 : 5, y - 2, (r ? 36 : 31) - (l ? 0 : 5), 4, '#c8b44a'); } for (const x of [6, 18, 30]) { post(g, x, 5, 33, ['#e8d878', '#8a9a34'], 6.4); for (const y of [13, 22]) R(g, x - 3.8, y, 7.6, 1.6, '#5a6420'); E(g, x, 5, 3.4, 1.6); sh(g, '#f8eca8', 1.2); } for (const x of [6, 18, 30]) L(g, [[x - 3, 17], [x + 3, 14]], 1.6, '#a8703a'); },
    ash(g, l, r) { for (const y of [14, 25]) { R(g, l ? 0 : 5, y - 2.6, (r ? 36 : 31) - (l ? 0 : 5), 5.2, K); R(g, l ? 0 : 6, y - 1.4, (r ? 36 : 30) - (l ? 0 : 6), 2.8, '#7a5a56'); } for (const x of [7, 18, 29]) { P(g, [[x - 3, 33], [x - 3, 9], [x, 2], [x + 3, 9], [x + 3, 33]]); sh(g, lin(g, x - 3, 0, x + 3, 0, '#8a6a64', '#3a2a2c'), 1.6); } },
  };

  const PC = { a: 'coil', b: 'bollard', e: 'anchor', i: 'ring', n: 'net', k: 'sacks', c: 'cannon', o: 'balls', h: 'grate', s: 'sail', m: 'mop', M: 'mast', q: 'shell', t: 'star', d: 'drift', r: 'crab', B: 'boat', p: 'fern', u: 'shroom', I: 'idol', l: 'bloom', S: 'stump', v: 'vent', g: 'glass', T: 'burnt', x: 'bones', C: 'column' };

  function scene(map, floor, wall, fence, extra, shore) {
    const H = map.length, W = map[0].length, k = 2, c = cv(W * S * k, H * S * k), g = c.getContext('2d');
    const at = (x, y) => (map[y] || '')[x] || '/';
    const base = cv(W * S, H * S), z = base.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) FLOOR[at(x, y) === 'W' ? 'water' : typeof floor === 'function' ? floor(x, y) : floor](z, x, y);
    const id = z.getImageData(0, 0, base.width, base.height), r = rnd(77); for (let i = 0; i < id.data.length; i += 4) { const n = (r() - 0.5) * 9; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; } z.putImageData(id, 0, 0);
    g.scale(k, k); g.drawImage(base, 0, 0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 'W') {
      const px = x * S, py = y * S, dry = (a, b) => at(a, b) !== 'W' && map[b] && map[b][a];
      if (shore) {
        const foam = (x0, y0, dx, dy) => { for (const [o, q, c] of [[0, 9, '#efd394'], [7, 4, '#fffdf4'], [12, 2, 'rgba(255,255,255,0.6)']]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const v = Math.sin((x * 12 + y * 12 + i) * 1.05 + o) * 1.6 + o; g.lineTo(x0 + (dy ? i * 3 : v * dx), y0 + (dx ? i * 3 : v * dy)); } g.lineWidth = q; g.strokeStyle = c; g.stroke(); } };
        g.save(); g.beginPath(); g.rect(px, py, S, S); g.clip();
        if (dry(x, y - 1)) foam(px, py, 0, 1); if (dry(x, y + 1)) foam(px, py + S, 0, -1); if (dry(x - 1, y)) foam(px, py, 1, 0); if (dry(x + 1, y)) foam(px + S, py, -1, 0);
        g.restore(); continue;
      }
      if (dry(x, y - 1)) { R(g, px, py, S, 9, '#5a3a20'); for (let i = 0; i < 4; i++) { R(g, px + i * 9, py, 8, 9, i % 2 ? '#8a5c34' : '#7a4e2a'); } R(g, px, py + 9, S, 2, K); R(g, px, py + 11, S, 4, 'rgba(8,30,60,0.35)'); for (let i = 0; i < 4; i++) { E(g, px + 4 + i * 9, py + 13, 4, 1.4); g.fillStyle = 'rgba(235,250,255,0.75)'; g.fill(); } }
      for (const [d, bx] of [[-1, 0], [1, S - 4]]) if (dry(x + d, y)) { R(g, px + bx, py, 4, S, '#6a4426'); R(g, px + (d < 0 ? 4 : S - 5.4), py, 1.4, S, K); }
    }
    for (const k of [].concat(wall)) walls(g, W, H, (x, y) => at(x, y) === '/' && (!Array.isArray(wall) || (x < 5) === (k === 'quay')), k);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = at(x, y); g.save(); g.translate(x * S, y * S);
      if (PC[ch]) PROP[PC[ch]](g);
      else if (ch === 'f') FENCE[fence](g, 'fG'.includes(at(x - 1, y)), 'fG'.includes(at(x + 1, y)));
      g.restore();
    }
    extra(g, (x, y, fn) => { g.save(); g.translate(x * S, y * S); fn(g); g.restore(); });
    return c;
  }
  const hero = (g, helmet = true) => { E(g, 18, 33, 12, 3); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill(); g.save(); g.scale(0.75, 0.75); Sprites.drawFurball(g, 24, 44, Sprites.HERO, { helmet }); g.restore(); };

  const LIST = [
    ['Причал', 'Каменные плиты, синяя стена склада, сваи в воде', scene(['/////////////', '///a.n....k//', '//b.......i./', '/i....../....', '/.......///k.', '/b.ffff..n..b', 'WWWWWWWWWWWWW', 'WWWWWWWWWWWWW'], 'quay', 'quay', 'quay', (g, c) => { c(5, 3, hero); c(4, 3, (q) => T.drawFishCrate(q, 0, 0)); c(9, 2, (q) => T.drawCat(q, 0, 0, { t: 0 })); c(1, 5, () => {}); c(8, 4 - 1, () => {}); c(2, 4, (q) => T.drawCrate(q, 0, 0)); c(11, 3, (q) => T.drawBarrel(q, 0, 0, 0)); })],
    ['Корабль', 'Палуба из досок, тёмный борт, белые перила', scene(['/////////////', '/c.s..M..a.c/', '/............', '/..h....//.o/', '/.....m.//../', '/a......s..n/', '/ffff...ffff/', '/////////////'], 'deck', 'deck', 'deck', (g, c) => { c(3, 4, hero); c(5, 2, (q) => T.drawCrate(q, 0, 0)); c(9, 5, (q) => T.drawBarrel(q, 0, 0, 0)); c(10, 2, (q) => T.drawPlate(q, 0, 0, 0, 0, 'red')); })],
    ['Остров: берег', 'Светлый песок, обрывы с травой, обломки и ракушки', scene(['/////////////', '//q..B....r//', '/......t...d/', '/d....//....W', '/.t...//..qWW', '/..ffff...WWW', '//r.....tWWWW', '/////..WWWWWW'], 'sand', 'sand', 'bamboo', (g, c) => { c(4, 2, hero); c(8, 4, (q) => T.drawLog(q, 0, 0, false)); c(3, 4, (q) => T.drawCrate(q, 0, 0)); }, true)],
    ['Остров: джунгли', 'Тёмная земля в листьях, стена из лиан, древние идолы', scene(['/////////////', '//p.I..I.pS//', '/u.........l/', '/p..//......p', '/...//.Ip..l/', '/S......ffff/', '//lp.u...pu//', '/////////////'], 'jungle', 'jungle', 'bamboo', (g, c) => { c(6, 3, hero); c(8, 2, (q) => T.drawFlower(q, 0, 0, {})); c(3, 2, (q) => T.drawCrate(q, 0, 0)); })],
    ['Вулкан', 'Пепел с трещинами, стены из базальта, дымящие жерла', scene(['/////////////', '//v.g..C.T.//', '/T.........x/', '/..C....//..g', '/x......//v./', '/....ffff.../', '//g.v...C.T//', '/////////////'], 'ash', 'ash', 'ash', (g, c) => { const l = (x, y) => (y === 4 && x > 1 && x < 7 ? 'l' : '.'); for (let x = 2; x < 7; x++) T.drawLava(g, x * S, 4 * S, 0, l, x, 4); c(4, 2, hero); c(5, 3, (q) => T.drawFlower(q, 0, 0, { pot: true })); c(7, 2, (q) => T.drawChunk(q, 0, 0, 5)); })],
    ['С причала на корабль', 'Тут видно, где кончается одно и начинается другое', scene(['////WWW//////', '/k..WWW...c.a', '/b..WWW......', '/...WWW..h..s', '/i..WWW......', '/...WWW.o..M.', '/n.bWWW....m.', '////WWW//////'], (x) => (x < 5 ? 'quay' : 'deck'), ['quay', 'deck'], 'quay', (g, c) => { c(2, 3, hero); c(3, 4, (q) => T.drawCrate(q, 0, 0)); c(8, 2, (q) => T.drawPlate(q, 0, 0, 0, 0, 'red')); })],
  ];
  return { LIST, scene, PROP, FLOOR, WALL, FENCE };
})();
