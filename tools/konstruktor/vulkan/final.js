const { solve } = require('./ruki.js');
const P1 = ['A...Y..HA..Y', '......dH....', 'F..d...l....', 'g...&..l..Y.', 'g....@.l...e', 'gY...d.H..Y.', 'ggggggBH...A', '..Y....HY...'];
const P2 = ['Y...HHHllllH', '..c..Allllll', '.....ellPlll', '..dd.Hllllll', '.....HHllllH', 'HHUHHHHHHHHH', '............', 'Y........A.e'];
const P3 = ['lllll.......', 'lllll.d..z..', 'lllllY......', 'lllll....d.Y', 'lllll.......', 'lllll.Y.....', 'H..........Y', '...Y...ll...', '......l.Al..', 'e.....lll...', '..Y.....Y...', 'A..Y......Y.'];
const P4 = ['Y.....Ylllll', '.A....elllll', '......elllll', '......elllll', '..Y....lllll', 'HHHCHHHlllll', '......Y.....', '.d..b....c..', '....Y.......', '..p......d..', '.....Y..d...', 'A..Y......Y.'];
const CENTR = ['T...ffff.', '....fΩΨf.', '....fGff.', '.........', '.........'];
const W = 28, H = 24, g = Array.from({ length: H }, () => Array(W).fill('H'));
const put = (x, y, m) => m.forEach((r, j) => [...r].forEach((c, i) => { g[y + j][x + i] = c; }));
put(1, 1, P1); put(13, 1, Array(8).fill('ll')); put(15, 1, P2); put(26, 9, ['l', 'l']); put(8, 10, Array(7).fill('l'.repeat(12))); put(15, 11, P3); put(1, 11, P4); put(13, 17, Array(6).fill('ll')); put(9, 10, CENTR);
for (let y = 10; y < 15; y++) { g[y][8] = 'l'; g[y][18] = 'l'; }
const T = { z: 'ц', e: 'Ь', g: 'ґ', F: 'Ґ', B: 'Ї' };
const map = g.map((r) => r.map((c) => T[c] || c).join(''));
const level = { id: 'vul-50', name: 'Сердце вулкана', chapter: 'Вулкан', section: 'main', status: 'verified', ground: map.map((r) => '-'.repeat(W)), map };
const S4 = [[11,18,'LL'],[8,17,'DD'],[9,20,'LLLLL'],[2,17,'DDDD'],[11,20,'LLLLLL'],[4,21,'UUUUUUU'],[5,13,'LL'],[6,18,'L'],[4,19,'UUUUU'],[3,13,'RRR'],[9,22,'U'],[10,20,'LLLLL'],[4,21,'UUUUUU'],[3,14,'RRR'],[6,12,'R'],[9,13,'RRRR'],[9,14,'RRRR'],[10,10,'!']];
module.exports = { level, S4, P1, P2, P3, P4 };
if (require.main === module) {
  const plans = [], { walk } = require('./shagi.js'); const test = (n, m, need) => { const r = solve(m); plans.push(r.pl.replace('!', '')); console.log(n, r.ok, r.st, r.pu, r.pl, [...need].map((c) => { const q = solve(m.map((x) => x.split(c).join('.'))); return c + ':' + (q.ok ? 'РЕШАЕТСЯ' : q.st < 0 ? '?' : 'нет'); }).join(' ')); };
  console.log(map.join('\n'));
  test('1', P1.map((r, y) => r + 'll' + (y === 4 ? '.' : y === 3 ? 'T' : 'H')), '&');
  test('2', [...P2.map((r) => { const i = P2.indexOf(r); return i === 4 ? '@' + r.slice(1) : r; }), 'H'.repeat(11) + 'l', 'H'.repeat(11) + 'l', 'H'.repeat(10) + 'T.'], 'c');
  test('3', P3.map((r, y) => (y === 9 ? '.ll' : y === 8 ? 'THH' : 'HHH') + (y === 0 ? r.slice(0, 11) + '@' : r)), 'z');
  const raw = plans.join(''); console.log(raw); try { const s = Game.createState(level); const r = walk(level, [[s.hero.x, s.hero.y, raw], ...S4], 0); level.solution = r.plan; const o = Replay.run(level, r.plan); console.log(JSON.stringify(o)); require('fs').writeFileSync(__dirname + '/final.json', JSON.stringify(level)); } catch (e) { console.log(e.message); }
}
