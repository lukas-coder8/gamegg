const { P } = require('../ostrov/obshee.js'), { plan } = require('../ostrov/ruka.js');
const W = 26, H = 17, g = Array.from({ length: H }, () => Array(W).fill('/'));
const box = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
box(3, 1, 22, 2, '.'); box(21, 1, 22, 15, '.'); box(3, 14, 22, 15, '.'); box(3, 7, 4, 15, '.');
box(4, 2, 21, 2, 'R'); box(22, 3, 22, 14, 'R'); box(4, 15, 21, 15, 'R'); box(3, 8, 3, 14, 'R');
box(8, 5, 16, 10, '.'); box(10, 3, 10, 4, '.'); box(15, 3, 15, 4, '.'); box(17, 8, 20, 8, '.'); box(5, 9, 7, 9, '.'); box(12, 11, 12, 13, '.');
put('m,8,2 c,13,2 m,22,9 m,10,15 m,3,10 G,23,2 1,24,2 G,23,15 2,24,15 G,2,15 3,1,15 G,2,7 4,1,7');
put('b,9,6 b,14,6 b,15,8 b,9,9 d,12,10 T,8,7 @,11,8 /,11,5 /,12,6 /,12,8 /,14,9 /,16,7');
put('Y,5,1 *,11,1 /,13,1 Y,18,1 *,21,4 Y,21,6 /,21,10 *,21,12 /,8,14 Y,10,14 *,15,14 /,19,14 Y,4,8 *,4,12 *,13,5 Y,16,10');
put('Y,1,1 *,1,2 #,1,3 Y,2,4 *,3,4 Y,4,4 *,5,4 Y,6,3 *,7,3 #,6,4 *,6,6 Y,6,7 Y,12,3 *,13,3 *,18,4 Y,19,4 #,18,5 *,19,5 Y,18,6 Y,18,10 *,19,10 #,18,11 Y,19,12 *,18,12 Y,6,11 *,7,11 #,6,12 Y,7,12 *,10,12 Y,14,12 *,15,12 #,16,12 Y,24,5 *,24,6 #,24,7 Y,24,8 *,24,10 Y,24,11 *,1,10 Y,1,11 #,1,12 *,1,13');
put('$,3,1 $,22,1 $,16,5 $,8,9 $,18,14 o,8,5 o,4,14 o,16,6 $,19,8');
const map = g.map((r) => r.join('')), l = { id: 'gla-13', name: 'Одна кнопка', chapter: 'Больница', look: 'Карьер', ground: map.map((r) => '='.repeat(W)), map };
module.exports = { l, plan };
if (require.main === module) {
  console.log(map.join('\n'));
  const steps = [
    [7, 2, 'R'], [9, 15, 'R'], [22, 10, 'U'],
    [12, 11, 'U'], [13, 9, 'LL'], [10, 10, 'UUUUUUU'], [11, 2, 'LLLLLLL'], [22, 2, 'L'],
    [13, 6, 'R'], [15, 7, 'UUUU'], [14, 2, 'RRRRRRR'],
    [14, 8, 'RRRRRRR'], [22, 7, 'DDDDDDD'],
    [3, 9, 'D'], [10, 9, 'LLLLLL'], [3, 10, 'UU'],
    [9, 5, 'DDDD'], [8, 10, 'RRR'], [12, 9, 'DDDDD'], [13, 15, 'LLLLLLLLL'],
    [9, 7, '!'],
  ];
  l.solution = plan(l, steps).replace('!~60', '!~200'); l.status = 'verified';
  const r = Replay.run(l, l.solution); console.log(r.won, l.solution.length, l.solution);
  if (!r.won) process.exit(1);
  const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', all = F.read(file), at = all.levels.findIndex((q) => q.id === l.id);
  if (at < 0) all.levels.push(l); else all.levels[at] = l;
  F.write(file, all.levels, all.chapters);
}
