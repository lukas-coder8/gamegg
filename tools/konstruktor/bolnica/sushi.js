const path = require('path'), R = path.join(__dirname, '../../../'); global.window = globalThis; ['game', 'replay'].forEach((f) => require(R + 'src/js/' + f + '.js'));
const W = 28, H = 19, g = Array.from({ length: H }, () => Array(W).fill('/')), put = (x, y, t) => [...t].forEach((c, i) => { if (c !== '_') g[y][x + i] = c; });
for (let y = 3; y < 18; y++) for (let x = 1; x < 6; x++) g[y][x] = '.';
for (let y = 7; y < 12; y++) for (let x = 9; x < 22; x++) g[y][x] = '.';
const way = [[3, 2]]; for (const [a, b] of [[25, 2], [25, 16], [8, 16], [8, 6], [22, 6], [22, 12], [13, 12]]) while (way[way.length - 1].join() !== a + ',' + b) { const [x, y] = way[way.length - 1]; way.push([x + Math.sign(a - x), y + Math.sign(b - y)]); }
way.forEach(([x, y], i) => { const [a, b] = way[i + 1] || [x - 1, y]; g[y][x] = a > x ? '>' : a < x ? '<' : b > y ? 'v' : '^'; });
put(12, 12, 'Ц'); put(6, 4, 'ы'); put(6, 9, '..'); put(7, 9, 'K'); put(6, 11, '..');
put(9, 7, 'fffffffffffff'); for (let y = 8; y < 12; y++) g[y][21] = 'f'; put(12, 11, '.fffffffff'); put(10, 11, 'f'); for (const y of [8, 10, 12, 13, 14, 15]) g[y][9] = 'f'; put(10, 12, '..'); put(10, 13, '...'); put(10, 14, '...'); put(10, 15, 'ffff');
put(14, 13, 'A'); put(17, 13, 'A'); put(7, 13, 'A'); put(7, 15, 'A'); put(13, 14, 'A'); put(9, 11, 'UЯf'); put(2, 12, 'P'); put(19, 9, 'T');
put(1, 4, '@'); put(2, 7, 'ю');
const ITEMS = [[4, 5, 'c'], [2, 5, 'd'], [4, 7, 'd'], [4, 8, 'c'], [2, 10, 'd'], [4, 12, 'c'], [2, 13, 'c'], [4, 14, 'd'], [2, 15, 'd'], [4, 16, 'c']]; for (const [x, y, c] of ITEMS) put(x, y, c);
const map = g.map((r) => r.join('')), lev = (m) => ({ id: 'gla-22', name: 'Суши-бар', chapter: 'Больница', section: 'main', look: 'Порт', status: 'verified', ground: m.map((r) => [...r].map((c, x) => (x < 7 ? '.' : ',')).join('')), map: m });
const N = { U: 'up', D: 'down', L: 'left', R: 'right' }, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const show = (s) => s.tiles.map((r, y) => r.map((t, x) => { const o = Game.objectAt(s, x, y); return s.hero.x === x && s.hero.y === y ? '@' : o ? (o.fish ? 'ю' : o.type === 'flower' ? (o.food ? 'Ж' : 'Ц') : o.type === 'cat' ? 'Я' : o.type[0]) : /arrow/i.test(t) ? '~' : Game.heroCanStand(s, x, y) ? '.' : '/'; }).join('')).join('\n');
function igrok(l) {
  const s = Game.createState(l); let out = ''; Game.resolve(s);
  const go = (c) => { let ok; if (N[c]) ok = Game.tryMove(s, N[c]).moved; else if (c === 'r') ok = Game.lever(s); else if (c === 'f') ok = Game.gift(s); else if (c === '!') ok = Game.use(s); out += c; if (!Game.resolve(s)) throw Error('кружит'); if (!ok || s.lost) throw Error('не вышло ' + c + ' ' + s.lostBy + '\n' + show(s)); };
  const reach = () => { const k0 = s.hero.x + ',' + s.hero.y, m = new Map([[k0, '']]), q = [k0]; for (const k of q) { const [x, y] = k.split(',').map(Number); for (const d in V) { const a = x + V[d][0], b = y + V[d][1], n = a + ',' + b; if (m.has(n) || Game.objectAt(s, a, b) || Game.beltAt(s, a, b) || !Game.heroCanStand(s, a, b)) continue; m.set(n, m.get(k) + d); q.push(n); } } return m; };
  const at = (x, y, a = '') => { const p = reach().get(x + ',' + y); if (p == null) throw Error('не дойти ' + x + ',' + y + '\n' + show(s)); for (const c of p + a) go(c); };
  return { s, go, at, get out() { return out; } };
}
function projti(l) {
  const p = igrok(l), used = new Set(), podat = (t) => { for (const o of p.s.objects.filter((q) => q.type === t && !q.fish && q.x < 6 && !used.has(q.id)).sort((a, b) => a.y - b.y)) { used.add(o.id); const y = o.y; try { if (o.x === 4) p.at(5, y, 'L'); if (o.x === 2) p.at(1, y, 'R'); p.at(3, y + 1, 'U'.repeat(y - 2)); return; } catch (e) { throw Error('подать ' + t + ' ' + o.x + ',' + y + ': ' + e.message); } } throw Error('нет ' + t); };
  p.at(5, 4, 'r'); for (const t of ['dynamite', 'crate', 'dynamite', 'crate', 'crate', 'dynamite']) podat(t);
  p.at(5, 4, 'r'); p.at(2, 6, 'DDDD'); p.at(1, 11, 'RRRRR'); p.at(2, 14, 'U'); p.at(5, 4, 'r'); for (const t of ['crate', 'dynamite', 'crate', 'dynamite']) podat(t);
  p.at(5, 4, 'r'); p.at(12, 11, 'f'); p.at(18, 9, '!'); return p.out;
}
module.exports = { map, lev, igrok, projti, show, R };
function naryad() {
  const m = map.map((r) => [...r]), h = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 3, open = (x, y) => m[y] && m[y][x] && !'/Y*W'.includes(m[y][x]);
  m.forEach((r, y) => r.forEach((c, x) => {
    if (c !== '/') return; if (x > 6 && (y === 0 || y === H - 1 || x === W - 1)) { r[x] = 'W'; return; } if (!y || !x || y === H - 1 || x === W - 1 || x === 6 || (x < 7 && y < 3)) return;
    if (y === 1 || y === 17 || x === 26) return; const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => map[y + b][x + a] === 'A'); if (near) return; if (h(x, y) % 10 < (x > 7 ? 6 : 0)) r[x] = h(x, y) % 3 ? 'Y' : '*';
  }));
  for (const [x, y, c] of [[15, 8, 'Y'], [13, 9, '*'], [17, 10, 'Y'], [20, 8, '*'], [10, 8, 'Y'], [15, 10, '*'], [1, 3, 'Y'], [5, 17, '*'], [1, 17, 'Y'], [5, 10, 'Y']]) if (m[y][x] === '.') m[y][x] = c;
  for (const [x, y, c] of [[20, 10, 'o'], [11, 9, '$'], [16, 8, '$'], [5, 13, '$'], [1, 16, 'o'], [5, 3, '$'], [11, 14, 'o']]) if (m[y][x] === '.') m[y][x] = c;
  return m.map((r) => r.join(''));
}
if (require.main === module) {
  const l = { ...lev(naryad()), hint: 'Пустых ящиков на всю ленту не хватит. Но поперёк ленты может лечь кот, если его выпустить и поманить рыбой.' }, plan = projti(l); l.solution = plan; const { id, name, chapter, section, look, hint, status, solution, ground, map: mm } = l, rec = { id, name, chapter, section, look, hint, status, solution, ground, map: mm }, w = Replay.run(rec, plan);
  console.log(plan.length, JSON.stringify(w)); if (w.won && process.argv[2] === 'v-igru') { const F = require(R + 'tools/levels-file.js'), p = R + 'src/levels/levels.js', b = F.read(p); b.levels = b.levels.filter((x) => x.id !== id); b.levels.splice(b.levels.findIndex((x) => x.id === 'gla-20'), 0, rec); F.write(p, b.levels, b.chapters); console.log('в игре'); }
}
