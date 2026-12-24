const { P } = require('../ostrov/obshee.js'), { plan } = require('../ostrov/ruka.js');
const W = 24, H = 16, g = Array.from({ length: H }, () => Array(W).fill('/'));
const box = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
box(12, 1, 22, 4, '.'); box(9, 4, 22, 4, '.');
box(1, 1, 8, 4, 'W'); box(1, 5, 22, 6, 'W'); box(1, 7, 22, 7, 'R'); box(1, 8, 22, 8, 'W');
box(1, 9, 6, 14, '.'); box(8, 9, 13, 14, '.'); box(15, 9, 22, 14, '.'); box(7, 9, 7, 10, '.'); box(14, 9, 14, 10, '.');
put('П,14,0 П,7,6 /,6,6 /,8,6 Ч,6,8 m,17,7 Я,21,7 ю,19,2 ф,21,4 Ь,17,4 d,15,2');
put('f,9,1 f,10,1 f,11,1 f,9,2 1,10,2 G,11,2 f,9,3 f,10,3 f,11,3');
put('f,16,12 G,17,12 f,18,12 f,16,13 2,17,13 f,18,13 f,16,14 f,17,14 f,18,14');
put('@,2,9 d,4,12 T,21,12 #,11,10 #,12,11 Y,1,14 *,6,13 Y,8,14 Y,13,14 *,22,9 Y,22,14 *,20,3 Y,13,4 Y,16,1 *,9,4 #,3,14 Y,20,14');
put('$,5,14 $,10,14 $,12,14 $,20,10 $,15,14 o,13,11 o,1,12 o,22,13');
const map = g.map((r) => r.join(''));
const l = { id: 'gla-10', name: 'Кошкин экспресс', chapter: 'Больница', look: 'Порт', ground: map.map((r, y) => (y < 5 ? ':' : '.').repeat(W)), map };
console.log(map.join('\n'));
module.exports = { l };
if (require.main === module) {
  const steps = [
    ['ф', 'UULLLULDD'], [6, 9, 'r'],
    ['ф', 'LLL'],
    [4, 13, 'UU'], [3, 10, 'RRRRR'], [9, 9, 'DD'], [8, 12, 'RRRR'], [13, 13, 'UU'], [12, 10, 'RRRR'], [17, 9, 'D'],
    ['ф', 'RRULLL'], [21, 11, '!'],
  ];
  l.solution = plan(l, steps); console.log(l.solution, l.solution.length);
  const r = Replay.run(l, l.solution); console.log(r.won, r.state ? [r.state.coins, r.state.gems] : '');
  if (!r.won) process.exit(1);
  l.status = 'verified';
  const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', all = F.read(file), at = all.levels.findIndex((q) => q.id === l.id);
  if (at < 0) all.levels.push(l); else all.levels[at] = l;
  F.write(file, all.levels, all.chapters);
}
