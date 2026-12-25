const NX = 6, NY = 5, W = 28, H = 23, D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const rng = (seed) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const isl = (x, y) => (x % 5 < 3 && y % 5 < 3 ? ((x / 5) | 0) + ((y / 5) | 0) * NX : -1);
const fl = (c) => '.x$@'.includes(c);
function edges(g) {
  const e = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!fl(g[y][x])) continue; const hit = [];
    for (const [a, b] of D) { if (!g[y + b] || g[y + b][x + a] !== 'п') continue; const c = [1, 2, 3].map((i) => (g[y + b + b * i] || [])[x + a + a * i] || '#'); hit.push(c[0] === 'W' && c[1] === 'W' && fl(c[2]) ? isl(x + a * 4, y + b * 4) : -1); }
    const good = hit.filter((k) => k >= 0); if (good.length > 1) return null; if (good.length) { if (hit.length > 1) return null; e.push([isl(x, y), good[0], x, y]); }
  }
  return e;
}
function solid(g, k) { const X = (k % NX) * 5, Y = ((k / NX) | 0) * 5, c = []; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) if (fl(g[Y + b][X + a])) c.push([X + a, Y + b]); const z = new Set([c[0].join()]), q = [c[0]]; for (const [x, y] of q) for (const [a, b] of D) { const n = [x + a, y + b]; if (z.has(n.join()) || !c.some((o) => o.join() === n.join())) continue; z.add(n.join()); q.push(n); } return z.size === c.length && c.length; }
function seenFrom(g, z, fallen) {
  const see = new Set(), T = (x, y) => (fallen.has(x + ',' + y) ? '=' : (g[y] || [])[x]), reg = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (z.has(isl(x, y)) && fl(T(x, y))) reg.push([x, y]);
  for (const [x, y] of reg) for (const [a, b] of D) for (let i = 1; i < 30; i++) { const X = x + a * i, Y = y + b * i, t = T(X, Y); if (!t) break; see.add(X + ',' + Y); if (!'.x$@W='.includes(t)) break; }
  return see;
}
function chance(g, e, sticks, start, goal, r, mode, extra = 0, n = 300) {
  const co = {}; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '$') co[isl(x, y)] = x + ',' + y;
  const at = {}; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'x') at[isl(x, y)] = x + ',' + y;
  let win = 0, sure = 0, all = 0; const memo = new Map();
  for (let t = 0; t < n; t++) {
    const z = new Set([start]); let have = 1 + extra; const back = [start];
    for (;;) {
      if (z.has(goal)) { win++; break; } if (!have) break;
      let o = []; for (let i = back.length; i-- && !o.length;) o = e.filter(([a, b]) => a === back[i] && !z.has(b));
      if (!o.length) break;
      if (mode) {
        const key = [...z].sort((a, b) => a - b).join(); let see = memo.get(key); if (!see) memo.set(key, see = seenFrom(g, z, new Set()));
        const every = e.filter(([a, b]) => z.has(a) && !z.has(b)), ok = every.filter(([, b]) => see.has(at[b])); all++;
        const bad = (b) => see.has(co[b]); if (o.some(([, b]) => !bad(b))) o = o.filter(([, b]) => !bad(b)); else if (every.some(([, b]) => !bad(b))) o = every.filter(([, b]) => !bad(b));
        const near = o.filter(([, b]) => see.has(at[b])); if (near.length) { o = near; sure++; } else if (ok.length) { o = ok; sure++; }
      }
      const k = o[(r() * o.length) | 0][1]; have--; z.add(k); back.push(k); if (sticks.has(k)) have++;
    }
  }
  return mode ? [win / n, sure / all] : win / n;
}
function make(seed) {
  const r = rng(seed), pick = (a) => a[(r() * a.length) | 0], id = (i, j) => i + j * NX, nb = (n) => D.map(([a, b], d) => [n % NX + a, ((n / NX) | 0) + b, d]).filter(([i, j]) => i >= 0 && j >= 0 && i < NX && j < NY).map(([i, j, d]) => [id(i, j), d]);
  const path = [id(0, 1 + ((r() * 3) | 0))]; while (path.length < 11) { const o = nb(path.at(-1)).filter(([k]) => !path.includes(k)); if (!o.length) return null; path.push(pick(o)[0]); }
  const goal = path.at(-1); if (goal % NX < 3) return null;
  const T = new Set(path), F = [...Array(NX * NY).keys()].filter((k) => !T.has(k)), rank = new Map(F.map((k) => [k, r()])), out = Array.from({ length: NX * NY }, () => []);
  for (const f of F) out[f] = nb(f).filter(([k]) => rank.has(k) && rank.get(k) > rank.get(f)).sort(() => r() - 0.5).slice(0, 2);
  const depth = (f) => 1 + Math.max(0, ...out[f].map(([k]) => depth(k)));
  let few = 0; const wrong = [];
  for (let i = 0; i < 10; i++) { const o = nb(path[i]).filter(([k]) => rank.has(k)).sort((a, b) => depth(b[0]) - depth(a[0])).slice(0, i ? 1 : 2); if (!o.length) few++; wrong.push(o.length ? depth(o[0][0]) : 0); out[path[i]] = [nb(path[i]).find(([k]) => k === path[i + 1]), ...o]; }
  if (few > 1) return null;
  const reach = new Set(), st = [path[0]]; while (st.length) { const k = st.pop(); if (reach.has(k)) continue; reach.add(k); for (const [z] of out[k]) st.push(z); }
  return { path, out, goal, wrong, reach, score: wrong.reduce((a, b) => a + Math.min(b, 5), 0) + reach.size * 0.7 - few * 4 - wrong.filter((x) => x === 1).length * 2, r, T };
}
function lay(m) {
  const { r } = m;
  for (let t = 0; t < 1500; t++) {
    const g = Array.from({ length: H }, () => Array(W).fill('W')), O = (k) => [(k % NX) * 5, ((k / NX) | 0) * 5];
    for (const k of m.reach) { const [x, y] = O(k); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) g[y + b][x + a] = '.'; }
    const land = new Set(), stand = new Set(), ed = []; let ok = true;
    for (const k of m.reach) for (const [z, d] of m.out[k]) {
      const [x, y] = O(k), [a, b] = D[d]; let done = false;
      for (const s of [0, 1, 2].sort(() => r() - 0.5)) {
        const px = a ? x + (a > 0 ? 2 : 0) : x + s, py = b ? y + (b > 0 ? 2 : 0) : y + s, L = [px + a * 3, py + b * 3], St = [px - a, py - b];
        if (g[py][px] !== '.' || g[L[1]][L[0]] !== '.' || g[St[1]][St[0]] !== '.' || land.has(px + ',' + py) || stand.has(px + ',' + py)) continue;
        if (D.some(([c, e]) => (St[0] + c !== px || St[1] + e !== py) && (g[St[1] + e] || [])[St[0] + c] === 'п')) continue;
        if (D.some(([c, e]) => stand.has(px + c + ',' + (py + e)))) continue;
        if (z === m.goal && s !== 1) continue;
        g[py][px] = 'п'; land.add(L.join()); stand.add(St.join()); ed.push([k, z]); done = true; break;
      }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    const [gx, gy] = O(m.goal); let free = 0; for (const [a, b] of D) { const X = gx + 1 + a, Y = gy + 1 + b; if (land.has(X + ',' + Y)) free++; else g[Y][X] = 'A'; } if (free !== 1) continue; g[gy + 1][gx + 1] = 'x';
    const want = new Set(ed.map((q) => q.join()));
    const cells = []; for (const k of m.reach) if (k !== m.goal) { const [x, y] = O(k); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[y + b][x + a] === '.' && !land.has(x + a + ',' + (y + b)) && !stand.has(x + a + ',' + (y + b))) cells.push([x + a, y + b, k]); }
    for (let i = cells.length; i--;) { const j = (r() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
    for (const [x, y, k] of cells) { const bad = D.some(([c, e]) => (g[y + e] || [])[x + c] === 'п'); if (!bad && r() < 0.45) continue; g[y][x] = 'Y'; if (!solid(g, k) || solid(g, k) < 4) g[y][x] = '.'; }
    const real = edges(g); if (!real || real.some(([a, b]) => !want.has(a + ',' + b)) || new Set(real.map((q) => q[0] + ',' + q[1])).size !== want.size) continue;
    const sticks = new Set();
    for (const k of m.reach) {
      if (k === m.goal) continue; const [x, y] = O(k), f = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[y + b][x + a] === '.') f.push([x + a, y + b]); if (!f.length || !solid(g, k)) { ok = false; break; }
      const par = new Set(real.filter((q) => q[1] === k).map((q) => q[0])), see = seenFrom(g, par, new Set()), v = f.filter((c) => see.has(c.join())), c = v.length && r() < 0.8 ? v[(r() * v.length) | 0] : f[(r() * f.length) | 0];
      if (m.out[k].length) { sticks.add(k); g[c[1]][c[0]] = 'x'; } else g[c[1]][c[0]] = '$';
    }
    if (!ok) continue;
    const [sx, sy] = O(m.path[0]), f = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[sy + b][sx + a] === '.') f.push([sx + a, sy + b]); if (!f.length) continue; const st = f[(r() * f.length) | 0]; g[st[1]][st[0]] = '@';
    sticks.add(m.goal);
    return { g, real, sticks, v: [0, 1, 2, 3].map((x) => [chance(g, real, sticks, m.path[0], m.goal, r, 0, x), ...chance(g, real, sticks, m.path[0], m.goal, r, 1, x)]), start: st, barren: m.reach.size - sticks.size };
  }
  return null;
}
module.exports = { make, lay, edges, chance, isl, W, H, NX, NY, D };
if (require.main === module) {
  let best = []; const t0 = Date.now();
  for (let s = 1; s < 400000 && Date.now() - t0 < 40000; s++) { const m = make(s * 7 + 3); if (m && m.reach.size >= 27) best.push([m.score, s * 7 + 3]); }
  best.sort((a, b) => b[0] - a[0]); console.log('схем', best.length, 'лучшие', best.slice(0, 5));
  const good = []; const t1 = Date.now();
  for (const [sc, s] of best) { if (Date.now() - t1 > 200000) break; const m = make(s), l = lay(m); if (l && l.barren >= 5) l.v.forEach(([p, q, u], x) => good.push([-Math.max(0, p - 0.06) * 10 - Math.abs(q - 0.45) * 4 + sc / 50 - x * 0.1, s, l, m, x, p, q, u])); }
  good.sort((a, b) => b[0] - a[0]); console.log('уложилось', good.length);
  for (const [sc, s, l, m, x, p, q, u] of good.slice(0, 4)) console.log('зерно', s, 'запас', x, 'наугад', (p * 100).toFixed(1) + '%', 'с трубой', (q * 100).toFixed(0) + '%', 'видно заранее', (u * 100).toFixed(0) + '%', 'пустых', l.barren, 'островков', m.reach.size, 'ветки', m.wrong.join(' '), '\n' + l.g.map((r) => r.join('')).join('\n'));
}
