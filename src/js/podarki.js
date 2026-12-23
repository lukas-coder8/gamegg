window.Podarki = (function () {
  const K = '#1e140c', TAU = Math.PI * 2;
  const LIST = {
    lug: { name: 'Каска', from: 'от Деда Кайло' },
    kar: { name: 'Лампочка', from: 'от Искорки' },
    tur: { name: 'Перчатки', from: 'от Тёти Розетки' },
    tok: { name: 'Подзорная труба', from: 'от Мигалыча' },
    por: { name: 'Дудка', from: 'от Боцмана Свистуна' },
    ost: { name: 'Зубастик', from: 'от Бабули Лианы' },
    vul: { name: 'Шапка', from: 'от родных' },
  };

  function sh(g, fill, lw = 4) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (lw) { g.strokeStyle = K; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  function lin(g, x0, y0, x1, y1, ...c) {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k));
    return q;
  }

  function bulb(g, dark) {
    if (!dark) {
      const q = g.createRadialGradient(64, 50, 8, 64, 50, 60);
      q.addColorStop(0, 'rgba(255,240,130,0.95)');
      q.addColorStop(1, 'rgba(255,220,80,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
    }
    g.beginPath();
    g.moveTo(50, 84);
    g.bezierCurveTo(50, 70, 32, 66, 32, 45);
    g.bezierCurveTo(32, 4, 96, 4, 96, 45);
    g.bezierCurveTo(96, 66, 78, 70, 78, 84);
    g.closePath();
    sh(g, lin(g, 36, 16, 92, 80, '#fffde8', '#ffe870', '#f0b428'), 5);
    g.beginPath(); g.moveTo(56, 82); g.lineTo(52, 54); g.lineTo(60, 60); g.lineTo(64, 52); g.lineTo(68, 60); g.lineTo(76, 54); g.lineTo(72, 82);
    sh(g, null, 6);
    g.strokeStyle = '#ff8a1c'; g.lineWidth = 2.6; g.stroke();
    g.beginPath(); g.ellipse(47, 35, 6, 11, 0.5, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
    for (const [y, w] of [[84, 34], [94, 32], [104, 26]]) { g.beginPath(); g.roundRect(64 - w / 2, y, w, 11, 5); sh(g, lin(g, 48, 0, 82, 0, '#c8d0d8', '#8a94a0', '#56606c'), 4); }
    g.beginPath(); g.roundRect(56, 114, 16, 7, 3); sh(g, '#3a3f48', 3.5);
  }

  function glove(g, x, y, a, k) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(k, 1);
    const F = lin(g, -24, -40, 24, 40, '#ff9a7c', '#ff5a3c', '#c8341e');
    g.beginPath();
    g.moveTo(-17, 34);
    g.lineTo(-20, -6);
    g.lineTo(-20, -30); g.quadraticCurveTo(-15, -40, -10, -30); g.lineTo(-9, -14);
    g.lineTo(-8, -40); g.quadraticCurveTo(-2, -50, 4, -40); g.lineTo(4, -14);
    g.lineTo(7, -34); g.quadraticCurveTo(13, -43, 18, -33); g.lineTo(18, -4);
    g.lineTo(28, -16); g.quadraticCurveTo(38, -18, 36, -8);
    g.lineTo(19, 16);
    g.lineTo(18, 34);
    g.closePath();
    sh(g, F, 5);
    g.beginPath(); g.moveTo(-13, -26); g.lineTo(-13, -8); g.moveTo(-2, -38); g.lineTo(-2, -18);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.roundRect(-23, 30, 46, 14, 6); sh(g, lin(g, -22, 0, 22, 0, '#ffb09a', '#ff7050', '#d8462c'), 5);
    g.restore();
  }

  const DRAW = {
    lug: (g) => Komiks.hat(g, 64, 80, 1.42, -0.06, 'off'),
    kar: bulb,
    tur: (g) => { glove(g, 84, 66, 0.2, 1); glove(g, 44, 70, -0.2, -1); },
    tok(g) {
      g.save(); g.translate(18, 86); g.rotate(-0.55);
      for (const [x, r, l, c] of [[0, 14, 36, '#e8b040'], [32, 19, 38, '#8a5428'], [66, 24, 34, '#e8b040']]) { g.beginPath(); g.roundRect(x, -r, l, r * 2, 5); sh(g, lin(g, 0, -r, 0, r, '#fff0b0', c, '#5a3410'), 5); }
      g.beginPath(); g.ellipse(100, 0, 7, 20, 0, 0, TAU); sh(g, '#bfe8ff', 4); g.restore();
    },
    por(g) {
      g.beginPath(); g.moveTo(30, 64); g.bezierCurveTo(6, 20, 66, -8, 92, 20); g.bezierCurveTo(112, 42, 104, 60, 96, 68); g.strokeStyle = K; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#e83a2c'; g.lineWidth = 5; g.stroke();
      g.save(); g.translate(20, 74); g.rotate(0.16); g.beginPath(); g.roundRect(0, -9, 66, 17, 7); sh(g, lin(g, 0, -9, 0, 8, '#fff6b0', '#f0b428', '#a86c10'), 5); g.beginPath(); g.arc(74, 8, 20, 0, TAU); sh(g, lin(g, 60, -10, 88, 28, '#fff6b0', '#f0b428', '#a86c10'), 5); g.beginPath(); g.ellipse(66, -8, 8, 4.5, 0, 0, TAU); sh(g, K, 0); g.beginPath(); g.ellipse(67, 2, 5, 8, 0.5, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); g.restore();
    },
    ost(g) {
      const pts = (a) => { g.beginPath(); a.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(64, 80); g.quadraticCurveTo(64 + k * 22, 56, 64 + k * 46, 68); g.quadraticCurveTo(64 + k * 26, 86, 64, 80); g.closePath(); sh(g, lin(g, 0, 58, 0, 86, '#8ad84a', '#2f8a34'), 4.4); }
      g.beginPath(); g.moveTo(64, 84); g.lineTo(64, 60); g.strokeStyle = K; g.lineWidth = 13; g.stroke(); g.strokeStyle = '#4aa83a'; g.lineWidth = 6; g.stroke();
      pts([[26, 38], [36, 47], [46, 38], [56, 48], [66, 38], [76, 48], [86, 38], [94, 47], [102, 36], [92, 62], [64, 70], [36, 62]]); sh(g, lin(g, 0, 36, 0, 70, '#ff7ac8', '#c42a8a'), 5);
      pts([[26, 32], [32, 14], [48, 5], [80, 5], [96, 14], [102, 30], [93, 24], [85, 34], [75, 24], [65, 34], [55, 24], [45, 34], [35, 24]]); sh(g, lin(g, 0, 5, 0, 34, '#ff9ad8', '#e03aa0'), 5);
      for (const x of [51, 77]) { g.beginPath(); g.arc(x, 13, 6, 0, TAU); sh(g, '#ffffff', 3); g.beginPath(); g.arc(x, 14, 2.6, 0, TAU); sh(g, K, 0); }
      pts([[34, 88], [94, 88], [86, 122], [42, 122]]); sh(g, lin(g, 34, 0, 94, 0, '#f0a060', '#c8662e', '#8a3c16'), 5); g.beginPath(); g.roundRect(28, 78, 72, 14, 5); sh(g, lin(g, 28, 0, 100, 0, '#f8b478', '#d87a3c', '#9a4a1e'), 5);
    },
    vul(g) {
      g.beginPath(); g.moveTo(24, 86); g.bezierCurveTo(20, 26, 108, 26, 104, 86); g.closePath(); sh(g, lin(g, 24, 30, 104, 90, '#ff9ac8', '#ec6aa8', '#a8306a'), 5); g.save(); g.clip(); g.strokeStyle = '#3b86dc'; g.lineWidth = 11; g.beginPath(); for (let x = 16; x < 116; x += 20) { g.lineTo(x, 70); g.lineTo(x + 10, 57); } g.stroke(); g.restore();
      g.beginPath(); g.roundRect(16, 80, 96, 26, 11); sh(g, lin(g, 0, 80, 0, 106, '#fff6e8', '#e0d0b8'), 5); g.strokeStyle = 'rgba(120,90,60,0.55)'; g.lineWidth = 3; for (let x = 28; x < 106; x += 11) { g.beginPath(); g.moveTo(x, 85); g.lineTo(x, 101); g.stroke(); }
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(64 + Math.cos(i * 0.7) * 11, 28 + Math.sin(i * 0.7) * 10, 9, 0, TAU); sh(g, null, 6); } for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(64 + Math.cos(i * 0.7) * 11, 28 + Math.sin(i * 0.7) * 10, 8.5, 0, TAU); sh(g, i % 2 ? '#ffffff' : '#dcecff', 0); }
    },
  };

  const cache = {};
  function icon(key, got) {
    const id = key + (got ? 1 : 0);
    if (cache[id]) return cache[id];
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    DRAW[key](g, !got);
    if (!got) {
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#1c1008';
      g.fillRect(0, 0, 128, 128);
    }
    return (cache[id] = `url(${c.toDataURL()})`);
  }

  return { get: (key) => LIST[key] || null, icon, draw: (key, g) => DRAW[key](g, false) };
})();
