const { P } = require('../ostrov/obshee.js');
const W = 27, H = 21, g = Array.from({ length: H }, () => Array(W).fill('/'));
const cord = (pts, bomb) => { const c = []; let [x, y] = pts[0]; c.push([x, y]); for (const [a, b] of pts.slice(1)) while (x !== a || y !== b) { x += Math.sign(a - x); y += Math.sign(b - y); c.push([x, y]); } c.forEach(([a, b], i) => { g[b][a] = i ? 'ґ' : 'Ґ'; }); g[bomb[1]][bomb[0]] = 'Ї'; return c; };
const rows = (x, y, s) => s.trim().split('\n').forEach((r, j) => [...r.trim()].forEach((c, i) => { if (c !== '-') g[y + j][x + i] = c; }));
for (let y = 1; y < H - 1; y++) for (const x of [7, 8, 16, 17]) g[y][x] = 'W';
rows(1, 1, `
-----Y
*Y$*-/
-----*
-*YY*Y
-----/
Y*/Y-*
$..*-Y
@/...п
..Y.-/
.Y.*-*
.*./-Y
...../
...Y-п
.Y./-Y
./.*-*
...../
...Y-п
*Y/*-Y
-----*`);
rows(9, 1, `
------*
Y/*Y$--
------Y
-Y*/Y*/
------*
*Y/$*-Y
------/
/*Y*/Y*
------Y
*Y/*Y-п
.-----/
.-*Y*/Y
.-----*
..*..-/
*.....п
/...*-Y
....Y-*
*.....п
------/`);
rows(18, 1, `
--------
-*Y/*$Y*
--------
Y/*Y*/Y-
--------
-Y*/Y**/
--------
*Y$*Y/*-
--------
-/Y*Y*Y*
--------
Y*/Y*$/-
--------
-*Y*/Y*Y
--------
Y*Y1/2*-
--------
../.....
........`);
const c1 = cord([[1, 1], [5, 1], [5, 3], [1, 3], [1, 5], [5, 5], [5, 19], [2, 19]], [1, 19]);
const c2 = cord([[9, 1], [14, 1], [14, 3], [9, 3], [9, 5], [14, 5], [14, 7], [9, 7], [9, 9], [14, 9], [14, 11], [12, 11], [12, 13], [14, 13], [14, 19], [11, 19]], [10, 19]);
const c3 = cord([[21, 1], [18, 1], [18, 3], [25, 3], [25, 5], [18, 5], [18, 7], [25, 7], [25, 9], [18, 9], [18, 11], [25, 11], [25, 13], [18, 13], [18, 15], [25, 15], [25, 17], [20, 17]], [19, 17]);
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
put('.,10,13 .,11,13 *,10,12 *,11,11 Y,10,11 *,22,1 Y,23,1 /,24,1 *,25,1 Y,11,12 d,3,16 d,12,15 &,20,18 b,24,18 A,21,16 A,22,16 A,23,16 /,17,15 /,17,10 /,8,8 /,8,17 п,6,12 *,6,13 .,18,18 .,18,19 .,19,18');
const map = g.map((r) => r.join(''));
const l = { id: 'gla-25', name: 'Три фитиля', chapter: 'Больница', look: 'Остров', hint: 'Спичек у тебя нет. А у кого здесь есть огонь?', ground: map.map((r) => ','.repeat(W)), map };
module.exports = { l, c1, c2, c3 };
const V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, M = { U: 'up', D: 'down', L: 'left', R: 'right' };
const hod = (l, steps) => {
  const s = Game.createState(l), log = []; Game.resolve(s); let out = '', n = 0;
  const mv = (c) => { const r = Game.tryMove(s, M[c]); Game.resolve(s); for (let i = 0; i < 6; i++) Game.tick(s, 0.05); Game.resolve(s); out += c; if (r.moved) n++; if (!r.moved || s.lost) throw Error(`${s.lostBy || 'упор'} ${c} ход ${n} герой ${s.hero.x},${s.hero.y}`); };
  for (const [x, y, a] of steps) {
    if (x === 'ждать') { for (let k = 0; !s.cords[y].out && k < 60; k++) mv(a[k % 2]); log.push(`шнур ${y + 1} погас на ходу ${n}`); continue; }
    const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); let p = null;
    for (const [X, Y, w] of q) { if (X === x && Y === y) { p = w; break; } for (const c in V) { const A = X + V[c][0], B = Y + V[c][1], k = A + ',' + B; if (z.has(k) || !Game.heroCanStand(s, A, B) || Game.objectAt(s, A, B)) continue; z.add(k); q.push([A, B, w + c]); } }
    if (p === null) throw Error(`не дойти ${x},${y} ход ${n}`);
    for (const c of p + a) mv(c); if (a) log.push(`${x},${y} ${a} на ходу ${n}`);
  }
  return { out, log };
};
const steps = [[3, 17, 'UUUU'], [2, 12, 'RR'], [3, 12, ''], ['ждать', 0, 'LR'], [12, 14, 'DDD'], [11, 18, 'RR'], [12, 18, ''], ['ждать', 1, 'LR'], [25, 18, 'LL'], [22, 19, 'U'], [20, 19, ''], ['ждать', 2, 'LR']];
if (require.main === module) {
  const r = hod(l, steps); l.solution = r.out; l.status = 'verified'; const q = Replay.run(l, l.solution);
  console.log(r.log.join('\n')); console.log([[c1, 5, 12], [c2, 14, 18], [c3, 22, 17]].map(([c, x, y]) => c.findIndex(([a, b]) => a === x && b === y)), q.won, q.freed, r.out);
  if (!q.won) process.exit(1);
  if (process.argv[2] === 'v-igru') { const F = require(P + 'tools/levels-file.js'), f = P + 'src/levels/levels.js', A = F.read(f), i = A.levels.findIndex((q) => q.id === l.id); if (i >= 0) A.levels[i] = l; else A.levels.splice(A.levels.findIndex((q) => q.id === 'gla-14'), 0, l); F.write(f, A.levels, A.chapters); }
}
