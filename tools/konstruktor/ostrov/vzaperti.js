const { batch } = require('./obshee.js'), { rng } = require('./poisk.js');
const [seed, sec, NW, TG = 26] = process.argv.slice(2).map(Number), q = rng(seed), AW = 7, AH = 5, its = ['ф', 'c', 'c', 'P', 'Q'];
const HER = ['/////////////////', '/@....U.//////../', '///////./////.../', '///////.V.x..A../', '/////////////////'];
const W = HER[0].length, X = 5;
const cell = () => [X + Math.floor(q() * AW), 1 + Math.floor(q() * AH)];
const rnd = () => ({ p: its.map(cell), w: Array.from({ length: NW }, cell) });
const build = (s) => { const g = Array.from({ length: AH + 1 }, () => Array(W).fill('/')); for (let y = 1; y <= AH; y++) for (let x = 0; x < AW; x++) g[y][X + x] = '.'; for (const [x, y] of s.w) g[y][x] = '/'; for (const [i, [x, y]] of s.p.entries()) { if (g[y][x] !== '.') return null; g[y][x] = its[i]; } return g.map((r) => r.join('')).concat(HER); };
const mut = (s) => { const n = JSON.parse(JSON.stringify(s)); for (let i = 1 + Math.floor(q() * 2); i--;) { if (q() < 0.5) n.w[Math.floor(q() * NW)] = cell(); else n.p[Math.floor(q() * 5)] = cell(); } return n; };
const score = (pl) => { const p = pl.replace(/~\d+/g, ''); let aw = false, n = 0, ch = 0, la = ''; for (const c of p) { if (c === 'q') aw = !aw; else if (aw && 'UDLR'.includes(c)) { n++; if (c !== la) ch++; la = c; } } return [20 - Math.abs(n - TG) + ch * 0.4, n, ch]; };
let cur = null, cs = -1, best = null, last = Date.now(), all = [], tried = 0; const t0 = Date.now();
while (Date.now() - t0 < sec * 1000) {
  const m = Array.from({ length: 32 }, () => (cur ? mut(cur) : rnd())), b = m.map(build), ix = b.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!ix.length) continue; tried += ix.length;
  const r = batch(ix.map((i) => b[i]), 200000);
  for (const [k, i] of ix.entries()) { if (!r[k].ok) continue; const [v, n, ch] = score(r[k].plan); if (v < cs && q() > Math.exp((v - cs) / 0.8)) continue; cur = m[i]; cs = v; if (!best || v > best.v) { best = { v, n, ch, head: r[k].head, plan: r[k].plan, map: b[i] }; last = Date.now(); } }
  if (Date.now() - last > 30000) { all.push(best); best = null; cur = null; cs = -1; last = Date.now(); }
}
all.push(best); all = all.filter(Boolean).sort((a, z) => z.v - a.v); console.log('пробовала', tried); for (const b of all.slice(0, 3)) console.log(b.v.toFixed(1), 'ходов', b.n, 'поворотов', b.ch, b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
