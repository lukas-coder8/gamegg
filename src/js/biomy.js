window.Biomy = (() => {
  const S = 36, K = '#1e140c';
  const [sh, P, E, lin] = ['sh', 'P', 'E', 'lin'].map((k) => (...a) => Komiks.art[k](...a));
  const rnd = (s) => { let v = (s * 9301 + 49297) % 233280; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };
  const skins = {};
  const skin = (kind) => { if (!skins[kind]) { const t = cv(720, 720); WALL[kind].body(t.getContext('2d'), 720, 720); skins[kind] = t; } return skins[kind]; };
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
    bridge(g, x, y) {
      const px = x * S, py = y * S;
      for (let i = 0; i < 3; i++) {
        const n = x * 3 + i, r = rnd(n * 53 + Math.floor((y + n % 3) / 3) * 97 + 11), ox = px + i * 12;
        R(g, ox, py, 12, S, ['#efd6a2', '#e8cc92', '#f4dfb2'][Math.floor(r() * 3)]); R(g, ox, py, 1.2, S, 'rgba(255,255,255,0.6)'); R(g, ox + 10.8, py, 1.2, S, '#8a6434');
        const q = rnd(n * 31 + y * 71 + 5); for (let k = 0; k < 3; k++) R(g, ox + 2.4 + q() * 6.6, py + q() * 24, 1, 5 + q() * 8, 'rgba(176,124,60,0.32)');
        if ((y + n) % 3 === 0) { R(g, ox, py, 11, 1.2, '#8a6434'); for (const a of [3, 7.4]) for (const b of [4, -4.6]) { E(g, ox + a, py + (b > 0 ? b : 0), 0.9, 0.9); if (b > 0) { g.fillStyle = '#c8922c'; g.fill(); } } }
      }
      R(g, px + (Math.abs(x * 7 + y * 5) % 24), py, 7, S, 'rgba(255,255,255,0.13)');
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
    bridge: { dark: '#2a0c08', face: ['#a8741c', '#6a2016'], body(g, w, h) { const r = rnd(4); R(g, 0, 0, w, h, '#8e3022'); for (let i = 0; i < w * h / 90; i++) R(g, r() * w, r() * h, 8 + r() * 16, 1, r() < 0.5 ? 'rgba(255,170,120,0.16)' : 'rgba(50,8,4,0.22)'); for (let y = 0; y < h; y += 36) for (let x = 0; x < w; x += 36) { R(g, x, y, 36, 36, (x + y) / 36 % 2 ? 'rgba(255,150,100,0.05)' : 'rgba(40,0,0,0.07)'); R(g, x, y, 1.4, 36, '#5a1a10'); R(g, x + 1.4, y, 1, 36, 'rgba(255,190,140,0.25)'); R(g, x, y, 36, 1.4, '#5a1a10'); RB(g, x + 6.5, y + 6.5, 23, 23, 3); g.lineWidth = 1.2; g.strokeStyle = '#c08a34'; g.stroke(); R(g, x + 8, y + 29.6, 20, 0.9, 'rgba(50,8,4,0.5)'); } } },
    sand: { dark: '#5a3a1c', face: ['#c08a50', '#94602e'], body(g, w, h) { const r = rnd(5); R(g, 0, 0, w, h, '#7cb848'); for (let i = 0; i < w * h / 26; i++) { E(g, r() * w, r() * h, 2 + r() * 3, 1.2 + r() * 1.6); g.fillStyle = ['#8ccc54', '#6aa63c', '#a4dc68'][Math.floor(r() * 3)]; g.fill(); } } },
    jungle: { dark: '#0a2410', face: ['#1a5226', '#0e3618'], body(g, w, h) { const r = rnd(8); R(g, 0, 0, w, h, '#1c5a2c'); for (let i = 0; i < w * h / 60; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 6 + r() * 6; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.5, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.5, 0, 0); g.fillStyle = ['#2a7a3a', '#247034', '#38923e', '#4aa844'][Math.floor(r() * 4)]; g.fill(); g.lineWidth = 0.7; g.strokeStyle = 'rgba(6,34,12,0.7)'; g.stroke(); g.restore(); } } },
    ash: { dark: '#120a0a', face: ['#3a2a2c', '#201618'], body(g, w, h) { const r = rnd(6); R(g, 0, 0, w, h, '#453538'); for (let y = -4; y < h + 12; y += 11) for (let x = (Math.round(y / 11) % 2) * 7 - 7; x < w + 12; x += 14) { const c = ['#4e3e42', '#443438', '#584648', '#3c2e32'][Math.floor(r() * 4)]; P(g, [[x, y - 6], [x + 6.4, y - 3], [x + 6.4, y + 4], [x, y + 7], [x - 6.4, y + 4], [x - 6.4, y - 3]]); g.fillStyle = c; g.fill(); g.lineWidth = 1.2; g.strokeStyle = r() < 0.09 ? '#ff7a2a' : '#241a1c'; g.stroke(); L(g, [[x - 5, y - 3], [x, y - 5.4], [x + 5, y - 3]], 0.9, 'rgba(255,230,220,0.18)'); } } },
  };

  function walls(g, W, H, isWall, kind) {
    const w = W * S, h = H * S, def = WALL[kind], m = cv(w, h), q = m.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isWall(x, y)) q.fillRect(x * S, y * S, S, S);
    if (kind === 'jungle' || kind === 'sand') for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!isWall(x, y)) continue;
      for (let i = 0; i < 3; i++) for (const [dx, dy, a, b] of [[0, -1, x * S + 6 + i * 12, y * S], [0, 1, x * S + 6 + i * 12, y * S + S], [-1, 0, x * S, y * S + 6 + i * 12], [1, 0, x * S + S, y * S + 6 + i * 12]]) if (!isWall(x + dx, y + dy)) { q.beginPath(); q.arc(a - dx * 3, b - dy * 3, 5.4, 0, 7); q.fill(); }
    }
    const fill = (c) => { const n = cv(w, h), z = n.getContext('2d'); z.drawImage(m, 0, 0); z.globalCompositeOperation = 'source-in'; if (typeof c === 'string') { z.fillStyle = c; z.fillRect(0, 0, w, h); } else { z.fillStyle = z.createPattern(skin(kind), 'repeat'); z.fillRect(0, 0, w, h); } return n; };
    const dep = kind === 'jungle' ? 5 : kind === 'sand' ? 7 : 11;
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
    chart(g) { sha(g, 33, 17); for (const x of [5, 27]) { P(g, [[x, 20], [x + 4, 20], [x + 3.4, 33], [x + 0.6, 33]]); sh(g, '#7a3c1c', 1.8); } P(g, [[4, 5], [32, 5], [36, 22], [0, 22]]); sh(g, lin(g, 0, 5, 0, 22, '#b86a34', '#8a4620'), 2.2); R(g, 0.6, 22, 34.8, 3.4, '#5e2a12'); g.lineWidth = 1.6; g.strokeStyle = K; g.strokeRect(0.2, 22, 35.6, 3.6); P(g, [[6.4, 7], [29.6, 7], [32, 20], [4, 20]]); sh(g, '#fbeec4', 1.4); g.beginPath(); g.moveTo(9, 18); g.quadraticCurveTo(8, 11, 14, 10.4); g.quadraticCurveTo(20, 10, 18, 14); g.quadraticCurveTo(16, 18.6, 9, 18); g.fillStyle = '#8cc65a'; g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#4a7a2c'; g.stroke(); E(g, 26, 10.6, 2.6, 1.7); g.fillStyle = '#8cc65a'; g.fill(); g.stroke(); for (const [x, y] of [[18.6, 16.6], [21, 15], [23, 13.4]]) R(g, x, y, 1.6, 1.2, '#c8341e'); L(g, [[24.6, 15], [28.4, 18.6]], 1.6, '#d8281a'); L(g, [[28.4, 15], [24.6, 18.6]], 1.6, '#d8281a'); L(g, [[11, 3], [7.6, 13]], 3, K); L(g, [[11, 3], [15, 12]], 3, K); L(g, [[11, 3], [7.6, 13]], 1.3, '#ffd84a'); L(g, [[11, 3], [15, 12]], 1.3, '#ffd84a'); E(g, 11, 2.4, 2); sh(g, '#ffd84a', 1.2); },
    compass(g) { sha(g, 33, 12); P(g, [[9, 33], [12, 18], [24, 18], [27, 33]]); sh(g, lin(g, 9, 0, 27, 0, '#b8602e', '#6a2c12'), 2.2); RB(g, 7, 30, 22, 4, 1.4); sh(g, '#e8b83e', 1.6); for (const k of [-1, 1]) { E(g, 18 + k * 13.4, 15, 3.6); sh(g, k < 0 ? '#e8402e' : '#3fae4a', 1.7); E(g, 17 + k * 13.4, 13.8, 1.1); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); } E(g, 18, 13, 11, 9); sh(g, lin(g, 7, 4, 29, 22, '#ffe48a', '#b87a16'), 2.2); E(g, 18, 12.6, 8, 6.4); sh(g, '#fffdf0', 1.4); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(g, [[18 + Math.cos(a) * 6, 12.6 + Math.sin(a) * 4.8], [18 + Math.cos(a) * 7, 12.6 + Math.sin(a) * 5.6]], 0.9, K); } P(g, [[21.6, 8.4], [19.6, 13.6], [16.6, 11.8]]); g.fillStyle = '#d8281a'; g.fill(); P(g, [[14.4, 16.8], [19.6, 13.6], [16.6, 11.8]]); g.fillStyle = '#2c4a78'; g.fill(); },
    globe(g) { sha(g, 33, 12); for (const x of [10, 26]) L(g, [[18, 26], [x, 33]], 4.4, K), L(g, [[18, 26], [x, 33]], 2, '#a8562a'); L(g, [[18, 22], [18, 28]], 4.4, K); L(g, [[18, 22], [18, 28]], 2, '#ffd84a'); g.beginPath(); g.arc(18, 13, 13, -1.9, 1.9, false); g.lineWidth = 4.4; g.strokeStyle = K; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = '#f0c040'; g.stroke(); E(g, 18, 13, 10.6); sh(g, lin(g, 8, 3, 28, 24, '#6cc4f0', '#1e6aa8'), 2); g.save(); E(g, 18, 13, 9.8); g.clip(); for (const q of [[[8, 6], [16, 3], [18, 8], [13, 12], [14, 17], [10, 18], [8, 12]], [[20, 10], [28, 7], [29, 14], [24, 19], [21, 15]]]) { P(g, q); g.fillStyle = '#86c84e'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = '#3e7a28'; g.stroke(); } g.restore(); E(g, 14, 7.6, 3, 1.8); g.fillStyle = 'rgba(255,255,255,0.65)'; g.fill(); },
    lantern(g) { sha(g, 33, 10); RB(g, 9, 29, 18, 4, 1.4); sh(g, '#e8b83e', 1.8); const q = g.createRadialGradient(18, 17, 2, 18, 17, 19); q.addColorStop(0, 'rgba(255,220,110,0.6)'); q.addColorStop(1, 'rgba(255,220,110,0)'); g.fillStyle = q; g.fillRect(-2, -3, 40, 40); P(g, [[11, 29], [8.6, 11], [27.4, 11], [25, 29]]); sh(g, lin(g, 0, 11, 0, 29, '#fff6c0', '#ffb63a'), 2); g.beginPath(); g.moveTo(18, 15); g.quadraticCurveTo(24, 22, 18, 26); g.quadraticCurveTo(12, 22, 18, 15); g.fillStyle = '#ff7a1e'; g.fill(); g.beginPath(); g.moveTo(18, 19); g.quadraticCurveTo(21, 23, 18, 25.6); g.quadraticCurveTo(15, 23, 18, 19); g.fillStyle = '#fffbd8'; g.fill(); for (const [a, b] of [[14.6, 14], [21.4, 22]]) L(g, [[a, 11.6], [b === 14 ? 15.4 : 20.6, 28.4]], 1.6, '#a86c10'); P(g, [[6.4, 11], [13, 3.6], [23, 3.6], [29.6, 11]]); sh(g, lin(g, 6, 0, 30, 0, '#ffe07a', '#b87a16'), 2); E(g, 18, 1.6, 3.2); g.lineWidth = 3.6; g.strokeStyle = K; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#ffd84a'; g.stroke(); },
    scrolls(g) { sha(g, 33, 12); P(g, [[8, 17], [28, 17], [25.4, 33], [10.6, 33]]); for (const [x0, x1, y, c] of [[12, 7, -1, '#fbeec4'], [18, 18, -5, '#f4dca0'], [23, 30, 1, '#fff6da']]) { L(g, [[x0, 20], [x1, y + 4]], 9, K); L(g, [[x0, 20], [x1, y + 4]], 5.8, c); E(g, x1, y + 3, 2.9, 2.1); sh(g, '#d8b478', 1.2); L(g, [[(x0 + x1) / 2 - 3, y / 2 + 11.4], [(x0 + x1) / 2 + 3, y / 2 + 11.4]], 2, '#d8281a'); } P(g, [[8, 17], [28, 17], [25.4, 33], [10.6, 33]]); sh(g, lin(g, 8, 0, 28, 0, '#b8602e', '#6a2c12'), 2.2); for (const y of [18.4, 28]) { R(g, y < 20 ? 8.6 : 10.4, y, y < 20 ? 18.8 : 15.2, 2.4, '#f0c040'); } },
    chest(g) { sha(g, 33, 16); RB(g, 3, 17, 30, 15, 2); sh(g, lin(g, 0, 17, 0, 32, '#a8562a', '#6a2c12'), 2.2); g.beginPath(); g.moveTo(2, 18); g.quadraticCurveTo(3, 5, 12, 5); g.lineTo(24, 5); g.quadraticCurveTo(33, 5, 34, 18); g.closePath(); sh(g, lin(g, 0, 5, 0, 18, '#c8703a', '#8a4020'), 2.2); for (const x of [7, 25.6]) { R(g, x - 0.8, 6.4, 5, 25, K); R(g, x, 6.8, 3.4, 24.6, '#f0c040'); R(g, x, 6.8, 1, 24.6, '#fff0a8'); } R(g, 2.6, 16, 30.8, 3, '#f0c040'); R(g, 2.6, 19, 30.8, 1, K); RB(g, 14, 14.6, 8, 9, 2); sh(g, '#ffd84a', 1.8); E(g, 18, 18.4, 1.4); g.fillStyle = K; g.fill(); R(g, 17.4, 18.6, 1.2, 3, K); },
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
  const flat = (g, k, ys, h, c) => { const a = k.l ? 0 : 18, b = k.r ? S : 18; if (a === b) return; for (const y of ys) { R(g, a, y - h / 2 - 1.2, b - a, h + 2.4, K); R(g, a, y - h / 2, b - a, h, c[0]); R(g, a, y - h / 2, b - a, 1.2, c[1]); } };
  const tall = (g, k, xs, w, c) => { const a = k.u ? -3 : 14, b = k.d ? S + 3 : 24; if (!k.u && !k.d) return; for (const x of xs) { R(g, x - w / 2 - 1.2, a, w + 2.4, b - a, K); R(g, x - w / 2, a, w, b - a, c[0]); R(g, x - w / 2, a, 1.2, b - a, c[1]); } };
  const FENCE = {
    quay(g, k) {
      const line = (a, b) => { for (const [w, c] of [[4, K], [2, '#d8b06a']]) { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (a[1] === b[1] ? 3 : 0), ...b); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'butt'; g.stroke(); } };
      if (k.u) for (const x of [15, 21]) line([x, -4], [x, 14]);
      for (const y of [15, 23]) { if (k.l) line([0, y + 2], [18, y - 1]); if (k.r) line([18, y - 1], [S, y + 2]); }
      post(g, 18, 8, 32, ['#f4f0e4', '#b8b2a2'], 7); R(g, 14.5, 13, 7, 4, '#e8402e'); E(g, 18, 8, 5, 3); sh(g, '#e8402e', 1.8);
      if (k.d) for (const x of [15, 21]) line([x, 30], [x, S + 3]);
    },
    deck(g, k) {
      const bal = (x) => { g.beginPath(); g.moveTo(x - 2, 13); g.quadraticCurveTo(x - 5, 20, x - 2, 27); g.lineTo(x + 2, 27); g.quadraticCurveTo(x + 5, 20, x + 2, 13); g.closePath(); sh(g, '#fff4dc', 1.6); };
      if (k.l) for (const x of [1.5, 9.5]) bal(x); if (k.r) for (const x of [26.5, 34.5]) bal(x);
      flat(g, k, [29], 4, ['#a86a32', '#c88a4a']); flat(g, k, [10.5], 5.4, ['#c8884a', '#eebc7c']);
      if ((k.l || k.r) && !k.u && !k.d) { bal(18); flat(g, k, [10.5], 5.4, ['#c8884a', '#eebc7c']); if (k.l && k.r) return; }
      tall(g, k, [18], 8, ['#c8884a', '#eebc7c']);
      if ((k.u || k.d) && !(k.l || k.r) && k.u && k.d) return;
      post(g, 18, 6, 32, ['#d89a58', '#8a5426'], 8); E(g, 18, 6, 5.4, 3.4); sh(g, '#eebc7c', 1.8);
    },
    bridge(g, k) {
      const c = ['#eebc3a', '#fff2a6'], spin = (x) => { for (const [w, q] of [[3.4, K], [1.5, '#f6cf5a']]) L(g, [[x, 13], [x, 29]], w, q); E(g, x, 21, 2.8, 3.2); sh(g, '#f6cf5a', 1.2); };
      if (k.l) for (const x of [2, 10]) spin(x); if (k.r) for (const x of [26, 34]) spin(x);
      flat(g, k, [29.4], 3, ['#c88c1e', '#f0c850']); flat(g, k, [11], 5, c);
      if (k.l || k.r) { R(g, k.l ? 0 : 18, 12.4, (k.l ? 18 : 0) + (k.r ? 18 : 0), 1.2, '#a86c10'); }
      tall(g, k, [18], 7, c); if (k.u && k.d && !k.l && !k.r) return;
      post(g, 18, 8, 32, ['#ffe68a', '#a8680e'], 7); R(g, 14, 14, 8, 2, '#a8680e'); R(g, 14, 27, 8, 2, '#a8680e'); E(g, 18, 6, 5.4); sh(g, lin(g, 13, 1, 23, 11, '#fff6b8', '#d89a1e'), 1.8); E(g, 16.4, 4.2, 1.5, 1.2); g.fillStyle = '#fffef0'; g.fill();
    },
    bamboo(g, k) {
      const c = ['#c8b44a', '#eee09a'], pole = (x) => { post(g, x, 5, 33, ['#e8d878', '#8a9a34'], 6.4); for (const y of [13, 22]) R(g, x - 3.8, y, 7.6, 1.6, '#5a6420'); E(g, x, 5, 3.4, 1.6); sh(g, '#f8eca8', 1.2); };
      if (k.u) tall(g, { u: 1 }, [14.4, 21.6], 4.6, c); flat(g, k, [15, 25], 4, c);
      if (k.l) pole(6); if (k.r) pole(30); if (k.d) tall(g, { d: 1 }, [14.4, 21.6], 4.6, c); pole(18);
    },
    ash(g, k) {
      const c = ['#7a5a56', '#a08078'], pike = (x) => { P(g, [[x - 3, 33], [x - 3, 9], [x, 2], [x + 3, 9], [x + 3, 33]]); sh(g, lin(g, x - 3, 0, x + 3, 0, '#9a7a74', '#3a2a2c'), 1.6); };
      if (k.u) tall(g, { u: 1 }, [14.4, 21.6], 3.4, c); flat(g, k, [14, 25], 2.8, c);
      if (k.l) pike(6); if (k.r) pike(30); if (k.d) tall(g, { d: 1 }, [14.4, 21.6], 3.4, c); pike(18);
    },
  };
  FENCE.sand = FENCE.jungle = FENCE.bamboo;

  const SETS = {
    quay: { Y: ['bollard', 'ring', 'sacks', 'anchor'], '*': ['net', 'coil'] },
    deck: { Y: ['cannon', 'balls', 'mast', 'grate'], '*': ['sail', 'mop', 'coil', 'net'] },
    bridge: { Y: ['chart', 'compass', 'chart', 'chest'], '*': ['globe', 'scrolls', 'lantern'] },
    sand: { Y: ['drift', 'boat', 'shell'], '*': ['star', 'crab', 'shell'] },
    jungle: { Y: ['idol', 'stump', 'fern', 'shroom'], '*': ['bloom', 'fern', 'shroom'] },
    ash: { Y: ['vent', 'glass', 'burnt', 'column'], '*': ['bones', 'column'] },
  };

  function prop(g, px, py, kind, ch, h) {
    const list = SETS[kind][ch];
    g.save(); g.translate(px, py); PROP[list[(h >> 5) % list.length]](g); g.restore();
  }

  function lip(g, x, y, low) {
    const px = x * S, py = y * S;
    if (low(x, y + 1)) { R(g, px, py + S - 2, S, 2, '#f0c040'); R(g, px, py + S, S, 5, '#8a4a22'); R(g, px, py + S, S, 1, K); R(g, px, py + S + 5, S, 1.2, K); R(g, px, py + S + 6.2, S, 4, 'rgba(0,0,0,0.22)'); }
    if (low(x, y - 1)) { R(g, px, py - 1.2, S, 1.2, K); R(g, px, py, S, 2, '#f0c040'); }
    for (const [d, a, b] of [[-1, 0, -1.2], [1, S - 2, S]]) if (low(x + d, y)) { R(g, px + a, py, 2, S, '#f0c040'); R(g, px + b, py, 1.2, S + (low(x, y + 1) ? 5 : 0), K); if (d > 0) R(g, px + S + 1.2, py, 3, S, 'rgba(0,0,0,0.18)'); }
  }

  function water(g, x, y, dry, kindOf) {
    const px = x * S, py = y * S;
    g.save(); g.beginPath(); g.rect(px, py, S, S); g.clip(); FLOOR.water(g, x, y); g.restore();
    const soft = (a, b) => dry(a, b) && 'sand jungle'.includes(kindOf(a, b));
    const around = [[x, y - 1], [x, y + 1], [x - 1, y], [x + 1, y]];
    if (around.every(([a, b]) => dry(a, b)) && around.some(([a, b]) => soft(a, b))) {
      const sand = around.some(([a, b]) => kindOf(a, b) === 'sand');
      R(g, px, py, S, 5, sand ? '#b98f55' : '#5a4028'); R(g, px, py + 5, S, 1.4, K); R(g, px, py + 6.4, S, 3, 'rgba(8,30,60,0.3)');
      for (const [bx, by, w, h] of [[px, py + S - 3, S, 3], [px, py, 3, S], [px + S - 3, py, 3, S]]) R(g, bx, by, w, h, sand ? '#d3ab6c' : '#7a5836');
      R(g, px + 3, py + S - 4.2, S - 6, 1.2, K); R(g, px + 3, py + 5, 1.2, S - 9, K); R(g, px + S - 4.2, py + 5, 1.2, S - 9, K);
      return;
    }
    const foam = (x0, y0, dx, dy, c0) => { for (const [o, q, c] of [[0, 9, c0], [7, 4, '#fffdf4'], [12, 2, 'rgba(255,255,255,0.6)']]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const v = Math.sin((x * 12 + y * 12 + i) * 1.05 + o) * 1.6 + o; g.lineTo(x0 + (dy ? i * 3 : v * dx), y0 + (dx ? i * 3 : v * dy)); } g.lineWidth = q; g.strokeStyle = c; g.stroke(); } };
    g.save(); g.beginPath(); g.rect(px, py, S, S); g.clip();
    for (const [a, b, x0, y0, dx, dy] of [[x, y - 1, px, py, 0, 1], [x, y + 1, px, py + S, 0, -1], [x - 1, y, px, py, 1, 0], [x + 1, y, px + S, py, -1, 0]]) if (soft(a, b)) foam(x0, y0, dx, dy, kindOf(a, b) === 'sand' ? '#efd394' : '#8a6a42');
    if (dry(x, y - 1) && !soft(x, y - 1)) { R(g, px, py, S, 9, '#5a3a20'); for (let i = 0; i < 4; i++) R(g, px + i * 9, py, 8, 9, i % 2 ? '#8a5c34' : '#7a4e2a'); R(g, px, py + 9, S, 2, K); R(g, px, py + 11, S, 4, 'rgba(8,30,60,0.35)'); for (let i = 0; i < 4; i++) { E(g, px + 4 + i * 9, py + 13, 4, 1.4); g.fillStyle = 'rgba(235,250,255,0.75)'; g.fill(); } }
    if (dry(x, y + 1) && !soft(x, y + 1)) { R(g, px, py + S - 4, S, 4, '#6a4426'); R(g, px, py + S - 5.4, S, 1.4, K); }
    for (const [d, bx] of [[-1, 0], [1, S - 4]]) if (dry(x + d, y) && !soft(x + d, y)) { R(g, px + bx, py, 4, S, '#6a4426'); R(g, px + (d < 0 ? 4 : S - 5.4), py, 1.4, S, K); }
    g.restore();
  }

  let sea = null;
  function seaTile(v) {
    if (!sea) sea = [0, 1, 2, 3].map((i) => { const c = cv(S, S); FLOOR.water(c.getContext('2d'), 0, 0); const n = cv(S, S), q = n.getContext('2d'); q.translate(-i * S, 0); FLOOR.water(q, i, 0); return n; });
    return sea[v];
  }

  return { FLOOR, walls, prop, water, lip, seaTile, fence: (g, px, py, link, kind) => { g.save(); g.translate(px, py); FENCE[kind](g, link); g.restore(); }, has: (kind) => !!FENCE[kind] };
})();
