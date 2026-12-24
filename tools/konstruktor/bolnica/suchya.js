const { P } = require('../ostrov/obshee.js'), fs = require('fs');
const lines = fs.readFileSync(__dirname + '/suchya-karta.txt', 'utf8').trim().split('\n');
const sol = lines[1].trim().split(' ').map(Number), kind = lines[2].trim().split(' ').map(Number), E = lines.slice(3).map((r) => { const [a, b, t] = r.split(' ').map(Number); return { a, b, t }; });
let seed = +process.argv[2] || 1; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed / 65536) % n; };
const W = 26, H = 21, MID = 12, tasks = Math.max(...kind), all = (1 << tasks) - 1;
const free = (n, k) => { k |= kind[n] ? 1 << (kind[n] - 1) : 0; return { n, k }; };
const route = (() => { const go = (n, k, i, path) => {
  const q = [{ ...free(n, k), path }], seen = new Set();
  for (const s of q) { const key = s.n + '/' + s.k; if (seen.has(key)) continue; seen.add(key); if (i === sol.length && s.n === MID && s.k === all) return s.path;
    E.forEach((e, j) => { let to = null; if (e.t === 2 && e.a === s.n) to = e.b; if (e.t > 2 && (s.k >> (e.t - 3)) & 1 && (e.a === s.n || e.b === s.n)) to = e.a === s.n ? e.b : e.a; if (to != null) q.push({ ...free(to, s.k), path: s.path.concat(j) }); }); }
  for (const s of q) { const e = E[sol[i]]; if (!e || (e.a !== s.n && e.b !== s.n)) continue; const r = go(e.a === s.n ? e.b : e.a, s.k, i + 1, s.path.concat(sol[i])); if (r) return r; }
  return null; }; return go(MID, 0, 0, []); })();
