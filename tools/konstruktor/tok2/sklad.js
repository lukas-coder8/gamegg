const T = require('./obshee.js'), { rnd } = require('./labirint.js'), fs = require('fs'); const [seed, sec, W1, H1, nc, ny] = process.argv.slice(2).map(Number), file = process.argv[8]; const t0 = Date.now(), R = rnd(seed), best = []; let n = 0, okk = 0;
const D = [[0, -1], [0, 1], [-1, 0], [1, 0]];
while (Date.now() - t0 < sec * 1000) {
  n++; const h = T.holst(W1 + 7, H1 + 3); h.box(1, 1, W1, H1); h.box(W1 + 2, 1, W1 + 5, H1); for (let y = 1; y <= H1; y++) h.put(W1 + 1, y, 'C');
  const cells = []; for (let y = 1; y <= H1; y++) for (let x = 1; x < W1; x++) cells.push([x, y]); const free = () => cells.splice(Math.floor(R() * cells.length), 1)[0];
  const ar = 2 + Math.floor(R() * (H1 - 2)); const g = h.g, obj = new Map(), key = (x, y) => y * 100 + x; for (let i = 0; i < ny; i++) { const [x, y] = free(); g[y][x] = 'Y'; }
  const [px, py] = free(); g[py][px] = 'p'; obj.set(key(px, py), 'c'); obj.set(key(W1, ar), 'd'); for (let i = 1; i < nc; i++) { const [x, y] = free(); obj.set(key(x, y), 'c'); }
  let [hx, hy] = free() || []; if (hx === undefined || (hx !== W1 - 1 && 0)) continue; let pulls = 0; const fl = (x, y) => x >= 1 && x <= W1 && y >= 1 && y <= H1 && g[y][x] !== 'Y' && !obj.has(key(x, y));
  for (let i = 0; i < 1500; i++) { const [dx, dy] = D[Math.floor(R() * 4)]; if (!fl(hx + dx, hy + dy)) continue; const bk = key(hx - dx, hy - dy); if (obj.has(bk) && R() < 0.6) { const c = obj.get(bk); obj.delete(bk); obj.set(key(hx, hy), c); pulls++; } hx += dx; hy += dy; }
  if (pulls < 12 || obj.has(key(px, py))) continue; for (const [k, c] of obj) { const x = k % 100, y = (k / 100) | 0; if (g[y][x] === 'p') continue; g[y][x] = c; } g[hy][hx] = '@'; g[ar][W1 + 4] = 'A'; g[H1][W1 + 5] = 'T';
  if (ar === H1) continue; const q = T.cpp({ map: h.map() }, { cap: 300000, sec: 15 }); if (!/^OK/.test(q.head)) continue; okk++; const ln = +q.head.match(/lines=(\d+)/)[1], pu = +q.head.match(/pushes=(\d+)/)[1];
  best.push({ n, ln, pu, map: h.map(), plan: q.plan }); best.sort((a, b) => b.ln - a.ln); best.length = Math.min(best.length, 8); fs.writeFileSync(file, JSON.stringify(best));
}
console.log(n, okk, best.map((b) => b.ln + '/' + b.pu).join(' '));
