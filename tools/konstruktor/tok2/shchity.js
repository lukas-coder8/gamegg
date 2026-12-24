const T = require('./obshee.js'), { draw, put2, gen, bfs } = require('./risunok.js'); const out = [];
const sit = (map, list) => list.forEach(([x, y, c]) => { if (!'.Y'.includes(map[y][x])) console.log('занято', x, y, map[y][x]); map[y] = map[y].slice(0, x) + c + map[y].slice(x + 1); });
{
  const m = gen(10491, 4, 3, 3), o = { drugi: [6, 3, 1], tnt: 11, dekor: 5, gusto: 0.35, verh: 1, niz: 1 }, map = draw(m, o);
  sit(map, [[2, 2, '$'], [11, 4, '$'], [14, 8, '$'], [6, 8, '$'], [10, 10, 'o'], [2, 8, 'o']]);
  const l = T.mk('tok-18', 'Распределительный щит', map, { hint: 'Рубильник открывает двери своего значка и включает забор. Иногда нужное надо выключить там, откуда ты уже ушёл.' });
  const up = [[2, 3, 'U']], st = put2(m, [{ c: 6, steps: up }, { c: 3, steps: up }, { c: 1, steps: up }, { c: 11, steps: [[3, 2, '!']] }], o);
  console.log(map.join('\n')); if (T.done(l, st)) out.push(l); T.report(l, [['лабиринт', []]], { sec: 60 });
}
require('fs').writeFileSync('/tmp/shchity.json', JSON.stringify(out));
