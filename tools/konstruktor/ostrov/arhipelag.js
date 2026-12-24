const TG0 = 0; const { batch, sub } = require('./obshee.js'), { rng } = require('./poisk.js');
const [seed, sec, NX, NY, NP, NS, NF, NK] = process.argv.slice(2).map(Number);
const q = rng(seed), pick = (a) => a[Math.floor(q() * a.length)], W = NX * 5 + 1, H = NY * 5 + 1;
const cell = () => [2 + 5 * Math.floor(q() * NX) + Math.floor(q() * 3), 2 + 5 * Math.floor(q() * NY) + Math.floor(q() * 3)];
const gap = () => (q() < 0.5 ? [4 + 5 * Math.floor(q() * (NX - 1)) + 1, 2 + 5 * Math.floor(q() * NY) + Math.floor(q() * 3), 1, 0] : [2 + 5 * Math.floor(q() * NX) + Math.floor(q() * 3), 5 + 5 * Math.floor(q() * (NY - 1)), 0, 1]);
const BON = process.argv.includes('bonus'); const items = ['@', ...(BON ? ['Ю', 'a'] : []), ...'A'.repeat(NF), ...'п'.repeat(NP), ...'x'.repeat(NS)];
const rnd = () => ({ p: items.map(cell), k: Array.from({ length: NK }, gap) });
const build = (s) => { const n = {}, z = {}; const g = Array.from({ length: H }, () => Array(W).fill('W')); for (let a = 0; a < NX; a++) for (let b = 0; b < NY; b++) for (let i = 0; i < 9; i++) g[2 + 5 * b + ((i / 3) | 0)][2 + 5 * a + (i % 3)] = '.'; for (const [i, [x, y]] of s.p.entries()) { if (g[y][x] !== '.') return null; g[y][x] = items[i]; const k = ((x - 2) / 5 | 0) + ',' + ((y - 2) / 5 | 0); n[k] = (n[k] || 0) + 1; if (n[k] > 3) return null; if (items[i] === 'x') { z[k] = (z[k] || 0) + 1; if (z[k] > 1) return null; } } for (const [x, y, dx, dy] of s.k) { if (g[y][x] !== 'W' || g[y + dy][x + dx] !== 'W') return null; g[y][x] = g[y + dy][x + dx] = 'K'; } return g.map((r) => r.join('')); };
const mut = (s) => { const n = JSON.parse(JSON.stringify(s)); for (let i = 1 + Math.floor(q() * 2); i--;) if (NK && q() < 0.2) n.k[Math.floor(q() * NK)] = gap(); else { const j = Math.floor(q() * n.p.length); n.p[j] = cell(); } return n; };
const seen = (m, pl) => { let y = m.findIndex((r) => r.includes('@')), x = m[y].indexOf('@'); const z = new Set(); for (const c of pl) { if (c === 'U') y--; if (c === 'D') y++; if (c === 'L') x--; if (c === 'R') x++; if ((x - 2) % 5 < 3 && (y - 2) % 5 < 3) z.add(((x - 2) / 5 | 0) + ',' + ((y - 2) / 5 | 0)); } return z.size; };
let cur = null, cs = -1, best = null, last = Date.now(), t0 = Date.now(), tried = 0;
while (Date.now() - t0 < sec * 1000) {
  const c = Array.from({ length: 48 }, () => (cur ? mut(cur) : rnd())), m = c.map(build), idx = m.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!idx.length) continue; tried += idx.length;
  const r = batch(idx.map((i) => m[i]), 60000);
  for (const [k, i] of idx.entries()) { if (!r[k].ok) continue; const pl = r[k].plan.replace(/~\d+/g, ''), st = +r[k].head.match(/states=(\d+)/)[1], ev = (pl.match(/\*/g) || []).length, vis = seen(m[i], pl), v = vis * 2 + ev * 2 + Math.log2(st) * 0.7 - pl.length / 60; if (v < cs && q() > Math.exp((v - cs) / 0.7)) continue; if (v > cs && ev >= 4) { const xs = []; m[i].forEach((r, y) => [...r].forEach((c, x) => c === 'x' && xs.push([[x, y, '.']]))); const t = batch(xs.map((e) => sub(m[i], e)), 60000); if (t.some((z) => !/^NONE/.test(z.head))) continue; } cur = c[i]; cs = v; if (!best || v > best.v) { best = { v, ev, st, head: r[k].head, plan: r[k].plan, map: m[i] }; last = Date.now(); } }
  if (Date.now() - last > 60000) { console.log(JSON.stringify(best)); cur = null; cs = -1; global.all = [...(global.all || []), best]; best = null; last = Date.now(); }
}
const A = [...(global.all || []), best].filter(Boolean).sort((a, b) => b.v - a.v); console.log('ЛУЧШЕЕ', tried); for (const b of A.slice(0, 2)) console.log(b.v.toFixed(1), b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
