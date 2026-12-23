window.Podarki = (function () {
  const K = '#1e140c', TAU = Math.PI * 2;
  const LIST = {
    lug: { name: 'Каска', from: 'от Деда Кайло' },
    kar: { name: 'Лампочка', from: 'от Искорки' },
    tur: { name: 'Перчатки', from: 'от Тёти Розетки' },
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

  return { get: (key) => LIST[key] || null, icon };
})();
