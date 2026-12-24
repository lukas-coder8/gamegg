const fs = require('fs'), R = require('./reshatel.js'), K = require('./karty.js');
const N = { U: 'up', D: 'down', L: 'left', R: 'right' };
const HINT = { 'tur-81': 'Ворот двое, а ящик один. Что ещё может встать в проёме?', 'tur-82': 'Ящик тут не просто так стоит. А кто ещё умеет заслонить луч?', 'tur-83': 'Зеркало открыло дверь и само же мешает. Обязательно ли стоять рядом, чтобы его убрать?', 'tur-84': 'Свет, ящик, бочка. Попробуй представить, что будет, если начать не с того.' };
function rng(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function used(l, plan) {
  const s = Game.createState(l), u = new Set(), add = () => { u.add(s.hero.x + ',' + s.hero.y); s.objects.forEach((o) => u.add(o.x + ',' + o.y)); s.spots.forEach((p) => Game.beam(s, p).forEach((c) => u.add(c.join()))); };
  Game.resolve(s); add();
  for (const c of plan) { if (N[c]) Game.tryMove(s, N[c]); else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); for (let i = 0; i < 80 && (i < 1 || Game.hasLitDynamite(s)); i++) { Game.tick(s, 0.05); Game.resolve(s); } add(); }
  return u;
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const out = [];
for (const l0 of K) {
  const base = R.solve(l0), u = used(l0, R.gold(l0, base.plan).plan); let best = null;
  for (let seed = 1; seed <= 400 && !best; seed++) {
    const r = rng(seed * 77 + l0.id.length), g = l0.map.map((x) => [...x]), H = g.length, W = g[0].length;
    const wall = (x, y) => l0.map[y][x] === 'w';
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '.' && !u.has(x + ',' + y)) {
      const by = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([p, q]) => wall(x + p, y + q)).length, near = [g[y][x - 1], g[y - 1][x]].filter((c) => 'Y*s#0%'.includes(c));
      if (r() < (by > 1 ? 0.75 : by ? 0.45 : near.length ? 0.3 : 0.12)) g[y][x] = near.length && r() < 0.65 ? near[0] : pick(r, ['Y', '*', '*', 's', '#', '0', '%']);
    }
    for (let k = 0; k < W * H / 40; k++) {
      let x = 1 + Math.floor(r() * (W - 2)), y = 1 + Math.floor(r() * (H - 2)); const kind = pick(r, [['#', '0'], ['s', '%'], ['%', '%', '#'], ['Y', '*'], ['0', '#', 's']]);
      for (let q = 0; q < 6; q++) {
        let deep = true; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!l0.map[y + b] || !wall(x + a, y + b)) { if (!l0.map[y + b] || l0.map[y + b][x + a] == null) deep = false; else deep = false; }
        if (deep) g[y][x] = pick(r, kind);
        x = Math.max(1, Math.min(W - 2, x + pick(r, [-1, 0, 1]))); y = Math.max(1, Math.min(H - 2, y + pick(r, [-1, 0, 1])));
      }
    }
    const l = { ...l0, map: g.map((q) => q.join('')) }, a = R.solve(l); if (!a.ok || a.acts < base.acts) continue;
    const s0 = Game.createState(l), seenAll = new Set(); { const s = s0; Game.resolve(s); const add = () => { for (const [k] of R.reach(s)) seenAll.add(k); }; add(); for (const c of a.plan) { if (N[c]) Game.tryMove(s, N[c]); else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); for (let i = 0; i < 80 && (i < 1 || Game.hasLitDynamite(s)); i++) { Game.tick(s, 0.05); Game.resolve(s); } add(); } }
    const u2 = used(l, a.plan); let cells = [...seenAll].map((k) => [k % W, (k / W) | 0]).filter(([x, y]) => g[y][x] === '.' && !u2.has(x + ',' + y));
    cells = cells.map((c) => [c, r()]).sort((p, q) => p[1] - q[1]).map((c) => c[0]);
    const put = [], far = (c, d) => put.every((p) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) >= d);
    for (const [ch, n, d] of [['Ф', 3, 6], ['Г', 5, 4]]) { let k = 0; for (const c of cells) { if (k >= n) break; if (g[c[1]][c[0]] === '.' && far(c, d)) { g[c[1]][c[0]] = ch; put.push(c); k++; } } if (k < n - (ch === 'Г' ? 2 : 0)) { put.length = 0; break; } }
    if (!put.length) continue;
    const L = { ...l, map: g.map((q) => q.join('')) }; let G; try { G = R.gold(L, a.plan); } catch (e) { continue; }
    if (!G.won || G.left) continue;
    best = { ...L, hint: HINT[l0.id], status: 'verified', solution: G.plan }; console.log(l0.id, l0.name, 'зерно', seed, 'действий', a.acts, JSON.stringify(G.loot));
  }
  if (!best) console.log(l0.id, 'НЕ СОБРАЛСЯ'); else out.push(best);
}
fs.writeFileSync('/tmp/tb.json', JSON.stringify(out));
