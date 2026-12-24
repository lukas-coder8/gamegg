const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../..'), F = require(path.join(root, 'tools/levels-file.js'));
global.window = {}; (0, eval)(fs.readFileSync(path.join(root, 'src/levels/levels.js'), 'utf8')); const L = window.LEVELS, C = window.CHAPTERS;
const D = JSON.parse(fs.readFileSync(path.join(root, 'src/levels/chernoviki.json'), 'utf8'));
for (const l of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) {
  if (D.some((d) => d.id === l.id)) throw Error('занят черновиком ' + l.id);
  const old = L.findIndex((q) => q.id === l.id); if (old >= 0) { L[old] = l; continue; }
  let i = L.length - 1; while (i >= 0 && L[i].chapter !== 'Электростанция') i--; L.splice(i + 1, 0, l);
}
const order = process.argv[3] && process.argv[3].split(',');
if (order) { const mine = L.filter((l) => order.includes(l.id)), at = L.findIndex((l) => order.includes(l.id)); const rest = L.filter((l) => !order.includes(l.id)); const k = L.slice(0, at).filter((l) => !order.includes(l.id)).length; mine.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); rest.splice(k, 0, ...mine); L.splice(0, L.length, ...rest); }
const c = C.find((q) => q.prefix === 'tok'); if (process.argv.includes('--waves0')) delete c.waves;
fs.writeFileSync(path.join(root, 'src/levels/levels.js'), F.format(L, C));
console.log(L.filter((l) => l.chapter === 'Электростанция').map((l) => (l.section || 'main')[0] + ' ' + l.id + ' ' + l.name).join('\n'));
