const { batch, sub } = require('./obshee.js');
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const measure = (plan) => { const p = plan.replace(/~\d+/g, ''), ev = (p.match(/[c*f!q]/g) || []).length; return { ev, len: p.length }; };
function search({ base, zones, items, walls = 0, wall = '/', sec = 60, seed = 1, cap = 60000, score, need, width = 24, T = 1.5, start, keep }) {
  const q = rng(seed), H = base.length, W = base[0].length, cells = {}; zones.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') (cells[c] = cells[c] || []).push([x, y]); }));
  const zc = (z) => [...z].flatMap((k) => cells[k] || []);
  const build = (st) => { const g = base.map((r) => [...r]); for (const [x, y] of st.w) if (g[y][x] === '.') g[y][x] = wall; for (const [i, p] of st.p.entries()) { const [x, y] = p; if (g[y][x] !== '.' && !(g[y][x] === wall && st.w.some((w) => w[0] === x && w[1] === y))) return null; g[y][x] = items[i].ch; } return g.map((r) => r.join('')); };
  const pick = (a) => a[Math.floor(q() * a.length)];
  const rnd = () => ({ p: items.map((it) => pick(zc(it.z))), w: Array.from({ length: walls }, () => pick(zc(items.wz || Object.keys(cells).join('')))) });
  const mut = (s) => { const n = { p: s.p.map((a) => [...a]), w: s.w.map((a) => [...a]) }; const k = 1 + Math.floor(q() * 3); for (let i = 0; i < k; i++) { if (n.w.length && q() < 0.4) { const j = Math.floor(q() * n.w.length); n.w[j] = pick(zc(Object.keys(cells).join(''))); } else { const j = Math.floor(q() * n.p.length); const z = zc(items[j].z); if (q() < 0.5) { const c = z.filter(([a, b]) => Math.abs(a - n.p[j][0]) + Math.abs(b - n.p[j][1]) <= 2); n.p[j] = pick(c); } else n.p[j] = pick(z); } } return n; };
  const t0 = Date.now(); let cur = start ? { p: start.p, w: start.w } : null, cs = -1, best = null, tried = 0, last = Date.now(); const found = [];
  while (Date.now() - t0 < sec * 1000) {
    const c = Array.from({ length: width }, () => (cur && !(cs < 0 && !start) ? mut(cur) : rnd())), m = c.map(build), idx = m.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (!idx.length) continue;
    const r = batch(idx.map((i) => m[i]), cap); tried += idx.length;
    for (const [k, i] of idx.entries()) { if (!r[k].ok) continue; const v = score(measure(r[k].plan), r[k], m[i]); if (v < 0) continue;
      if (cs < 0 || v >= cs || q() < Math.exp((v - cs) / T)) {
        if (need && v > cs - 1) { const t = batch(need.map((n) => sub(m[i], n)), cap * 2); if (t.some((z) => z.ok || z.over || !z.head)) continue; }
        cur = c[i]; cs = v; if (!best || v > best.v) { best = { v, map: m[i], plan: r[k].plan, head: r[k].head, st: c[i] }; found.push(best); last = Date.now(); } } }
    if (Date.now() - last > (keep || 40) * 1000) { cur = null; cs = -1; last = Date.now(); }
  }
  return { best, found, tried };
}
module.exports = { search, measure, rng };
