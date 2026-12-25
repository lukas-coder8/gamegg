const { P } = require('../ostrov/obshee.js');
const nabor = `
#######################
###......#.###..#..####
#.[[[[[[[[[[[[[[[[[[[.#
##[.#.#.#.#...####.#[##
#.[.CCCCCCCCCCCCCCC.[##
#.[.C#.#...##....#C.[A#
#.[#C.(((((((((((#C.[##
#.[.C.(##..##.##(#C#[.#
##[.C#(.CCCCCCC.(.C.[.#
#.[#C.(#C##..pCp(#C#[##
#.[.C.(#C..c@dC)(.C.[##
#.[#C#(.C#.#..C.(.C.[##
#.[#C.(.C....#C.(.C.[##
#.[.C#(.Cc....C.(#C#[.#
#.[.C.(#CCCCCCC#(#C.[##
##[#C)(.#.##.##.(.C#[T#
##[#C.(((((((((((.C.[.#
##[#C..#...].#.#..C.[.#
##[.CCCCCCCCCCCCCCC.[##
#.[...#.#...###...##[.#
##[[[[[[[[[[[[[[[[[[[.#
##.....###.#.##...#.###
#######################`.trim().split('\n');
const tolchki = '11,10R 12,10U 12,9R 9,13U 9,12R 10,12U 10,11U 10,10R 13,10R 11,10R 12,10R 14,10U 13,10R 14,10R 15,10U 13,9D 13,10R 14,10R 15,10R 15,9D 16,10D 16,11D 16,12D 16,13D 16,14D 16,15D 16,16L 15,16L 14,16L 13,16L 12,16L 11,16L 10,16L 9,16L 8,16L 7,16L 6,16U 6,15L 15,10U 14,9U 14,8R 15,8R 16,8R 17,8R 18,8R 5,15D 5,16D 5,17D 5,18R 6,18R 7,18R 8,18R 9,18U 9,17R 10,17R 19,8R 20,8U 20,7U 20,6U';
const W = 27, g = Array.from({ length: 23 }, () => Array(W).fill('/'));
const ring = (x, y) => Math.max(Math.abs(x - 11), Math.abs(y - 11));
nabor.forEach((r, y) => [...r].forEach((c, x) => {
  let q = c;
  if (c === '#' && x && y && x < 22 && y < 22) { const k = ring(x, y); q = k === 10 ? ((x * 5 + y * 3) % 4 === 0 ? '*' : 'Y') : (x * 7 + y * 11) % 3 === 0 ? '*' : (x + y * 3) % 4 === 0 ? '/' : 'Y'; }
  if (c === '#' && !(x && y && x < 22 && y < 22)) q = '/';
  if ('C(['.includes(c) && Math.abs(x - 11) === Math.abs(y - 11)) q = '/';
  g[y][x + 2] = q;
}));
const put = (s) => s.trim().split(/\s+/).forEach((q) => { const [c, x, y] = q.split(','); g[+y][+x] = c; });
put('G,23,5 1,24,4 2,24,5 3,24,6 f,23,4 f,23,6 f,24,3 f,24,7 f,25,4 f,25,5 f,25,6 f,23,3 f,23,7 f,25,3 f,25,7');
const map = g.map((r) => r.join(''));
const l = { id: 'gla-28', name: 'Матрёшка', chapter: 'Больница', look: 'Электростанция', hint: 'Ящик держит забор изнутри, и с собой его не взять. А если подержать тот же забор снаружи?', map };
const V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, M = { U: 'up', D: 'down', L: 'left', R: 'right' };
const hod = () => {
  const s = Game.createState(l); let out = ''; Game.resolve(s);
  const safe = (x, y) => { const k = Game.WIRE_KIND[Game.tileAt(s, x, y)]; return Game.heroCanStand(s, x, y) && !Game.objectAt(s, x, y) && !(k && Game.wireOn(s, k)); };
  const mv = (c) => { const r = Game.tryMove(s, M[c]); Game.resolve(s); for (let i = 0; i < 6; i++) Game.tick(s, 0.05); out += c; if (!r.moved || s.lost) throw Error((s.lostBy || 'упор') + ' ' + out.length + ' ' + s.hero.x + ',' + s.hero.y); };
  const to = (x, y) => { const q = [[s.hero.x, s.hero.y, '']], z = new Set([q[0].slice(0, 2).join()]); for (const [a, b, w] of q) { if (a === x && b === y) { for (const c of w) mv(c); return; } for (const c in V) { const A = a + V[c][0], B = b + V[c][1], k = A + ',' + B; if (z.has(k) || !safe(A, B)) continue; z.add(k); q.push([A, B, w + c]); } } throw Error('не дойти ' + x + ',' + y); };
  for (const t of tolchki.split(' ')) { const [, x, y, c] = /(\d+),(\d+)(.)/.exec(t); to(+x + 2 - V[c][0], +y - V[c][1]); mv(c); }
  to(23, 16); return out + '!~60';
};
module.exports = { l, hod };
if (require.main === module) {
  console.log(map.join('\n')); l.solution = hod(); l.status = 'verified'; const q = Replay.run(l, l.solution); console.log(q.won, q.freed, q.lostBy, l.solution.length);
  if (!q.won) process.exit(1);
  if (process.argv[2] === 'v-igru') { const F = require(P + 'tools/levels-file.js'), f = P + 'src/levels/levels.js', A = F.read(f), i = A.levels.findIndex((q) => q.id === l.id); if (i >= 0) A.levels[i] = l; else A.levels.splice(A.levels.findIndex((q) => q.id === 'gla-14'), 0, l); F.write(f, A.levels, A.chapters); }
}
