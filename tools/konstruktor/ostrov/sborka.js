const fs = require('fs'), { levels, Solver, P } = require('./uroki.js'), { plan, STEPS } = require('./ruka.js'), F = require(P + 'tools/levels-file.js');
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const D = { U: 'up', D: 'down', L: 'left', R: 'right' }, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const trace = (l, p) => { const s = Game.createState(l), used = new Set(), walk = []; const note = () => { used.add(s.hero.x + ',' + s.hero.y); walk.push(s.hero.x + ',' + s.hero.y); s.objects.forEach((o) => used.add(o.x + ',' + o.y)); }; note(); for (const c of p.match(/~\d+|./g)) { if (c[0] === '~') { for (let i = 0; i < +c.slice(1); i++) { Game.tick(s, 0.05); Game.resolve(s); } continue; } if (D[c]) Game.tryMove(s, D[c]); else if (c === 'c') Game.place(s); else if (c === 'q') Game.whistle(s); else if (c === 'f') Game.gift(s); else if (c === '*') { Game.remote(s); for (let i = 0; i < 100; i++) { Game.tick(s, 0.05); Game.resolve(s); } } else if (c === '!') Game.use(s); for (let k = 0; k < 5; k++) Game.resolve(s); note(); } return { used, walk, s }; };
const out = [];
for (const [i, { l }] of levels.entries()) {
  const r = i < 6 ? Solver.solve(l, { limit: 400000 }) : { solution: plan(l, STEPS) }, p = r.solution || r.plan || r.path, { used, walk } = trace(l, p), W = l.map[0].length, H = l.map.length;
  let done = null;
  for (let seed = 1; seed < 400 && !done; seed++) {
    const q = rng(seed * 57 + i * 7), g = l.map.map((z) => [...z]), start = walk[0], own = (x, y) => l.map[y][x] === '.' && !used.has(x + ',' + y);
    const near = (x, y) => N4.some(([a, b]) => 'GUTPdcAxфЦпW12'.includes(l.map[y + b][x + a]));
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (own(x, y) && !near(x, y) && N4.filter(([a, b]) => g[y + b][x + a] === '/').length >= 2 && q() < 0.7) g[y][x] = '/';
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (g[y][x] === '.' && own(x, y) && !near(x, y)) { const nb = N4.map(([a, b]) => g[y + b][x + a]); if (nb.includes('Y') || nb.includes('*')) continue; if (q() < (nb.includes('/') ? 0.34 : 0.07)) g[y][x] = q() < 0.55 ? 'Y' : '*'; }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '/' && (x === 1 || y === 1 || x === W - 2 || y === H - 2)) { let ok = true; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = g[y + b][x + a]; if (c !== '/' && !(c === 'W' && (x + a === 0 || y + b === 0 || x + a === W - 1 || y + b === H - 1))) ok = false; } if (ok && Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y) <= 3) g[y][x] = '~'; }
    g.forEach((z, y) => z.forEach((c, x) => { if (c === '~') g[y][x] = 'W'; }));
    const wall = '/Y*fTЦ', cut = l.map.some((row, y) => [...row].some((c, x) => c === '.' && g[y][x] === '.' && N4.every(([a, b]) => wall.includes(g[y + b][x + a])))); if (cut) continue;
    if (!l.sandbox) {
      const cells = [...new Set(walk)].filter((k) => { const [x, y] = k.split(',').map(Number); return l.map[y][x] === '.'; }), ch = [];
      for (const k of cells.sort(() => q() - 0.5)) { const [x, y] = k.split(',').map(Number); if (ch.length < 7 && k !== start && ch.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) > 3)) ch.push([x, y]); }
      if (ch.length < 7) continue; ch.forEach(([x, y], n) => { g[y][x] = n < 3 ? 'o' : '$'; });
    }
    const m = { ...l, status: 'verified', solution: p, map: g.map((z) => z.join('')) }, rp = Replay.run(m, p); if (!rp.won) continue;
    if (!l.sandbox && trace(m, p).s.items.length) continue;
    done = m;
  }
  console.log(l.id, l.name, done ? 'готов' : 'НЕ ВЫШЛО', done ? '\n' + done.map.join('\n') : ''); if (done) out.push(done);
}
fs.writeFileSync('/tmp/ost.json', JSON.stringify(out));
if (process.argv[2] === 'v-igru') { const p = P + 'src/levels/levels.js', b = F.read(p), ids = new Set(out.map((l) => l.id)), rest = b.levels.filter((l) => !ids.has(l.id)); const ch = b.chapters.map((c) => c.name), k = ch.indexOf('Остров'); let at = rest.length; for (let i = 0; i < rest.length; i++) if (ch.indexOf(rest[i].chapter) > k) { at = i; break; } rest.splice(at, 0, ...out); F.write(p, rest, b.chapters); }
