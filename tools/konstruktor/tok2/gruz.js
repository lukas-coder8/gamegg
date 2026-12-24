const T = require('./obshee.js'), { draw, gen } = require('./risunok.js'), { rnd } = require('./labirint.js'), fs = require('fs');
const [from, to, cols, rows, lines, nd, nc, sec] = process.argv.slice(2).map(Number), file = process.argv[10]; const best = []; const t0 = Date.now();
for (let s = from; s < to && Date.now() - t0 < sec * 1000; s++) {
  const R = rnd(s * 7 + 3), m = gen(s, cols, rows, lines), n = cols * rows; const o = { tnt: nd ? m.goal : null, dekor: s, gusto: 0.25, eshche: [] };
  const rooms = [...Array(n).keys()].sort(() => R() - 0.5), free = () => rooms.pop();
  const ds = [], as = []; for (let i = 0; i < nd; i++) { ds.push(free()); as.push(free()); }
  const cs = []; for (let i = 0; i < nc; i++) cs.push(free()); const ps = free();
  if (ps === undefined) continue;
  for (const d of ds) o.eshche.push([d, 2, 2, 'd']); for (const a of as) o.eshche.push([a, 3, 1, 'A']); for (const c of cs) o.eshche.push([c, 2, 2, 'c']);
  const pk = Math.floor(R() * lines), pl = 'p)]'[pk]; o.eshche.push([ps, 2, 2 + (R() < 0.5 ? 0 : 1), pl]);
  if (ds.includes(m.start) || cs.includes(m.start)) continue;
  if (!nd) o.eshche.push([m.goal, 3, 2, 'Ю']); if (rooms.length + 0 && !nd && (cs.includes(m.goal) || ps === m.goal)) continue;
  const map = draw(m, o), l = { map, section: nd ? 'main' : 'bonus' }; const q = T.cpp(l, { cap: 150000, sec: 20 }); if (!/^OK/.test(q.head)) continue;
  const r = (q.plan.match(/r/g) || []).length, ln = +q.head.match(/lines=(\d+)/)[1], pu = +q.head.match(/pushes=(\d+)/)[1]; if (r < 4) continue;
  if (nc) { const w = map.map((x, y) => [...x].map((c, i) => (c === 'c' ? [i, y, '.'] : null)).filter(Boolean)).flat(); const z = T.cpp(l, { cap: 150000, sec: 20, ed: w }); if (!/^NONE/.test(z.head)) continue; }
  best.push({ s, r, ln, pu, st: +q.head.match(/states=(\d+)/)[1], map, plan: q.plan }); best.sort((a, b) => b.r * 3 + b.ln - a.r * 3 - a.ln); best.length = Math.min(best.length, 12); fs.writeFileSync(file, JSON.stringify(best));
}
console.log(file, best.slice(0, 5).map((b) => `зерно ${b.s} щелчков ${b.r} линий ${b.ln}`).join('; '));
