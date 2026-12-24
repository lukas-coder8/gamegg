global.window = globalThis;
const fs = require('fs'), P = require('path').join(__dirname, '../../../');
const { gold, solve } = require('../tyurma-bonus/reshatel.js'), F = require(P + 'tools/levels-file.js');
const N = { U: 'up', D: 'down', L: 'left', R: 'right' };
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const file = P + 'src/levels/levels.js', book = F.read(file); window.LEVELS = book.levels; window.CHAPTERS = book.chapters;
const pick = (r, a) => a[Math.floor(r() * a.length)];
const T = { 'lug-01': { pad: 0, near: 0.4, mid: 0.05 }, 'lug-02': { pad: 0, near: 0.2, mid: 0.04 }, 'lug-54': { pad: 3, near: 0.3, mid: 0 }, 'lug-33': { pad: 1, near: 0.4, mid: 0.06 }, 'sb-10': { pad: 0, near: 0.55, mid: 0.13 }, 'lug-24': { pad: 0, near: 0.45, mid: 0.12 }, 'sb-05': { pad: 0, near: 0.55, mid: 0.12 }, 'sb-09': { pad: 1, near: 0.4, mid: 0.09 }, 'sb-07': { pad: 0, near: 0.55, mid: 0.11 } };
const play = (l, plan, each) => { const s = Game.createState(l); Game.resolve(s); each(s); const toks = plan.match(/~\d+|./g); for (const c of toks) { if (c[0] === '~') { for (let i = 0; i < +c.slice(1); i++) { Game.tick(s, 0.05); Game.resolve(s); } } else if (N[c]) Game.tryMove(s, N[c]); else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); else if (c === '!') Game.use(s); for (let i = 0; i < 4; i++) Game.resolve(s); each(s); } return s; };
const collected = (l, plan) => { const s = play(l, plan, () => {}); return s.items.length; };
for (const id in T) {
  const l = book.levels.find((q) => q.id === id), o = T[id], left0 = collected(l, l.solution);
  let map = l.map.map((r) => [...r]), gr = l.ground ? l.ground.map((r) => [...r]) : map.map((r) => r.map(() => '.')), top = l.top ? l.top.map((r) => [...r]) : null;
  if (id === 'lug-01') map = map.map((r, y) => r.map((c, x) => 'JMINhL'.includes(c) ? (c === 'L' ? '.' : (x + y) % 3 ? 'H' : 'H') : c));
  if (id === 'lug-02') { map = map.map((r, y) => r.map((c, x) => (x === 0 || x === 14) && c === 'z' ? 'H' : c)); map[0] = [...'HHHHHHHHHHHHHHH']; map[1][5] = '$'; map[1][9] = '$'; gr[0].fill('.'); }
  let W = map[0].length; const ring = (c) => { map = [Array(W + 2).fill(0).map(c), ...map.map((r) => [c(), ...r, c()]), Array(W + 2).fill(0).map(c)]; gr = [Array(W + 2).fill('.'), ...gr.map((r) => ['.', ...r, '.']), Array(W + 2).fill('.')]; if (top) top = [Array(W + 2).fill('.'), ...top.map((r) => ['.', ...r, '.']), Array(W + 2).fill('.')]; W += 2; };
  const rr = rng(id.length * 91 + 5); for (let i = 0; i < o.pad; i++) ring(i === 0 && o.pad > 1 ? () => 'H' : i === 1 ? () => pick(rr, ['Y', '*']) : () => 'H');
  const H = map.length; let plan = l.solution;
  const make = (m, g) => ({ ...l, map: m.map((r) => r.join('')), ground: g.map((r) => r.join('')), top: top ? top.map((r) => r.join('')) : null });
  if (id === 'lug-02') { let good = null; for (let k = 1; k < plan.length && !good; k++) { try { const G = gold(make(map, gr), plan.slice(0, -k)); if (G.won || !G.left) good = G.plan; } catch (e) { continue; } } plan = good || plan; }
  let ok = null;
  for (let seed = 1; seed < 300 && !ok; seed++) {
    const r = rng(seed * 131 + id.charCodeAt(4)), m = map.map((q) => q.slice()), g = gr.map((q) => q.slice()), L0 = make(map, gr), used = new Set();
    play(L0, plan, (s) => { used.add(s.hero.x + ',' + s.hero.y); s.objects.forEach((q) => used.add(q.x + ',' + q.y)); });
    for (let k = 0; k < 6; k++) { const cx = r() * W, cy = r() * H, a = 1.5 + r() * 3, b = 1.2 + r() * 2.2; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1) g[y][x] = ','; }
    const at = (x, y) => (m[y] || [])[x] || 'H';
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (m[y][x] !== '.' || used.has(x + ',' + y) || (top && top[y][x] !== '.')) continue;
      const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => at(x + a, y + b));
      if (nb.some((c) => 'WLdcTGUVAPxDEKu@^>v<IJMNfhr'.includes(c))) continue;
      const wall = nb.some((c) => 'H/'.includes(c)), like = [at(x - 1, y), at(x, y - 1)].filter((c) => 'Y*0'.includes(c));
      if (r() < (wall ? o.near : like.length ? 0.32 : o.mid)) m[y][x] = like.length && r() < 0.6 ? like[0] : pick(r, ['Y', 'Y', '*', '*', '0']);
    }
    const st = [], seen = new Set(), free = (x, y) => m[y] && '.$oLdcx@AP'.includes(m[y][x]); const f0 = Game.createState(L0); st.push([f0.hero.x, f0.hero.y]);
    const flood = (mm) => { const q = [[f0.hero.x, f0.hero.y]], z = new Set([q[0].join()]); for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b), c = (mm[y + b] || [])[x + a]; if (z.has(k) || !c || !'.$oLdcx@PE'.includes(c)) continue; z.add(k); q.push([x + a, y + b]); } return z; };
    const A = flood(map), B = flood(m); let bad = false; for (const k of A) { const [x, y] = k.split(',').map(Number); if (!B.has(k) && !'Y*0'.includes(m[y][x])) bad = true; } if (bad) continue;
    const L = make(m, g), rp = Replay.run(L, plan); if (!rp.won || collected(L, plan) > left0) continue;
    ok = { ...L, solution: plan }; if (!top) delete ok.top;
    console.log(id, l.name, 'зерно', seed, W + 'x' + H, 'осталось не собрано', collected(L, plan), 'было', left0);
  }
  if (!ok) { console.log(id, l.name, 'НЕ ВЫШЛО', Replay.run(make(map, gr), plan)); continue; }
  book.levels[book.levels.indexOf(l)] = ok;
}
F.write(process.argv[2] || '/tmp/lugnew.js', book.levels, book.chapters);
fs.writeFileSync('/tmp/lugnew.json', JSON.stringify(Object.keys(T).map((id) => book.levels.find((q) => q.id === id))));
