const fs = require('fs'), { solve, lev } = require('./karty.js'), J = (k) => JSON.parse(fs.readFileSync(__dirname + '/top-' + k + '.json')), cut = (m) => m.slice(1, -1).map((r) => r.slice(1, -1));
const sets = { '^': '^', v: 'v' };
function build(a, b, c) {
  const A = cut(J('f1')[a].m), B = cut(J('f2')[b].m), C = cut(J('f3')[c].m), W = 28, H = 20, g = Array.from({ length: H }, () => Array(W).fill('/'));
  const put = (x, y, m) => m.forEach((r, j) => [...r].forEach((q, i) => { if (y + j < H && x + i < W) g[y + j][x + i] = q; }));
  put(1, 1, A.map((r) => r.replace('T', '.'))); put(1, 10, B.map((r) => r.replace('@', '.').replace('T', '.').slice(0, 11))); g[9][3] = '.';
  for (let y = 0; y < 9; y++) for (let x = 13; x < W; x++) g[y][x] = 'W';
  put(13, 10, C.map((r) => r.replace('@', '.').replace('Σ', 'Σ')));
  for (const [x, y] of [[10, 18], [11, 18], [12, 18], [12, 17], [12, 16]]) g[y][x] = '.';
  return g.map((r) => r.join(''));
}
module.exports = { build, J, cut };
if (require.main === module) for (const c of [0, 1, 2]) { const m = cut(J('f3')[c].m).map((r) => r.replace('@', '.')), g = m.map((r) => [...r]); if (g[6][0] !== '.') { console.log(c, 'вход закрыт', g[6].join('')); continue; } g[6][0] = '@'; const l = ['/'.repeat(17), ...g.map((r) => '/' + r.join('') + '/'), '/'.repeat(17)]; for (const ban of ['<', '']) { const r = solve(lev(l, { ban })); console.log(c, 'ban', ban, r.ok, r.k, r.pl); } }
