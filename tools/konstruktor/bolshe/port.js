const fs = require('fs'), { room, glue } = require('./skleit.js'), { dress } = require('../port-main/sborka.js'), { rng } = require('../port-main/podbor.js'), P = __dirname + '/../../../', F = require(P + 'tools/levels-file.js');
const SPEC = {
  'por-21': [[['k1', 0], ['k2', 1], ['k1b', 1]]], 'por-22': [[['k3', 0], ['k4', 2], ['k1', 1]]], 'por-23': [[['k2', 0], ['k1', 2], ['f1', 1]]], 'por-24': [[['k4', 0], ['k3', 1], ['k2', 2]]],
  'por-25': [[['c1', 0], ['f1', 2], ['k1b', 0]]], 'por-26': [[['c3', 0], ['c1', 1], ['k4b', 1]]], 'por-27': [[['c2', 0], ['k3', 2], ['c1b', 0]]], 'por-28': [[['c4', 0], ['c2', 1], ['c3', 2]]],
  'por-33': [[['t3', 0], ['c1', 2], ['k1b', 2]], 1], 'por-34': [[['t1', 0], ['t3', 1, 1], ['c1b', 1]], 1], 'por-35': [[['t2', 0], ['t1', 1, 1], ['f1b', 1]], 1], 'por-36': [[['t6', 0], ['t3', 2, 1], ['c2b', 0]], 1],
};
const near = (g, x, y, n, f) => { for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const c = (g[y + b] || [])[x + a]; if (c && f(c)) return true; } return false; };
function finish(l, seed) {
  const r = rng(seed * 31 + 5), H = l.map.length, W = l.map[0].length, g = l.map.map((q) => [...q]), solid = (c) => '/W'.includes(c);
  const sea = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '/' && !near(g, x, y, 1, (c) => !'/w'.includes(c))) sea.push([x, y]);
  const S = new Set(sea.map(String)), z = new Set(), big = []; for (const [x, y] of sea) { if (z.has(x + ',' + y)) continue; const q = [[x, y]]; z.add(x + ',' + y); for (const [a, b] of q) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = a + i + ',' + (b + j); if (S.has(k) && !z.has(k)) { z.add(k); q.push([a + i, b + j]); } } if (q.length >= 10) big.push(...q); }
  for (const [x, y] of big) g[y][x] = 'W';
  const wall = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '/' && !near(g, x, y, 1, (c) => 'AЙWTUVЩЪ'.includes(c))) wall.push([x, y]); let n = Math.round(wall.length * 0.3); while (n-- > 0 && wall.length) { const [x, y] = wall.splice(Math.floor(r() * wall.length), 1)[0]; g[y][x] = r() < 0.6 ? 'Y' : '*'; }
  return { ...l, map: g.map((q) => q.join('')) };
}
module.exports = { finish };
if (require.main !== module) return;
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(SPEC), A = F.read(P + 'src/levels/levels.js'), out = [];
for (const id of ids) {
  const [rs, fog] = SPEC[id], old = A.levels.find((q) => q.id === id), W = 28, H = 19, fl = ['', 'h', 'v', 'hv'], fr = rng(id.charCodeAt(5) * 77 + id.charCodeAt(4)); let best = null, n = 0; const T = Date.now(), SEC = +(process.env.SEC || 25) * 1000;
  for (let seed = 1; Date.now() - T < SEC; seed++) { const rooms = rs.map(([k, i, d]) => room(k, i, fl[Math.floor(fr() * 4)], d)), z = glue(rooms, W, H, seed, { fog, tries: 40, limit: best ? best.area : 1e9 }); if (!z) continue; n++; const { a, b, c, d } = z.box, area = z.area; if (!best || area < best.area) best = { area, seed, ...z, size: b - a + 'x' + (d - c) }; }
  if (!best) { console.log(id, 'НЕ ВЫШЛО'); continue; }
  for (const [x, y] of best.links.flat()) { best.box.a = Math.min(best.box.a, x - 1); best.box.b = Math.max(best.box.b, x + 2); best.box.c = Math.min(best.box.c, y - 1); best.box.d = Math.max(best.box.d, y + 2); }
  const cut = (m) => m.slice(Math.max(0, best.box.c - 1), best.box.d + 1).map((q) => q.slice(Math.max(0, best.box.a - 1), best.box.b + 1)); best.l.map = cut(best.l.map); best.l.ground = cut(best.l.ground);
  const l = finish({ ...best.l, id, name: old.name, chapter: 'Порт', section: 'main', ...(old.hint ? { hint: old.hint } : {}), status: 'verified' }, best.seed), d = dress(l, best.plan, best.seed + id.charCodeAt(5), id.charCodeAt(5) % 3 === 1, 4, 6);
  console.log(id, old.name, best.size, 'вариантов', n, 'ходов', best.plan.length, d ? 'готов' : 'НЕ НАРЯЖЕН', Math.round((Date.now() - T) / 1000) + 'с'); if (d) out.push(d);
}
fs.writeFileSync((process.env.OUT || '/tmp/p/port-new.json'), JSON.stringify(out.map((l) => ({ ...l, id: l.id + '-n' }))));
if (process.argv[3] === 'v-igru') { for (const l of out) A.levels[A.levels.findIndex((q) => q.id === l.id)] = l; F.write(P + 'src/levels/levels.js', A.levels, A.chapters); console.log('в игре', out.length); }
