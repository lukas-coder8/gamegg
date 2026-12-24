const path = require('path'), fs = require('fs'), R = path.join(__dirname, '../../../'); global.window = globalThis; ['game', 'replay'].forEach((f) => require(R + 'src/js/' + f + '.js'));
const F = require(R + 'tools/levels-file.js'), FILE = R + 'src/levels/levels.js';
const stavit = (l) => { const b = F.read(FILE); b.levels = b.levels.filter((x) => x.id !== l.id); let at = 0; b.levels.forEach((x, i) => { if (/^gla-/.test(x.id) && (x.id !== 'gla-20' || l.id === 'gla-20')) at = i + 1; }); b.levels.splice(at, 0, l); F.write(FILE, b.levels, b.chapters); };
const STAROE = ['@........W.......', '...h.....W.h.....', '..Z.Z.Z.ZWZ.Z.Z.A', '.......d.W......A', '..Z.Z.Z.ZWZ.Z.Z..', '...h.....W.......', '..Z.Z.Z.ZWZ.Z.Z..', '.T.......W.......', '..Z.Z.Z.ZWZ.Z.Z..', '.....d.L.W.......', 's........W.......'];
const STARYJ_HOD = 'DDDDDDDDDrRDRRRRRURUDRDLULLUUUUUUUURRDDDDDDDUUUUUUULLDDDDDDDDRRDLLLLLLrURRRRDRRURRRRRRRRDRUUUUUDDDDLLLLLLLLLDLLURRRRRRRRRDRUUURLUURLUULRDDRDDDDLLLLLLLLLLLLLLLU!';
const POLE = ["##Z###Z#Z#####Z#Z##", "#@........W....A..#", "Z.........W.h.....#", "#..#.#.#.#W#.#.#..#", "ZT........W.......#", "#..#.#.#.#W#.#.#..#", "#...h...d.W......A#", "#..#.#.#.#W#.#.#..#", "#.......L.W.......#", "#..#.#.#.#W#.#.#..#", "Zs....h.d.h...h...#", "#.........W.......#", "####Z#######Z######"];
const HOD = 'RDDLRDDLRDDLDDrURRRRRRRRLUULLUURRDDRLDULLDDRRRRRRRRRLUURRDRDDLULLLLLLLLLLLLDDRDUDRRUDRURLUULLUURRDULLDDRRRRRRRRRRDRULUULRUURLURULRDDDLDLLDDLLLLLLLLLLLLLUUU!';
function disko() {
  const W = 23, H = 17, g = Array.from({ length: H }, () => Array(W).fill('H')), put = (x, y, t) => [...t].forEach((c, i) => { if (c !== '_') g[y][x + i] = c; });
  POLE.forEach((r, y) => [...r].forEach((c, x) => { g[y + 2][x + 2] = c === 's' ? 'щ' : c === '#' ? (x && y && x < 18 && y < 12 ? ((x * 3 + y) % 4 ? 'Y' : '*') : 'H') : c; }));
  put(2, 0, '*Y*_Y**Y_*Y*Y_Y*_*Y'); put(2, 16, 'Y*_*Y*Y_Y**_*Y*Y_Y*'); for (const y of [2, 5, 6, 9, 12, 13]) { g[y][0] = y % 2 ? 'Y' : '*'; g[y][22] = y % 3 ? '*' : 'Y'; }
  put(1, 11, 'oЩ'); put(3, 11, '.'); g[3][8] = '$'; g[13][8] = '$'; g[3][19] = 'o'; g[13][18] = 'o'; g[5][15] = '$';
  const map = g.map((r) => r.join('')), ground = map.map((r, y) => [...r].map((c, x) => ('HY*Wh'.includes(c) || (x + y) % 2 ? ',' : '.')).join(''));
  return { id: 'gla-21', name: 'Дискотека', chapter: 'Больница', section: 'main', look: 'Луг', hint: 'Каждый прожектор светит в твою сторону раз в четыре хода. Где ты окажешься на четвёртый?', status: 'verified', solution: HOD, ground, map };
}
function domino() {
  const { t, p } = JSON.parse(fs.readFileSync(__dirname + '/domino.json')), g = t.map.map((r) => [...r]); let k = 0;
  g.forEach((r, y) => r.forEach((c, x) => { if (c === 'Y' && (k++ % 2)) r[x] = '*'; }));
  for (let x = 2; x < 17; x++) g[7][x] = 'l'; for (const [x, n] of [[2, 4], [9, 3], [15, 6]]) for (let i = 0; i < n; i++) { g[0][x + i] = 'l'; g[14][x + i + 1] = 'l'; }
  const map = g.map((r) => r.join(''));
  return { id: 'gla-20', name: 'Домино', chapter: 'Больница', section: 'main', look: 'Вулкан', hint: 'Динамит один, и поджечь он может только соседа. Шашек ровно столько, сколько нужно. С какой стороны ты останешься?', status: 'verified', solution: p.replace('*', '*~260'), ground: map.map((r) => '-'.repeat(r.length)), map };
}
for (const l of [disko(), domino()]) { const w = Replay.run(l, l.solution); console.log(l.name, l.map[0].length + '×' + l.map.length, JSON.stringify(w)); if (w.won && process.argv[2] === 'v-igru') stavit(l); }
