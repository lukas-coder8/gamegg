const { batch } = require('./obshee.js'), { rng } = require('./poisk.js');
const [seed, sec, NW, TG] = process.argv.slice(2).map(Number), q = rng(seed), AW = 4, AH = 4, X = [1, 1 + AW + 1], W = 2 * AW + 3;
const cell = (k) => [X[k] + Math.floor(q() * AW), 1 + Math.floor(q() * AH)];
const rnd = () => ({ p: [0, 1].flatMap((k) => [cell(k), cell(k)]), f: [0, 1].map((k) => X[k] + Math.floor(q() * AW)), w: Array.from({ length: NW }, (_, i) => cell(i % 2)) });
const build = (s) => { const g = Array.from({ length: AH + 2 }, () => Array(W).fill('/')); for (const k of [0, 1]) for (let y = 1; y <= AH; y++) for (let x = 0; x < AW; x++) g[y][X[k] + x] = '.'; for (const [x, y] of s.w) g[y][x] = '/'; for (const [i, [x, y]] of s.p.entries()) { if (g[y][x] !== '.') return null; g[y][x] = 'фd'[i % 2]; } const r = Array(W).fill('.'); r[0] = r[W - 1] = '/'; for (const x of s.f) { g[AH + 1][x] = '.'; r[x] = 'Ц'; } g.push(r); return g.map((z) => z.join('')).concat(['/' + '.'.repeat(W - 2) + '/', '/A.....@.....A/'.slice(0, 7).padEnd(W - 2, '.') + 'A/', '/////T' + '/'.repeat(W - 6)]); };
const mut = (s) => { const n = JSON.parse(JSON.stringify(s)); for (let i = 1 + Math.floor(q() * 2); i--;) { const z = q(); if (z < 0.5) { const j = Math.floor(q() * NW); n.w[j] = cell(j % 2); } else if (z < 0.65) { const k = q() < 0.5 ? 0 : 1; n.f[k] = X[k] + Math.floor(q() * AW); } else { const j = Math.floor(q() * 4); n.p[j] = cell(j < 2 ? 0 : 1); } } return n; };
const score = (pl) => { const p = pl.replace(/~\d+/g, ''); let aw = false, n = 0, ch = 0, la = ''; for (const c of p) { if (c === 'q') aw = !aw; else if (aw && 'UDLR'.includes(c)) { n++; if (c !== la) ch++; la = c; } } return [20 - Math.abs(n - TG) + ch * 0.3, n, ch]; };
let cur = null, cs = -1, best = null, last = Date.now(), all = [], tried = 0; const t0 = Date.now();
while (Date.now() - t0 < sec * 1000) {
  const m = Array.from({ length: 6 }, () => (cur ? mut(cur) : rnd())), b = m.map(build), ix = b.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!ix.length) continue; tried += ix.length;
  const r = batch(ix.map((i) => b[i]), 700000);
  for (const [k, i] of ix.entries()) { if (!r[k].ok) continue; const [v, n, ch] = score(r[k].plan); if (v < cs && q() > Math.exp((v - cs) / 0.8)) continue; cur = m[i]; cs = v; if (!best || v > best.v) { best = { v, n, ch, head: r[k].head, plan: r[k].plan, map: b[i] }; last = Date.now(); console.log(v.toFixed(1), 'ходов', n, ch, r[k].head, '\n' + r[k].plan + '\n' + b[i].join('\n')); } }
}
