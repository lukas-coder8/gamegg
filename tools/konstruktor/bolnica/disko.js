const path = require('path'), fs = require('fs'), R = path.join(__dirname, '../../../'); global.window = globalThis; ['game', 'replay'].forEach((f) => require(R + 'src/js/' + f + '.js'));
const F = require(R + 'tools/levels-file.js'), FILE = R + 'src/levels/levels.js';
const stavit = (l) => { const b = F.read(FILE); b.levels = b.levels.filter((x) => x.id !== l.id); let at = 0; b.levels.forEach((x, i) => { if (/^gla-/.test(x.id)) at = i + 1; }); b.levels.splice(at, 0, l); F.write(FILE, b.levels, b.chapters); };
const POLE = ['@........W.......', '...h.....W.h.....', '..Z.Z.Z.ZWZ.Z.Z.A', '.......d.W......A', '..Z.Z.Z.ZWZ.Z.Z..', '...h.....W.......', '..Z.Z.Z.ZWZ.Z.Z..', '.T.......W.......', '..Z.Z.Z.ZWZ.Z.Z..', '.....d.L.W.......', 's........W.......'];
const HOD = 'DDDDDDDDDrRDRRRRRURUDRDLULLUUUUUUUURRDDDDDDDUUUUUUULLDDDDDDDDRRDLLLLLLrURRRRDRRURRRRRRRRDRUUUUUDDDDLLLLLLLLLDLLURRRRRRRRRDRUUURLUURLUULRDDRDDDDLLLLLLLLLLLLLLLU!';
function disko() {
  const W = 23, H = 17, g = Array.from({ length: H }, () => Array(W).fill('H')); POLE.forEach((r, y) => [...r].forEach((c, x) => { g[y + 3][x + 3] = c === 's' ? 'щ' : c; }));
  const put = (x, y, t) => [...t].forEach((c, i) => { if (c !== '_') g[y][x + i] = c; });
  put(2, 1, 'Y*Y_*Y*Y*_Y*Y*_**Y*'); put(2, 15, '*Y*_Y**Y_*Y*Y_Y*Y*Y'); put(21, 4, 'Y'); put(21, 5, '*'); put(21, 9, '*'); put(21, 10, 'Y'); put(21, 11, '*'); put(2, 7, 'Щ'); put(1, 7, 'o'); put(1, 11, 'Y'); put(1, 3, '*');
  g[3][8] = '$'; g[13][14] = '$'; g[3][17] = 'o'; g[13][18] = 'o';
  const map = g.map((r) => r.join('')), ground = map.map((r, y) => [...r].map((c, x) => ('HY*Whо'.includes(c) || (x + y) % 2 ? ',' : '.')).join(''));
  return { id: 'gla-21', name: 'Дискотека', chapter: 'Больница', section: 'main', look: 'Луг', hint: 'Лучи поворачиваются на каждый ход, и дёрнуть рубильник — тоже ход. Что после этого меняется в проходах?', status: 'verified', solution: HOD, ground, map };
}
function domino() {
  const { t, p } = JSON.parse(fs.readFileSync(__dirname + '/domino.json')), g = t.map.map((r) => [...r]); let k = 0;
  g.forEach((r, y) => r.forEach((c, x) => { if (c === 'Y' && (k++ % 2)) r[x] = '*'; }));
  for (let x = 2; x < 17; x++) g[7][x] = 'l'; for (const [x, n] of [[2, 4], [9, 3], [15, 6]]) for (let i = 0; i < n; i++) { g[0][x + i] = 'l'; g[14][x + i + 1] = 'l'; }
  const map = g.map((r) => r.join(''));
  return { id: 'gla-20', name: 'Домино', chapter: 'Больница', section: 'main', look: 'Вулкан', hint: 'Динамит один, и поджечь он может только соседа. Шашек ровно столько, сколько нужно. С какой стороны ты останешься?', status: 'verified', solution: p.replace('*', '*~260'), ground: map.map((r) => '-'.repeat(r.length)), map };
}
for (const l of [domino(), disko()]) { const w = Replay.run(l, l.solution); console.log(l.name, l.map[0].length + '×' + l.map.length, JSON.stringify(w)); if (w.won && process.argv[2] === 'v-igru') stavit(l); }
