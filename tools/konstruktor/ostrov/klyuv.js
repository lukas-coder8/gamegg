const { batch, sub } = require('./obshee.js'), { rng } = require('./poisk.js');
const [seed, sec, NW, TG] = process.argv.slice(2).map(Number), q = rng(seed), AW = 6, AH = 4, W = 17;
const cell = () => [1 + Math.floor(q() * AW), 1 + Math.floor(q() * AH)], str = () => [1 + Math.floor(q() * 8), AH + 2 + Math.floor(q() * 4)];
const rnd = () => ({ p: [cell(), cell(), cell(), cell(), str(), str()], f: 2 + Math.floor(q() * (AW - 1)), w: Array.from({ length: NW }, (_, i) => (i % 3 ? cell() : str())) });
const its = ['ф', 'c', 'c', 'Q', 'P', '@'];
const build = (s) => { const g = Array.from({ length: AH + 7 }, () => Array(W).fill('/')); for (let y = 1; y <= AH; y++) for (let x = 1; x <= AW; x++) g[y][x] = '.'; for (let y = AH + 2; y < AH + 6; y++) for (let x = 1; x < 9; x++) g[y][x] = '.'; g[AH + 1][s.f] = '.'; g[AH + 2][s.f] = 'Ц'; const r = AH + 4; g[r][9] = 'U'; g[r][10] = '.'; g[r][11] = '.'; g[r][12] = 'V'; for (let y = r - 1; y < r + 2; y++) for (let x = 13; x < 16; x++) g[y][x] = '.'; g[r - 1][15] = 'Ю'; g[AH + 5][1] = 'a'; for (const [x, y] of s.w) if (g[y][x] === '.') g[y][x] = '/'; for (const [i, [x, y]] of s.p.entries()) { if (g[y][x] !== '.') return null; g[y][x] = its[i]; } return g.map((z) => z.join('')); };
const mut = (s) => { const n = JSON.parse(JSON.stringify(s)); for (let i = 1 + Math.floor(q() * 2); i--;) { const z = q(); if (z < 0.5) { const j = Math.floor(q() * NW); n.w[j] = j % 3 ? cell() : str(); } else if (z < 0.6) n.f = 2 + Math.floor(q() * (AW - 1)); else { const j = Math.floor(q() * 6); n.p[j] = j < 4 ? cell() : str(); } } return n; };
const score = (pl, h) => { const p = pl.replace(/~\d+/g, ''), f = p.split('f').length - 1, t = p.split('q').length - 1, ln = +h.match(/lines=(\d+)/)[1]; return f ? 20 + Math.min(f, 3) * 3 - Math.abs(ln - TG) * 0.6 - Math.max(0, t - 8) * 0.8 : 1; };
let cur = null, cs = -1, best = null, last = Date.now(), tried = 0; const t0 = Date.now(), all = [];
while (Date.now() - t0 < sec * 1000) {
  const m = Array.from({ length: 10 }, () => (cur ? mut(cur) : rnd())), b = m.map(build), ix = b.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!ix.length) continue; tried += ix.length;
  const r = batch(ix.map((i) => b[i]), 200000);
  for (const [k, i] of ix.entries()) { if (!r[k].ok) continue; const v = score(r[k].plan, r[k].head); if (v < cs && q() > Math.exp((v - cs) / 0.8)) continue; cur = m[i]; cs = v; if (!best || v > best.v) { best = { v, head: r[k].head, plan: r[k].plan, map: b[i] }; last = Date.now(); } }
  if (Date.now() - last > 45000) { all.push(best); best = null; cur = null; cs = -1; last = Date.now(); }
}
all.push(best); console.log('пробовала', tried); for (const b of all.filter(Boolean).sort((a, z) => z.v - a.v).slice(0, 2)) console.log(b.v.toFixed(1), b.head, '\n' + b.plan + '\n' + b.map.join('\n'));
