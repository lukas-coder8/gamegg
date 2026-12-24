const { batch } = require('./obshee.js'), { rng } = require('./poisk.js');
const [seed, sec, AW, AH, NW, TG = 99] = process.argv.slice(2).map(Number), q = rng(seed), pick = (a) => a[Math.floor(q() * a.length)];
const W = 8 + 2 * (AW + 1), H = AH + 2, X = [7, 7 + AW + 1];
const cell = (k) => [X[k] + Math.floor(q() * AW), 1 + Math.floor(q() * AH)];
const rnd = () => ({ p: [0, 1].flatMap((k) => [cell(k), cell(k), cell(k)]), w: Array.from({ length: NW }, (_, i) => cell(i % 2)) });
const build = (s) => { const g = Array.from({ length: H }, () => Array(W).fill('/')); for (const k of [0, 1]) for (let y = 1; y <= AH; y++) for (let x = 0; x < AW; x++) g[y][X[k] + x] = '.'; g[1][1] = '@'; g[1][2] = g[2][1] = g[2][2] = '.'; g[1][3] = 'U'; g[1][4] = 'V'; g[1][5] = '.'; g[2][5] = 'x'; if (g.length > 4) { g[3][5] = '.'; g[4][5] = 'A'; } for (const [x, y] of s.w) g[y][x] = '/'; for (const [i, [x, y]] of s.p.entries()) { if (g[y][x] !== '.') return null; g[y][x] = ['ф', 'c', i < 3 ? 'P' : 'Q'][i % 3]; } return g.map((r) => r.join('')); };
const mut = (s) => { const n = JSON.parse(JSON.stringify(s)); for (let i = 1 + Math.floor(q() * 2); i--;) { if (q() < 0.55) { const j = Math.floor(q() * NW); n.w[j] = cell(j % 2); } else { const j = Math.floor(q() * 6); n.p[j] = cell(j < 3 ? 0 : 1); } } return n; };
const score = (pl, st) => { const p = pl.replace(/~\d+/g, ''); let aw = false, n = 0, ch = 0, la = ''; for (const c of p) { if (c === 'q') aw = !aw; else if (aw && 'UDLR'.includes(c)) { n++; if (c !== la) ch++; la = c; } } return [TG < 99 ? 20 - Math.abs(n - TG) * 2 + ch * 0.3 : ch * 1.2 + Math.min(n, 34) * 0.5, n, ch]; };
let cur = null, cs = -1, best = null, last = Date.now(), all = [], tried = 0; const t0 = Date.now();
while (Date.now() - t0 < sec * 1000) {
  const m = Array.from({ length: 16 }, () => (cur ? mut(cur) : rnd())), b = m.map(build), ix = b.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!ix.length) continue; tried += ix.length;
  const r = batch(ix.map((i) => b[i]), 250000);
  for (const [k, i] of ix.entries()) { if (!r[k].ok) continue; const [v, n, ch] = score(r[k].plan); if (v < cs && q() > Math.exp((v - cs) / 0.8)) continue; cur = m[i]; cs = v; if (!best || v > best.v) { best = { v, n, ch, head: r[k].head, plan: r[k].plan, map: b[i] }; last = Date.now(); } }
  if (Date.now() - last > 45000) { all.push(best); best = null; cur = null; cs = -1; last = Date.now(); }
}
all.push(best); all = all.filter(Boolean).sort((a, z) => z.v - a.v); console.log('пробовала', tried); for (const b of all.slice(0, 3)) console.log(b.v.toFixed(1), 'ходов', b.n, 'поворотов', b.ch, b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
