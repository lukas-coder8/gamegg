const T = require('./obshee.js'), fs = require('fs');
const chars = (plan) => [...plan].map((c) => [null, null, c]);
const set = (map, x, y, c) => { map[y] = map[y].slice(0, x) + c + map[y].slice(x + 1); };
const bez = (map, ch) => map.flatMap((r, y) => [...r].map((c, x) => (c === ch ? [x, y, '.'] : null)).filter(Boolean));
function vtoroy(map, v = 1, cap = 1500000, nuzhen) {
  const res = []; for (let ry = 0; ry * 4 + v + 4 < map.length; ry++) for (let rx = 0; rx * 4 + 4 < map[0].length; rx++) {
    const X = rx * 4, Y = ry * 4 + v; let busy = false; for (let y = 1; y <= 3; y++) for (let x = 1; x <= 3; x++) if (!'.Y'.includes(map[Y + y][X + x])) busy = true; if (busy) continue;
    for (const [ax, ay, dx, dy] of [[3, 1, 2, 2], [1, 3, 2, 2], [3, 3, 2, 2], [3, 1, 3, 2], [1, 3, 1, 2], [3, 3, 3, 2], [1, 1, 2, 1]]) { const m = map.slice(); set(m, X + ax, Y + ay, 'A'); set(m, X + dx, Y + dy, 'd'); const q = T.cpp({ map: m }, { cap, sec: 60 }); if (!/^OK/.test(q.head)) continue; if (nuzhen && !/^NONE/.test(T.cpp({ map: m }, { cap, sec: 60, ed: bez(m, nuzhen) }).head)) continue;
    res.push({ m, plan: q.plan, r: (q.plan.match(/r/g) || []).length, ln: +q.head.match(/lines=(\d+)/)[1] }); } }
  return res.sort((a, b) => b.r * 2 + b.ln - a.r * 2 - a.ln)[0];
}
function monetki(l, plan, nc, ng) {
  const s = Game.createState(l), seen = new Map(); Game.resolve(s); const step = (c) => { ({ c: () => Game.place(s), '*': () => Game.remote(s), r: () => Game.lever(s), '!': () => Game.use(s) }[c] || (() => Game.tryMove(s, { U: 'up', D: 'down', L: 'left', R: 'right' }[c])))(); for (let i = 0; i < 90; i++) { Game.tick(s, 0.05); Game.resolve(s); if (!Game.hasLitDynamite(s)) break; } };
  const path = new Set(); for (const c of plan) { if (c === '!') break; for (const k of T.reach(s).keys()) if (!seen.has(k)) seen.set(k, seen.size); path.add(s.hero.y * s.w + s.hero.x); step(c); }
  const cand = [...seen.keys()].filter((k) => l.map[(k / s.w) | 0][k % s.w] === '.'), pick = []; const wall = (x, y) => 'Yf/'.includes(l.map[y][x]) ? 1 : 0;
  while (pick.length < nc + ng && cand.length) { let b = null, bv = -1; for (const k of cand) { if (pick.includes(k)) continue; const x = k % s.w, y = (k / s.w) | 0, d = Math.min(12, ...pick.map((q) => Math.abs(q % s.w - x) + Math.abs(((q / s.w) | 0) - y))); const v = d * 1.2 + (path.has(k) ? 0 : 3) + wall(x - 1, y) + wall(x + 1, y) + wall(x, y - 1) + wall(x, y + 1); if (v > bv) { bv = v; b = k; } } pick.push(b); }
  pick.forEach((k, i) => set(l.map, k % s.w, (k / s.w) | 0, i % 3 === 1 && Math.floor(i / 3) < ng ? 'o' : '$')); return l;
}
module.exports = { bez, vtoroy, monetki, chars, set };
