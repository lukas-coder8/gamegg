const { P } = require('../ostrov/obshee.js'), { plan } = require('../ostrov/ruka.js');
const W = 24, H = 21, g = Array.from({ length: H }, () => Array(W).fill('/'));
const box = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
box(1, 1, 9, 19, '.'); box(10, 1, 11, 19, 'W'); box(12, 1, 22, 10, '.'); box(12, 12, 22, 19, '.');
const cord = []; const run = (x0, y0, x1, y1) => { const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); for (let x = x0, y = y0; ; x += dx, y += dy) { cord.push([x, y]); if (x === x1 && y === y1) break; } };
run(13, 1, 21, 1); run(21, 2, 21, 3); run(21, 4, 13, 4); run(13, 5, 13, 6); run(13, 7, 21, 7); run(21, 8, 21, 9); run(21, 10, 14, 10); run(14, 11, 14, 18);
cord.forEach(([x, y], i) => { g[y][x] = i ? 'ґ' : 'Ґ'; }); g[19][14] = 'Ї';
put('.,11,14 .,11,15 /,17,14 /,17,15 /,17,16 /,17,17 &,19,16 ф,12,18 /,21,13 /,21,15 /,22,13 /,22,15 G,21,14 2,22,14 /,21,17 /,22,17 G,21,18 3,22,18 /,21,19 /,22,19');
const left = `
*../...*$
.@.......
./Y.d./..
../..Y...
o./......
..//Y/..$
/..W/W..*
...W..../
..d....Y.
$.//./.Y.
/..Y./...
fff....*.
f1G.....Ь
fff..//..
..Y../..Y
$....d...
./Y..Y...
.T...../.
*$../..Yo`.trim().split('\n');
left.forEach((r, y) => [...r].forEach((c, x) => { g[y + 1][x + 1] = c; }));
put('/,12,1 /,12,2 Y,14,2 /,16,2 /,16,3 /,17,2 *,18,3 Y,20,2 W,19,2 *,12,4 Y,12,3 /,22,2 /,22,3 Y,22,4 *,22,1');
put('Y,15,5 W,17,5 W,17,6 W,18,6 /,20,5 /,20,6 *,19,5 *,12,6 Y,14,6 /,12,7 Y,22,6 /,22,7 /,22,8 *,22,10');
put('/,14,9 /,15,9 *,16,8 Y,18,8 W,19,9 W,20,9 /,13,9 *,13,8 Y,12,9 Y,17,9 /,12,10');
put('*,12,19 Y,16,19 Y,18,19 *,22,16 Y,22,12 /,15,16 Y,15,17 Y,18,17 *,18,16');
const map = g.map((r) => r.join('')), l = { id: 'gla-12', name: 'Огненная змея', chapter: 'Больница', look: 'Остров', ground: map.map((r, y) => '.'.repeat(y > 11 && y < 18 ? 11 : 12) + ','.repeat(y > 11 && y < 18 ? 13 : 12)), map };
module.exports = { l, plan, cord };
if (require.main === module) {
  const steps = [
    ['ф', 'RRRRRRR'], ['ф', 'UUUUURULLLLL'],
    [5, 2, 'DD'], [4, 5, 'RR'], [7, 4, 'DDDDDDDD'], [6, 13, 'RR'], ['ф', 'DLLULDRDDLLURDRULURRRRRRRURD'],
    [5, 16, 'RR'], [8, 17, 'UUU'], [7, 13, 'R'], ['ф', 'LLLLLLLULDRDDLLURURDDDDLDRRRRRRR'],
    [2, 9, 'RR'], [5, 8, 'DDDD'], [6, 13, 'L'],
    [3, 18, '!'],
  ];
  l.solution = plan(l, steps); l.status = 'verified';
  const fire = plan(l, steps.slice(0, 2));
  console.log('до глыбы на шнуре', fire.replace(/q/g, '').length, 'из', cord.length, l.solution);
  if (!Replay.run(l, l.solution).won) process.exit(1);
  const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', all = F.read(file), at = all.levels.findIndex((q) => q.id === l.id);
  if (at < 0) all.levels.push(l); else all.levels[at] = l;
  F.write(file, all.levels, all.chapters);
}
