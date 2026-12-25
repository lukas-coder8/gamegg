const { P } = require('../ostrov/obshee.js'), { edges, isl, NX } = require('./tuman-poisk.js');
const map = `
.xYWWYY.WWWWWWW$.YWW.A.WWY.$
..пWW$..WWWWWWWY.YWWAxAWWY.Y
..YWW.YYWWWWWWWY..WW...WWY..
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
п.YWWпYYWWY..WWYYпWWYпYWWxYп
.xпWW...WWYYxWWпx.WWY.xWW...
..YWW.YxWWп..WW...WWп..WW..Y
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
пYYWWп.YWWYп.WWпYYWWYпYWWYпY
xx.WW..пWW.x.WW..YWW.xYWWx..
@YпWWx..WWпYYWW.xпWW..пWW.Yп
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
...WWxYпWW..пWW.пYWWY.YWWY..
.xпWW...WWY.xWWx..WWY.пWW...
пYYWWпYYWWYпYWWYYпWWx..WW$..
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
.YYWW.YYWW.x.WWпx.WWxYпWWWWW
...WW.$.WWY..WWY.пWW...WWWWW
YxпWW...WWп.YWWY.YWW.YYWWWWW`.trim().split('\n');
const g = map.map((r) => [...r]);
const more = ['W'.repeat(28), ...map];
const l = { id: 'gla-27', name: 'Остров в тумане', chapter: 'Больница', look: 'Остров', fog: true, hint: 'Прежде чем ронять пальму, посмотри в трубу. Где тебя ждёт динамит, а где одна монетка?', ground: more.map((r) => '.'.repeat(r.length)), map: more };
const E4 = edges(g), V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, M = { U: 'up', D: 'down', L: 'left', R: 'right' };
const start = isl(0, 12), goal = isl(21, 1), has = (k, c) => g.some((r, y) => r.some((q, x) => q === c && isl(x, y) === k));
const routes = []; (function go(k, w) { if (k === goal) { routes.push(w); return; } if (k !== start && !has(k, 'x')) return; for (const e of E4) if (e[0] === k && !w.some((q) => q[1] === e[1] || q[0] === e[1])) go(e[1], [...w, e]); })(start, []);
const play = (cross) => {
  const s = Game.createState(l); let out = ''; Game.resolve(s);
  const tick = (n) => { for (let i = 0; i < n; i++) Game.tick(s, 0.05); Game.resolve(s); };
  const reach = () => { const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); for (const [X, Y, w] of q) for (const c in V) { const A = X + V[c][0], B = Y + V[c][1], k = A + ',' + B; if (z.has(k) || !Game.heroCanStand(s, A, B) || Game.objectAt(s, A, B)) continue; z.add(k); q.push([A, B, w + c]); } return q; };
  const walk = (w) => { for (const c of w) { if (!Game.tryMove(s, M[c]).moved) throw Error('упор'); Game.resolve(s); tick(6); out += c; if (s.lost) throw Error(s.lostBy); } };
  const to = (x, y) => { const p = reach().find((q) => q[0] === x && q[1] === y); if (!p) throw Error('не дойти ' + x + ',' + y); walk(p[2]); };
  const boom = (x, y) => { for (const it of s.items.filter((i) => i.type === 'stick')) { const p = reach().find((q) => q[0] === it.x && q[1] === it.y); if (p) walk(p[2]); } to(x, y); Game.place(s); out += 'c'; const p = reach().find((q) => Math.max(Math.abs(q[0] - x), Math.abs(q[1] - y)) >= 2); walk(p[2]); if (!Game.remote(s)) throw Error('пульт'); tick(80); out += '*~80'; if (s.lost) throw Error(s.lostBy); };
  for (const [, , x, y] of cross) boom(x, y + 1);
  return { s, get out() { return out; }, boom, reach };
};
module.exports = { l, E4, routes, start, goal, play, has };
if (require.main === module) {
  console.log('верных путей', routes.length, routes.map((w) => w.length).join());
  const w = routes.sort((a, b) => a.length - b.length)[0], r = play(w); r.boom(21, 2); l.solution = r.out; l.status = 'verified'; const q = Replay.run(l, l.solution);
  console.log('острова', [start, ...w.map((e) => e[1])].join(' '), q.won, q.freed, r.out.length, r.out);
  if (!q.won) process.exit(1);
  if (process.argv[2] === 'v-igru') { const F = require(P + 'tools/levels-file.js'), f = P + 'src/levels/levels.js', A = F.read(f), i = A.levels.findIndex((q) => q.id === l.id); if (i >= 0) A.levels[i] = l; else A.levels.splice(A.levels.findIndex((q) => q.id === 'gla-14'), 0, l); F.write(f, A.levels, A.chapters); }
}
