const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../..'); globalThis.window = globalThis;
for (const f of ['levels/levels.js', 'js/game.js', 'js/replay.js']) (0, eval)(fs.readFileSync(path.join(root, 'src', f), 'utf8'));
const l = LEVELS.find((q) => q.id === 'tur-45');
if (l.map[22][2] !== 'b') {
  const put = (x, y, c) => { l.map[y] = l.map[y].slice(0, x) + c + l.map[y].slice(x + 1); };
  put(2, 17, '.'); put(3, 23, '$'); put(2, 22, 'b');
  const t = Replay.parse(l.solution).tokens, seg = (s) => s.split('').map((c) => ({ c, wait: null }));
  const all = [...t.slice(0, 723), ...seg('LDUDUDUDDLLRUUUUUDDD'), ...t.slice(747, 769), ...t.slice(771)];
  l.solution = Replay.format(all);
}
const w = Replay.run(l, l.solution); console.log(w.won, w.lostBy, w.freed + '/' + w.total, l.map.slice(15).join('\n'));
const s = Game.createState(l); console.log('монетки всего', s.coinsTotal, 'кристаллы', s.gemsTotal);
if (process.argv[2] && w.won) fs.writeFileSync(path.join(root, 'src/levels/levels.js'), require(path.join(root, 'tools/levels-file.js')).format(LEVELS, CHAPTERS));
module.exports = l;
