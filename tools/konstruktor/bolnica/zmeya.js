const { P } = require('../ostrov/obshee.js'), { plan } = require('../ostrov/ruka.js');
const W = 24, H = 21, g = Array.from({ length: H }, () => Array(W).fill('/'));
const box = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
box(1, 1, 9, 19, '.'); box(10, 1, 11, 19, 'W'); box(12, 1, 22, 10, '.'); box(12, 12, 22, 19, '.');
const cord = []; const run = (x0, y0, x1, y1) => { const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); for (let x = x0, y = y0; ; x += dx, y += dy) { cord.push([x, y]); if (x === x1 && y === y1) break; } };
run(13, 1, 21, 1); run(21, 2, 21, 3); run(21, 4, 13, 4); run(13, 5, 13, 6); run(13, 7, 21, 7); run(21, 8, 21, 9); run(21, 10, 14, 10); run(14, 11, 14, 18);
cord.forEach(([x, y], i) => { g[y][x] = i ? 'ґ' : 'Ґ'; }); g[19][14] = 'Ї';
put('.,11,14 .,11,15 /,17,14 /,17,15 /,17,16 /,17,17 &,19,16 ф,12,18 /,21,13 /,21,15 /,22,13 /,22,15 G,21,14 2,22,14 /,21,17 /,22,17 G,21,18 3,22,18 /,21,19 /,22,19');
put('Ь,9,13 @,2,2 T,2,18 d,5,5 d,6,15 d,3,9 f,1,12 f,2,12 f,3,12 f,1,13 1,2,13 G,3,13 f,1,14 f,2,14 f,3,14');
put('Y,5,1 *,9,1 Y,9,8 *,7,3 Y,9,17 *,5,19 Y,8,19 Y,6,10 *,1,7 Y,4,16 Y,16,2 *,19,3 Y,17,5 Y,15,6 *,19,6 Y,17,8 *,15,9 Y,19,9 *,22,1 Y,22,6 *,22,10 *,12,9 Y,12,3 *,12,19 Y,16,19 *,22,16 Y,22,12');
put('$,8,1 $,1,19 $,9,5 $,1,10 $,7,17 o,9,19 o,1,5 o,6,8');
const map = g.map((r) => r.join('')), l = { id: 'gla-12', name: 'Огненная змея', chapter: 'Больница', look: 'Остров', ground: map.map((r, y) => '.'.repeat(y > 11 && y < 18 ? 11 : 12) + ','.repeat(y > 11 && y < 18 ? 13 : 12)), map };
module.exports = { l, plan, cord };
if (require.main === module) {
  const steps = [
    ['ф', 'RRRRRRR'], ['ф', 'UUUUURULLLLL'],
    [5, 4, 'DDDDDDDD'], [4, 13, 'RRRR'], ['ф', 'DLLULDRDDLLURDRULURRRRRRRURD'],
    [6, 16, 'UU'], [5, 13, 'RRR'], ['ф', 'LLLLLLLULDRDDLLURURDDDDLDRRRRRRR'],
    [2, 9, 'R'], [4, 8, 'DDDD'], [2, 17, '!'],
  ];
  l.solution = plan(l, steps); l.status = 'verified';
  const fire = plan(l, steps.slice(0, 2));
  console.log('до глыбы на шнуре', fire.replace(/q/g, '').length, 'из', cord.length, l.solution);
  if (!Replay.run(l, l.solution).won) process.exit(1);
  const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', all = F.read(file), at = all.levels.findIndex((q) => q.id === l.id);
  if (at < 0) all.levels.push(l); else all.levels[at] = l;
  F.write(file, all.levels, all.chapters);
}