if (!route) throw Error('нет маршрута');
const deg = Array(25).fill(0); E.forEach((e) => { if (e.t) { deg[e.a]++; deg[e.b]++; } });
const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, NAME = { U: 'up', D: 'down', L: 'left', R: 'right' };
function build() {
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x && y && x < W - 1 && y < H - 1 ? 'W' : 'H'))), rooms = []; let fr = 0;
  for (let n = 0; n < 25; n++) {
    const ox = 1 + (n % 5) * 5, oy = 1 + Math.floor(n / 5) * 4, fx = rnd(2), fy = rnd(2), at = (x, y) => [ox + (fx ? 3 - x : x), oy + (fy ? 2 - y : y)];
    const r = { ox, oy, bad: new Set() }, set = (x, y, c, bad = true) => { const [a, b] = at(x, y); g[b][a] = c; if (bad) r.bad.add(a + ',' + b); };
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) g[oy + y][ox + x] = deg[n] ? '.' : 'H';
    if (n === MID) { set(1, 1, 'T'); set(2, 1, '@', false); }
    else if (kind[n] > 2) { set(0, 0, String((fr++ % 6) + 1)); set(1, 0, 'G'); set(0, 1, 'f'); set(1, 1, 'f'); set(2, 1, 'd'); r.bad.add(at(2, 0).join()); r.stand = at(2, 2); r.push = fy ? 'D' : 'U'; for (const [x, y] of [[-1, 0], [0, -1], [1, -1]]) { const [a, b] = at(x, y); if (a && b && a < W - 1 && b < H - 1) g[b][a] = 'H'; } }
    else if (kind[n]) { set(1, 1, 'c'); set(2, 1, kind[n] === 1 ? 'P' : 'Q'); r.stand = at(0, 1); r.push = fx ? 'L' : 'R'; }
    rooms.push(r);
  }
  const cell = E.map((e) => { if (!e.t) return null; const A = rooms[Math.min(e.a, e.b)], B = rooms[Math.max(e.a, e.b)], h = Math.abs(e.a - e.b) === 1, opt = [];
    for (let i = 0; i < (h ? 3 : 4); i++) { const p = h ? [A.ox + 3, A.oy + i] : [A.ox + i, A.oy + 2], q = h ? [B.ox, B.oy + i] : [B.ox + i, B.oy]; if (A.bad.has(p.join()) || B.bad.has(q.join())) continue; const m = h ? [p[0] + 1, p[1]] : [p[0], p[1] + 1]; if (g[m[1]][m[0]] === 'W') opt.push({ m, p, q }); }
    if (!opt.length) return 0; const o = opt[rnd(opt.length)]; const [x, y] = o.m; const fwd = e.a < e.b; g[y][x] = e.t === 1 ? 'K' : e.t === 2 ? (h ? (fwd ? '>' : '<') : fwd ? 'v' : '^') : e.t === 3 ? 'U' : 'V'; o.lo = Math.min(e.a, e.b); o.dir = h ? 'R' : 'D'; A.bad.use = 1; return o; });
  if (cell.includes(0)) return null;
  const used = new Set(cell.filter(Boolean).flatMap((o) => [o.p.join(), o.q.join()]));
  rooms.forEach((r, n) => { if (!deg[n]) { for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if (rnd(3) === 0) g[r.oy + y][r.ox + x] = 'Y*'[rnd(2)]; return; }
    for (let i = 0; i < (kind[n] ? 2 : 6); i++) { const x = r.ox + rnd(4), y = r.oy + rnd(3); if (g[y][x] !== '.' || used.has(x + ',' + y) || r.bad.has(x + ',' + y) || (r.stand && r.stand.join() === x + ',' + y)) continue; const c = kind[n] || n === MID ? (rnd(3) ? '$' : 'o') : '$YY**o'[rnd(6)]; g[y][x] = c; if (!'Y*'.includes(c)) continue;
      const cells = []; for (let b = r.oy; b < r.oy + 3; b++) for (let a = r.ox; a < r.ox + 4; a++) if (!'Y*'.includes(g[b][a])) cells.push(a + ',' + b); const q = [cells[0]], z = new Set(q); for (const s of q) { const [a, b] = s.split(',').map(Number); for (const d in D) { const k = a + D[d][0] + ',' + (b + D[d][1]); if (cells.includes(k) && !z.has(k)) { z.add(k); q.push(k); } } } if (z.size < cells.length) g[y][x] = '.'; } });
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === 'W' && rnd(9) === 0) g[y][x] = 'r';
  const map = g.map((r) => r.join('')), l = { id: 'gla-14', name: 'Ни шагу назад', chapter: 'Больница', look: 'Луг', ground: map.map((r) => ','.repeat(W)), map };
  const s = Game.createState(l); let out = ''; const mv = (c) => { const ok = Game.tryMove(s, NAME[c]).moved; for (let i = 0; i < 4; i++) Game.resolve(s); out += c; if (!ok || s.lost) throw Error('упор ' + c); };
  const walk = (r, tx, ty) => { const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); for (const [x, y, w] of q) { if (x === tx && y === ty) { for (const c of w) mv(c); return; } for (const d in D) { const a = x + D[d][0], b = y + D[d][1], k = a + ',' + b; if (z.has(k) || a < r.ox || b < r.oy || a > r.ox + 3 || b > r.oy + 2 || Game.objectAt(s, a, b) || !Game.heroCanStand(s, a, b)) continue; z.add(k); q.push([a, b, w + d]); } } throw Error('не дойти ' + tx + ',' + ty); };
  try { let n = MID; const done = new Set();
    for (const j of route) { const o = cell[j], up = o.lo === n; walk(rooms[n], ...(up ? o.p : o.q)); const d = up ? o.dir : o.dir === 'R' ? 'L' : 'U'; mv(d); if (E[j].t !== 2) mv(d); n = E[j].a === n ? E[j].b : E[j].a; const r = rooms[n]; if (r.stand && !done.has(n)) { walk(r, ...r.stand); mv(r.push); done.add(n); } }
    const [tx, ty] = [...map.join('')].reduce((p, c, i) => (c === 'T' ? [i % W, Math.floor(i / W)] : p), null); let last; for (const [a, b] of [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]]) try { walk(rooms[MID], a, b); last = 1; break; } catch (e) { last = 0; }
    if (!last) return null; out += '!~80';
  } catch (e) { build.err = e.message; return null; }
  l.solution = out; l.status = 'verified'; const R = Replay.run(l, out); if (process.env.DBG && !R.won) { console.log(map.join('\n'), out, R); process.exit(); } return R.won ? l : ((build.err = 'не победа'), null);
}
let l = null; for (let i = 0; i < 4000 && !l; i++) l = build();
if (!l) { console.log('не собралось:', build.err); process.exit(1); }
console.log(l.map.join('\n')); console.log(l.solution, 'сучьев в пути', sol.length, 'всего', E.filter((e) => e.t === 1).length);
const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', A = F.read(file), at = A.levels.findIndex((q) => q.id === l.id);
if (at < 0) A.levels.push(l); else A.levels[at] = l; F.write(file, A.levels, A.chapters);
