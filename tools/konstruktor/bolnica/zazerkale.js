const { P } = require('../ostrov/obshee.js'), { map } = require('./zazerkale-karta.js');
const top = map.map((r, y) => [...r].map((c, x) => (x === 19 && y === 10 ? 'o' : '.')).join(''));
const solution = 'qRURULqRUURRRURULLLDDqRUURDRRRULURRRqLLLLLLLUULLLUUURqULqRRqLLqRRqLLUqDDqURLDUUqDRRqLLUqDDqRRDDDLLDDDRRDDDDDDRRDRLURURDDUUU!';
const l = { id: 'gla-24', name: 'Зазеркалье', chapter: 'Больница', look: 'Ночная тюрьма', hint: 'Чего не хватает в твоей комнате? Посмотри, как это стоит у попугая. А ему — как у тебя.', top, map, solution };
module.exports = l;
if (require.main === module) {
  const r = Replay.run(l, solution);
  console.log(r.won, r.lostBy, r.freed, r.total, solution.length);
  if (!r.won) process.exit(1);
  l.status = 'verified';
  if (process.argv[2] === 'v-igru') { const F = require(P + 'tools/levels-file.js'), f = P + 'src/levels/levels.js', A = F.read(f), i = A.levels.findIndex((q) => q.id === l.id); if (i >= 0) A.levels[i] = l; else A.levels.splice(A.levels.findIndex((q) => q.id === 'gla-14'), 0, l); F.write(f, A.levels, A.chapters); }
}
