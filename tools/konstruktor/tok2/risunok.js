const T = require('./obshee.js'), { gen, bfs, rnd } = require('./labirint.js');
const OFF = 'щъы', ON = 'жзи', DOOR = 'ЩЪЫ', FEN = 'C([';
function draw(m, o) {
  const W = m.cols * 4 + 1, H = m.rows * 4 + 1, g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (y === 0 || x === 0 || y === H - 1 || x === W - 1 ? '/' : x % 4 === 0 || y % 4 === 0 ? 'f' : '.')));
  const R = rnd(o.dekor || 1), at = (c, dx, dy) => [c % m.cols * 4 + dx, Math.floor(c / m.cols) * 4 + dy], put = (c, dx, dy, ch) => { const [x, y] = at(c, dx, dy); g[y][x] = ch; };
  for (const l of m.links) { const hor = l.b === l.a + 1; for (let i = 1; i <= 3; i++) { const p = hor ? [4, i] : [i, 4]; const ch = l.t === 'wall' ? 'f' : l.t === 'open' ? '.' : l.t === 'fence' ? FEN[l.k] : i === 2 ? DOOR[l.k] : 'f'; put(l.a, p[0], p[1], ch); } }
  m.sw.forEach((k, c) => { if (k !== null) put(c, 1, 1, (m.init >> k & 1 ? ON : OFF)[k]); });
  (o.drugi || []).forEach((c) => { put(c, 3, 1, 'A'); put(c, 2, 2, 'd'); });
  if (o.tnt != null) put(o.tnt, 3, 1, 'T');
  put(m.start, 1, 2, '@');
  for (const [c, dx, dy, ch] of o.eshche || []) put(c, dx, dy, ch);
  for (let c = 0; c < m.cols * m.rows; c++) for (const [dx, dy] of [[1, 3], [3, 3], [3, 1]]) { const [x, y] = at(c, dx, dy); if (g[y][x] === '.' && R() < (o.gusto || 0.3)) g[y][x] = 'Y'; }
  const pad = (n) => Array.from({ length: n }, () => '/'.repeat(W)); return [...pad(o.verh || 1), ...g.map((r) => r.join('')), ...pad(o.niz || 1)];
}
function put2(m, stops, o) {
  const adj = {}, out = []; let cur = [m.start, m.init]; const v = o.verh || 1;
  const cell = (c, dx, dy) => [c % m.cols * 4 + dx, Math.floor(c / m.cols) * 4 + dy + v];
  const rest = [...stops]; const go = (goal) => bfs({ ...m, start: cur[0], init: cur[1], goal });
  while (rest.length) {
    const best = (o.poryadok ? rest.slice(0, 1) : rest).map((s) => [s, go(s.c)]).filter((q) => q[1]).sort((a, b) => a[1].d * 20 + a[1].moves - b[1].d * 20 - b[1].moves)[0]; rest.splice(rest.indexOf(best[0]), 1);
    let p = cur; for (const w of best[1].way) { if (w[1] !== p[1]) out.push([...cell(w[0], 1, 2), 'r']); p = w; }
    cur = [best[0].c, p[1]]; for (const a of best[0].steps) out.push([...cell(best[0].c, a[0], a[1]), a[2]]);
  }
  return out;
}
module.exports = { draw, put2, gen, bfs };
if (require.main === module) {
  const [seed, cols, rows, lines, tnt, ...dr] = process.argv.slice(2).map(Number), m = gen(seed, cols, rows, lines); console.log(m.start, m.goal, m.sw.join(), bfs(m).way.map((w) => w.join(':')).join(' ')); console.log(draw(m, { drugi: dr, tnt }).join('\n'));
}
