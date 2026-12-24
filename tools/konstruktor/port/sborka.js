const fs = require('fs'), { levels, Solver } = require('./uroki.js'), { exam } = require('./ruka.js'), P = require('path').join(__dirname, '../../../'), F = require(P + 'tools/levels-file.js');
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LOOK = { n: 'up', s: 'down', w: 'left', e: 'right' }, TILT = { '^': 'up', v: 'down', '<': 'left', '>': 'right' };
const D = { U: 'up', D: 'down', L: 'left', R: 'right' };
const trace = (l, plan) => { const s = Game.createState(l), used = new Set(), walk = []; const note = () => { used.add(s.hero.x + ',' + s.hero.y); walk.push(s.hero.x + ',' + s.hero.y); s.objects.forEach((o) => used.add(o.x + ',' + o.y)); }; note(); for (const c of plan.match(/~\d+|./g)) { if (c[0] === '~') { for (let i = 0; i < +c.slice(1); i++) Game.tick(s, 0.05); continue; } if (D[c]) Game.tryMove(s, D[c]); else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); else if (c === 'r') Game.lever(s); else if (LOOK[c]) Game.look(s, LOOK[c]); else if (TILT[c]) Game.tilt(s, TILT[c]); else if (c === '!') Game.use(s); for (let i = 0; i < 5; i++) Game.resolve(s); note(); } return { used, walk }; };
const out = [];
for (const [i, { l }] of levels.entries()) {
  const r = i < 6 ? Solver.solve(l, { limit: 400000 }) : { plan: exam() }, plan = r.solution || r.plan || r.path, { used, walk } = trace(l, plan);
  let done = null;
  for (let seed = 1; seed < 200 && !done; seed++) {
    const q = rng(seed * 57 + i), g = l.map.map((z) => [...z]), start = walk[0];
    g.forEach((row, y) => row.forEach((c, x) => {
      if (c !== '.' || used.has(x + ',' + y)) return;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => g[y + b][x + a]);
      if (nb.some((k) => 'GUTPdc@AxЯюЙйЧэёшщЩW'.includes(k))) return;
      if (q() < (nb.includes('/') ? 0.3 : 0.06)) g[y][x] = q() < 0.6 ? 'Y' : '*';
    }));
    const m = { ...l, map: g.map((z) => z.join('')), status: 'verified', solution: plan };
    const s = Game.createState(m), seen = new Set([start]), st = [start]; while (st.length) { const [x, y] = st.pop().split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && !'/Y*fTЩ'.includes(g[y + b][x + a])) { seen.add(k); st.push(k); } } }
    const cut = l.map.some((row, y) => [...row].some((c, x) => c === '.' && g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => '/Y*f'.includes(g[y + b][x + a])))); if (cut) continue;
    if (!m.sandbox) {
      const cells = [...new Set(walk)].filter((k) => { const [x, y] = k.split(',').map(Number); return l.map[y][x] === '.'; }), mv = new Set(); { const t = Game.createState(l); t.objects.forEach((o) => mv.add(o.x + ',' + o.y)); }
      const ch = []; for (const k of cells.sort(() => q() - 0.5)) { const [x, y] = k.split(',').map(Number); if (ch.length < 7 && ch.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) > 3) && k !== start) ch.push([x, y]); }
      ch.forEach(([x, y], n) => { g[y][x] = n < 3 ? 'o' : '$'; }); m.map = g.map((z) => z.join(''));
    }
    const rp = Replay.run(m, plan); if (!rp.won) continue;
    if (!m.sandbox) { const t = Game.createState(m); for (const c of plan) { if (D[c]) Game.tryMove(t, D[c]); else if (LOOK[c]) Game.look(t, LOOK[c]); else if (c === '!') Game.use(t); for (let k = 0; k < 5; k++) Game.resolve(t); } if (t.items.length) continue; }
    done = m;
  }
  console.log(l.id, l.name, done ? 'готов' : 'НЕ ВЫШЛО'); if (done) out.push(done);
}
fs.writeFileSync('/tmp/por.json', JSON.stringify(out));
if (process.argv[2] === 'v-igru') { const p = P + 'src/levels/levels.js', b = F.read(p), ids = new Set(out.map((l) => l.id)); F.write(p, b.levels.filter((l) => !ids.has(l.id)).concat(out), b.chapters); }
