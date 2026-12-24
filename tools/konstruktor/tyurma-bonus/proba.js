const R = require('./reshatel.js'), K = require(process.argv[2] ? require('path').resolve(process.argv[2]) : './karty.js');
const only = process.argv[3];
const drop = { 'c': 'ящик', 'И': 'зеркало /', 'Л': 'зеркало \\', 'b': 'бочка', 'x': 'динамит', 'П': 'луч', 'p': 'плита ⚡', 'C': 'ток', 'Ш': 'сторож', 'P': 'красная плита', 'Q': 'синяя плита' };
for (const l of K) { if (only && l.id !== only) continue; const t = Date.now(), r = R.solve(l); console.log(l.id, l.name, r.ok ? `есть, действий ${r.acts}, состояний ${r.states}` : 'НЕТ ' + JSON.stringify(r), (Date.now() - t) / 1000 + 'с', r.plan || '');
  if (r.ok) for (const c in drop) { if (!l.map.join('').includes(c)) continue; const q = R.solve({ ...l, map: l.map.map((x) => x.split(c).join(c === 'П' ? 'w' : '.')) }); console.log('   без', drop[c], q.ok ? 'РЕШАЕТСЯ ' + q.acts : q.over ? '?' : 'нет'); } }
