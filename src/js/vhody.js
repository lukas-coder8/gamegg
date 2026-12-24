(function () {
  const S = 36, K = '#1c1008', H = () => Sprites.HERO;
  const LONG = { rope: 1.5, vine: 1.5, wire: 1.4, cannon: 1.7, coconut: 1.6, bed: 2.05 };
  const NOISE = {
    rope: [], vine: [],
    wire: [[0.05, 'zapOn']],
    cannon: [[0.05, 'explosion'], [0.95, 'bump']],
    coconut: [[0.5, 'crack']],
    bed: [[1.35, 'step']],
  };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let moved = false;
  const guy = (g, x, y, a, o) => { if (moved) return; g.save(); g.translate(x, y - 14); g.rotate(a); g.scale(0.75, 0.75); Sprites.drawFurball(g, 0, 20, H(), { helmet: true, ...o }); g.restore(); };
  const line = (g, w, c, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const spark = (g, x, y, t, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + t * 31, r = 6 + ((i * 5 + t * 90) % 11); line(g, 3.4, K, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]]); line(g, 1.8, i % 2 ? '#fff6a0' : '#ffffff', [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]]); } };
  const shade = (g, k) => { g.beginPath(); g.ellipse(18, 31, 4 + 11 * k, 1.5 + 3.5 * k, 0, 0, 7); g.fillStyle = `rgba(0,0,0,${0.32 * k})`; g.fill(); };
  const smoke = (g, x, y, r, a, c = '#ece8e4') => { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= a; for (const [q, e, u] of [[-0.7, 0.2, 0.7], [0.7, 0.15, 0.75], [0, -0.3, 1]]) { Komiks.art.E(g, x + q * r, y + e * r, r * u); Komiks.art.sh(g, c, 2); } for (const [q, e, u] of [[-0.7, 0.2, 0.7], [0.7, 0.15, 0.75], [0, -0.3, 1]]) { Komiks.art.E(g, x + q * r, y + e * r, r * u - 1); g.fillStyle = c; g.fill(); } g.restore(); };
  const dust = (g, k) => { if (k <= 0 || k >= 1) return; for (const d of [-1, 1]) smoke(g, 18 + d * (10 + k * 16), 30 - k * 4, 5 + k * 3, 1 - k); };

  const DRAW = {
    vine(g, t, v) {
      const k = clamp(t / 0.9), gone = clamp((t - 1) / 0.5), top = v.y + S, up = gone * (top + 40);
      if (gone < 1) { g.save(); g.translate(0, -up); g.scale(0.42, 0.42); Komiks.art.vine(g, 43, (-v.y - 20) / 0.42, 43, 26 / 0.42, 9); g.restore(); }
      guy(g, 18, 32 - (1 - k) * (1 - k) * top, 0, { armsUp: k < 1, wave: 0 });
    },
    wire(g, t, v) {
      const k = clamp(t / 0.9), q = 1 - (1 - k) * (1 - k), gone = clamp((t - 0.95) / 0.35), d = v.x + 18 > v.w / 2 ? -1 : 1;
      const top = v.y + 26, far = Math.max(150, Math.min(top * 1.5, (d < 0 ? v.x + 18 : v.w - v.x - 18) + 30));
      const A = [18 + d * far, -top], B = [18, 2], end = [B[0] + (A[0] - B[0]) * gone, B[1] + (A[1] - B[1]) * gone];
      if (gone < 1) {
        const mid = [(A[0] + end[0]) / 2, (A[1] + end[1]) / 2 + 12];
        for (const [w, c] of [[6, K], [3, '#e8b42a']]) { g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...mid, ...end); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
      }
      const at = [18 + (A[0] - 18) * (1 - q), 32 + (A[1] - B[1]) * (1 - q)];
      if (k >= 1) shade(g, 1);
      guy(g, at[0], at[1] + (k < 1 ? 4 * Math.sin(q * Math.PI) : 0), k < 1 ? d * 0.2 : 0, { armsUp: k < 1, wave: 0 });
      if (k < 1) spark(g, at[0], at[1] - 38, t, 6); else if (gone < 1) spark(g, end[0], end[1], t, 5);
      dust(g, clamp((t - 0.9) / 0.4));
    },
    cannon(g, t, v) {
      const d = v.x + 18 > v.w / 2 ? 1 : -1, edge = d > 0 ? -v.x : v.w - v.x, gy = v.y > 150 ? -26 : 26;
      const k = clamp((t - 0.12) / 0.82), out = clamp((t - 1.15) / 0.4) * 60, kick = t > 0.05 && t < 0.35 ? Math.sin((t - 0.05) / 0.3 * Math.PI) * 9 : 0;
      const x0 = edge + d * 40, y0 = gy - 26, h = Math.max(34, Math.min(110, v.y + gy + 20));
      g.save(); g.translate(edge + d * (16 - kick - out), gy + 8); g.scale(d, 1);
      g.save(); g.rotate(-0.72); Komiks.art.P(g, [[-16, -11], [28, -8], [28, 8], [-16, 11]]); Komiks.art.sh(g, Komiks.art.lin(g, 0, -11, 0, 11, '#8a92a0', '#2a2e38'), 2.4); g.beginPath(); g.roundRect(25, -10, 6, 20, 2); Komiks.art.sh(g, '#5a6270', 2.2); g.restore();
      Komiks.art.E(g, -2, 13, 11); Komiks.art.sh(g, '#a86a34', 2.4); Komiks.art.E(g, -2, 13, 3.6); Komiks.art.sh(g, '#5a3414', 2); g.restore();
      const x = x0 + (18 - x0) * k, y = y0 + (32 - y0) * k - Math.sin(k * Math.PI) * h;
      if (t > 0.05) for (const [a, b, r] of [[0, 0, 11], [d * 12, -9, 8], [-d * 9, -10, 9]]) smoke(g, x0 + a, y0 + b, r * (0.6 + clamp((t - 0.05) / 0.25) * 0.7), 1 - clamp((t - 0.45) / 0.6));
      shade(g, k);
      if (t > 0.1) { const sq = k >= 1 ? Math.max(0, 1 - (t - 0.94) * 6) : 0; g.save(); g.translate(x, y); g.scale(1 + sq * 0.25, 1 - sq * 0.3); guy(g, 0, 0, k < 1 ? d * k * Math.PI * 4 : 0, { armsUp: k < 1, wave: t * 14 }); g.restore(); }
      dust(g, clamp((t - 0.94) / 0.5));
    },
    coconut(g, t, v) {
      const k = clamp(t / 0.5), y = 32 - (1 - k * k) * (v.y + S * 1.6), open = clamp((t - 0.5) / 0.75);
      shade(g, k);
      if (t >= 0.5) guy(g, 18, 32 - Math.sin(clamp((t - 0.5) / 0.4) * Math.PI) * 9, 0, { armsUp: t < 1.15, wave: t * 9 });
      const half = (sx, sy, a, up) => {
        const A = Komiks.art; g.save(); g.translate(sx, sy); g.rotate(a); if (up) g.scale(1, -1); g.beginPath(); g.moveTo(-17, 0); for (let i = 1; i < 8; i++) g.lineTo(-17 + i * 4.25, open ? (i % 2 ? 4 : -2) : 0); g.lineTo(17, 0); g.arc(0, 0, 17, 0, Math.PI); g.closePath(); A.sh(g, A.lin(g, 0, 0, 0, 17, '#b0743e', '#5a3216'), 2.6);
        g.strokeStyle = 'rgba(40,18,6,0.5)'; g.lineWidth = 1.4; for (const q of [-9, -2, 6]) { g.beginPath(); g.moveTo(q, 6); g.lineTo(q + 2, 11); g.stroke(); }
        if (open) { g.beginPath(); g.moveTo(-15, 0); for (let i = 1; i < 8; i++) g.lineTo(-17 + i * 4.25, i % 2 ? 4 : -2); g.lineTo(15, 0); g.strokeStyle = '#fff8ea'; g.lineWidth = 3; g.stroke(); } g.restore();
      };
      if (open < 1) {
        g.save(); g.globalAlpha *= 1 - clamp((open - 0.6) / 0.4);
        const spin = (1 - k) * 5, fly = Math.sqrt(open) * 42, hop = Math.sin(open * Math.PI) * 20;
        if (!open) { g.save(); g.translate(18, y - 17); g.rotate(spin); g.translate(-18, -(y - 17)); half(18, y - 17, 0, true); half(18, y - 17, 0); g.restore(); }
        else { half(18 - fly, 18 - hop + open * 8, -open * 2.2); half(18 + fly, 12 - hop * 1.3 + open * 14, open * 2.6, true); }
        g.restore();
      }
      dust(g, clamp((t - 0.5) / 0.45));
    },
    bed(g, t, v) {
      const A = Komiks.art, k = clamp(t / 1.35), e = 1 - (1 - k) ** 2, d = v.x + 18 > v.w / 2 ? -1 : 1;
      const at = (q) => { const u = 1 - q; return [18 + d * u * Math.min(230, (d < 0 ? v.x + 18 : v.w - v.x - 18) + 40), 32 - u * Math.min(190, v.y + 60) - Math.sin(q * Math.PI * 2) * 20 * u]; };
      const [x, y] = at(e), [bx, by] = at(Math.max(0, e - 0.04)), land = clamp((t - 1.35) / 0.3), up = clamp((e - 0.72) / 0.28), tilt = -d * (1 - up) * 1.15 + Math.atan2(y - by, Math.abs(x - bx) + 6) * -d * 0.35 * (1 - up);
      for (let i = 1; i < 9; i++) { const q = e - i * 0.045; if (q < 0 || k >= 1) continue; const [a, b] = at(q), r = 3.4 - i * 0.28; g.save(); g.globalAlpha *= 0.9 - i * 0.09; g.translate(a, b - 12 + (i % 2 ? 6 : -6)); g.rotate(t * 5 + i); g.beginPath(); for (let n = 0; n < 10; n++) { const z = n * Math.PI / 5, w = n % 2 ? r * 0.8 : r * 2; g.lineTo(Math.cos(z) * w, Math.sin(z) * w); } g.closePath(); A.sh(g, '#fff0a0', 1.6); g.restore(); }
      shade(g, clamp((e - 0.5) * 2));
      const cape = (len) => { const f = (n) => Math.sin(t * 13 - n * 1.5) * (3 + n * 2.2) * (1 - land * 0.8), w = 13; g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w - 4 + f(0), len * 0.35, -w - 5 + f(1), len * 0.7, -w - 3 + f(2), len); g.quadraticCurveTo(f(2), len + 5, w + 3 + f(2), len); g.bezierCurveTo(w + 5 + f(1), len * 0.7, w + 4 + f(0), len * 0.35, w, 0); g.closePath(); A.sh(g, A.lin(g, 0, 0, 0, len, '#9adcf8', '#3f8ec4'), 2.4); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.4)'; for (const n of [0.25, 0.6]) g.fillRect(-40, len * n, 80, 5); g.restore(); };
      const fade = clamp((t - 1.65) / 0.4);
      if (!moved && fade < 1) { g.save(); g.globalAlpha *= 1 - fade; g.translate(x, y - 14); g.rotate(tilt); g.translate(0, -6); cape(34 - up * 8 - land * 4); g.restore(); }
      guy(g, x, y - Math.sin(land * Math.PI) * 5, tilt, { armsUp: up < 1, wave: 0 });
      dust(g, clamp((t - 1.35) / 0.35));
    },
  };

  const draw = (g, kind, t, v, away) => { moved = away; DRAW[kind](g, t, v); moved = false; };

  window.Vhody = { draw, has: (kind) => !!DRAW[kind], LONG, NOISE };
})();
