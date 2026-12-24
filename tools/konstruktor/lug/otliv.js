const path = require('path'), R = path.join(__dirname, '../../../'); global.window = globalThis; ['game', 'replay'].forEach((f) => require(R + 'src/js/' + f + '.js'));
const { walk, show } = require('../vulkan/shagi.js');
const map = [
  'HHHHHHHEHHHHHHHHHHHHHHH',
  'H.x.W..........fffHHHHH',
  'HY..I..d.L..L..G2fH**HH',
  'H...I.L...L.Y..fffHHHHH',
  'H*.YI..........HHHHHHHH',
  'HHHHHHHHHMDHHHHHHHHHHHH',
  'HHHHHHHHHMHHHHHHHHHHHHH',
  'HHHHHHHHHJJMHHHHHHHHHHH',
  'HHHHHHHHHHHM.....WWY*HH',
  'HHHHHHHHHHHM.....WW**HH',
  'HHHHHHHHHHHJJJJW.WW***H',
  'HHHHHHHHHHHH.....WWfffH',
  'HHHHHHHHHHHH.....WWG1fH',
  'HHHHHHHHHHHH.Yd..WWfffH',
  'HHHHHHHHHHHHTY...WW*Y*H',
  'HHHHHHHHHHHHHHHHHHHHHHH'];
const lev = (m) => ({ id: 'lug-x', name: 'Отлив', chapter: 'Луг', section: 'main', map: m, ground: m.map((r) => '.'.repeat(r.length)) });
const steps = [[7, 3, 'LL'], [2, 1, ''], [9, 1, 'DDD'], [11, 3, 'L'], [9, 2, 'DD'], [13, 2, 'LLL'], [9, 1, 'DDD'], [6, 2, 'RRRRRRR'], [10, 4, 'c'], [6, 1, '*'], [14, 9, 'DD'], [13, 12, 'RRR'], [13, 9, 'DD'], [12, 12, 'RRRRR'], [14, 14, 'U'], [13, 12, 'RRRR'], [12, 13, '!']];
module.exports = { map, lev, steps };
if (require.main === module) { try { const r = walk(lev(map), steps, 0); console.log(r.plan, Replay.run(lev(map), r.plan)); } catch (e) { console.log(e.message); } }
function igra() {
  const g = map.map((r) => [...r]), put = (x, y, t) => [...t].forEach((c, i) => { if (c !== '_') g[y][x + i] = c; });
  put(1, 7, '_*Y**'); put(1, 8, '*WWW*Y'); put(1, 9, 'YWuWW*'); put(1, 10, '*WWuWY'); put(1, 11, '**WWW*'); put(1, 12, '_Y**0*'); put(2, 13, '*YY*'); put(18, 4, '_*Y*'); put(19, 5, 'Y**'); put(13, 6, '*Y**Y');
  put(5, 4, '0'); put(13, 4, '$'); put(14, 4, 'Y'); put(1, 3, 'o'); put(2, 2, '0'); put(3, 3, '$'); put(14, 8, 'o'); put(12, 8, 'Y'); put(16, 14, '$'); put(16, 8, '*'); put(5, 2, '$');
  const m = g.map((r) => r.join('')), top = m.map((r) => '.'.repeat(r.length)); top[2] = top[2].slice(0, 12) + 'o' + top[2].slice(13);
  const ground = m.map((r, y) => [...r].map((c, x) => ('HY*Wu0'.includes(c) || (x < 8 && y > 5) || ((x * 7 + y * 5) % 11 < 3 && c === '.') ? ',' : '.')).join(''));
  return { id: 'lug-64', name: 'Отлив', chapter: 'Луг', section: 'main', status: 'verified', solution: '', ground, top, map: m };
}
if (process.argv[2] === 'v-igru') {
  const l = igra(), base = walk(l, steps, 0).plan, D = { U: 'up', D: 'down', L: 'left', R: 'right' }, B = { U: 'D', D: 'U', L: 'R', R: 'L' }, { reach, settle } = require('../vulkan/shagi.js');
  const s = Game.createState(l); settle(s); let out = ''; const go = (c) => { if (D[c]) Game.tryMove(s, D[c]); else if (c === 'c') Game.place(s); else if (c === '*') Game.remote(s); else if (c === '!') Game.use(s); out += c + (c === '*' ? '~60' : ''); settle(s); };
  for (const c of base.replace(/~\d+/g, '')) { for (let i = 0; i < 20; i++) { const r = reach(s); let b = null; for (const q of s.items) { if (q.type === 'stick') continue; const p = r.get(q.x + ',' + q.y); if (p != null && (b === null || p.length < b.length)) b = p; } if (!b) break; for (const q of b) go(q); for (const q of [...b].reverse()) go(B[q]); } go(c); }
  l.solution = out; console.log('монетки', s.coins, s.coinsTotal, 'кристаллы', s.gems, s.gemsTotal, Replay.run(l, out).won, out.length);
  require('fs').writeFileSync('/tmp/otliv.json', JSON.stringify([l]));
  if (Replay.run(l, out).won && !s.items.length) { const F = require(R + 'tools/levels-file.js'), p = R + 'src/levels/levels.js', b = F.read(p); b.levels = b.levels.filter((x) => x.id !== l.id); b.levels.splice(b.levels.findIndex((x) => x.name === 'Длинный залив'), 0, l); F.write(p, b.levels, b.chapters); console.log('в игре'); }
}
