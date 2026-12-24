const { batch } = require('./obshee.js'), { rng } = require('./poisk.js');
const [seed, sec, AW, AH, NP, TG = 99] = process.argv.slice(2).map(Number), q = rng(seed); const its = ['@', 'x', 'x', ...'ф'.repeat(NP)];
const cell = () => [1 + Math.floor(q() * AW), 1 + Math.floor(q() * AH)];
const rnd = () => ({ g: Array.from({ length: AH }, (_, y) => Array.from({ length: AW }, (_, x) => ((x % 2 === 0 && y % 2 === 0) || (x % 2 ^ y % 2 && q() < 0.62) ? 1 : 0))), p: its.map(cell), py: 1 + Math.floor(q() * AH), ay: 1 + Math.floor(q() * AH) });
const build = (s) => { const g = [Array(AW + 2).fill('/'), ...s.g.map((r) => ['/', ...r.map((v) => (v ? '.' : '/')), '/']), Array(AW + 2).fill('/')]; const u = new Set(); for (const [i, [x, y]] of s.p.entries()) { if (u.has(x + ',' + y)) return null; u.add(x + ',' + y); g[y][x] = its[i]; } return g.map((r, y) => { const p = y === s.py; if (y === 0 || y > AH) return r.join('') + '////'; const v = [...r]; v.pop(); if (p) { if (v[AW - 1] === '/' || v[AW] !== '.') return null; v[AW] = 'п'; } return v.join('') + 'W' + (y === s.ay ? '.A/' : Math.abs(y - s.py) < 4 ? '../' : '///') + '/'; }).map((r) => r); };
const mut = (s) => { const n = JSON.parse(JSON.stringify(s)); for (let i = 1 + Math.floor(q() * 2); i--;) { if (q() < 0.6) { const [x, y] = cell(); n.g[y - 1][x - 1] ^= 1; } else if (q() < 0.85) n.p[Math.floor(q() * its.length)] = cell(); else if (q() < 0.5) n.py = cell()[1]; else n.ay = cell()[1]; } return n; };
const score = (pl) => { const p = pl.replace(/~\d+/g, ''); let aw = false, n = 0, ch = 0, la = ''; for (const c of p) { if (c === 'q') aw = !aw; else if (aw && 'UDLR'.includes(c)) { n++; if (c !== la) ch++; la = c; } } return [(TG < 99 ? 20 - Math.abs(n - TG) * 2 + ch * 0.5 : ch * 1.2 + Math.min(n, 40) * 0.6) - p.length / 40, n, ch]; };
let cur = null, cs = -1, best = null, last = Date.now(), all = [], tried = 0; const t0 = Date.now();
while (Date.now() - t0 < sec * 1000) {
  const m = Array.from({ length: 32 }, () => (cur ? mut(cur) : rnd())), b = m.map((z) => { const v = build(z); return v && v.every(Boolean) ? v : null; }), ix = b.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!ix.length) continue; tried += ix.length;
  const r = batch(ix.map((i) => b[i]), 120000);
  for (const [k, i] of ix.entries()) { if (!r[k].ok) continue; const [v, n, ch] = score(r[k].plan); if (v < cs && q() > Math.exp((v - cs) / 0.8)) continue; const open = m[i].g.flat().filter(Boolean).length; if (open > AW * AH * 0.6) continue; cur = m[i]; cs = v; if (!best || v > best.v) { best = { v, n, ch, head: r[k].head, plan: r[k].plan, map: b[i] }; last = Date.now(); } }
  if (Date.now() - last > 40000) { all.push(best); best = null; cur = null; cs = -1; last = Date.now(); }
}
all.push(best); all = all.filter(Boolean).sort((a, z) => z.v - a.v); console.log('пробовала', tried); for (const b of all.slice(0, 4)) console.log(b.v.toFixed(1), 'ходов', b.n, 'поворотов', b.ch, b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
