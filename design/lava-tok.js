(function () {
  const T0 = window.Terrain;
  const { S, OUT, blob, shadow, seeded, hash } = T0;
  T0.MARK.yellow = '#ffd23a';

  function drawLava(g, px, py, t = 0, at, x = 0, y = 0) {
    const isL = (c) => c === 'l';
    const grd = g.createLinearGradient(px, py, px, py + S);
    grd.addColorStop(0, '#ff7a1a');
    grd.addColorStop(1, '#d43a0c');
    g.fillStyle = grd;
    g.fillRect(px, py, S, S);
    const r = seeded(hash(x, y) % 1000 + 5);
    for (let i = 0; i < 4; i++) {
      const ph = r() * 6, wx = px + 3 + r() * (S - 10), wy = py + 5 + r() * (S - 10);
      const dx = Math.sin(t * 0.9 + ph) * 2, dy = Math.cos(t * 1.3 + ph) * 1;
      blob(g, wx + dx, wy + dy, 5 + r() * 3, 2, '#ffb02a');
      blob(g, wx + dx + 1, wy + dy - 0.5, 2.5, 1, '#fff0a0');
    }
    for (let i = 0; i < 2; i++) {
      const cx = px + 7 + r() * (S - 14), cy = py + 7 + r() * (S - 14), rr = 3.5 + r() * 3;
      const drift = Math.sin(t * 0.6 + i * 2 + r() * 6) * 1.5;
      blob(g, cx + drift, cy, rr + 1.5, rr * 0.7 + 1.5, '#ff5a10');
      blob(g, cx + drift, cy, rr, rr * 0.7, '#3a1a12');
      blob(g, cx + drift - 1, cy - 1, rr * 0.5, rr * 0.3, '#5e2c1a');
      g.strokeStyle = '#ff9a2a';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx + drift - rr * 0.6, cy);
      g.lineTo(cx + drift, cy + 1);
      g.lineTo(cx + drift + rr * 0.5, cy - 1);
      g.stroke();
    }
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.55 + r()) % 1, bx = px + 8 + r() * (S - 16), by = py + 9 + r() * (S - 16);
      if (ph < 0.82) {
        const rad = 1 + ph * 4;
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
    if (!at) return;
    const rim = (bx, by, bw, bh) => {
      g.fillStyle = '#2a1610';
      g.fillRect(bx, by, bw, bh);
      g.fillStyle = '#5a3424';
      for (let i = 0; i < (bw + bh) / 3; i++) g.fillRect(bx + r() * bw, by + r() * bh, 2, 1);
    };
    const glow = 'rgba(255,236,150,0.55)';
    if (!isL(at(x, y - 1))) { rim(px, py, S, 4); g.fillStyle = glow; g.fillRect(px, py + 4, S, 2); }
    if (!isL(at(x, y + 1))) { rim(px, py + S - 3, S, 3); g.fillStyle = glow; g.fillRect(px, py + S - 5, S, 2); }
    if (!isL(at(x - 1, y))) { rim(px, py, 3, S); g.fillStyle = glow; g.fillRect(px + 3, py, 2, S); }
    if (!isL(at(x + 1, y))) { rim(px + S - 3, py, 3, S); g.fillStyle = glow; g.fillRect(px + S - 5, py, 2, S); }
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

  function post(g, x, y, top, on, t) {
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
  }

  function drawElectric(g, px, py, link, on, t = 0, seed = 1) {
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
    for (const [a, b] of segs) cable(g, a, b, on);
    if (on) {
      const f = Math.floor(t * 14);
      segs.forEach(([a, b], i) => bolt(g, a, b, (seed * 31 + f * 7 + i * 13) % 99991 + 1, 3));
      segs.forEach(([a, b], i) => {
        const k = (t * 2.2 + i * 0.37 + seed * 0.11) % 1;
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        blob(g, x, y, 3, 3, 'rgba(200,240,255,0.6)');
        blob(g, x, y, 1.5, 1.5, '#ffffff');
      });
    }
    for (const x of posts) post(g, x, base, hy - 2, on, t);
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
    const r = seeded(7);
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
    void r;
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

  function currentLinks(at, x, y) {
    const c = (ch) => ch === 'C';
    return { l: c(at(x - 1, y)), r: c(at(x + 1, y)), u: c(at(x, y - 1)), d: c(at(x, y + 1)) };
  }

  window.LavaTok = { currentLinks, drawLava, drawElectric, drawLavaDeath, drawShockDeath, bolt };
})();
