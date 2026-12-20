(function () {
  const T = window.Terrain;
  const { S, OUT, blob, shadow, seeded, canvas } = T;

  function stick(g, pts, w, col) {
    const c = col || ['#7e4e22', '#5a3412', '#b07c40'];
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const path = (dy) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)));
    };
    path(0); g.strokeStyle = OUT; g.lineWidth = w + 3; g.stroke();
    path(0); g.strokeStyle = c[0]; g.lineWidth = w; g.stroke();
    path(w * 0.22); g.strokeStyle = c[1]; g.lineWidth = w * 0.4; g.stroke();
    path(-w * 0.2); g.strokeStyle = c[2]; g.lineWidth = w * 0.3; g.stroke();
    g.restore();
  }
  function splinter(g, x, y, a, len = 5) {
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
  function leaf(g, x, y, a, col = ['#5fae2e', '#9ad860']) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.ellipse(3.5, 0, 4, 2.3, 0, 0, Math.PI * 2);
    g.fillStyle = col[0];
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = col[1];
    g.fillRect(1.5, -1.2, 3, 1);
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
    splinter(g, 18.5, 21, -0.5, 6);
    splinter(g, 21, 15, Math.PI + 0.6, 5);
    blob(g, 21.5, 15.5, 2, 2.6, '#f2d69c');
    for (let i = 0; i < 5; i++) chip(g, 16 + r() * 12, 25 + r() * 6, r() * 3, 3 + r() * 2);
    chip(g, 24, 23, 0.4, 2.5, 1.4, '#c89a5a');
    g.restore();
  }

  function drawBrokenBrick(g, px, py, nb, pal) {
    const P = pal || T.palette(0);
    const c = P.brick;
    const cv = canvas(S, S);
    const cg = cv.getContext('2d');
    T.drawBrick(cg, 0, 0, 1, P, { x: nb.x, y: nb.y, l: nb.l, r: nb.r, u: false, d: nb.d });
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

  function fenceLinks(at, x, y) {
    const f = (c) => c === 'f' || c === 'G' || c === 'X';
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

  function drawFenceKind(g, px, py, link, kind, seed = 1) {
    const cx = px + S / 2, cy = py + S / 2;
    shadow(g, cx + 2, py + S - 3, 10);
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
    const isFriend = (ch) => ch >= '1' && ch <= '9';
    return isFriend(at(x, y - 1)) || isFriend(at(x, y + 1));
  }

  function drawWoodGate(g, px, py, at, x, y, broken) {
    const horiz = at ? gateHoriz(at, x, y) : true;
    g.save();
    if (!horiz) {
      g.translate(px + S / 2, py + S / 2);
      g.rotate(Math.PI / 2);
      g.translate(-px - S / 2, -py - S / 2);
    }
    const col = ['#8a5626', '#c08048', '#5e3814'];
    if (broken) {
      g.fillStyle = 'rgba(30,20,10,0.5)';
      g.beginPath(); g.ellipse(px + S / 2, py + S - 9, 16, 5.5, 0, 0, Math.PI * 2); g.fill();
      for (const [bx, len, h] of [[2, 9, 3], [11, 5, 4], [21, 8, 2], [30, 4, 4]]) {
        board(g, px + bx, py + 4, 5, len, col, true, bx);
        splinter(g, px + bx + 2.5, py + 4 + len, Math.PI / 2, h + 2);
      }
      const r = seeded(x * 7 + y * 13 + 5);
      stick(g, [[px + 3, py + 27], [px + 15, py + 23]], 4.5, ['#8a5626', '#5e3814', '#c08048']);
      stick(g, [[px + 21, py + 30], [px + 33, py + 25]], 4, ['#8a5626', '#5e3814', '#c08048']);
      splinter(g, px + 15, py + 23, -0.35, 4);
      splinter(g, px + 21, py + 30, Math.PI - 0.4, 4);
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

  window.Grafika2 = { drawBrokenBranch, drawBrokenBrick, drawFenceKind, fenceLinks, drawWoodGate };
})();
