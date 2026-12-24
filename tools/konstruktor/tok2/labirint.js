const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function gen(seed, cols, rows, lines) {
  const R = rnd(seed), n = cols * rows, sw = Array(n).fill(null), links = [];
  const pick = (a) => a[Math.floor(R() * a.length)];
  const kinds = [...Array(lines).keys()];
  const start = pick([0, cols, 2 * cols].filter((q) => q < n)), goal = cols - 1 + cols * Math.floor(R() * rows);
  let init = 0; for (const k of kinds) if (R() < 0.4) init |= 1 << k;
  for (const k of kinds) for (let i = 0; i < 1 + (R() < 0.75) + (R() < 0.35); i++) { const c = Math.floor(R() * n); if (sw[c] === null && c !== goal) sw[c] = k; }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    if (x + dx >= cols || y + dy >= rows) continue; const a = y * cols + x, b = (y + dy) * cols + x + dx, q = R();
    const t = q < 0.17 ? 'wall' : q < 0.25 ? 'open' : q < 0.63 ? 'door' : 'fence'; links.push({ a, b, t, k: pick(kinds) });
  }
  return { cols, rows, sw, links, start, goal, init, lines };
}
function bfs(m) {
  const n = m.cols * m.rows, adj = Array.from({ length: n }, () => []); for (const l of m.links) if (l.t !== 'wall') { adj[l.a].push([l.b, l]); adj[l.b].push([l.a, l]); }
  const id = (c, p) => c * 8 + p, seen = new Map([[id(m.start, m.init), { d: 0, from: null }]]), q = [[m.start, m.init, 0]]; let best = null; const used = new Set();
  const zero = [[m.start, m.init, 0]]; const dist = new Map([[id(m.start, m.init), 0]]); const prev = new Map(); let dq = zero;
  while (dq.length) { const [c, p, d] = dq.shift(); if (dist.get(id(c, p)) < d) continue; if (c === m.goal && best === null) best = [c, p, d];
    for (const [to, l] of adj[c]) { const on = p >> l.k & 1; if ((l.t === 'door' && !on) || (l.t === 'fence' && on)) continue; const k = id(to, p); if (!dist.has(k) || dist.get(k) > d) { dist.set(k, d); prev.set(k, [c, p]); dq.unshift([to, p, d]); } }
    if (m.sw[c] !== null) { const np = p ^ (1 << m.sw[c]), k = id(c, np); if (!dist.has(k) || dist.get(k) > d + 1) { dist.set(k, d + 1); prev.set(k, [c, p]); dq.push([c, np, d + 1]); } } }
  if (!best) return null; const way = []; let cur = [best[0], best[1]]; while (cur) { way.unshift(cur); cur = prev.get(id(...cur)); }
  const rooms = new Set([...dist.keys()].map((k) => k >> 3)); const back = new Set(way.map((w) => w[0])).size;
  return { d: best[2], way, rooms: rooms.size, states: dist.size, back, moves: way.length };
}
module.exports = { gen, bfs, rnd };
if (require.main === module) {
  const [cols, rows, lines, count, seed0] = process.argv.slice(2).map(Number); const top = [];
  for (let s = seed0 || 1; s < (seed0 || 1) + count; s++) { const m = gen(s, cols, rows, lines), b = bfs(m); if (!b || b.rooms < cols * rows) continue; const score = b.d * 3 + b.moves + b.states / 20 - m.links.filter((l) => l.t === 'open').length; top.push([score, s, b.d, b.moves, b.states]); }
  top.sort((a, b) => b[0] - a[0]); console.log('подошло', top.length); for (const t of top.slice(0, 8)) console.log('зерно', t[1], 'щелчков', t[2], 'шагов', t[3], 'состояний', t[4]);
}
