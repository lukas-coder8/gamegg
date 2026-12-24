const { rng } = require('./poisk.js');
const embed = (rows, W, H, ox, oy, { ponds = 4, seed = 1, sea = 1 } = {}) => {
  const q = rng(seed), g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x < sea || y < sea || x >= W - sea || y >= H - sea ? 'W' : '/')));
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '/' && c !== ' ') g[y + oy][x + ox] = c; }));
  const free = (x, y, w, h) => { for (let b = y - 1; b <= y + h; b++) for (let a = x - 1; a <= x + w; a++) if (!g[b] || g[b][a] !== '/') return false; return true; };
  let n = 0; for (let t = 0; t < 900 && n < ponds; t++) { const w = 1 + Math.floor(q() * 4), h = 1 + Math.floor(q() * 3), x = 1 + Math.floor(q() * (W - w - 2)), y = 1 + Math.floor(q() * (H - h - 2)); if (w * h < 2 || !free(x, y, w, h)) continue; const wet = n % 3 === 0; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) g[y + b][x + a] = wet ? 'W' : (a + b) % 2 && w * h > 2 ? '.' : q() < 0.5 ? 'Y' : '*'; n++; }
  return g.map((r) => r.join(''));
};
module.exports = { embed };
