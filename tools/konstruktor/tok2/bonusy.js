const T = require('./obshee.js'), { draw, put2, gen, bfs } = require('./risunok.js'); const out = [];
const sit = (map, list) => list.forEach(([x, y, c]) => { if (!'.Y'.includes(map[y][x])) console.log('занято', x, y, map[y][x]); map[y] = map[y].slice(0, x) + c + map[y].slice(x + 1); });
const bonus = (seed, cols, id, name, hint, dekor, foss, lin = 3) => {
  const m = gen(seed, cols, 3, lin), o = { dekor, gusto: 0.35, verh: 1, niz: 1 }, map = draw(m, o), v = 1, at = (c, dx, dy) => [c % cols * 4 + dx, Math.floor(c / cols) * 4 + dy + v];
  const ex = at(m.start, 0, 2); sit(map, [[ex[0] + 1, ex[1], '@'].map((q, i) => q)].filter(() => false)); map[ex[1]] = 'a' + map[ex[1]].slice(1);
  sit(map, [[...at(m.goal, 3, 2), 'Ю']]); for (const c of foss) sit(map, [[...at(c, 3, 3), 'Ф']]);
  for (let c = 0; c < cols * 3; c++) if (c !== m.goal && c !== m.start && !foss.includes(c)) sit(map, [[...at(c, 3, 3), 'Г']]);
  const l = T.mk(id, name, map, { section: 'bonus', goals: ['exit'], hint }); const all = [...Array(cols * 3).keys()].filter((c) => c !== m.start && c !== m.goal);
  const st = put2(m, [...all.map((c) => ({ c, steps: [[2, 2, '']] })), { c: m.goal, steps: [[3, 2, '']] }], o); let p = st; const s1 = T.walk(l, st, false); const pow = s1.s.power; const mask = (pow.bolt ? 1 : 0) | (pow.diamond ? 2 : 0) | (pow.tri ? 4 : 0);
  const cur = Math.floor((s1.s.hero.y - v) / 4) * cols + Math.floor(s1.s.hero.x / 4); p = [...st, ...put2({ ...m, start: cur, init: mask }, [{ c: m.start, steps: [[1, 2, 'L']] }], o)];
  console.log(name, 'до реликвии щелчков', bfs(m).d, '\n' + map.join('\n')); if (T.done(l, p)) out.push(l);
};
bonus(90582, 5, 'tok-26', 'Ночной обход станции', 'Каждый рубильник что-то открывает и что-то запирает. Запоминай, где какой значок.', 4, [2, 9, 12]);
require('fs').writeFileSync('/tmp/bonus-tok.json', JSON.stringify(out)); module.exports = { sit };
bonus(179013, 4, 'tok-25', 'Обход подстанции', '', 9, [1, 6, 11].filter((c) => { const m = gen(179013, 4, 3, 2); return c !== m.start && c !== m.goal; }), 2);
require('fs').writeFileSync('/tmp/bonus-tok.json', JSON.stringify(out));
