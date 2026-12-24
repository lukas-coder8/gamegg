const { P } = require('../ostrov/obshee.js'), { plan } = require('../ostrov/ruka.js'), fs = require('fs');
const [head, ...rows] = fs.readFileSync(__dirname + '/shtorm-karta.txt', 'utf8').trimEnd().split('\n');
const maze = rows.slice(0, 17), goals = maze.map((r, y) => (r.includes('<') ? y : -1)).filter((y) => y >= 0);
const map = maze.map((r) => r.slice(0, 25) + '//').map((r, y) => { const i = goals.indexOf(y); return i < 0 ? r : r.slice(0, 24) + 'G' + (i + 1) + '/'; });
map.push('/Y..$.*.....$........*..Y./', '/@.....$..Y..ш..Y...$...T./', '/*...o......$...o.....$..Y/', '/'.repeat(27));
const l = { id: 'gla-11', name: 'Восьмибалльный шторм', chapter: 'Больница', look: 'Порт', ground: map.map((r, y) => (y < 17 ? ',' : ':').repeat(27)), map };
console.log(map.join('\n'));
const s = Game.createState(l); Game.resolve(s);
const walk = plan(l, [[12, 18, '']]);
let won = null;
for (const b of ['DRRRRRRRRRRRU']) { l.solution = walk + head.split(' ')[1] + b + '!~60'; const r = Replay.run(l, l.solution); if (r.won) { won = l.solution; break; } }
console.log(won || 'НЕТ');
if (!won) process.exit(1);
l.status = 'verified';
const F = require(P + 'tools/levels-file.js'), file = P + 'src/levels/levels.js', all = F.read(file), at = all.levels.findIndex((q) => q.id === l.id);
if (at < 0) all.levels.push(l); else all.levels[at] = l;
F.write(file, all.levels, all.chapters);
