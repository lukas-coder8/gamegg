const F = require('../levels-file.js'), file = require('path').join(__dirname, '../../src/levels/levels.js');
global.window = globalThis; for (const f of ['game', 'replay']) require('../../src/js/' + f + '.js');
const A = F.read(file), only = process.argv[2] && process.argv[2].split(','), want = { 'Электростанция': 26, 'Порт': 26, 'Остров': 34, 'Вулкан': 26 };
let seed = 11; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed / 65536) % n; }, V = [[0, -1], [0, 1], [-1, 0], [1, 0]];
let n = 0; for (const l of A.levels) {
  if (only ? !only.includes(l.id) : !want[l.chapter]) continue; const goal = want[l.chapter] || 26;
  const g = l.map.map((r) => [...r]), H = g.length, W = g[0].length, top = l.top || [], isW = (x, y) => '/H'.includes((g[y] || [])[x] || 'x'); let have = g.flat().filter((c) => 'Y*'.includes(c)).length;
  let x0 = 99, x1 = 0, y0 = 99, y1 = 0; g.forEach((r, y) => r.forEach((c, x) => { if (!'/HW'.includes(c)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  const near = (x, y) => V.some(([a, b]) => 'GjПgЧщъыжзи'.includes((g[y + b] || [])[x + a] || 'x') || Game.isFriend((g[y + b] || [])[x + a] || 'x'));
  const cand = []; for (let y = Math.max(1, y0); y <= Math.min(H - 2, y1); y++) for (let x = Math.max(1, x0); x <= Math.min(W - 2, x1); x++) if (isW(x, y) && !near(x, y) && !(top[y] && '$o'.includes(top[y][x]))) cand.push([x, y]);
  const old = l.map; let lim = Math.min(goal - have, Math.floor(cand.length * 0.42)), added = 0;
  for (let t = 0; t < 400 && added < lim; t++) { let [x, y] = cand[rnd(cand.length)]; for (let k = 1 + rnd(3); k-- && added < lim;) { if (cand.some(([a, b]) => a === x && b === y) && isW(x, y)) { g[y][x] = 'Y*'[rnd(2)]; added++; } const [a, b] = V[rnd(4)]; x += a; y += b; } }
  if (!added) continue; l.map = g.map((r) => r.join('')); if (l.solution && !Replay.run(l, l.solution).won) { l.map = old; console.log('оставлен как был', l.id, l.name); continue; } n++; console.log(l.id, l.name, have, '→', have + added);
}
F.write(file, A.levels, A.chapters); console.log('украшено', n);
